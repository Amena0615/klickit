// The "composition root": the ONE place where every repository and service is
// created and wired together. Screens get what they need from here and never
// create services themselves.
//
// Kept as a function so tests can build their own copy with in-memory storage.

import { EventBus } from '../core/EventBus.js';
import { DemoClock } from '../core/DemoClock.js';
import { Events } from '../core/events.js';
import { Repository } from '../data/Repository.js';
import { UserRepository } from '../data/UserRepository.js';
import { PasswordHasher } from '../services/PasswordHasher.js';
import { AuthService } from '../services/AuthService.js';

// Every seed file in data/seed/ (without .json). Users is handled separately.
const COLLECTIONS = [
  'visa_registry',
  'hotels',
  'rooms',
  'vehicles',
  'routes',
  'guides',
  'sim_options',
  'country_rules',
  'bookings',
  'itineraries',
  'places',
  'notifications',
  'audit_log',
];

export function createAppContext({ storage, seedLoader, channel }) {
  const bus = new EventBus(channel);
  const clock = new DemoClock(storage, bus);

  const repos = { users: new UserRepository(storage, seedLoader) };
  for (const name of COLLECTIONS) {
    repos[name] = new Repository(name, storage, seedLoader);
  }

  const auth = new AuthService({
    users: repos.users,
    storage,
    clock,
    hasher: new PasswordHasher(),
    bus,
  });

  // TEAM: create your services here and add them to the object below, e.g.
  //   const transport = new TransportService({ routes: repos.routes, vehicles: repos.vehicles, clock, bus });

  function resetAllData() {
    Object.values(repos).forEach((repo) => repo.reset());
    auth.logout();
    clock.reset();
    bus.publish(Events.DATA_RESET);
  }

  return Object.freeze({ storage, bus, clock, repos, auth, resetAllData });
}
