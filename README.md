# reverb

A cozy to-do app that splits your day into two lists, **Daily** for everyday chores and **Learning** for study, watched over by a black cat whose mood follows your progress. Learning tasks run on an adjustable focus timer, and each finished session asks what you learned, building a "Brain" of one-line notes grouped by topic. Tasks can repeat, break into checklist steps, be planned on a calendar or snoozed to another day. A spin wheel picks a daily task for you when you can't decide.

## System Architecture

![Architecture](docs/architecture.png)

## Features

- **Two lists**: Daily for everyday chores and Learning for study, side by side on a computer and switched by tabs on a phone
- **Task basics**: add, rename, delete and tick off tasks, with **All / Active / Done** filters
- **Topics**: free-text topic tags on learning tasks, shown as colored badges
- **Subtasks**: break a task into checklist steps, with a "2/4" progress badge
- **Repeating tasks**: every day, weekdays, weekends or any chosen days. A finished task comes back on its next repeat day
- **Snooze / reschedule**: move a task to tomorrow, this weekend, next week or any date from a themed month grid
- **Calendar**: a month view with dots on busy days. See any day's tasks and plan new ones ahead
- **Overdue badges**: planned tasks left unfinished past their day are marked in red
- **Spin Wheel**: picks a random unfinished daily task when you can't decide
- **Focus timer**: a ring timer for learning tasks, adjustable from 1 to 180 minutes
- **Teach the Mascot**: after a focus session or a finished learning task, save a one-line note of what you learned
- **Brain**: every note, grouped by topic, with delete
- **Mascot**: a black cat whose mood follows today's progress, with confetti when everything is done
- **Summary cards**: overall progress, Brain notes and the next upcoming task
- **Light and dark mode**: remembered between visits, with an animated sky (moon and stars, or sun, clouds and birds)
- **Phone friendly**: a slim top bar and a bottom tab bar on small screens
- **Settings and About pages**: set your display name

## How it works

1. **Capture**: Add tasks to the Daily or Learning list. Learning tasks take a free-text topic (e.g. `Git`, `College`) shown as a colored badge.
2. **Organize**: Give a task checklist steps, a repeat schedule (every day, weekdays, weekends or chosen days) or a planned date. Tasks planned for a later day wait in the calendar instead of crowding today's lists.
3. **Choose**: Not sure what's next? The Spin Wheel picks a random unfinished daily task, highlights it, and the cat announces it.
4. **Focus**: Start the ring timer on any learning task. Its length is adjustable from 1 to 180 minutes, and it keeps accurate time in background tabs.
5. **Reflect**: When a focus session ends or a learning task is ticked off, a pop-up asks *"What did you learn?"* The one-line answer is saved to the **Brain**, grouped by the task's topic.
6. **Track**: The cat's mood follows **today's** tasks: relaxed (no tasks), sleepy (none done), happy (some done) and celebrating with confetti (all done). Summary cards show overall progress, Brain notes and the next planned task.
7. **Reschedule**: Snooze a task to tomorrow, this weekend, next week or any date. It leaves today's list and returns on its day, or shows a red "Overdue" badge if the day passes unfinished.
8. **Repeat**: Every time the list loads, the backend unticks finished repeating tasks whose next repeat day has arrived (and resets their checklist steps).

## Requirements

- Python 3.10+ (developed on 3.13)
- Node.js 20+ and npm (developed on Node 24)

No API keys, accounts or external services are needed. Everything runs locally.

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

The SQLite database (`backend/instance/todo.db`) is created automatically on the first run. On later runs, any columns added by newer versions are added to an existing database on startup, so your data is kept.

If you see `No module named flask`, a different Python environment is active. Run `deactivate`, then activate `backend/venv`.

## Configuration

reverb has no config file. Its few settings are either changed in the app (and remembered in the browser) or set in code.

