<div align="center">

# reverb

### A to-do app with a black cat that cheers you on

Split your day into **Daily** chores and **Learning** study, focus with a timer,<br/>
and keep a "Brain" of one-line notes on everything you've learned.

### [▶ Try the live demo](https://reverb-sepia.vercel.app)

No sign-up or install. Your tasks stay in your own browser.

<img src="docs/showcase.png" width="100%" alt="reverb on a laptop and phones: the Daily list, the focus timer, switching between light and dark mode, Brain notes and the calendar, with the black cat sitting on the laptop" />

![Python](https://img.shields.io/badge/Python-Flask-3776AB?logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-database-003B57?logo=sqlite&logoColor=white)
[![CI](https://github.com/Allenchongtham/reverb/actions/workflows/ci.yml/badge.svg)](https://github.com/Allenchongtham/reverb/actions/workflows/ci.yml)

</div>

---

## What it is

reverb splits your day into two lists: **Daily** for everyday chores and **Learning** for study. A black cat sits above them, and its mood follows how much you've done today.

Learning tasks run on a focus timer you can set from 1 to 180 minutes. When a session ends, reverb asks what you learned and saves your one-line answer to the **Brain**, grouped by topic. Tasks can repeat, be broken into checklist steps, be planned on a calendar or snoozed to another day. When you can't decide what to do next, a **Spin Wheel** picks a daily task for you.

When you run it yourself, everything stays on your computer. No accounts or API keys are needed. The only outside request is the Plus Jakarta Sans font, loaded from Google Fonts; without internet the app still works, in a fallback font.

---

## Architecture

```mermaid
flowchart LR
    ui["React app<br/>Vite · localhost:5173"]
    api["Flask API<br/>app.py · localhost:5000"]
    db[("SQLite<br/>instance/todo.db")]
    ls[("localStorage<br/>in the browser")]

    ui -- "/api/... requests<br/>via the Vite proxy" --> api
    api -- "tasks, steps, Brain notes<br/>(SQLAlchemy)" --> db
    ui -- "theme, focus length,<br/>display name" --> ls
```

The React app never calls Flask directly: it requests `/api/...` from its own server, and Vite forwards those requests to Flask. Everything you create is saved in SQLite. Small preferences stay in your browser.

---

## Features

- **Two lists**: Daily for everyday chores and Learning for study, side by side on a computer and switched by tabs on a phone
- **Task basics**: add, rename, delete and tick off tasks, with **All / Active / Done** filters
- **Topics**: free-text topic tags on learning tasks, shown as coloured badges
- **Checklist steps**: break a task into steps, with a "2/4" progress badge
- **Repeating tasks**: every day, weekdays, weekends or any days you choose. A finished task comes back on its next repeat day
- **Snooze**: move a task to tomorrow, this weekend, next week or any date from a month grid
- **Calendar**: a month view with dots on busy days. See any day's tasks and plan new ones ahead
- **Overdue badges**: planned tasks left unfinished past their day are marked in red
- **Spin Wheel**: picks a random unfinished daily task when you can't decide
- **Focus timer**: a ring timer for learning tasks, from 1 to 180 minutes, with the time left shown in the browser tab
- **Teach the cat**: after a focus session or a finished learning task, save a one-line note of what you learned
- **Brain**: every note, grouped by topic, with delete
- **Cat mascot**: its mood follows today's progress, with confetti when everything is done. It greets you by name when you open the app
- **Summary cards**: overall progress, Brain notes and the next upcoming task
- **Light and dark mode**: remembered between visits, with an animated sky (moon and stars, or sun, clouds and birds). The switch moves like a drop of liquid, and the new theme splashes across the page like ink
- **Phone friendly**: a slim top bar and a bottom tab bar on small screens
- **Settings and About pages**: set the name the cat greets you with

---

## How it works

1. **Capture**: Add tasks to the Daily or Learning list. Learning tasks take a topic (for example `Git` or `College`), shown as a coloured badge.
2. **Organise**: Give a task checklist steps, a repeat schedule or a planned date. Tasks planned for later wait in the calendar instead of crowding today's lists.
3. **Choose**: Not sure what's next? The Spin Wheel picks a random unfinished daily task, highlights it, and the cat announces it.
4. **Focus**: Start the ring timer on a learning task. It keeps accurate time even in a background tab.
5. **Reflect**: When a session ends or a learning task is ticked off, a pop-up asks *"What did you learn?"* Your answer is saved to the Brain under the task's topic.
6. **Track**: The cat reacts to today's tasks: relaxed (no tasks), sleepy (none done), happy (some done) and celebrating with confetti (all done).
7. **Reschedule**: Snooze a task and it leaves today's list until its day comes, or shows a red "Overdue" badge if that day passes unfinished.
8. **Repeat**: Each time the list loads, the backend unticks finished repeating tasks whose next day has arrived, and resets their checklist steps.

---

## Tech stack

- **Frontend**: React, React Router, Vite, Tailwind CSS, lucide icons
- **Backend**: Python, Flask
- **Database**: SQLite with SQLAlchemy
- **Quality**: pytest (backend tests), oxlint (frontend lint), GitHub Actions (runs both, plus the build, on every push and pull request)

---

## Requirements

- Python 3.10+ (developed on 3.13)
- Node.js 22.22+, and npm (developed on Node 24)

---

## Setup

```bash
git clone https://github.com/Allenchongtham/reverb.git
cd reverb

# Backend
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Frontend
cd ../frontend
npm install
```

The database (`backend/instance/todo.db`) is created on the first run. When a newer version adds columns, they're added to your existing database at startup, so your data is kept.

> If you see `No module named flask`, a different Python environment is active. Run `deactivate`, then activate `backend/venv`.

---

## Running the app

Both servers must be running, because the Vite dev server forwards every `/api/...` request to Flask. After the setup above, one command in the project's root folder starts both:

```bash
make dev    # then open http://localhost:5173, and press Ctrl+C to stop both
```

This needs `make` (on Ubuntu or WSL: `sudo apt install make`). The backend runs in debug mode with auto-reload, and you don't need to activate the virtual environment first. `make backend` and `make frontend` start just one.

Without `make`, or on Windows outside WSL, use two terminals:

```bash
# Terminal 1: API on http://localhost:5000
cd backend && source venv/bin/activate
FLASK_DEBUG=1 python app.py   # debug mode + auto-reload; plain "python app.py" runs with debug off

# Terminal 2: app on http://localhost:5173
cd frontend
npm run dev
```

Other frontend commands:

```bash
npm run lint       # check the code with oxlint (should report nothing)
npm run build      # production build into frontend/dist/
npm run preview    # serve the last build locally
npm run build:demo # build the live demo version (see below)
```

### Demo mode

The [live demo](https://reverb-sepia.vercel.app) is hosted on Vercel, which updates it whenever `main` changes. The demo version runs in the browser alone, with no Flask and no SQLite, so it can be hosted free as static files. `src/lib/demoServer.js` answers the same requests as the Flask routes and keeps the data in the visitor's own `localStorage`, starting with a few sample tasks. Each visitor has a private copy, and clearing site data resets it. The normal app doesn't include this file.

To host your own copy on Vercel, import the repo and set the **Root Directory** to `frontend`. `frontend/vercel.json` does the rest.

---

## Configuration

reverb has no config file. Settings are either changed in the app (and remembered by your browser) or set in code.

| Setting | Where to change it | Details |
|---|---|---|
| Theme | Sun/moon switch in the app | `light` or `dark`. Saved as `localStorage.theme` and applied before the page draws |
| Focus length | `[−] 25 min [+]` under the timer | 1 to 180 minutes, default 25. Saved as `localStorage.focusMinutes` |
| Display name | Settings page | Up to 30 characters. Saved as `localStorage.userName` |
| Backend port | `backend/app.py` → `create_app().run(..., port=5000)` | If you change it, change the proxy target too |
| Debug mode | `FLASK_DEBUG=1` environment variable | Off by default. Turns on auto-reload and detailed error pages. Never use it on a hosted server |
| Database path | `backend/app.py` → `SQLALCHEMY_DATABASE_URI` in `create_app()` | Default `sqlite:///todo.db`, stored in `backend/instance/`. Pass a different one to `create_app()` to override it (the tests use an in-memory database) |
| API proxy | `frontend/vite.config.js` → `server.proxy` | Forwards `/api/*` from the dev server to Flask |

Settings saved in the browser belong to that browser only. Clearing site data resets them.

---

## Using the app

### Task rows

Each task shows its title with badges underneath: topic, planned date ("Today", "Overdue · Yesterday"), checklist progress ("2/4") and repeat schedule.

| Button | What it does |
|---|---|
| Checkbox | Ticks the task off with a drawn strike-through. Unticking restores it |
| Play (Learning only) | Starts the focus timer on this task |
| Steps | Shows the checklist. Add, tick and remove steps |
| Snooze | Moves the task to Tomorrow, This weekend, Next week, or a date you pick from the month grid |
| Repeat | Every day, Weekdays, Weekends, Never, or any combination of days |
| Pencil | Renames the task (double-clicking the title works too) |
| Trash | Asks "Delete?" first, then deletes the task and its steps. Its Brain notes are kept |

With a mouse, the buttons appear when you hover over a task. On touch screens, they're always visible.

### Pages

| Page | What it shows |
|---|---|
| **Home** | The cat, both lists (side by side, or tabs on a phone), and the Progress, Brain and Upcoming cards |
| **Calendar** | A month grid with amber (Daily) and violet (Learning) dots. Click a day to see its tasks, including repeating ones, and plan new tasks |
| **Brain** | Every note, grouped by topic, newest first. Notes can be deleted after a confirm step |
| **Settings** | Your display name, which the cat uses to greet you |
| **About** | About the project |

Each page has its own address (`/`, `/calendar`, `/brain`, `/settings`, `/about`), so the browser's back button works and a page can be bookmarked or shared. Any other address goes to Home.

On a computer, pages are linked from the sidebar. On a phone, a slim top bar holds the logo and theme switch, and a bottom tab bar holds the page links.

### Look and feel

Light and dark themes share one layout. Every colour is a CSS variable named by its role (`--page`, `--surface`, `--dp-row`, `--lp-ink` and so on), defined once per theme in `src/index.css` and available in Tailwind as classes like `bg-page`. Switching theme only sets `data-theme` on `<html>`.

The new theme spreads from the switch like an ink splash, using the browser's View Transitions (`src/lib/inkSwitch.js`). Browsers without them, and devices that ask for reduced motion, switch instantly.

Behind everything is an animated sky: a moon and stars at night, a sun, clouds and birds by day. It stays still if your device asks for reduced motion.

### Where data lives

| Data | Stored in |
|---|---|
| Tasks, checklist steps, Brain notes | SQLite: `backend/instance/todo.db` |
| Theme, focus length, display name | Browser `localStorage` |
| Running timer, filters, Spin Wheel pick | Memory only (reset on refresh) |

Times are stored in UTC. The API adds a `Z` when sending them, and the browser converts them to your local time, so "Today" always means your local day.

---

## API

Base URL `http://localhost:5000`. JSON in and out. Errors return `{"error": "message"}` with a 4xx status.

| Method | Route | Body / query | Returns |
|---|---|---|---|
| `GET` | `/api/tasks` | `?panel=daily\|learning` (optional) | All tasks, newest first. Brings back due repeating tasks first |
| `POST` | `/api/tasks` | `title` (max 200), `panel`, optional `topic` (max 50), `repeat_days`, `due_date` | **201** + the task |
| `PATCH` | `/api/tasks/<id>` | Any of `title`, `topic`, `done`, `repeat_days`, `due_date` | The updated task |
| `DELETE` | `/api/tasks/<id>` | | **204**. Deletes its steps, keeps its notes |
| `POST` | `/api/tasks/<id>/subtasks` | `title` (max 200) | **201** + the parent task |
| `PATCH` | `/api/subtasks/<id>` | `title` (max 200) and/or `done` | The parent task |
| `DELETE` | `/api/subtasks/<id>` | | The parent task |
| `GET` | `/api/brain` | | `[{"topic", "notes": [...]}]`, most recently used topic first |
| `POST` | `/api/brain` | `task_id`, `note` (max 300) | **201** + the note |
| `DELETE` | `/api/brain/<id>` | | **204**, or **404** if not found |

`repeat_days` is a list of weekday numbers (`0` = Monday … `6` = Sunday). `due_date` is `YYYY-MM-DD`. Send `null` to clear either one. Marking a snoozed repeating task done clears its `due_date`, so it goes back to its usual schedule.

```json
{
  "id": 3,
  "title": "Complete college assignment",
  "panel": "learning",
  "topic": "College",
  "done": false,
  "created_at": "2026-11-21T10:30:00Z",
  "completed_at": null,
  "repeat_days": [],
  "due_date": "2026-11-24",
  "subtasks": [
    { "id": 1, "title": "Research topic", "done": true },
    { "id": 2, "title": "Write introduction", "done": false }
  ]
}
```

### Data model

- **Task**: `id`, `title` (200), `panel`, `topic` (50), `done`, `created_at`, `completed_at`, `repeat_days` (stored as `"0,2,4"`), `due_date`
- **Subtask**: `id`, `task_id` → Task, `title` (200), `done`, `created_at`. Deleted along with their task
- **BrainNote**: `id`, `task_id` → Task (cleared if the task is deleted), `topic` (copied from the task, or `"General"`), `note` (300), `created_at`

`db.create_all()` never changes existing tables, so `add_missing_columns()` in `app.py` adds new columns with `ALTER TABLE` at startup. When you add a column, add it to that function's `new_columns` dictionary.

---

## Project structure

```
reverb/
├── .github/workflows/ci.yml    CI: tests, lint and build on every push and pull request
├── backend/
│   ├── app.py                  create_app(): builds the app, plugs in the routes, updates the database
│   ├── tasks.py                task routes, repeating tasks and due dates (a Blueprint)
│   ├── subtasks.py             checklist step routes (a Blueprint)
│   ├── brain.py                Brain note routes (a Blueprint)
│   ├── helpers.py              shared by the routes: error answers and checking the input
│   ├── models.py               Task, Subtask, BrainNote
│   ├── requirements.txt
│   ├── requirements-dev.txt    adds pytest, for running the tests
│   ├── pytest.ini              pytest settings
│   ├── tests/                  pytest tests (tasks, subtasks, Brain notes, repeating tasks)
│   └── instance/todo.db        SQLite database, created on first run (git-ignored)
├── frontend/
│   ├── index.html              loads the font from Google Fonts, applies the saved theme before React loads
│   ├── vite.config.js          React and Tailwind plugins, /api proxy to Flask
│   ├── vercel.json             hosting settings for the live demo
│   └── src/
│       ├── main.jsx            starts React inside the router
│       ├── App.jsx             connects everything: page routes, theme, cat messages, notes
│       ├── index.css           light and dark colour variables, animations
│       ├── hooks/
│       │   ├── useTasks.js         the task list and every change to it (calls the API)
│       │   ├── useFocusTimer.js    focus timer (based on the end time)
│       │   ├── useTabTitle.js      shows the countdown in the browser tab
│       │   └── useRevealOnOpen.js  scrolls a just-opened panel into view
│       ├── lib/
│       │   ├── api.js              every backend call
│       │   ├── demoServer.js       stands in for Flask in the live demo only
│       │   ├── dates.js            "Today"/"Tomorrow", next weekend, future, overdue and "finished today" checks
│       │   ├── greeting.js         "Good morning, Sam!"
│       │   ├── inkSwitch.js        the ink splash when you switch theme
│       │   ├── repeat.js           repeat labels ("Weekdays", "Mon, Wed, Fri")
│       │   ├── storage.js          safe localStorage helpers
│       │   └── topics.js           topic name → badge colour
│       ├── components/         lists, task rows, pickers, wheel, timer, cat, sky, cards
│       └── pages/              Calendar, Brain, Settings, About
├── docs/showcase.png           the picture at the top of this README
├── Makefile                    "make dev" starts both servers
├── LICENSE                     MIT license
└── README.md
```

---

## Testing

The backend has pytest tests in `backend/tests/`. They use a temporary in-memory database, so your real `todo.db` is never touched.

```bash
cd backend && source venv/bin/activate
pip install -r requirements-dev.txt   # first time only
pytest                                # or "pytest -v" to list every test
```

---

## Development

- **One feature per branch**: each feature is built on its own branch, pushed, and opened as a pull request. It's merged into `main` once CI (tests, lint and build) passes.
- **Beginner-friendly code**: this is also a learning project, so the code is kept simple and commented, with new ideas explained where they first appear.
- **Lint before committing**: `npm run lint` should report nothing.
- **Test on throwaway data**: the pytest tests use an in-memory database. For checking the interface, run a copy of the backend on another port with its own database and click through the app by hand. Playwright has been used for this from a separate scratch folder, but it isn't part of this project. Your own `instance/todo.db` is never touched.

---

## License

reverb is released under the [MIT License](LICENSE): you're free to use, change and share it, as long as the license notice is kept.
