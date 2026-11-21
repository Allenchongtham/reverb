// Small helpers for the browser's localStorage (a key-value store that
// survives page reloads). try/catch because some browsers block it, e.g. in
// private mode; then we just use the fallback and nothing is remembered.

export function loadText(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

export function saveText(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // ignore: the value just won't be remembered after a reload
  }
}
