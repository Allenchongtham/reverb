# reverb

A cozy to-do app with two lists side by side, **Daily** for everyday tasks and **Learning** for studying, and a black cat mascot that reacts to how your day is going.

It's built as a full-stack web app: a **Flask + SQLite** backend that serves a JSON API, and a **React + Vite** frontend styled with Tailwind CSS and animated with Framer Motion.

> **More documentation**
> - [`FEATURES.md`](FEATURES.md) explains every feature in detail, in plain language. It's written for sharing with people who use the app.
> - [`progress.md`](progress.md) is the build checklist, with completed items crossed out.

---

## Contents

- [Features at a glance](#features-at-a-glance)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [How it works](#how-it-works)
- [Data model](#data-model)
- [API reference](#api-reference)
- [Development notes](#development-notes)
- [Build history](#build-history)
- [Project status and next steps](#project-status-and-next-steps)

---

## Features at a glance

**Tasks (both lists)**
- Add, rename (double-click or the pencil), delete, and tick off tasks. Finished tasks are crossed out with a drawn-line animation.
- Filter each list by **All / Active / Done**.
- **Repeating tasks:** repeat every day, on weekdays, on weekends, or on any chosen days (for example Mon / Wed / Fri). A finished repeating task comes back unticked on its next repeat day.
- **Subtasks:** break a task into checklist steps, with a "2/4" progress badge.
- **Due dates:** tasks can be planned for a day. Missed ones get a red "Overdue" badge.
- **Snooze / reschedule:** move a task to tomorrow, this weekend, next week or any date. It leaves today's list and comes back on that day.

**Daily list**
- **Spin Wheel:** a wheel of your unfinished daily tasks that picks one at random when you can't decide what to do next. The chosen task is highlighted, and the cat announces it.

**Learning list**
- **Topics:** free-text topic tags with consistent colored badges.
- **Focus timer:** a ring timer you can start on any learning task. The length is adjustable from 1 to 180 minutes (25 by default), and it keeps accurate time in background tabs.
- **Teach the Mascot:** after a focus session or finishing a learning task, the app asks "What did you learn?" and saves a one-line note.
- **Brain page:** all notes, grouped by topic, newest first. Notes can be deleted, with a confirm step.

**The mascot**
- A black cat with a red scarf whose mood follows **today's** progress: relaxed (no tasks), sleepy (none done), happy (some done) or celebrating (all done, with confetti).
- It talks in a speech bubble, wags its tail, and reacts when you tap it.

**Planning and overview**
- **Calendar page:** a month grid with dots on busy days. Click a day to see its tasks and plan new ones. Future tasks wait in the calendar and join the lists on their day.
- **Summary cards:** overall progress, a count of Brain notes and topics, and an "Upcoming" card showing the next planned task with a shortcut to the Calendar.

**Look and feel**
- **Light and dark mode**, with a sun/moon switch. The choice is remembered and applied before first paint.
- An animated background sky: moon and twinkling stars at night, sun, clouds and birds by day. It respects the "reduce motion" setting.
- No emojis in the interface; icons come from lucide-react so the look stays consistent.
- A responsive layout: a sidebar and two columns on desktop; on phones, a slim top bar, a bottom tab bar (like a native app) and tabs to switch between the two lists.
- Settings (display name) and About pages.

---

## Tech stack

| Part | Technology |
|---|---|
| Backend | Python 3, Flask 3.1, Flask-SQLAlchemy 3.1, Flask-CORS 6 |
| Database | SQLite (a single file, created automatically) |
| Frontend | React 19, Vite 8 |
| Styling | Tailwind CSS v4, with theme colors as CSS variables |
| Animation | Framer Motion, canvas-confetti |
| Icons | lucide-react |
| Font | Plus Jakarta Sans (Google Fonts) |
| Linting | oxlint |

---

## Getting started

### Requirements

- **Python 3.10+**. Developed on 3.13.
- **Node.js 20+** and npm. Developed on Node 24.

### 1. Start the backend

The first time only:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Then, every time:

```bash
cd backend
source venv/bin/activate
python app.py
```

The API runs at **http://localhost:5000**, in debug mode with auto-reload.

**On first run**, the database file `backend/instance/todo.db` is created automatically. If you already have a database from an older version, any missing columns are added on startup and your data is kept.

**If you see "No module named flask"**, a different Python environment is probably active. Run `deactivate`, then activate `backend/venv` as shown above.

### 2. Start the frontend

In a second terminal. The first time only:

```bash
cd frontend
npm install
```

Then:

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173**. The Vite dev server forwards every `/api/...` request to the Flask backend on port 5000 (see `frontend/vite.config.js`), so both must be running.

### Other commands

| Command (in `frontend/`) | What it does |
|---|---|
| `npm run lint` | Checks the code with oxlint |
| `npm run build` | Builds the production files into `frontend/dist/` |
| `npm run preview` | Serves the production build locally |

---

## Project structure

```
reverb/
├── backend/
│   ├── app.py              # Flask app: config, startup migration, all API routes
│   ├── models.py           # SQLAlchemy models: Task, Subtask, BrainNote
│   ├── requirements.txt
│   └── instance/todo.db    # SQLite database (created on first run, git-ignored)
├── frontend/
│   ├── index.html          # loads the font; applies the saved theme before React starts
│   ├── vite.config.js      # React + Tailwind plugins, /api proxy to Flask
│   └── src/
│       ├── main.jsx            # React entry point
│       ├── App.jsx             # top-level state: tasks, notes, page, theme, timer
│       ├── api.js              # every backend call lives here
│       ├── index.css           # Tailwind import, light/dark color tokens, animations
│       ├── useFocusTimer.js    # custom hook for the focus timer
│       ├── storage.js          # safe localStorage helpers
│       ├── topics.js           # topic name -> badge color
│       ├── repeat.js           # repeating-task labels ("Mon, Wed, Fri", "Back tomorrow")
│       ├── dates.js            # date helpers ("Today", "Tomorrow", next weekend, future/overdue checks)
│       ├── useRevealOnOpen.js  # scrolls a just-opened panel into view
│       ├── components/
│       │   ├── Sidebar.jsx         # desktop sidebar + phone top bar and bottom tab bar, theme switch
│       │   ├── SkyBackdrop.jsx     # animated night/day sky
│       │   ├── Mascot.jsx          # the cat, its moods and speech bubble
│       │   ├── DailyPanel.jsx      # Daily list + Spin Wheel toggle
│       │   ├── LearningPanel.jsx   # Learning list + focus timer + topic input
│       │   ├── TaskList.jsx        # filter pills + animated list
│       │   ├── TaskItem.jsx        # one task row: checkbox, badges, actions
│       │   ├── SubtaskList.jsx     # checklist steps under a task
│       │   ├── RepeatPicker.jsx    # repeat-day chooser under a task
│       │   ├── SnoozePicker.jsx    # "move to" chooser under a task
│       │   ├── SpinWheel.jsx       # the wheel and its result card
│       │   ├── FocusTimer.jsx      # ring timer + minutes picker
│       │   ├── TeachModal.jsx      # "What did you learn?" pop-up
│       │   ├── ProgressCard.jsx    # "Your Progress" summary
│       │   ├── BrainCard.jsx       # "Your Brain" summary
│       │   ├── UpcomingCard.jsx    # "Upcoming" summary (next planned task)
│       │   ├── CalendarCard.jsx    # month grid + day panel (used on the Calendar page)
│       │   └── MonthGrid.jsx       # reusable month of days (calendar card + snooze "Pick a date")
│       └── pages/
│           ├── Calendar.jsx        # plan the days ahead
│           ├── Brain.jsx           # notes grouped by topic
│           ├── Settings.jsx        # display name
│           └── About.jsx
├── FEATURES.md             # full feature guide (user-facing)
├── progress.md             # build checklist
└── README.md               # this file
```

---

## How it works

### Frontend architecture

- **State lives in `App.jsx`** ("lifting state up"). The task list, Brain notes, current page, theme and focus timer are held there and passed down as props, because several components need the same data: both lists, the mascot, the summary cards and the calendar.
- **`api.js` is the only file that talks to the backend.** Components call functions like `createTask()` or `addSubtask()` and never deal with URLs or `fetch` directly.
- **Updates replace one task.** After a change, the API returns the updated task (subtask routes return the whole parent task), and `App` swaps it into the list. There's no full reload.
- **Current vs. future tasks.** `App` splits tasks with `isFutureTask()` from `dates.js`. Tasks with a due date after today only appear in the calendar. Everything else feeds the lists, the progress card and the mascot.

### Theming

- Every color has a role-based name (for example `--page`, `--surface`, `--dp-row` for Daily rows, `--lp-ink` for Learning text). Each one is defined twice in `src/index.css`: dark values on `:root`, light values on `:root[data-theme="light"]`.
- `@theme inline` exposes them to Tailwind as classes like `bg-page` or `text-lp-ink`, so switching theme just means setting `data-theme` on `<html>`.
- A custom `light:` variant handles the few one-off overrides.
- A small inline script in `index.html` applies the saved theme before React loads, so light mode never flashes dark first.

### Focus timer

`useFocusTimer.js` stores the session's **end time** and works out the time left from the clock, four times a second, rather than counting ticks. This keeps it accurate when browsers slow down timers in background tabs. When time runs out, it calls back into `App`, which opens the "What did you learn?" pop-up.

### Mascot mood

Based on **today's** tasks only: unfinished current tasks plus tasks finished today (local time).

| Today's tasks | Mood |
|---|---|
| none at all | `empty` (relaxed) |
| all done | `celebrating` |
| some done | `happy` |
| none done | `sleepy` |

Confetti fires only when the mood *changes* to celebrating, not on page load.

### Snoozing

Snoozing is built on due dates: it simply sets a task's `due_date` to a later day with `PATCH /api/tasks/<id>`, and the future-task rule above takes care of the rest. The quick choices come from `addDays()`, `nextWeekend()` and `nextMonday()` in `dates.js`. When a repeating task that was snoozed is marked done, the backend clears its `due_date`, so it goes back to its usual repeat days instead of showing "Overdue" later.

### Repeating tasks

A task stores its repeat days as weekday numbers (0 = Monday … 6 = Sunday). Every time the task list is fetched, the backend's `bring_back_recurring_tasks()` checks finished repeating tasks. If a repeat day has passed since the task was finished, the task becomes unfinished again and its subtasks are unticked.

### Database migrations

`db.create_all()` creates missing *tables* but never changes existing ones. To keep older databases working, `add_missing_columns()` in `app.py` runs on startup and adds any new columns (`repeat_days`, `due_date`) with `ALTER TABLE`. When adding a column in future, add it to that function's `new_columns` dictionary.

### What is stored where

| Data | Where |
|---|---|
| Tasks, subtasks, Brain notes | SQLite (`backend/instance/todo.db`) |
| Theme, focus length, display name | Browser `localStorage` (keys `theme`, `focusMinutes`, `userName`) |
| Running timer, filters, Spin Wheel pick | In memory only (reset on refresh) |

---

## Data model

**Task**

| Column | Type | Notes |
|---|---|---|
| `id` | integer | primary key |
| `title` | string (200) | required |
| `panel` | string | `"daily"` or `"learning"` |
| `topic` | string (50), nullable | learning tasks only |
| `done` | boolean | |
| `created_at` | datetime (UTC) | |
| `completed_at` | datetime (UTC), nullable | set when finished, cleared when unticked |
| `repeat_days` | string, nullable | e.g. `"0,2,4"` (Mon, Wed, Fri) |
| `due_date` | date, nullable | the planned day |

**Subtask**: `id`, `task_id` (→ Task), `title` (200), `done`, `created_at`. Deleted together with their task (cascade).

**BrainNote**: `id`, `task_id` (→ Task, nullable), `topic` (copied from the task, or `"General"`), `note` (300), `created_at`. Kept when its task is deleted; `task_id` becomes null.

Timestamps are stored in UTC. SQLite drops timezone info, so the API adds a `Z` when sending them, and the browser converts them to local time.

---

## API reference

Base URL: `http://localhost:5000`. Everything is JSON. Errors return `{"error": "message"}` with a 4xx status.

### Tasks

| Method | Route | Body / query | Result |
|---|---|---|---|
| `GET` | `/api/tasks` | optional `?panel=daily\|learning` | all tasks, newest first (brings back due repeating tasks first) |
| `POST` | `/api/tasks` | `title`, `panel`, optional `topic`, `repeat_days`, `due_date` | **201** + the new task |
| `PATCH` | `/api/tasks/<id>` | any of `title`, `topic`, `done`, `repeat_days`, `due_date` | the updated task |
| `DELETE` | `/api/tasks/<id>` | | **204** (deletes its subtasks, keeps its notes) |

Example task:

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

Validation:
- `repeat_days` must be a list of integers from 0 to 6; `[]` or `null` clears it.
- `due_date` must be a real `YYYY-MM-DD` date; `null` clears it.

### Subtasks

All of these return the **whole parent task**.

| Method | Route | Body | Result |
|---|---|---|---|
| `POST` | `/api/tasks/<id>/subtasks` | `title` (≤ 200) | **201** + parent task |
| `PATCH` | `/api/subtasks/<id>` | `title` and/or `done` | parent task |
| `DELETE` | `/api/subtasks/<id>` | | parent task |

### Brain notes

| Method | Route | Body | Result |
|---|---|---|---|
| `GET` | `/api/brain` | | `[{"topic": "...", "notes": [...]}]`. The topic with the newest note is first, and notes within a topic are newest first. |
| `POST` | `/api/brain` | `task_id`, `note` (≤ 300) | **201** + the note |
| `DELETE` | `/api/brain/<id>` | | **204**, or **404** if not found |

---

## Development notes

- **One feature per branch.** Each step was built on its own git branch (see [Build history](#build-history)), and `progress.md` is updated as items are finished.
- **Keep the code beginner-friendly.** The project is also a learning exercise, so the code is kept simple, readable and well commented, and new concepts are explained in comments where they first appear.
- **Run the linter** (`npm run lint` in `frontend/`) before committing. It should report nothing.
- **Test without touching real data.** Testing has been done against a throwaway copy of the backend (on another port, with its own database), driven by Playwright in a real browser. Your own `instance/todo.db` is never used for tests.
- **Git-ignored:** `venv/`, `node_modules/`, `instance/` (the database), `__pycache__/`, `.env`.

---

## Build history

| Step | Branch | What was added |
|---|---|---|
| 1 | `step-1-flask-api` | Flask API, Task model, CRUD routes |
| 2 | `step-2-react-daily` | React + Vite + Tailwind setup, the Daily list |
| 3 | `step-3-learning-panel` | Learning list, topics, the custom UI design |
| 4 | `step-4-mascot` | The cat mascot, moods, confetti |
| 5 | `step-5-spin-wheel` | Spin Wheel |
| 6 | `step-6-focus-brain` | Focus timer, Teach the Mascot, Brain page |
| 7 | `step-7-theme-polish` | Light/dark mode, adjustable timer, animated sky, note deletion, FEATURES.md |
| + | `feature-recurring-tasks` | Repeating tasks |
| + | `feature-subtasks` | Subtasks / checklists |
| + | `feature-calendar` | Due dates and the mini calendar |
| + | `feature-snooze` | Snooze / reschedule |
| + | `polish-date-picker-no-emoji` | Themed "Pick a date" grid, emojis removed |
| + | `mobile-nav-calendar-page` | Phone bottom tab bar, Calendar page, Upcoming card |

Each branch builds on the one before it, so `mobile-nav-calendar-page` contains everything.

---

## Project status and next steps

All planned features (steps 1–7 plus the extras: repeating tasks, subtasks, calendar and snooze) are complete and working locally.

**Not done yet: step 8, deploy.** The open question is how family members will use it on their phones (iOS and Android) without the app stores. Two options are being weighed:

1. **Installable web app (PWA) with on-device storage.** Data is saved in each phone's browser (IndexedDB) instead of SQLite, the app is hosted for free as static files, and people install it with "Add to Home Screen". Each person's data stays private on their phone and works offline, but nothing syncs between devices, so an export/import backup would be added. Because `api.js` is the only file that talks to the backend, this mostly means rewriting that one file.
2. **Host the Flask backend online.** Data syncs across devices, but user accounts and login would be needed, since today everyone would share a single task list.

Smaller ideas noted along the way:
- show the Settings display name somewhere in the app (for example a greeting)
- flip the Spin Wheel labels that read upside down on the left half
- keep the background sky decorations clear of page headers on narrower laptop screens
