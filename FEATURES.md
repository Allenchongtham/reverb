# reverb

reverb is a cozy to-do app that keeps two kinds of tasks side by side. The **Daily** list is for everyday things like errands, chores and workouts. The **Learning** list is for studying. A little black cat with a red scarf sits on top of the lists, watches how your day is going, and cheers you on.

This document walks through everything reverb can do today, how each feature works, and how to run the app yourself.

---

## Contents

1. [A quick tour of the screen](#1-a-quick-tour-of-the-screen)
2. [Working with tasks](#2-working-with-tasks)
3. [The Daily list and the Spin Wheel](#3-the-daily-list-and-the-spin-wheel)
4. [The Learning list and the focus timer](#4-the-learning-list-and-the-focus-timer)
5. [Teaching the cat and your Brain](#5-teaching-the-cat-and-your-brain)
6. [Meet the cat](#6-meet-the-cat)
7. [Progress at a glance and the calendar](#7-progress-at-a-glance-and-the-calendar)
8. [Light mode and dark mode](#8-light-mode-and-dark-mode)
9. [Settings and About](#9-settings-and-about)
10. [What reverb remembers](#10-what-reverb-remembers)
11. [For developers: the API](#11-for-developers-the-api)
12. [For developers: how it's built](#12-for-developers-how-its-built)
13. [Running reverb on your own computer](#13-running-reverb-on-your-own-computer)

---

## 1. A quick tour of the screen

### On a computer

The **sidebar** on the left holds:
- the reverb logo, a pair of cat ears
- links to **Home**, **Calendar**, **Brain**, **Settings** and **About**. The Brain link shows a small badge with the number of notes you have saved.
- at the bottom, a sun-and-moon switch for light and dark mode, and the motto *"Small steps. Big dreams."* over a row of pine trees

The **main area** shows the cat at the top. Below it are the two lists side by side, Daily on the left and Learning on the right. Under the lists are three small summary cards: **Your Progress**, **Your Brain** and **Upcoming**.

### On a phone

On a phone, reverb is laid out like a phone app:
- A slim bar across the top shows the reverb logo on the left and the sun-and-moon theme switch on the right.
- A **tab bar along the bottom of the screen**, within easy reach of your thumb, has a button for each page: **Home**, **Calendar**, **Brain**, **Settings** and **About**. The page you're on is highlighted in violet, and the Brain button shows a small badge with your number of notes. Switching pages always starts you at the top of the new page.

There isn't room for both lists at once, so reverb shows one at a time.

Two tabs at the top switch between them. Each tab also shows a running count, such as **Daily (1/3)** or **Learning (0/3)**, so you can see how you're doing on each list without switching.

### The sky in the background

Behind everything there's a gently animated sky that changes with the theme:
- **Dark mode:** a night sky with a glowing crescent moon, softly twinkling stars, a few golden sparkles, and a shooting star every now and then.
- **Light mode:** a daytime sky with a warm sun whose rays slowly turn, fluffy clouds drifting back and forth, and a small flock of birds flying across the top of the page.

The sky is only decoration: clicks and taps pass straight through it to the lists. On phones the sun or moon is smaller and sits in the top-right corner, so the tabs don't cover it. If your device is set to reduce motion, the sky stays still.

---

## 2. Working with tasks

Both lists work the same way.

- **Adding a task.** Type in the box at the bottom of a list and press Enter, or click the arrow button. New tasks appear at the top of the list. Empty tasks are ignored.
- **Finishing a task.** Click the round checkbox next to it. A line is drawn across the title, as if you crossed it off with a pen, and the text fades. Changed your mind? Click the checkbox again to bring it back.
- **Renaming a task.** Double-click its title, or click the pencil button. Type the new name and press Enter to save, or Escape to cancel.
- **Deleting a task.** Click the trash can button. Tasks slide out of the list as they're removed.
- **Filtering the list.** The three pills above each list let you see **All** tasks, only the **Active** (unfinished) ones, or only the **Done** ones.

On a computer, the checklist, snooze, repeat, pencil and trash buttons stay hidden until you hover over a task, which keeps the list tidy. On a phone they're always visible, because phones can't hover.

Everything is saved the moment you do it, so refreshing the page or closing the browser won't lose anything. reverb also notes the time you finish each task. The cat uses this to tell what you got done *today*.

Each task shows its title first. Any small badges, such as its topic, planned date, checklist progress or repeat schedule, sit on a line just underneath, and long titles wrap onto a second line rather than being cut off. On narrow phone screens, a task's buttons move to their own line below the title so nothing gets squashed.

### Breaking a task into steps

Big tasks are easier to start when you split them into small steps. Every task, in either list, can have its own checklist. For example, "Complete college assignment" could have the steps:

- Research topic
- Write introduction
- Complete implementation
- Submit assignment

**Adding steps.** Click the checklist button on the task (a list with tick marks). A checklist opens underneath it with an **"Add a step..."** box. Type a step and press Enter; the box clears straight away so you can type the next one.

**Ticking off steps.** Each step has a small square checkbox, so steps are easy to tell apart from the round checkbox of the task itself. Ticking a step crosses it out with the same animation as a finished task. Click it again to untick it.

**Removing a step.** Click the small ✕ at the end of a step. On a computer it appears when you hover over the step.

**Seeing your progress.** Once a task has steps, a small badge under its title shows how many are done, such as **2/4**. When every step is ticked, the badge lights up in the list's accent color. Clicking the badge opens or closes the checklist.

Finishing every step doesn't tick off the task for you: you stay in charge of saying when the whole task is done. Deleting a task deletes its steps as well. If the task repeats, its steps are unticked again when it comes back, so the checklist starts fresh each time.

### Snoozing a task to another day

Plans change. Instead of deleting a task or leaving it overdue, you can move it to a more realistic day.

1. Click the snooze button on the task (a small alarm clock). A panel opens underneath it.
2. Choose where to move it:
   - **Tomorrow**
   - **This weekend**, meaning the coming Saturday (or next Saturday if it's already the weekend)
   - **Next week**, meaning next Monday
   - **Pick a date** to choose any future day from a small month calendar that opens underneath, styled like the rest of reverb. Today and past days are greyed out.

   Each choice shows the actual date next to it, such as "Tomorrow · Mon, Nov 23". If two choices would land on the same day (on a Sunday, "next week" is also "tomorrow"), only one is shown.

The task then leaves today's list, and the cat confirms where it went, for example *"Moved "Call mom" to tomorrow"*. Until then it waits in the calendar, and on that day it comes back to its list with a "Today" badge.

If the task already has a date, for example an overdue one, the panel also offers **Remove date**. That keeps the task in your list but clears its date and the red "Overdue" badge. **Cancel** closes the panel without changing anything.

A few things happen automatically:
- Finished tasks have no snooze button, since there's nothing left to postpone.
- If you snooze the task you're focusing on, the focus timer stops. If you snooze the Spin Wheel's pick, the wheel forgets it.
- Snoozing a repeating task only moves that one time. Once you finish it, it goes back to its usual repeat days.

### Repeating tasks

Some tasks come back again and again, like exercising, watering the plants or reviewing flashcards. Instead of adding them every time, you can make them repeat. This works in both lists.

**Setting a task to repeat:**
1. Click the repeat button (two curved arrows) on the task. A small panel opens underneath it.
2. Choose when the task should repeat:
   - **Every day**, **Weekdays** (Monday to Friday) or **Weekends** (Saturday and Sunday), with one click, or
   - any days you like, using the seven day buttons from **Mon** to **Sun**. For example, choose Mon, Wed and Fri to exercise three times a week, or a single day to repeat it once a week.
3. Each click is saved straight away. Press **Done** to close the panel.

To stop a task from repeating, open the same panel and choose **Never**.

**How you can tell a task repeats.** A small badge with the repeat arrows appears next to the title, describing the schedule: for example "Every day", "Weekdays", "Every Sun", "Mon, Wed, Fri" or "5 days a week".

**What happens when you finish one.** Tick it off as usual. It stays crossed off, and the badge changes to say when it will come back, such as "Back tomorrow" or "Back Mon". On that day it automatically reappears in your list, unticked and ready to do again. If you missed a few days, it simply comes back the next time you open reverb.

A repeating task counts toward the cat's mood like any other task: it counts on the days you finish it, and as something still to do once it comes back.

---

## 3. The Daily list and the Spin Wheel

The Daily list has a warm look with golden amber accents. In dark mode it's a deep plum color; in light mode it's a soft cream and peach.

### The Spin Wheel

Some days the hardest part is deciding what to do first. The **Spin Wheel** button at the top of the Daily list decides for you.

1. Press **Spin Wheel**. A golden wheel opens with one slice for each unfinished daily task. With only a few tasks the labels are big and easy to read; with more tasks the text shrinks to fit. Very long titles are shortened with "…".
2. Press **Spin** in the middle of the wheel. It spins for about three seconds and gradually slows down until the pointer lands on a task at random.
3. The chosen task appears in a **"Do this one!"** card next to the wheel. The cat also announces it in its speech bubble, for example *"Do this one: Buy groceries"*.
4. The chosen task is highlighted in amber in your list until you finish it, so you don't lose track of it.

If every daily task is already done, the wheel tells you so (*"All daily tasks are done!"*) and asks you to add a new task before spinning again. You can close the wheel with the ✕ in its corner or by pressing the Spin Wheel button again.

---

## 4. The Learning list and the focus timer

The Learning list has a cooler look with violet accents: deep indigo in dark mode and soft lavender in light mode.

### Topics

When you add a learning task, you can also type a **topic** in the small box next to it, such as "Python", "Git" or "Biology". Topics are optional and can be up to 50 characters long.

Each topic appears as a small colored badge on the task. A given topic name always gets the same color, whether it's typed with capital letters or not, so all your "Python" tasks match. The colors are violet, green, blue, pink and amber.

After you add a task, the topic box keeps what you typed, which saves time when you're adding several tasks for the same subject. Tasks without a topic are filed under **General**.

### The focus timer

At the top of the Learning list is a round focus timer for distraction-free study sessions.

**Starting a session.** You can start one in two ways:
- press the small **play** button on any unfinished learning task, or
- press the big **play** button inside the ring, which starts on the first unfinished learning task in your list.

**While a session is running:**
- the violet ring slowly fills up, and the time left counts down in the middle (for example, `24:58`)
- the topic you're studying is shown under the time
- the task you're working on is highlighted in the list
- the cat shows its support: *"Focusing on Git rebase"*

**Pausing and resetting.** The big button pauses the session and resumes it from where you left off. The ↺ button resets the clock back to the full length.

**Choosing how long a session lasts.** Under the ring is a small control that reads, for example, **[−] 25 min [+]**:
- The **−** and **+** buttons shorten or lengthen the session by 5 minutes.
- You can also click the number, type any length you like, and press Enter.
- Any whole number of minutes from **1 to 180** works. If you type something bigger, reverb uses 180; if you type 0 or less, it uses 1.
- The default is 25 minutes.
- reverb remembers your chosen length, even after you refresh the page.
- To avoid accidents, the length can't be changed while a session is running. Pause or reset the timer first.

**Accurate timing.** The timer keeps accurate time even if you switch to another browser tab. It also keeps running if you move to another page in reverb, such as your Brain.

If you finish or delete the task you were focusing on, the timer stops by itself.

---

## 5. Teaching the cat and your Brain

A good way to remember something is to explain it to someone else. reverb turns this into a small habit: after you study, you "teach the cat" what you learned.

### The "What did you learn?" question

A small window pops up asking **"What did you learn?"** whenever:
- a focus session runs out, or
- you tick off a learning task.

Write a single line about what you learned, up to 300 characters, and press **Save Note**. The cat thanks you with a message like *"Saved to your Python Brain shelf!"*.

If you'd rather not write anything this time, press **Skip**, the ✕, or anywhere outside the window, and nothing is saved.

### Your Brain

Every note you save goes into your **Brain**. You can open it from the Brain link in the sidebar, or from the **View Notes** button on the Your Brain card.

- The Brain sorts your notes onto "shelves", one card per topic, each with the topic's colored badge and a count of its notes.
- The topic you added to most recently is shown first, and within each topic the newest note is at the top.
- Each note shows the date and time you wrote it.

**Deleting a note.** Each note has a small trash can button (on a computer it appears when you hover over the note). Clicking it asks **"Delete?"** with **Yes** and **No**, so a stray click can never remove a note by accident. When you delete the last note on a topic, that topic's card disappears.

Deleting a *task* doesn't delete the notes you wrote about it. What you learned stays in your Brain.

---

## 6. Meet the cat

The black cat with green eyes and a red scarf lies on top of your lists and reacts to **today's** progress. It looks at the tasks you still have to do and the tasks you finished today. Tasks you finished on earlier days don't count, so every day starts fresh.

| Mood | When it happens | What the cat does |
|---|---|---|
| **Relaxed** | You have no tasks for today at all | It sits larger in the middle of the screen with happy eyes and says *"All done! Go touch grass."* |
| **Sleepy** | You have tasks, but haven't finished any yet today | It dozes with sleepy eyes and says *"Dream big, study well."* |
| **Happy** | You've finished some of today's tasks | Its eyes are open, it bounces a little, and it keeps score, for example *"Nice rhythm! 2 of 5 done"* |
| **Celebrating** | You've finished every task for today | It hops with joy and a burst of **confetti** fills the screen |

The confetti only appears at the moment you finish your last task, not every time you open the app.

The cat is always a little alive: its tail wags and its scarf flutters in the breeze.

**Tap the cat** and its eyes pop wide open with a surprised "!" as it hops up. If it was dozing, it says *"Huh?! I'm awake!"*; otherwise it giggles *"Hehe, that tickles!"*.

**What the cat says.** The speech bubble shows the most important thing at the moment, in this order:
1. its reaction when you tap it
2. short messages, such as confirming a saved note (these disappear after three seconds)
3. the task you're focusing on
4. the Spin Wheel's pick
5. its usual mood message

---

## 7. Progress at a glance and the calendar

Below the two lists are three summary cards:
- **Your Progress** shows how many tasks you've finished out of all the tasks currently in your lists, with a progress bar and a percentage.
- **Your Brain** shows how many notes you've saved and across how many topics, with a **View Notes** button that takes you to your Brain.
- **Upcoming** shows how many tasks you've planned for the days ahead and which one is next, for example *"5 planned • Next: Call mom, Tomorrow"*. Its **Calendar** button opens the Calendar page (it says **Plan ahead** when nothing is planned yet).

### The calendar

The calendar has its own page, so it's always one tap away: use **Calendar** in the sidebar on a computer or in the bottom tab bar on a phone, or the button on the Upcoming card. The top of the page tells you how many tasks you've planned for the days to come, and **Back** returns you to Home.

**Reading the calendar.** The calendar shows one month at a time, with weeks starting on Monday. Today has a violet outline, and days in the past are dimmer. Days with something on them have small colored dots underneath the date: an **amber** dot means there's a Daily task that day, and a **violet** dot means there's a Learning task. Use the arrows to move between months, and click the month's name to jump back to today.

**Seeing a day.** Click any day to see what's on it, shown next to the calendar (or underneath it on a phone). The list includes:
- tasks you planned for that day, each labeled Daily or Learning. You can tick them off or delete them right there.
- repeating tasks that fall on that day of the week, shown with the repeat arrows and a dashed outline. These are changed from their own list, not from the calendar.

**Planning a task.** When you've picked today or a day in the future, a **"Plan a task..."** box appears at the bottom. Type the task, choose **Daily** or **Learning** with the small switch, and press Enter or the + button. You can't plan tasks for days that have already passed.

**Moving plans.** Tasks you snooze from your lists show up in the calendar on their new day, just like tasks you planned there.

**When a planned day arrives.** Tasks planned for a future day wait quietly in the calendar, so next week's plans don't crowd today's lists or make the cat think you're behind. When their day comes, they appear in their list automatically with a small date badge saying "Today". If a planned day passes and the task still isn't done, it stays in your list with a red **"Overdue"** badge showing the day it was planned for, such as "Overdue · Yesterday".

---

## 8. Light mode and dark mode

reverb comes in two looks, and you can switch between them at any time with the sun-and-moon switch in the sidebar (or at the right of the top bar on a phone).

- **Dark mode** is the default. It's a calm midnight purple with the night sky in the background.
- **Light mode** is bright and airy: a soft lavender page with white cards and the daytime sky.

In both modes the two lists keep their own personalities: Daily is always warm and golden, and Learning is always cool and violet. A few things look the same in both modes on purpose: the sidebar and the cat's speech bubble stay dark, and the Spin Wheel stays golden.

reverb remembers which mode you chose. It applies it the instant the page opens, so the screen doesn't flash dark before switching to light.

---

## 9. Settings and About

- **Settings** lets you change your display name. It's saved in your browser.
- **About** gives a short description of reverb.

---

## 10. What reverb remembers

| What | Where it's kept | Still there after a refresh? |
|---|---|---|
| Your tasks: titles, lists, topics, steps, repeat days, planned dates, whether they're done, and when | In reverb's database | Yes |
| Your Brain notes | In reverb's database | Yes |
| Light or dark mode | In your browser | Yes, in the same browser |
| Your focus session length | In your browser | Yes, in the same browser |
| Your display name | In your browser | Yes, in the same browser |
| A running timer, list filters, and the Spin Wheel's pick | Only while the page is open | No, these start fresh |

Settings kept "in your browser" belong to that browser only. If you open reverb on a different browser or device, those settings start from their defaults, but your tasks and notes are still there.

---

## 11. For developers: the API

The frontend talks to a small Flask backend that runs at `http://localhost:5000`. All requests and responses use JSON. If something goes wrong, the backend replies with a message in the form `{"error": "what went wrong"}`.

### Tasks

| Method | Address | What it does |
|---|---|---|
| `GET` | `/api/tasks` | Returns all tasks, newest first. Add `?panel=daily` or `?panel=learning` to get just one list. Before answering, it brings back any finished repeating tasks whose next repeat day has arrived. |
| `POST` | `/api/tasks` | Creates a task. Send `{"title": "...", "panel": "daily"}` or `"learning"`. Learning tasks can also include a `"topic"`, and any task can include `"repeat_days"` and a `"due_date"`. Replies with status 201 (Created). |
| `PATCH` | `/api/tasks/<id>` | Changes a task's `title`, `topic`, `repeat_days`, `due_date` or `done` status. Marking a task done records the time it was finished; marking it not done clears that time. |
| `DELETE` | `/api/tasks/<id>` | Deletes a task. Any Brain notes written about it are kept. Replies with status 204 (No Content). |

Here is what a task looks like:

```json
{
  "id": 3,
  "title": "Git rebase",
  "panel": "learning",
  "topic": "Git",
  "done": false,
  "created_at": "2026-11-21T10:30:00Z",
  "completed_at": null,
  "repeat_days": [0, 2, 4],
  "due_date": "2026-11-24",
  "subtasks": [
    { "id": 1, "title": "Research topic", "done": true },
    { "id": 2, "title": "Write introduction", "done": false }
  ]
}
```

`repeat_days` lists the days a task repeats on, numbered from 0 for Monday to 6 for Sunday. The example above repeats on Monday, Wednesday and Friday. An empty list `[]` means the task doesn't repeat. `due_date` is the day the task is planned for, written as year-month-day, or `null` if it has no date. `subtasks` lists the task's checklist steps in the order they were added.

### Subtasks (checklist steps)

Each of these replies with the whole updated parent task, including all of its steps, so the app can simply replace the task in its list.

| Method | Address | What it does |
|---|---|---|
| `POST` | `/api/tasks/<id>/subtasks` | Adds a step to a task. Send `{"title": "Write introduction"}` (up to 200 characters). Replies with status 201 (Created). |
| `PATCH` | `/api/subtasks/<id>` | Renames a step with `"title"` and/or ticks it off with `"done": true` (or unticks it with `false`). |
| `DELETE` | `/api/subtasks/<id>` | Removes a step. |

### Brain notes

| Method | Address | What it does |
|---|---|---|
| `GET` | `/api/brain` | Returns all notes grouped by topic, like `[{"topic": "Python", "notes": [...]}]`. |
| `POST` | `/api/brain` | Saves a note. Send `{"task_id": 3, "note": "..."}`. The note can't be empty and can be at most 300 characters. The topic is taken from the task, or set to "General" if the task has none. Replies with status 201 (Created). |
| `DELETE` | `/api/brain/<id>` | Deletes a note. Replies with status 204, or 404 (Not Found) if there's no such note. |

---

## 12. For developers: how it's built

**Backend:**
- Python with Flask, a small web framework
- Flask-SQLAlchemy to work with the database
- SQLite as the database itself
- Flask-CORS so the frontend is allowed to talk to it

**Frontend:**
- React for the user interface, run and built with Vite
- Tailwind CSS for styling
- Framer Motion for the animations
- canvas-confetti for the celebration
- lucide-react for the icons
- oxlint for checking the code

```
reverb/
├── backend/
│   ├── app.py            # the API: every address the frontend can call
│   ├── models.py         # the database tables: Task, Subtask and BrainNote
│   └── requirements.txt  # the Python packages to install
├── frontend/
│   ├── index.html
│   ├── vite.config.js    # passes /api requests on to the Flask backend
│   └── src/
│       ├── App.jsx           # the main component: holds tasks, notes, timer and theme
│       ├── api.js            # every call to the backend, in one place
│       ├── useFocusTimer.js  # the focus timer's logic
│       ├── storage.js        # saves small settings in the browser
│       ├── repeat.js         # labels for repeating tasks ("Mon, Wed, Fri", "Back tomorrow")
│       ├── dates.js          # date helpers for the calendar ("Today", "Tomorrow", "Tue, 24 Nov")
│       ├── topics.js         # picks the color for each topic badge
│       ├── index.css         # the dark and light color themes, plus animations
│       ├── components/       # the building blocks: sidebar, lists, task rows, checklists, repeat picker,
│       │                     # Spin Wheel, focus timer, "What did you learn?" window,
│       │                     # the cat, the sky, the summary cards and the calendar
│       └── pages/            # the Calendar, Brain, Settings and About pages
├── progress.md           # the build checklist
└── FEATURES.md           # this document
```

---

## 13. Running reverb on your own computer

You'll need Python 3 and Node.js installed. reverb runs as two parts at the same time, so open two terminal windows.

**In the first terminal, start the backend.** The first time only, create a virtual environment and install the Python packages:

```bash
cd reverb/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

After that, starting it again only takes this:

```bash
cd reverb/backend
source venv/bin/activate
python app.py
```

The backend is now running at `http://localhost:5000`. If you already have a different Python virtual environment active, run `deactivate` first.

**In the second terminal, start the frontend.** The first time only, install the packages:

```bash
cd reverb/frontend
npm install
```

Then start it:

```bash
cd reverb/frontend
npm run dev
```

Now open **http://localhost:5173** in your browser, and reverb is ready to use.