| Setting | Where | Description |
|-----|-----|-------------|
| Theme | In the app: sun/moon switch | `light` or `dark`. Saved as `localStorage.theme`, applied before first paint |
| Focus length | In the app: `[−] 25 min [+]` under the timer | 1–180 minutes, default 25. Saved as `localStorage.focusMinutes` |
| Display name | In the app: Settings page | Saved as `localStorage.userName` |
| Backend port | `backend/app.py` → `app.run(port=5000)` | Change the proxy target too if you change this |
| Database path | `backend/app.py` → `SQLALCHEMY_DATABASE_URI` | Default `sqlite:///todo.db` (stored in `backend/instance/`) |
| API proxy | `frontend/vite.config.js` → `server.proxy` | Forwards `/api/*` from the dev server to Flask |

Settings saved in the browser belong to that browser only. Clearing site data resets them to their defaults.

## Usage

```bash
# Terminal 1: API on http://localhost:5000 (debug mode, auto-reload)
cd backend && source venv/bin/activate
python app.py

# Terminal 2: app on http://localhost:5173
cd frontend
npm run dev

# Other frontend commands
npm run lint       # check the code with oxlint (should report nothing)
npm run build      # production build into frontend/dist/
npm run preview    # serve the production build locally
```

Both servers must be running: the Vite dev server forwards every `/api/...` request to Flask.

### Task rows

Each task shows its title, with any badges underneath: topic, planned date ("Today", "Overdue · Yesterday"), checklist progress ("2/4") and repeat schedule. The row's buttons are:

| Button | Description |
|--------|-------------|
| Checkbox | Tick off, with a drawn strike-through. Unticking restores the task |
| Play (Learning only) | Start the focus timer on this task |
| Steps | Show the checklist. Add, tick and remove steps |
| Snooze | Move the task to Tomorrow / This weekend / Next week, or **Pick a date** from a themed month grid |
| Repeat | Every day, Weekdays, Weekends, Never, or any combination of days |
| Pencil | Rename (double-clicking the title works too) |
| Trash | Delete the task and its steps. Its Brain notes are kept |

On a computer, the action buttons appear on hover. On phones they're always visible. Each list can be filtered by **All / Active / Done**.

### Pages

| Page | Description |
|------|-------------|
| Home | The cat, both lists side by side (one at a time on phones, switched by tabs), and the Progress, Brain and Upcoming cards |
| Calendar | Month grid with amber (Daily) and violet (Learning) dots on busy days. Click a day to see its tasks, including repeating ones, and plan new tasks for today or later |
| Brain | Every note, grouped by topic, newest first. Notes can be deleted (with a confirm step) |
| Settings | Display name |
| About | About the project |

On a computer, pages are linked from the sidebar. On phones, a slim top bar holds the logo and theme switch, and a bottom tab bar holds the page links.

### Look and feel

Light and dark themes share one layout. Every color is a role-based CSS variable (`--page`, `--surface`, `--dp-row`, `--lp-ink`, ...) defined twice in `src/index.css` and exposed to Tailwind as classes like `bg-page`. Switching theme only sets `data-theme` on `<html>`. Behind everything, an animated sky shows a moon and stars at night, and a sun, clouds and birds by day. It stays still if the device asks for reduced motion. The interface uses lucide icons rather than emojis.

### Where data lives

| Data | Stored in |
|------|-----------|
| Tasks, checklist steps, Brain notes | SQLite: `backend/instance/todo.db` |
| Theme, focus length, display name | Browser `localStorage` |
| Running timer, filters, Spin Wheel pick | Memory only (reset on refresh) |

Timestamps are stored in UTC. The API adds a `Z` when sending them, and the browser converts them to local time. "Today" always means your local day.

## API

Base URL `http://localhost:5000`. JSON in and out. Errors return `{"error": "message"}` with a 4xx status.

