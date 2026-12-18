// Role guard: each portal page checks who is logged in before showing anything
// (business rule: "every page checks the role").

import { Roles } from '../services/AuthService.js';

// Where each role lands after login (paths from the project root).
export const ROLE_HOME = Object.freeze({
  [Roles.TOURIST]: 'portals/tourist.html',
  [Roles.HOTEL_MANAGER]: 'portals/hotel.html',
  [Roles.TRANSPORT_PROVIDER]: 'portals/transport.html',
  [Roles.TOUR_GUIDE]: 'portals/guide.html',
  [Roles.ADMIN]: 'portals/admin.html',
});

/**
 * Pure decision, no browser needed, so it can be unit tested.
 * @returns {{allowed: boolean, redirectTo: string|null}} redirectTo is from the project root
 */
export function checkAccess(session, requiredRole) {
  if (!session) return { allowed: false, redirectTo: 'index.html' };
  if (session.role !== requiredRole) return { allowed: false, redirectTo: ROLE_HOME[session.role] };
  return { allowed: true, redirectTo: null };
}

/** Used by pages inside portals/. Sends the user away if they don't belong here. */
export function guardPortal(auth, requiredRole) {
  const session = auth.currentSession();
  const { allowed, redirectTo } = checkAccess(session, requiredRole);
  if (!allowed) {
    window.location.replace(`../${redirectTo}`);
    return null;
  }
  return session;
}
