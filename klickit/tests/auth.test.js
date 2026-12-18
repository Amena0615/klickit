import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTestApp } from './helpers.js';
import { ErrorCode } from '../src/core/AppError.js';
import { Roles } from '../src/services/AuthService.js';
import { checkAccess } from '../src/ui/roleGuard.js';

test('an approved user can log in and gets their role', async () => {
  const app = createTestApp();
  const session = await app.auth.login('admin@klickit.pk', 'admin123');
  assert.equal(session.role, Roles.ADMIN);
  assert.equal(app.auth.currentSession().userId, 'u-admin-1');
});

test('email is matched without caring about capitals or spaces', async () => {
  const app = createTestApp();
  const session = await app.auth.login('  Tourist@Klickit.PK ', 'tourist123');
  assert.equal(session.role, Roles.TOURIST);
});

test('a wrong password is rejected', async () => {
  const app = createTestApp();
  await assert.rejects(app.auth.login('admin@klickit.pk', 'wrong'), { code: ErrorCode.INVALID_INPUT });
});

test('a provider waiting for approval cannot log in', async () => {
  const app = createTestApp();
  await assert.rejects(app.auth.login('pending.hotel@klickit.pk', 'hotel123'), { code: ErrorCode.NOT_ALLOWED });
});

test('passwords are stored hashed, never as plain text', async () => {
  const app = createTestApp();
  await app.auth.registerTourist({ name: 'Ali', email: 'ali@test.com', password: 'secret12' });
  const user = await app.repos.users.findByEmail('ali@test.com');
  assert.notEqual(user.passwordHash, 'secret12');
  assert.equal(user.passwordHash.length, 64);
});

test('registering with an email already in use is a CONFLICT', async () => {
  const app = createTestApp();
  await assert.rejects(
    app.auth.registerTourist({ name: 'Copy', email: 'tourist@klickit.pk', password: 'secret12' }),
    { code: ErrorCode.CONFLICT },
  );
});

test('the session expires when the demo clock moves past 8 hours', async () => {
  const app = createTestApp();
  await app.auth.login('admin@klickit.pk', 'admin123');
  app.clock.advance(1);
  assert.equal(app.auth.currentSession(), null);
});

test('logout clears the session', async () => {
  const app = createTestApp();
  await app.auth.login('admin@klickit.pk', 'admin123');
  app.auth.logout();
  assert.equal(app.auth.currentSession(), null);
});

test('role guard: right role is allowed, wrong role is sent to its own portal', () => {
  assert.deepEqual(checkAccess({ role: Roles.ADMIN }, Roles.ADMIN), { allowed: true, redirectTo: null });
  assert.deepEqual(checkAccess({ role: Roles.TOURIST }, Roles.ADMIN), {
    allowed: false,
    redirectTo: 'portals/tourist.html',
  });
  assert.deepEqual(checkAccess(null, Roles.ADMIN), { allowed: false, redirectTo: 'index.html' });
});
