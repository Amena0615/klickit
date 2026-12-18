// Screen logic for index.html (the login page).
// It only talks to app.auth (a service). It never touches storage.

import { app } from '../app/app.js';
import { ROLE_HOME } from './roleGuard.js';

const form = document.querySelector('#login-form');
const errorBox = document.querySelector('#login-error');
const button = form.querySelector('button[type="submit"]');

const existing = app.auth.currentSession();
if (existing) window.location.replace(ROLE_HOME[existing.role]);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.hidden = true;
  button.disabled = true;
  button.textContent = 'Signing in…';
  try {
    const session = await app.auth.login(form.email.value, form.password.value);
    window.location.assign(ROLE_HOME[session.role]);
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.hidden = false;
  } finally {
    button.disabled = false;
    button.textContent = 'Sign in';
  }
});

// Clicking a demo account fills the form.
document.querySelectorAll('[data-demo-email]').forEach((row) => {
  row.addEventListener('click', () => {
    form.email.value = row.dataset.demoEmail;
    form.password.value = row.dataset.demoPassword;
  });
});
