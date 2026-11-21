# Progress

Completed items are ~~crossed out~~.

## Build Order

1. ~~Flask API + Task model + CRUD~~ (branch `step-1-flask-api`)
2. ~~React setup with one working panel~~ (branch `step-2-react-daily`)
3. Second panel (Learning) + topic tags
4. Mascot + moods
5. Spin the wheel
6. Focus timer + Brain page
7. Dark mode + polish
8. Deploy

## Setup

- ~~Git repo + `.gitignore` (`venv/`, `node_modules/`, `instance/`, `__pycache__/`, `.env`)~~
- ~~Private GitHub repo: https://github.com/Allenchongtham/reverb~~
- ~~Backend venv + `requirements.txt` (Flask, Flask-SQLAlchemy, Flask-CORS)~~
- ~~Frontend: React + Vite, Tailwind CSS, Nunito font, `/api` proxy to Flask~~

## Backend

### Data Models
- ~~**Task:** id, title, panel (`daily` | `learning`), topic (nullable), done, created_at, completed_at~~
- **BrainNote:** id, task_id, topic, note, created_at (step 6)

### API Endpoints
- ~~`GET /api/tasks?panel=` : list tasks~~
- ~~`POST /api/tasks` : create~~
- ~~`PATCH /api/tasks/<id>` : update / toggle done~~
- ~~`DELETE /api/tasks/<id>` : delete~~
- `GET /api/brain` : list notes grouped by topic (step 6)
- `POST /api/brain` : add note (step 6)

## Features

### Core (both panels)
- ~~Add, edit, delete tasks~~ (Daily panel; Learning panel in step 3)
- ~~Mark tasks done with strike-through animation~~ (Daily panel; Learning panel in step 3)
- ~~Filters: All / Active / Done~~ (Daily panel; Learning panel in step 3)
- ~~Data saved in SQLite via the API~~
- Dark/light mode toggle

### Layout
- Two panels side by side on desktop, tabs on mobile
- Mascot at the top, shared across both panels

### Mascot Mood
- Sleepy when nothing is done
- Happy when some are done
- Celebrating + confetti when all are done
- Large mascot with a friendly message when the list is empty

### Daily Panel: Spin the Wheel
- Spin button shows a wheel of active daily tasks
- Wheel spins and randomly picks one
- Mascot announces it in a speech bubble

### Learning Panel: Focus Timer + Teach the Mascot
- Topic tag on each learning task (stored by the API, UI in step 3)
- 25-minute focus timer with pause/reset
- "What did you learn?" prompt when the timer ends or the task is done
- Brain page: notes grouped by topic, newest first
