# QA Automation Portfolio (Playwright + TypeScript)

A small, self-contained test automation project by Ibrahim Hammad (Software QA Engineer, ISTQB CTFL).
It tests a tiny demo "Task Manager" web app that ships in this repo (`app/`), so everything runs offline with no external dependencies.

## What it demonstrates
- **UI automation** with the Page Object Model (`pages/`)
- **API testing** with Playwright's request context: status codes, auth, validation, boundary values (`tests/api/`)
- **AI-assistant evaluation tests**: grounded answers, hallucination guard, prompt-injection style input (`tests/ai/`)
- Test isolation (`/api/reset` before each test), data-driven tests, Unicode/Arabic input
- **CI** with GitHub Actions (`.github/workflows/tests.yml`) and HTML reports

## Run it
```bash
npm install
npx playwright install chromium
npx playwright test
npx playwright show-report
```
If you already have Chrome: `CHROME_PATH="/path/to/chrome" npx playwright test`

## Structure
| Path | Purpose |
|---|---|
| `app/` | Demo app under test (Node server + one HTML page) |
| `pages/` | Page objects (LoginPage, TasksPage) |
| `tests/ui` | End-to-end UI tests |
| `tests/api` | API tests (auth, CRUD, validation) |
| `tests/ai` | Evaluation-style tests for an assistant endpoint |

## Test design notes
- Boundary value analysis on the task title (80 accepted / 81 rejected).
- Negative tests: wrong password, missing fields, forged token, blank input.
- AI evals check facts, sources and refusals, not exact wording, because real LLM output varies.

## Honest scope
The "assistant" endpoint is a simple rule-based stub, not an LLM. The tests show how I would structure evaluation of an AI feature; they are not a benchmark of a real model.
