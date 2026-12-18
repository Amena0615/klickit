// Shared setup for unit tests (run with: node --test tests/)

import { readFile } from 'node:fs/promises';
import { setLatency } from '../src/core/network.js';
import { MemoryStorageAdapter } from '../src/data/storage/MemoryStorageAdapter.js';
import { createAppContext } from '../src/app/createAppContext.js';

setLatency(0); // no fake network delay in tests

/** Reads data/seed/<name>.json from disk (Node has no fetch for local files). */
export async function loadSeedFromDisk(name) {
  const url = new URL(`../data/seed/${name}.json`, import.meta.url);
  return JSON.parse(await readFile(url, 'utf8'));
}

/** A fresh app with empty in-memory storage and no cross-tab channel. */
export function createTestApp() {
  return createAppContext({
    storage: new MemoryStorageAdapter(),
    seedLoader: loadSeedFromDisk,
    channel: null,
  });
}
