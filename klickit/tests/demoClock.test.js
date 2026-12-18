import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DemoClock } from '../src/core/DemoClock.js';
import { EventBus } from '../src/core/EventBus.js';
import { MemoryStorageAdapter } from '../src/data/storage/MemoryStorageAdapter.js';

const DAY_MS = 24 * 60 * 60 * 1000;

test('advance moves the clock forward by whole days', () => {
  const clock = new DemoClock(new MemoryStorageAdapter());
  const before = clock.now().getTime();
  clock.advance(3);
  const moved = clock.now().getTime() - before;
  assert.ok(Math.abs(moved - 3 * DAY_MS) < 1000);
});

test('two clocks on the same storage agree (like two tabs)', () => {
  const storage = new MemoryStorageAdapter();
  new DemoClock(storage).advance(5);
  const other = new DemoClock(storage);
  assert.ok(other.now().getTime() - Date.now() > 4.9 * DAY_MS);
});

test('advance publishes CLOCK_ADVANCED', () => {
  const bus = new EventBus(null);
  let published = false;
  bus.subscribe('clock.advanced', () => { published = true; });
  new DemoClock(new MemoryStorageAdapter(), bus).advance(1);
  assert.equal(published, true);
});

test('reset brings the clock back to real time', () => {
  const clock = new DemoClock(new MemoryStorageAdapter());
  clock.advance(10);
  clock.reset();
  assert.ok(Math.abs(clock.now().getTime() - Date.now()) < 1000);
});
