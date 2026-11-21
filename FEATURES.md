# reverb: Features

reverb is a cozy to-do app with two lists side by side: one for everyday tasks
(**Daily**) and one for studying (**Learning**). A black cat with a red scarf
sits on top of the lists and reacts to how your day is going.

This file describes everything the app can do so far. For the build checklist,
see [`progress.md`](progress.md).

---

## Contents

1. [Layout](#1-layout)
2. [Tasks (both panels)](#2-tasks-both-panels)
3. [Daily panel and the Spin Wheel](#3-daily-panel-and-the-spin-wheel)
4. [Learning panel and the focus timer](#4-learning-panel-and-the-focus-timer)
5. [Teach the Mascot and the Brain](#5-teach-the-mascot-and-the-brain)
6. [The mascot](#6-the-mascot)
7. [Summary cards](#7-summary-cards)
8. [Light and dark mode](#8-light-and-dark-mode)
9. [Settings and About](#9-settings-and-about)
10. [What is saved where](#10-what-is-saved-where)
11. [API reference](#11-api-reference)
12. [Tech stack and project structure](#12-tech-stack-and-project-structure)
13. [Running it locally](#13-running-it-locally)

---

## 1. Layout

**Desktop (wide screens)**
- **Sidebar** on the left:
  - the cat-ears logo
  - links to **Home**, **Brain** (with a badge showing how many notes you have), **Settings** and **About**
  - the ☀️/🌙 theme switch at the bottom
  - the motto "Small steps. Big dreams. ✨" over a pine-tree silhouette
- **Main area:**
  - the mascot at the top
  - the **Daily** and **Learning** panels side by side
  - the **Your Progress** and **Your Brain** cards underneath

**Phones**
- The sidebar becomes a slim top bar with icon-only links and the theme switch.
- The two panels are shown one at a time. Tabs like **Daily (1/3)** and **Learning (0/3)** switch between them and show how many tasks are done.

**Background sky** (sits behind everything, and clicks pass straight through it)
- **Dark mode:** a glowing crescent moon, twinkling stars, gold sparkle stars, and a shooting star every few seconds.
- **Light mode:** a soft blue sky, a sun with slowly turning rays, drifting clouds, and a flock of birds flying across.
- On phones the sun or moon is smaller and moves to the top-right corner, so the tabs don't cover it.
- If your computer is set to *reduce motion*, the sky stays still.

---

## 2. Tasks (both panels)

Both panels share the same task features:

| Action | How |
|---|---|
| **Add** a task | Type in the box at the bottom of the panel and press Enter or the arrow button. Empty titles are ignored. |
| **Finish** a task | Click the round checkbox. The title is crossed out with a "drawing" line animation. Click again to un-finish it. |
| **Rename** a task | Double-click the title, or click the ✏️ button. Enter saves, Esc cancels. |
| **Delete** a task | Click the 🗑️ button. |
| **Filter** | The pills **All / Active / Done** show every task, only unfinished ones, or only finished ones. |

- On desktop, the edit and delete buttons appear when you hover over a row. On phones they're always visible.
- New tasks appear at the top, and rows slide in and out smoothly.
- When a task is finished, the app records *when* (`completed_at`). The mascot uses this to know what you did **today**.
- Everything is saved in the database straight away, so a refresh keeps your lists.

---

## 3. Daily panel and the Spin Wheel

The Daily panel is a warm card with amber accents: dark plum in dark mode, cream and peach in light mode.

**Spin Wheel**
- **Can't decide what to do next?** Press **Spin Wheel** in the panel header.
- A wheel appears with one slice per **unfinished** Daily task.
  - Labels shrink to fit when there are more tasks.
  - Long titles are shortened with "…".
- Press **Spin** in the middle. The wheel spins for about 3 seconds and slows down to land on a random task.
- After the spin:
  - The **"💡 Do this one!"** card shows the chosen task.
  - The cat announces it in its speech bubble: *"Do this one! 👉 Buy groceries"*.
  - The chosen task is **highlighted in amber** in the list until you finish it.
- If every Daily task is done, the wheel says *"All daily tasks are done! 🌱"* and asks you to add a new one to spin again.
- Close the wheel with the ✕ button or the Spin Wheel button.

---

## 4. Learning panel and the focus timer

The Learning panel is a cool card with violet accents: indigo in dark mode, lavender in light mode.

**Topics**
- Next to the "Add a learning task…" box is a small **Topic** box (optional, up to 50 characters).
- The topic appears as a colored badge on the task.
- The same topic name (ignoring capital letters) always gets the same color, picked from violet, green, blue, pink and amber.
- After you add a task, the topic box keeps its text, which is handy when adding several tasks for one subject.
- Tasks without a topic are filed under **General** in the Brain.

**Focus timer** (the ring at the top of the panel)
- **Start a session:**
  - press **▶** on any unfinished learning task, or
  - press the big **▶** in the ring, which starts on the first unfinished learning task.
- **While it runs:**
  - The ring fills up in violet and shows the time left (e.g. `24:58`) and the task's topic.
  - The task row is highlighted.
  - The cat says *"Focusing on Git rebase 🎧"*.
- **Pause / Resume** with the big button. **Reset** (↺) puts the clock back to the full length.
- **Choose the length:**
  - Use the **− / +** buttons under the ring (5 minutes per click), or type any number and press Enter.
  - Any whole number from **1 to 180 minutes** works. Bigger numbers become 180, and 0 or less becomes 1.
  - Default is **25 minutes**.
  - Your choice is remembered after a refresh.
  - You can't change the length while the timer is running; pause or reset first.
- **Keeps time accurately.** The timer works from the time it should end, not by counting ticks, so it stays accurate even if the browser tab is in the background.
- **Keeps running across pages.** You can open the Brain page while it runs.
- **If the task disappears** (it's finished or deleted mid-session), the timer stops by itself.

---

## 5. Teach the Mascot and the Brain

The idea: explaining what you learned helps you remember it, so reverb asks you to "teach the cat".

**The "What did you learn?" pop-up appears when:**
- a focus session runs out, or
- you tick off a learning task.

**Using the pop-up**
- Write **one line** you learned (up to 300 characters) and press **Save Note**.
- The cat replies *"Saved to your Python Brain shelf! 🧠✨"*.
- **Skip**, ✕, or clicking outside the box closes it without saving.

**The Brain page** (sidebar → Brain, or **View Notes** on the Your Brain card)
- Your notes are grouped by **topic**, one card per topic, each with its colored badge and a note count.
- The topic with the newest note comes first, and inside each topic the newest note is on top.
- Each note shows the date and time it was written, in your local time.
- **Delete a note:**
  - Click the 🗑️ on a note (on desktop it shows on hover).
  - Then confirm with **Yes**, or **No** to keep it.
  - A topic disappears when its last note is deleted.
- Deleting a *task* doesn't delete its notes. They stay in the Brain.

---

## 6. The mascot

A black cat with green eyes and a red scarf, lying on top of the panels. It reacts to **today's** progress, counting:
- every unfinished task, plus
- every task you finished **today** (tasks finished on earlier days don't count).

| Mood | When | What it looks like / says |
|---|---|---|
| **Empty** | No tasks for today at all | Bigger cat in the middle, happy eyes: *"All done! Go touch grass 🌱"* |
| **Sleepy** | Tasks exist but none done today | Closed sleepy eyes: *"Dream big, study well 🌱"* |
| **Happy** | Some done | Open eyes, bouncing: *"Nice rhythm! 2 of 5 done ✨"* |
| **Celebrating** | All of today's tasks done | Joyful eyes, a hop, and a **confetti burst** 🎉: *"All done! Go touch grass 🌱"* |

- The confetti only fires when you *reach* "all done", not every time you open the page.
- The tail wags and the scarf flutters all the time.
- **Tap the cat:** its eyes pop wide open with a "!" and it hops.
  - When sleepy: *"Huh?! I'm awake! 👀"*
  - Otherwise: *"Hehe, that tickles! 😺"*
- **Speech bubble priority:**
  1. tap reaction
  2. short messages (like "Saved to your … Brain shelf!", which disappear after 3 seconds)
  3. the focus-timer message
  4. the Spin Wheel pick
  5. the mood line

---

## 7. Summary cards

- **Your Progress:** how many tasks are done out of all tasks in both panels, with an animated bar and a percentage.
- **Your Brain:** the number of notes and topics, plus a **View Notes →** button that opens the Brain page.

---

## 8. Light and dark mode

- Switch with the ☀️ / 🌙 pill in the sidebar (top bar on phones).
- **Dark mode** (default): midnight purple, with the night sky.
- **Light mode:** soft lavender page and white cards, with the day sky.
- **The panels keep their own personalities in both modes:**
  - **Daily** is warm and amber.
  - **Learning** is cool and violet.
- **What doesn't change:**
  - The sidebar and the cat's speech bubble stay dark in both modes.
  - The Spin Wheel stays amber.
- **Remembered.** Your choice is saved, and it's applied before the page appears, so light mode doesn't flash dark on refresh.
- **How it works:**
  - Every color has a job name (like `bg-page` or `text-dp-ink`) defined in `frontend/src/index.css`, with one value for dark and one for light.
  - The switch sets `data-theme="light"` on the page, which swaps them all at once.

---

## 9. Settings and About

- **Settings:** set your **display name** (default "Allen"). It's saved in the browser.
- **About:** a short description of reverb.

---

## 10. What is saved where

| Data | Where | Survives refresh? |
|---|---|---|
| Tasks (title, panel, topic, done, dates) | SQLite database (`backend/instance/todo.db`) | ✅ |
| Brain notes | SQLite database | ✅ |
| Theme (light/dark) | Browser `localStorage` (`theme`) | ✅ (this browser only) |
| Focus length | Browser `localStorage` (`focusMinutes`) | ✅ (this browser only) |
| Display name | Browser `localStorage` (`userName`) | ✅ (this browser only) |
| Running timer, filters, wheel pick | Memory only | ❌ resets on refresh |

---

## 11. API reference

The Flask backend runs on `http://localhost:5000`. All data is JSON. Errors come back as `{"error": "message"}`.

### Tasks

| Method | URL | What it does |
|---|---|---|
| `GET` | `/api/tasks` | All tasks, newest first. Add `?panel=daily` or `?panel=learning` to get one panel's tasks. |
| `POST` | `/api/tasks` | Create a task. Body: `{"title": "...", "panel": "daily" or "learning", "topic": "..." (optional, learning only)}`. Returns **201**. |
| `PATCH` | `/api/tasks/<id>` | Change `title`, `topic` and/or `done`. Setting `done` also sets or clears `completed_at`. |
| `DELETE` | `/api/tasks/<id>` | Delete a task. Its Brain notes are kept, just unlinked. Returns **204**. |

A task looks like this:

```json
{
  "id": 3,
  "title": "Git rebase",
  "panel": "learning",
  "topic": "Git",
  "done": false,
  "created_at": "2026-11-21T10:30:00Z",
  "completed_at": null
}
```

### Brain notes

| Method | URL | What it does |
|---|---|---|
| `GET` | `/api/brain` | All notes grouped by topic: `[{"topic": "Python", "notes": [...]}, ...]`. |
| `POST` | `/api/brain` | Add a note. Body: `{"task_id": 3, "note": "..."}`. The note is required and at most 300 characters. The topic is copied from the task, or "General". Returns **201**. |
| `DELETE` | `/api/brain/<id>` | Delete a note. Returns **204**, or **404** if it doesn't exist. |

---

## 12. Tech stack and project structure

**Backend**
- Python, Flask, Flask-SQLAlchemy, SQLite, Flask-CORS

**Frontend**
- React and Vite
- Tailwind CSS v4 (styling)
- Framer Motion (animations)
- canvas-confetti (the celebration)
- lucide-react (icons)
- oxlint (code checker)

```
reverb/
├── backend/
│   ├── app.py            # the API routes
│   ├── models.py         # Task and BrainNote database tables
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── vite.config.js    # sends /api requests to Flask
│   └── src/
│       ├── App.jsx           # main component: holds tasks, notes, timer, theme
│       ├── api.js            # every call to the backend
│       ├── useFocusTimer.js  # the focus timer logic (a custom hook)
│       ├── storage.js        # save/load small settings in the browser
│       ├── topics.js         # topic badge colors
│       ├── index.css         # theme colors (dark + light) and animations
│       ├── components/       # Sidebar, DailyPanel, LearningPanel, TaskList,
│       │                     # TaskItem, SpinWheel, FocusTimer, TeachModal,
│       │                     # Mascot, SkyBackdrop, ProgressCard, BrainCard
│       └── pages/            # Brain, Settings, About
├── progress.md           # build checklist
└── FEATURES.md           # this file
```

---

## 13. Running it locally

Open two terminals.

**Backend:**

```bash
cd ~/work/reverb/backend
source venv/bin/activate      # run "deactivate" first if another venv is active
python app.py                 # http://localhost:5000
```

**Frontend:**

```bash
cd ~/work/reverb/frontend
npm run dev                   # open http://localhost:5173
```
