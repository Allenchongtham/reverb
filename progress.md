# Progress

Completed items are ~~crossed out~~. For a full description of every feature, see [`FEATURES.md`](FEATURES.md).

## Build Order

1. ~~Flask API + Task model + CRUD~~ (branch `step-1-flask-api`)
2. ~~React setup with one working panel~~ (branch `step-2-react-daily`)
3. ~~Second panel (Learning) + topic tags~~ + your UI design applied (branch `step-3-learning-panel`)
4. ~~Mascot + moods~~ (branch `step-4-mascot`)
5. ~~Spin the wheel~~ (branch `step-5-spin-wheel`)
6. ~~Focus timer + Brain page~~ (branch `step-6-focus-brain`)
7. Dark mode + polish (branch `step-7-theme-polish`, in progress: ~~light/dark theme~~, ~~adjustable timer~~, polish next)
8. Deploy

## Setup

- ~~Git repo + `.gitignore` (`venv/`, `node_modules/`, `instance/`, `__pycache__/`, `.env`)~~
- ~~Private GitHub repo: https://github.com/Allenchongtham/reverb~~
- ~~Backend venv + `requirements.txt` (Flask, Flask-SQLAlchemy, Flask-CORS)~~
- ~~Frontend: React + Vite, Tailwind CSS, `/api` proxy to Flask~~
- ~~UI design: midnight purple theme, Plus Jakarta Sans font, Framer Motion, lucide-react icons~~

## Backend

### Data Models
- ~~**Task:** id, title, panel (`daily` | `learning`), topic (nullable), done, created_at, completed_at~~
- ~~**BrainNote:** id, task_id, topic, note, created_at~~

### API Endpoints
- ~~`GET /api/tasks?panel=` : list tasks~~
- ~~`POST /api/tasks` : create~~
- ~~`PATCH /api/tasks/<id>` : update / toggle done~~
- ~~`DELETE /api/tasks/<id>` : delete~~
- ~~`GET /api/brain` : list notes grouped by topic~~
- ~~`POST /api/brain` : add note~~
- ~~`DELETE /api/brain/<id>` : delete note~~

## Features

### Core (both panels)
- ~~Add, edit, delete tasks~~
- ~~Mark tasks done with strike-through animation~~
- ~~Filters: All / Active / Done~~
- ~~Data saved in SQLite via the API~~
- ~~Dark/light mode toggle (sun/moon switch in the sidebar, remembered in the browser)~~
- ~~Animated sky background: moon + twinkling stars (dark), sun + clouds + birds (light)~~

### Layout
- ~~Two panels side by side on desktop, tabs on mobile~~
- ~~Sidebar (top bar on mobile) with Home / Settings / About~~
- ~~Mascot at the top, shared across both panels~~

### Mascot Mood (black cat with scarf)
- ~~Sleepy when nothing is done~~
- ~~Happy when some are done~~
- ~~Celebrating + confetti when all are done~~
- ~~Large mascot with a friendly message when the list is empty~~
- ~~Speech bubble, bounce/tilt, wagging tail and scarf (Framer Motion)~~
- ~~Green eyes (original lying-down cat with red scarf)~~
- ~~Tap the cat: eyes pop wide open, it hops and talks back~~

### Daily Panel: Spin the Wheel
- ~~Spin button shows a wheel of active daily tasks~~
- ~~Wheel spins and randomly picks one~~
- ~~Mascot announces it in a speech bubble~~
- ~~Picked task is highlighted in amber until it's done~~

### Learning Panel: Focus Timer + Teach the Mascot
- ~~Topic tag on each learning task (free-text topic box, optional)~~
- ~~25-minute focus timer with pause/reset (play button on each learning task)~~
- ~~Adjustable focus length: any 1–180 minutes (− / + or type it), remembered in the browser~~
- ~~"What did you learn?" prompt when the timer ends or the task is done~~
- ~~Brain page: notes grouped by topic, newest first~~
- ~~Delete a Brain note (with a "Delete?" confirm)~~

### Extras from the UI design (added on request)
- ~~"Your Progress" card: overall % done across both panels~~
- ~~"Your Brain" card: note + topic count, View Notes button~~
- ~~Settings page: display name (saved in the browser)~~
- ~~About page~~

### New features (round 2, one at a time)
1. ~~Recurring tasks~~ (branch `feature-recurring-tasks`)
   - ~~Repeat a task daily, weekly, or on selected days (e.g. Mon / Wed / Fri)~~
   - ~~A finished repeating task comes back unchecked on its next due day~~
   - ~~Repeat badge on the task ("Back Mon" once finished), picker to set or clear it~~
   - ~~Backend: `repeat_days` column (added to existing databases automatically)~~
2. ~~Subtasks / checklists~~ (branch `feature-subtasks`)
   - ~~Break a bigger task into smaller steps with their own checkboxes~~
   - ~~Add, tick off and delete steps; show "2/5" progress on the task~~
   - ~~Backend: `Subtask` table + `/api/tasks/<id>/subtasks`, `/api/subtasks/<id>`~~
   - ~~A repeating task's steps are unticked again when it comes back~~
   - ~~Task rows: badges under the title, buttons wrap to their own line on narrow phones~~
3. ~~Mini calendar / upcoming~~ (branch `feature-calendar`)
   - ~~Small calendar of upcoming tasks and their due dates (dots on busy days)~~
   - ~~Click a date to see what needs to be done that day~~
   - ~~Plan new Daily or Learning tasks for any day from today on~~
   - ~~Future tasks wait in the calendar and join the lists on their day; "Overdue" badge for missed ones~~
   - ~~Backend: `due_date` column (added to existing databases automatically)~~

### New features (round 3)
1. ~~Snooze / reschedule~~ (branch `feature-snooze`)
   - ~~Move a task to tomorrow, this weekend, next week, or any date you pick~~
   - ~~The task leaves today's list, waits in the calendar, and comes back on that day~~
   - ~~"Remove date" for overdue or dated tasks~~
   - ~~The cat confirms where the task went; the timer and Spin Wheel pick let go of it~~
   - ~~A snoozed repeating task goes back to its normal schedule once finished~~
   - ~~Checklist / repeat / snooze panels scroll into view when opened~~
2. ~~Polish: themed date picker + no emojis~~ (branch `polish-date-picker-no-emoji`)
   - ~~"Pick a date" uses reverb's own month grid (matches light/dark and each list's colors) instead of the browser's picker~~
   - ~~Month grid shared with the Calendar card (`MonthGrid.jsx`)~~
   - ~~Emojis removed from the interface; lucide icons where one was needed (Spin Wheel, "Do this one!")~~
3. ~~Phone navigation + Calendar page~~ (branch `mobile-nav-calendar-page`)
   - ~~Phones: slim top bar (logo + theme switch) and a bottom tab bar instead of the big top block~~
   - ~~Calendar moved to its own page (sidebar + tab bar link) instead of the bottom of Home~~
   - ~~"Upcoming" card on Home: next planned task + shortcut to the Calendar~~
   - ~~Switching pages scrolls back to the top~~
