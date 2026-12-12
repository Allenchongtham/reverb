// All the calls to the Flask API live in this one file,
// so components don't need to know URLs or fetch details.

import { demoRequest } from './demoServer'

// Shared helper: sends a request and returns the JSON (or throws on error).
async function flaskRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!response.ok) {
    // Our Flask API sends errors as {"error": "..."}
    const data = await response.json().catch(() => ({}))
    throw new Error(data.error || `Request failed (${response.status})`)
  }
  // 204 "No Content" (after a delete) has no body to read
  return response.status === 204 ? null : response.json()
}

// The live demo has no Flask, so there a pretend server in the browser answers
// instead. MODE is 'demo' only when Vite runs with "--mode demo" (see package.json).
const request = import.meta.env.MODE === 'demo' ? demoRequest : flaskRequest

// Get all tasks, or only one panel's tasks if `panel` is given
export function getTasks(panel) {
  return request(panel ? `/api/tasks?panel=${panel}` : '/api/tasks')
}

export function createTask(task) {
  return request('/api/tasks', { method: 'POST', body: JSON.stringify(task) })
}

export function updateTask(id, changes) {
  return request(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(changes) })
}

export function deleteTask(id) {
  return request(`/api/tasks/${id}`, { method: 'DELETE' })
}

// Brain notes, grouped by topic: [{ topic: "Python", notes: [...] }, ...]
export function getBrain() {
  return request('/api/brain')
}

export function addBrainNote(taskId, note) {
  return request('/api/brain', { method: 'POST', body: JSON.stringify({ task_id: taskId, note }) })
}

export function deleteBrainNote(id) {
  return request(`/api/brain/${id}`, { method: 'DELETE' })
}

// Subtasks (checklist steps). Each call returns the whole updated parent task.
export function addSubtask(taskId, title) {
  return request(`/api/tasks/${taskId}/subtasks`, { method: 'POST', body: JSON.stringify({ title }) })
}

export function updateSubtask(id, changes) {
  return request(`/api/subtasks/${id}`, { method: 'PATCH', body: JSON.stringify(changes) })
}

export function deleteSubtask(id) {
  return request(`/api/subtasks/${id}`, { method: 'DELETE' })
}
