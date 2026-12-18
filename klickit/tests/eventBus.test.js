import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/EventBus.js';

test('a subscriber receives the payload of a published event', () => {
  const bus = new EventBus(null);
  let received = null;
  bus.subscribe('booking.created', (payload) => { received = payload; });
  bus.publish('booking.created', { id: 'b1' });
  assert.deepEqual(received, { id: 'b1' });
});

test('subscribers of other events are not called', () => {
  const bus = new EventBus(null);
  let called = false;
  bus.subscribe('visa.updated', () => { called = true; });
  bus.publish('booking.created', {});
  assert.equal(called, false);
});

test('unsubscribe stops further calls', () => {
  const bus = new EventBus(null);
  let count = 0;
  const stop = bus.subscribe('x', () => { count += 1; });
  bus.publish('x');
  stop();
  bus.publish('x');
  assert.equal(count, 1);
});

test("'*' receives every event with its type", () => {
  const bus = new EventBus(null);
  const seen = [];
  bus.subscribe('*', ({ type }) => seen.push(type));
  bus.publish('a');
  bus.publish('b');
  assert.deepEqual(seen, ['a', 'b']);
});

test('events also go out on the cross-tab channel', () => {
  const sent = [];
  const fakeChannel = { postMessage: (message) => sent.push(message), close() {} };
  const bus = new EventBus(fakeChannel);
  bus.publish('clock.advanced', { now: 'x' });
  assert.deepEqual(sent, [{ type: 'clock.advanced', payload: { now: 'x' } }]);
});

test('a message arriving from another tab reaches local subscribers', () => {
  const fakeChannel = { postMessage() {}, close() {} };
  const bus = new EventBus(fakeChannel);
  let received = null;
  bus.subscribe('provider.statusChanged', (payload) => { received = payload; });
  fakeChannel.onmessage({ data: { type: 'provider.statusChanged', payload: { id: 'u1' } } });
  assert.deepEqual(received, { id: 'u1' });
});
