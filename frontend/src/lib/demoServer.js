// A pretend Flask server for the live demo. It only runs in demo mode
// (npm run build:demo). The normal app never uses this file.
//
// The live demo has no backend, so this answers the same requests that Flask
// does, but keeps the data in the visitor's own browser (localStorage).
// Everyone who opens the demo gets their own private copy.
//
// The rules here copy backend/tasks.py, subtasks.py and brain.py. If you change
// how one of those works, change it here too.

import { addDays, toISODate, todayISO, weekdayOfISO } from './dates'
import { loadText, saveText } from './storage'

const STORAGE_KEY = 'demoData'

// The whole "database": { nextId, tasks, notes }. Newest items come first.
let data = null

// ---------- Loading and saving ----------

function loadData() {
  try {
    const saved = JSON.parse(loadText(STORAGE_KEY, 'null'))
    if (saved) return saved
  } catch {
    // the saved text was damaged: start again with the sample data
  }
  return sampleData()
}

// What a first-time visitor sees, so the app doesn't look empty
function sampleData() {
  const now = new Date().toISOString()
  const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
  const task = (id, panel, title, extra = {}) => ({
    id,
    title,
    panel,
    topic: null,
    done: false,
    created_at: now,
    completed_at: null,
    repeat_days: [],
    due_date: null,
    subtasks: [],
    ...extra, // anything given here replaces the defaults above
  })

  return {
    nextId: 100, // new items count up from here, so they never clash with the samples
    tasks: [
      task(1, 'daily', 'Go for a short walk', { repeat_days: [0, 1, 2, 3, 4, 5, 6] }),
      task(2, 'daily', 'Water the plants'),
      task(3, 'daily', 'Plan dinner'),
      task(4, 'daily', 'Make the bed', { done: true, completed_at: now }),
      task(5, 'daily', 'Buy a birthday card', { due_date: addDays(todayISO(), 1) }),
      task(6, 'learning', 'Build a small React app', {
        topic: 'React',
        subtasks: [
          { id: 20, title: 'Sketch the screens', done: true },
          { id: 21, title: 'Write the first component', done: false },
          { id: 22, title: 'Add some state', done: false },
        ],
      }),
      task(7, 'learning', 'Practise list comprehensions', { topic: 'Python' }),
      task(8, 'learning', 'Read about branches', { topic: 'Git', due_date: addDays(todayISO(), 3) }),
    ],
    notes: [
      { id: 30, task_id: null, topic: 'React', note: 'Changing state makes the component draw again', created_at: daysAgo(1) },
      { id: 31, task_id: null, topic: 'Python', note: 'A decorator is a function that wraps another function', created_at: daysAgo(2) },
      { id: 32, task_id: null, topic: 'React', note: 'Lists need a key so React can tell the items apart', created_at: daysAgo(4) },
    ],
  }
}

// ---------- Small helpers ----------

// Trim a title or note, and check that it isn't empty or too long
function cleanText(text, name, maxLength) {
  const clean = (text || '').trim()
  if (!clean) throw new Error(`${name} is required`)
  if (clean.length > maxLength) throw new Error(`${name} must be ${maxLength} characters or less`)
  return clean
}

// Trim a topic and check its length. null = no topic.
function cleanTopic(text) {
  const clean = (text || '').trim()
  if (clean.length > 50) throw new Error('topic must be 50 characters or less')
  return clean || null
}

// Return the item, or stop with an error if it doesn't exist (like Flask's 404)
function mustExist(item, name) {
  if (!item) throw new Error(`${name} not found`)
  return item
}

const findTask = (id) => mustExist(data.tasks.find((t) => t.id === id), 'task')

// The task that contains this checklist step
const findParent = (stepId) => mustExist(data.tasks.find((t) => t.subtasks.some((s) => s.id === stepId)), 'subtask')

// A finished repeating task becomes unfinished on its next repeat day
function bringBackRepeatingTasks() {
  const today = todayISO()
  for (const task of data.tasks) {
    if (!task.done || task.repeat_days.length === 0) continue
    const finishedOn = toISODate(new Date(task.completed_at))
    // Was there a repeat day after it was finished, up to and including today?
    for (let i = 1; i <= 7; i++) {
      const day = addDays(finishedOn, i)
      if (day > today) break
      if (task.repeat_days.includes(weekdayOfISO(day))) {
        task.done = false
        task.completed_at = null
        task.subtasks.forEach((s) => (s.done = false)) // its checklist starts fresh too
        break
      }
    }
  }
}

