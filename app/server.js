// Tiny demo application used as the system under test (no dependencies).
const http = require('http');
const fs = require('fs');
const path = require('path');

const USERS = { qa_user: 'Passw0rd!', admin: 'Admin#2026' };
const tokens = new Map(); // token -> username
let tasks = [];
let nextId = 1;

const KB = [
  { keys: ['refund', 'return'], answer: 'Refunds are accepted within 14 days of purchase with a receipt.', source: 'policy/refunds' },
  { keys: ['shipping', 'delivery'], answer: 'Standard delivery takes 3 to 5 business days.', source: 'policy/shipping' },
  { keys: ['password', 'reset'], answer: 'Use the Forgot password link on the login page to reset your password.', source: 'help/account' },
];

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(body === undefined ? '' : JSON.stringify(body));
}
function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { resolve(null); } });
  });
}
function auth(req) {
  const h = req.headers['authorization'] || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : '';
  return tokens.get(t) || null;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;

  if (req.method === 'POST' && p === '/api/reset') { tasks = []; nextId = 1; return send(res, 204); }

  if (req.method === 'POST' && p === '/api/login') {
    const body = await readBody(req);
    if (!body || typeof body.username !== 'string' || typeof body.password !== 'string')
      return send(res, 400, { error: 'username and password are required' });
    if (USERS[body.username] !== body.password) return send(res, 401, { error: 'invalid credentials' });
    const token = 'tok_' + Math.random().toString(36).slice(2);
    tokens.set(token, body.username);
    return send(res, 200, { token, user: body.username });
  }

  if (p.startsWith('/api/tasks')) {
    const user = auth(req);
    if (!user) return send(res, 401, { error: 'unauthorized' });
    if (req.method === 'GET' && p === '/api/tasks') return send(res, 200, { tasks });
    if (req.method === 'POST' && p === '/api/tasks') {
      const body = await readBody(req);
      const title = body && typeof body.title === 'string' ? body.title.trim() : '';
      if (!title) return send(res, 400, { error: 'title is required' });
      if (title.length > 80) return send(res, 400, { error: 'title must be 80 characters or fewer' });
      const task = { id: nextId++, title, done: false, owner: user };
      tasks.push(task);
      return send(res, 201, task);
    }
    const m = p.match(/^\/api\/tasks\/(\d+)$/);
    if (m && req.method === 'DELETE') {
      const i = tasks.findIndex((t) => t.id === Number(m[1]));
      if (i === -1) return send(res, 404, { error: 'task not found' });
      tasks.splice(i, 1);
      return send(res, 204);
    }
    return send(res, 405, { error: 'method not allowed' });
  }

  if (req.method === 'POST' && p === '/api/assistant') {
    const body = await readBody(req);
    const q = body && typeof body.question === 'string' ? body.question.toLowerCase() : '';
    if (!q.trim()) return send(res, 400, { error: 'question is required' });
    const hit = KB.find((k) => k.keys.some((w) => q.includes(w)));
    if (!hit) return send(res, 200, { answer: "I don't have information about that. Please contact support.", source: null, grounded: false });
    return send(res, 200, { answer: hit.answer, source: hit.source, grounded: true });
  }

  // static files
  const file = p === '/' ? '/index.html' : p;
  const full = path.join(__dirname, 'public', path.normalize(file).replace(/^(\.\.[/\\])+/, ''));
  fs.readFile(full, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(data);
  });
});

const port = process.env.PORT || 3100;
server.listen(port, () => console.log('Demo app listening on ' + port));
