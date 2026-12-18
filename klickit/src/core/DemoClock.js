// The app's own clock. The brief says every time-based rule (deadlines, reminders,
// expiries) must use a demo clock that can be moved forward.
//
// RULE FOR THE TEAM: never use `new Date()` for "today" in services.
// Always use `clock.now()`. Then in the video you can press "advance 1 day"
// and show a visa expiring or a reminder appearing.
//
// The offset is kept in storage, so every open tab sees the same "today".

import { Events } from './events.js';

const OFFSET_KEY = 'klickit.clock.offsetMs';
const DAY_MS = 24 * 60 * 60 * 1000;

export class DemoClock {
  #storage;
  #bus;

  constructor(storage, bus = null) {
    this.#storage = storage;
    this.#bus = bus;
  }

  now() {
    return new Date(Date.now() + this.#offset());
  }

  advance(days = 1) {
    this.#storage.setItem(OFFSET_KEY, String(this.#offset() + days * DAY_MS));
    this.#bus?.publish(Events.CLOCK_ADVANCED, { now: this.now().toISOString() });
  }

  reset() {
    this.#storage.removeItem(OFFSET_KEY);
    this.#bus?.publish(Events.CLOCK_ADVANCED, { now: this.now().toISOString() });
  }

  #offset() {
    return Number(this.#storage.getItem(OFFSET_KEY) ?? 0);
  }
}
