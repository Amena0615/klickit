// The app used by the real pages in the browser.
// Pages do:  import { app } from '../src/app/app.js';

import { createAppContext } from './createAppContext.js';
import { LocalStorageAdapter } from '../data/storage/LocalStorageAdapter.js';
import { loadSeedFromWeb } from '../data/seedLoader.js';

export const app = createAppContext({
  storage: new LocalStorageAdapter(),
  seedLoader: loadSeedFromWeb,
  channel: typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('klickit'),
});
