<div align="center">

# reverb

### A cozy to-do app with a black cat that cheers you on

Split your day into **Daily** chores and **Learning** study, focus with a timer,<br/>
and keep a "Brain" of one-line notes on everything you've learned.

![Python](https://img.shields.io/badge/Python-Flask-3776AB?logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-database-003B57?logo=sqlite&logoColor=white)

[Architecture](#2-architecture) · [Features](#3-features) · [Setup](#7-setup) · [API](#11-api)

</div>

---

## Contents

1. [What it is](#1-what-it-is)
2. [Architecture](#2-architecture)
3. [Features](#3-features)
4. [How it works](#4-how-it-works)
5. [Tech stack](#5-tech-stack)
6. [Requirements](#6-requirements)
7. [Setup](#7-setup)
8. [Running the app](#8-running-the-app)
9. [Configuration](#9-configuration)
10. [Using the app](#10-using-the-app)
11. [API](#11-api)
12. [Project structure](#12-project-structure)
13. [Development](#13-development)
14. [Roadmap](#14-roadmap)

---

## 1. What it is

reverb splits your day into two lists: **Daily** for everyday chores and **Learning** for study. A black cat sits above them, and its mood follows how much you've done today.

Learning tasks run on a focus timer you can set from 1 to 180 minutes. When a session ends, reverb asks what you learned and saves your one-line answer to the **Brain**, grouped by topic. Tasks can repeat, be broken into checklist steps, be planned on a calendar or snoozed to another day. When you can't decide what to do next, a **Spin Wheel** picks a daily task for you.

Everything runs locally. No accounts, API keys or external services are needed.

---

## 2. Architecture

![reverb architecture](docs/architecture.png)

| Part | Role |
|---|---|
| **Frontend** (React + Vite) | The app you see. Sends every request through `api.js` |
| **Vite dev server** | Serves the app and forwards `/api/*` requests to Flask |
| **Backend** (Flask) | All routes, the repeat reset and the startup database update |
| **Database** (SQLite) | Tasks, checklist steps and Brain notes |
| **Browser storage** | Theme, focus length and display name |

---

## 3. Features

| Area | Feature | Status |
|---|---|:---:|
| **Lists** | Daily and Learning lists, side by side on a computer, tabs on a phone | ✅ |
| | Add, rename, delete and tick off tasks | ✅ |
| | All / Active / Done filters | ✅ |
| **Organising** | Free-text topic tags on learning tasks, shown as coloured badges | ✅ |
| | Checklist steps with a "2/4" progress badge | ✅ |
| | Repeat every day, weekdays, weekends or chosen days | ✅ |
| | Snooze to tomorrow, this weekend, next week or any date | ✅ |
| | Red "Overdue" badges on planned tasks left unfinished | ✅ |
| **Planning** | Month calendar with dots on busy days; plan tasks ahead | ✅ |
| | Spin Wheel that picks a random unfinished daily task | ✅ |
| **Focus and learning** | Ring timer for learning tasks, 1 to 180 minutes | ✅ |
| | "What did you learn?" note after each session or finished task | ✅ |
| | Brain page with every note, grouped by topic | ✅ |
| **Look and feel** | Black cat whose mood follows today's progress, with confetti | ✅ |
| | Summary cards: progress, Brain notes, next upcoming task | ✅ |
| | Light and dark mode with an animated sky | ✅ |
| | Phone layout with a top bar and bottom tab bar | ✅ |
| | Settings page for your display name, and an About page | ✅ |

---

## 4. How it works

| Step | What happens |
|---|---|
| **1. Capture** | Add tasks to Daily or Learning. Learning tasks take a topic (for example `Git` or `College`), shown as a coloured badge |
| **2. Organise** | Give a task checklist steps, a repeat schedule or a planned date. Tasks planned for later wait in the calendar instead of crowding today's lists |
| **3. Choose** | Not sure what's next? The Spin Wheel picks a random unfinished daily task, highlights it, and the cat announces it |
| **4. Focus** | Start the ring timer on a learning task. It keeps accurate time even in a background tab |
| **5. Reflect** | When a session ends or a learning task is ticked off, a pop-up asks *"What did you learn?"* Your answer goes to the Brain under the task's topic |
| **6. Track** | The cat reacts to today's tasks: relaxed (no tasks), sleepy (none done), happy (some done), celebrating with confetti (all done) |
| **7. Reschedule** | Snooze a task and it leaves today's list until its day comes, or shows a red "Overdue" badge if that day passes unfinished |
| **8. Repeat** | Each time the list loads, the backend unticks finished repeating tasks whose next day has arrived, and resets their checklist steps |

---

## 5. Tech stack

| Layer | Technology | Used for |
|---|---|---|
| Frontend | **React**, **Vite** | The app and the dev server |
| Styling | **Tailwind CSS** | Layout and the light and dark themes |
| Icons | **lucide** | Every icon in the interface |
| Backend | **Python**, **Flask** | The API and the repeat reset |
| Database | **SQLite** with SQLAlchemy | Tasks, steps and Brain notes |
| Quality | **oxlint**, **Playwright** | Linting and browser testing |

---

## 6. Requirements

- **Python 3.10+** (developed on 3.13)
- **Node.js 20+** and npm (developed on Node 24)

---

## 7. Setup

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

## 8. Running the app

Both servers must be running, because the Vite dev server forwards every `/api/...` request to Flask.

```bash
# Terminal 1: API on http://localhost:5000 (debug mode, auto-reload)
cd backend && source venv/bin/activate
python app.py

# Terminal 2: app on http://localhost:5173
cd frontend
npm run dev
```

Other frontend commands:

```bash
npm run lint       # check the code with oxlint (should report nothing)
npm run build      # production build into frontend/dist/
npm run preview    # serve the production build locally
```

---

## 9. Configuration

reverb has no config file. Settings are either changed in the app (and remembered by your browser) or set in code.

| Setting | Where to change it | Details |
|---|---|---|
| Theme | Sun/moon switch in the app | `light` or `dark`. Saved as `localStorage.theme` and applied before the page draws |
| Focus length | `[−] 25 min [+]` under the timer | 1 to 180 minutes, default 25. Saved as `localStorage.focusMinutes` |
| Display name | Settings page | Saved as `localStorage.userName` |
| Backend port | `backend/app.py` → `app.run(port=5000)` | If you change it, change the proxy target too |
| Database path | `backend/app.py` → `SQLALCHEMY_DATABASE_URI` | Default `sqlite:///todo.db`, stored in `backend/instance/` |
| API proxy | `frontend/vite.config.js` → `server.proxy` | Forwards `/api/*` from the dev server to Flask |

Settings saved in the browser belong to that browser only. Clearing site data resets them.

---

## 10. Using the app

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
| Trash | Deletes the task and its steps. Its Brain notes are kept |

On a computer, the buttons appear when you hover over a task. On a phone, they're always visible.

### Pages

| Page | What it shows |
|---|---|
| **Home** | The cat, both lists (side by side, or tabs on a phone), and the Progress, Brain and Upcoming cards |
| **Calendar** | A month grid with amber (Daily) and violet (Learning) dots. Click a day to see its tasks, including repeating ones, and plan new tasks |
| **Brain** | Every note, grouped by topic, newest first. Notes can be deleted after a confirm step |
| **Settings** | Your display name |
| **About** | About the project |

On a computer, pages are linked from the sidebar. On a phone, a slim top bar holds the logo and theme switch, and a bottom tab bar holds the page links.

### Look and feel

Light and dark themes share one layout. Every colour is a CSS variable named by its role (`--page`, `--surface`, `--dp-row`, `--lp-ink` and so on), defined once per theme in `src/index.css` and available in Tailwind as classes like `bg-page`. Switching theme only sets `data-theme` on `<html>`.

Behind everything is an animated sky: a moon and stars at night, a sun, clouds and birds by day. It stays still if your device asks for reduced motion.

### Where data lives

| Data | Stored in |
|---|---|
| Tasks, checklist steps, Brain notes | SQLite: `backend/instance/todo.db` |
| Theme, focus length, display name | Browser `localStorage` |
| Running timer, filters, Spin Wheel pick | Memory only (reset on refresh) |

Times are stored in UTC. The API adds a `Z` when sending them, and the browser converts them to your local time, so "Today" always means your local day.

---

## 11. API

Base URL `http://localhost:5000`. JSON in and out. Errors return `{"error": "message"}` with a 4xx status.

| Method | Route | Body / query | Returns |
|---|---|---|---|
| `GET` | `/api/tasks` | `?panel=daily\|learning` (optional) | All tasks, newest first. Brings back due repeating tasks first |
| `POST` | `/api/tasks` | `title`, `panel`, optional `topic`, `repeat_days`, `due_date` | **201** + the task |
| `PATCH` | `/api/tasks/<id>` | Any of `title`, `topic`, `done`, `repeat_days`, `due_date` | The updated task |
| `DELETE` | `/api/tasks/<id>` | | **204**. Deletes its steps, keeps its notes |
| `POST` | `/api/tasks/<id>/subtasks` | `title` (max 200) | **201** + the parent task |
| `PATCH` | `/api/subtasks/<id>` | `title` and/or `done` | The parent task |
| `DELETE` | `/api/subtasks/<id>` | | The parent task |
| `GET` | `/api/brain` | | `[{"topic", "notes": [...]}]`, most recently used topic first |
| `POST` | `/api/brain` | `task_id`, `note` (max 300) | **201** + the note |
| `DELETE` | `/api/brain/<id>` | | **204**, or **404** if not found |

`repeat_days` is a list of weekday numbers (`0` = Monday … `6` = Sunday). `due_date` is `YYYY-MM-DD`. Send `null` to clear either one. Marking a snoozed repeating task done clears its `due_date`, so it goes back to its usual schedule.

**Example task**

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

| Model | Fields | Notes |
|---|---|---|
| **Task** | `id`, `title` (200), `panel`, `topic` (50), `done`, `created_at`, `completed_at`, `repeat_days`, `due_date` | `repeat_days` is stored as text, for example `"0,2,4"` |
| **Subtask** | `id`, `task_id` → Task, `title` (200), `done`, `created_at` | Deleted along with their task |
| **BrainNote** | `id`, `task_id` → Task, `topic`, `note` (300), `created_at` | `task_id` is cleared if the task is deleted. `topic` is copied from the task, or `"General"` |

`db.create_all()` never changes existing tables, so `add_missing_columns()` in `app.py` adds new columns with `ALTER TABLE` at startup. When you add a column, add it to that function's `new_columns` dictionary.

---

## 12. Project structure

```
reverb/
├── backend/
│   ├── app.py                  Flask app: startup update, repeat reset, all routes
│   ├── models.py               Task, Subtask, BrainNote
│   ├── requirements.txt
│   └── instance/todo.db        SQLite database, created on first run (git-ignored)
├── frontend/
│   ├── index.html              font, and applies the saved theme before React loads
│   ├── vite.config.js          React and Tailwind plugins, /api proxy to Flask
│   └── src/
│       ├── App.jsx             top-level state: tasks, notes, page, theme, timer
│       ├── api.js              every backend call
│       ├── index.css           light and dark colour variables, animations
│       ├── useFocusTimer.js    focus timer hook (based on the end time)
│       ├── useRevealOnOpen.js  scrolls a just-opened panel into view
│       ├── dates.js            "Today"/"Tomorrow", next weekend, future and overdue checks
│       ├── repeat.js           repeat labels ("Weekdays", "Mon, Wed, Fri")
│       ├── storage.js          safe localStorage helpers
│       ├── topics.js           topic name → badge colour
│       ├── components/         lists, task rows, pickers, wheel, timer, cat, sky, cards
│       └── pages/              Calendar, Brain, Settings, About
├── docs/
│   └── architecture.png        architecture diagram
└── README.md
```

---

## 13. Development

| Practice | How |
|---|---|
| **One feature per branch** | Each feature is built on its own branch, then `main` is fast-forwarded to it |
| **Beginner-friendly code** | This is also a learning project, so the code is kept simple and commented, with new ideas explained where they first appear |
| **Lint before committing** | `npm run lint` should report nothing |
| **Test on throwaway data** | Run a copy of the backend on another port with its own database, and drive it in a real browser with Playwright. Your own `instance/todo.db` is never touched |

---

## 14. Roadmap

**Getting reverb onto family phones (iOS and Android) without the app stores.** Two options are open:

| Option | How it works | Trade-off |
|---|---|---|
| **1. Installable web app (PWA)** | Each phone keeps its own data in IndexedDB and works offline. The app is hosted free as static files, with export and import to move data between devices | Mostly means rewriting `api.js`, since it's the only file that talks to the backend |
| **2. Hosted Flask backend** | Data syncs across devices | Needs user accounts, because today everyone would share one task list |

**Smaller ideas**

- Greet the user by their display name
- Keep Spin Wheel labels from appearing upside down
- Keep the sky decorations clear of page headers on narrow laptop screens