| Method | Route | Body / query | Result |
|--------|-------|--------------|--------|
| `GET` | `/api/tasks` | `?panel=daily\|learning` (optional) | All tasks, newest first. Brings back due repeating tasks first |
| `POST` | `/api/tasks` | `title`, `panel`, optional `topic`, `repeat_days`, `due_date` | **201** + the task |
| `PATCH` | `/api/tasks/<id>` | Any of `title`, `topic`, `done`, `repeat_days`, `due_date` | The updated task |
| `DELETE` | `/api/tasks/<id>` | | **204**. Deletes its steps, keeps its notes |
| `POST` | `/api/tasks/<id>/subtasks` | `title` (≤ 200) | **201** + the parent task |
| `PATCH` | `/api/subtasks/<id>` | `title` and/or `done` | The parent task |
| `DELETE` | `/api/subtasks/<id>` | | The parent task |
| `GET` | `/api/brain` | | `[{"topic", "notes": [...]}]`, most recently used topic first |
| `POST` | `/api/brain` | `task_id`, `note` (≤ 300) | **201** + the note |
| `DELETE` | `/api/brain/<id>` | | **204**, or **404** if not found |

`repeat_days` is a list of weekday numbers (`0` = Monday … `6` = Sunday). `due_date` is `YYYY-MM-DD`. Send `null` to clear either one. Marking a snoozed repeating task done clears its `due_date`, so it returns to its usual schedule.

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
- **BrainNote**: `id`, `task_id` → Task (nulled if the task is deleted), `topic` (copied from the task, or `"General"`), `note` (300), `created_at`

`db.create_all()` never alters existing tables, so `add_missing_columns()` in `app.py` adds new columns with `ALTER TABLE` at startup. When adding a column, add it to that function's `new_columns` dictionary.

## Directory structure

```
reverb/
├── backend/
│   ├── app.py                  # Flask app: startup migration, repeat reset, all routes
│   ├── models.py               # Task, Subtask, BrainNote
│   ├── requirements.txt
│   └── instance/todo.db        # SQLite db, created on first run (gitignored)
├── frontend/
│   ├── index.html              # font + applies the saved theme before React loads
│   ├── vite.config.js          # React/Tailwind plugins, /api proxy to Flask
│   └── src/
│       ├── App.jsx             # top-level state: tasks, notes, page, theme, timer
│       ├── api.js              # every backend call
│       ├── index.css           # light/dark color tokens, animations
│       ├── useFocusTimer.js    # focus timer hook (end-time based)
│       ├── useRevealOnOpen.js  # scrolls a just-opened panel into view
│       ├── dates.js            # "Today"/"Tomorrow", next weekend, future/overdue checks
│       ├── repeat.js           # repeat labels ("Weekdays", "Mon, Wed, Fri")
│       ├── storage.js          # safe localStorage helpers
│       ├── topics.js           # topic name → badge color
│       ├── components/         # lists, task rows, pickers, wheel, timer, mascot, sky, cards
│       └── pages/              # Calendar, Brain, Settings, About
├── docs/
│   └── architecture.png        # architecture diagram
└── README.md
```

## Development

- **One feature per branch.** Each feature is built on its own branch, then `main` is fast-forwarded to it.
- **Beginner-friendly code.** This is also a learning project, so the code is kept simple and well commented, with new concepts explained where they first appear.
- **Lint before committing**: `npm run lint` should report nothing.
- **Test against throwaway data.** Run a copy of the backend on another port with its own database, and drive it in a real browser with Playwright. Your own `instance/todo.db` is never touched.

## Roadmap

Deploying to family phones (iOS and Android) without the app stores is still open:

1. **Installable web app (PWA) with on-device storage.** Each phone keeps its own data in IndexedDB and works offline, the app is hosted free as static files, and an export/import backup covers moving between devices. Because `api.js` is the only file that talks to the backend, this mostly means rewriting that one file.
2. **Hosted Flask backend.** Data syncs across devices, but this needs user accounts, since today everyone would share one task list.

Smaller ideas: greet the user by their display name, flip upside-down Spin Wheel labels, and keep the sky decorations clear of page headers on narrow laptop screens.
