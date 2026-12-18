// Wraps the browser's localStorage behind three small methods.
// Repositories only know these three methods, so we can swap in
// MemoryStorageAdapter for tests, or IndexedDB / a real server later.

export class LocalStorageAdapter {
  getItem(key) {
    return window.localStorage.getItem(key);
  }

  setItem(key, value) {
    window.localStorage.setItem(key, value);
  }

  removeItem(key) {
    window.localStorage.removeItem(key);
  }

  keys() {
    return Object.keys(window.localStorage);
  }
}
