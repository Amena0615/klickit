// PATTERN: Observer (behavioural)
//
// Problem: when a booking is made in the Tourist portal, the Hotel Manager portal
// (maybe open in another tab) must update without a refresh. The booking code
// should not need to know who is listening.
//
// How: parts of the app "subscribe" to an event name. Anyone can "publish" an event.
// Events are also sent through a BroadcastChannel, which the browser delivers to every
// other open tab of the same site. That is how one tab updates another.

export class EventBus {
  #handlers = new Map(); // event name -> Set of handler functions
  #channel;

  /**
   * @param {BroadcastChannel|null} channel  pass null in tests (no other tabs there)
   */
  constructor(channel = EventBus.#defaultChannel()) {
    this.#channel = channel;
    if (this.#channel) {
      this.#channel.onmessage = (message) => {
        const { type, payload } = message.data;
        this.#deliver(type, payload);
      };
    }
  }

  static #defaultChannel() {
    return typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('klickit');
  }

  /**
   * Listen for one event name, or '*' for every event.
   * Returns a function that stops listening.
   */
  subscribe(type, handler) {
    if (!this.#handlers.has(type)) this.#handlers.set(type, new Set());
    this.#handlers.get(type).add(handler);
    return () => this.#handlers.get(type)?.delete(handler);
  }

  /** Tell this tab and every other open tab that something happened. */
  publish(type, payload = {}) {
    this.#deliver(type, payload);
    this.#channel?.postMessage({ type, payload });
  }

  close() {
    this.#channel?.close();
  }

  #deliver(type, payload) {
    this.#handlers.get(type)?.forEach((handler) => handler(payload));
    this.#handlers.get('*')?.forEach((handler) => handler({ type, payload }));
  }
}
