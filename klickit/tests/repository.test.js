import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSeedFromDisk } from './helpers.js';
import { Repository } from '../src/data/Repository.js';
import { MemoryStorageAdapter } from '../src/data/storage/MemoryStorageAdapter.js';
import { ErrorCode } from '../src/core/AppError.js';

function hotelsRepo(storage = new MemoryStorageAdapter()) {
  return new Repository('hotels', storage, loadSeedFromDisk);
}

test('loads the JSON seed file on first read', async () => {
  const hotels = await hotelsRepo().findAll();
  assert.equal(hotels.length, 3);
});

test('keeps changes in storage, so a new repository on the same storage sees them', async () => {
  const storage = new MemoryStorageAdapter();
  await hotelsRepo(storage).add({ name: 'New Hotel', city: 'Karachi' });
  const hotels = await hotelsRepo(storage).findAll();
  assert.equal(hotels.length, 4);
  assert.ok(hotels.some((hotel) => hotel.name === 'New Hotel'));
});

test('add gives the record an id', async () => {
  const added = await hotelsRepo().add({ name: 'No Id Hotel' });
  assert.ok(added.id);
});

test('adding a duplicate id is a CONFLICT', async () => {
  await assert.rejects(hotelsRepo().add({ id: 'hotel-1', name: 'Copy' }), { code: ErrorCode.CONFLICT });
});

test('update changes only the given fields', async () => {
  const repo = hotelsRepo();
  const updated = await repo.update('hotel-1', { name: 'Renamed' });
  assert.equal(updated.name, 'Renamed');
  assert.equal(updated.city, 'Lahore');
});

test('updating or removing a missing id is NOT_FOUND', async () => {
  const repo = hotelsRepo();
  await assert.rejects(repo.update('nope', {}), { code: ErrorCode.NOT_FOUND });
  await assert.rejects(repo.remove('nope'), { code: ErrorCode.NOT_FOUND });
});

test('returned objects are copies, so editing them does not change stored data', async () => {
  const repo = hotelsRepo();
  const hotel = await repo.findById('hotel-1');
  hotel.name = 'Changed outside';
  assert.equal((await repo.findById('hotel-1')).name, 'Mall Road Residency');
});

test('reset goes back to the seed data', async () => {
  const repo = hotelsRepo();
  await repo.remove('hotel-1');
  repo.reset();
  assert.equal((await repo.findAll()).length, 3);
});
