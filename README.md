<div align="center">

# reverb

### A to-do app with a black cat that cheers you on

Split your day into **Daily** chores and **Learning** study, focus with a timer,<br/>
and keep a "Brain" of one-line notes on everything you've learned.

![Python](https://img.shields.io/badge/Python-Flask-3776AB?logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-database-003B57?logo=sqlite&logoColor=white)
[![CI](https://github.com/Allenchongtham/reverb/actions/workflows/ci.yml/badge.svg)](https://github.com/Allenchongtham/reverb/actions/workflows/ci.yml)

</div>

---

## What it is

reverb splits your day into two lists: **Daily** for everyday chores and **Learning** for study. A black cat sits above them, and its mood follows how much you've done today.

When a focus session on a learning task ends, reverb asks what you learned and saves your one-line answer to the **Brain**, grouped by topic.

Everything stays on your computer: no accounts, no API keys. The only outside request is the font, from Google Fonts.

<img src="docs/showcase.png" width="100%" alt="reverb on a laptop and phones: the Daily list, the focus timer, switching between light and dark mode, Brain notes and the calendar, with the black cat sitting on the laptop" />

---

## Features

- **Two lists**: Daily and Learning, with topic badges, checklist steps and All / Active / Done filters
- **Plan ahead**: repeating tasks, snooze, a month calendar and red "Overdue" badges
- **Focus timer**: 1 to 180 minutes, with the countdown shown in the browser tab
- **Brain**: a one-line note of what you learned after each session, grouped by topic
- **Spin Wheel**: picks a daily task for you when you can't decide
- **Cat mascot**: its mood follows today's progress, with confetti when everything is done
- **Light and dark mode**: an animated sky, and the new theme splashes across the page like ink
- **Phone friendly**: a bottom tab bar on small screens

---

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React, React Router, Vite, Tailwind CSS, Framer Motion |
| Backend | Python, Flask, SQLAlchemy |
| Database | SQLite |
| Quality | pytest, oxlint, GitHub Actions (tests, lint and build on every pull request) |

```mermaid
flowchart LR
    ui["React app<br/>localhost:5173"] -- "/api/... via the Vite proxy" --> api["Flask API<br/>localhost:5000"]
    api -- "SQLAlchemy" --> db[("SQLite<br/>instance/todo.db")]
    ui -- "theme, focus length, name" --> ls[("localStorage")]
```

Tasks, steps and Brain notes are saved in SQLite. Small preferences stay in the browser.

---

## Getting started

You need Python 3.10+ and Node.js 22.22+.

```bash
git clone https://github.com/Allenchongtham/reverb.git
cd reverb

cd backend && python3 -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cd ../frontend && npm install
cd ..

make dev    # starts both servers; open http://localhost:5173, Ctrl+C stops both
```

The database is created on the first run, and new columns are added to it automatically when you update, so your data is kept.

<details>
<summary>Without <code>make</code> (two terminals)</summary>

```bash
# Terminal 1: API on http://localhost:5000
cd backend && source venv/bin/activate
FLASK_DEBUG=1 python app.py

# Terminal 2: app on http://localhost:5173
cd frontend && npm run dev
```

</details>

### Commands

```bash
cd backend && pytest                  # backend tests (first: pip install -r requirements-dev.txt)
cd frontend && npm run lint           # lint the frontend
cd frontend && npm run build          # production build
cd frontend && npm run build:demo     # build the live demo version
```

The tests use an in-memory database, so your real `todo.db` is never touched.

### Demo mode

The [live demo](https://reverb-sepia.vercel.app) runs entirely in the browser. `src/lib/demoServer.js` stands in for Flask and keeps each visitor's data in their own `localStorage`. To host your own copy on Vercel, import the repo and set the **Root Directory** to `frontend`.

---

## API

Base URL `http://localhost:5000`. JSON in and out. Errors return `{"error": "message"}` with a 4xx status.

| Method | Route | Body / query | Returns |
|---|---|---|---|
| `GET` | `/api/tasks` | `?panel=daily\|learning` (optional) | All tasks, newest first |
| `POST` | `/api/tasks` | `title`, `panel`, optional `topic`, `repeat_days`, `due_date` | **201** + the task |
| `PATCH` | `/api/tasks/<id>` | Any of `title`, `topic`, `done`, `repeat_days`, `due_date` | The updated task |
| `DELETE` | `/api/tasks/<id>` | | **204**. Deletes its steps, keeps its notes |
| `POST` | `/api/tasks/<id>/subtasks` | `title` | **201** + the parent task |
| `PATCH` | `/api/subtasks/<id>` | `title` and/or `done` | The parent task |
| `DELETE` | `/api/subtasks/<id>` | | The parent task |
| `GET` | `/api/brain` | | Notes grouped by topic |
| `POST` | `/api/brain` | `task_id`, `note` | **201** + the note |
| `DELETE` | `/api/brain/<id>` | | **204** |

<details>
<summary>Field rules and data model</summary>

- Limits: task and step `title` 200 characters, `topic` 50, `note` 300.
- `repeat_days` is a list of weekday numbers (`0` = Monday … `6` = Sunday). `due_date` is `YYYY-MM-DD`. Send `null` to clear either one.
- `GET /api/tasks` first unticks finished repeating tasks whose next day has arrived.
- Times are stored in UTC and sent with a `Z`, so the browser shows them in local time.

**Models** (`backend/models.py`):

- **Task**: `id`, `title`, `panel`, `topic`, `done`, `created_at`, `completed_at`, `repeat_days`, `due_date`
- **Subtask**: `id`, `task_id`, `title`, `done`, `created_at`. Deleted along with their task
- **BrainNote**: `id`, `task_id` (cleared if the task is deleted), `topic`, `note`, `created_at`

`db.create_all()` never changes existing tables, so when you add a column, also add it to `new_columns` in `add_missing_columns()` (`backend/app.py`).

</details>

---

## Project structure

```
reverb/
├── backend/
│   ├── app.py          create_app(): builds the app and updates the database
│   ├── tasks.py        task routes      ┐
│   ├── subtasks.py     step routes      ├ Flask Blueprints
│   ├── brain.py        Brain routes     ┘
│   ├── models.py       Task, Subtask, BrainNote
│   └── tests/          pytest tests
├── frontend/src/
│   ├── App.jsx         page routes, theme, cat messages, notes
│   ├── index.css       light and dark colour variables
│   ├── hooks/          tasks, focus timer, tab title
│   ├── lib/            API calls, demo server, dates, ink splash
│   ├── components/     lists, task rows, wheel, timer, cat, sky
│   └── pages/          Calendar, Brain, Settings, About
├── docs/showcase.png   the picture in this README
└── Makefile            "make dev" starts both servers
```

---

## License

[MIT](LICENSE): free to use, change and share, as long as the license notice is kept.