// ---------- Routes ----------
// Each one is "METHOD /address". `id` is the number in the address, `body` is
// the JSON that was sent. What they return is what Flask would have answered.

const routes = {
  'GET /api/tasks': () => {
    bringBackRepeatingTasks()
    return data.tasks
  },

  'POST /api/tasks': (id, body) => {
    const task = {
      id: data.nextId++,
      title: cleanText(body.title, 'title', 200),
      panel: body.panel,
      topic: body.panel === 'learning' ? cleanTopic(body.topic) : null,
      done: false,
      created_at: new Date().toISOString(),
      completed_at: null,
      repeat_days: body.repeat_days || [],
      due_date: body.due_date || null,
      subtasks: [],
    }
    data.tasks.unshift(task) // unshift = add to the front
    return task
  },

  'PATCH /api/tasks/:id': (id, body) => {
    const task = findTask(id)
    if ('title' in body) task.title = cleanText(body.title, 'title', 200)
    if ('topic' in body && task.panel === 'learning') task.topic = cleanTopic(body.topic)
    if ('repeat_days' in body) task.repeat_days = [...(body.repeat_days || [])].sort()
    if ('due_date' in body) task.due_date = body.due_date || null
    if ('done' in body) {
      task.done = body.done
      task.completed_at = task.done ? new Date().toISOString() : null
      // A snoozed repeating task was only moved once: now it follows its repeat days again
      if (task.done && task.repeat_days.length > 0) task.due_date = null
    }
    return task
  },

  'DELETE /api/tasks/:id': (id) => {
    findTask(id)
    data.tasks = data.tasks.filter((t) => t.id !== id)
    // Keep the task's Brain notes, just unlink them
    data.notes.forEach((n) => {
      if (n.task_id === id) n.task_id = null
    })
    return null
  },

  'POST /api/tasks/:id/subtasks': (id, body) => {
    const task = findTask(id)
    task.subtasks.push({ id: data.nextId++, title: cleanText(body.title, 'title', 200), done: false })
    return task
  },

  'PATCH /api/subtasks/:id': (id, body) => {
    const task = findParent(id)
    const step = task.subtasks.find((s) => s.id === id)
    if ('title' in body) step.title = cleanText(body.title, 'title', 200)
    if ('done' in body) step.done = body.done
    return task
  },

  'DELETE /api/subtasks/:id': (id) => {
    const task = findParent(id)
    task.subtasks = task.subtasks.filter((s) => s.id !== id)
    return task
  },

  // Notes grouped by topic: [{ topic: 'Python', notes: [...] }, ...]
  'GET /api/brain': () => {
    const groups = []
    for (const note of data.notes) {
      const group = groups.find((g) => g.topic === note.topic)
      if (group) group.notes.push(note)
      else groups.push({ topic: note.topic, notes: [note] })
    }
    return groups
  },

  'POST /api/brain': (id, body) => {
    const note = {
      id: data.nextId++,
      task_id: body.task_id,
      topic: findTask(body.task_id).topic || 'General',
      note: cleanText(body.note, 'note', 300),
      created_at: new Date().toISOString(),
    }
    data.notes.unshift(note)
    return note
  },

  'DELETE /api/brain/:id': (id) => {
    data.notes = data.notes.filter((n) => n.id !== id)
    return null
  },
}

// Used in place of the real request() in api.js. It's async because the real
// one is, so the rest of the app can't tell the difference.
export async function demoRequest(url, options = {}) {
  data ??= loadData() // load once, on the first request

  // "/api/tasks/7" -> the route "/api/tasks/:id" and the id 7
  const id = Number(url.match(/\d+/)?.[0])
  const route = routes[`${options.method || 'GET'} ${url.replace(/\d+/, ':id')}`]
  if (!route) throw new Error(`The demo has no answer for ${url}`)

  const result = route(id, JSON.parse(options.body || '{}'))
  saveText(STORAGE_KEY, JSON.stringify(data))
  // Send back a copy, so the app can't change our "database" by accident
  return structuredClone(result)
}
