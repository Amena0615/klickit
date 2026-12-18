// Shared frame for every portal page: role guard, header, logout,
// demo clock and a live feed of events coming from other tabs.
//
// Each portal page sets <body data-role="..."> and loads this file.
// Your own portal code goes in its own file and draws inside <main id="portal-content">.

import { app } from '../app/app.js';
import { Events } from '../core/events.js';
import { guardPortal } from './roleGuard.js';
import { Roles } from '../services/AuthService.js';

const session = guardPortal(app.auth, document.body.dataset.role);

if (session) {
  document.querySelector('#user-name').textContent = session.name;
  document.querySelector('#logout').addEventListener('click', () => {
    app.auth.logout();
    window.location.assign('../index.html');
  });

  const clockLabel = document.querySelector('#demo-clock');
  const showClock = () => {
    clockLabel.textContent = app.clock.now().toDateString();
  };
  showClock();
  app.bus.subscribe(Events.CLOCK_ADVANCED, showClock);

  // Live feed: proves the event bus works across tabs.
  const feed = document.querySelector('#event-feed');
  app.bus.subscribe('*', ({ type }) => {
    const item = document.createElement('li');
    item.textContent = `${new Date().toLocaleTimeString()} — ${type}`;
    feed.prepend(item);
  });

  app.bus.subscribe(Events.DATA_RESET, () => window.location.assign('../index.html'));

  if (session.role === Roles.ADMIN) {
    document.querySelector('#demo-controls').hidden = false;
    document.querySelector('#advance-day').addEventListener('click', () => app.clock.advance(1));
    document.querySelector('#reset-clock').addEventListener('click', () => app.clock.reset());
    document.querySelector('#reset-data').addEventListener('click', () => {
      if (window.confirm('Reset all demo data back to the seed files?')) app.resetAllData();
    });
  }
}
