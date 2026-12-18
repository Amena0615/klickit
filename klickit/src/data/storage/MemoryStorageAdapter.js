// Same three methods as LocalStorageAdapter, but keeps data in memory.
// Used by unit tests (Node has no localStorage).

export class MemoryStorageAdapter {
  #data = new Map();

  getItem(key) {
    return this.#data.has(key) ? this.#data.get(key) : null;
  }

  setItem(key, value) {
    this.#data.set(key, String(value));
  }

  removeItem(key) {
    this.#data.delete(key);
  }

  keys() {
    return [...this.#data.keys()];
  }
}
