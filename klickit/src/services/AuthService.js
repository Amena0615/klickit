// Login, logout, register and sessions.
// Business rules covered here:
//  - passwords are hashed
//  - sessions expire (measured with the demo clock)
//  - providers can log in only after the admin approves them (FR-H1, FR-R1, FR-G1)

import { AppError, ErrorCode } from '../core/AppError.js';
import { Events } from '../core/events.js';
import { simulateNetwork } from '../core/network.js';

const SESSION_KEY = 'klickit.session';
const SESSION_HOURS = 8;

export const Roles = Object.freeze({
  TOURIST: 'tourist',
  HOTEL_MANAGER: 'hotel_manager',
  TRANSPORT_PROVIDER: 'transport_provider',
  TOUR_GUIDE: 'tour_guide',
  ADMIN: 'admin',
});

export class AuthService {
  #users;
  #storage;
  #clock;
  #hasher;
  #bus;

  constructor({ users, storage, clock, hasher, bus }) {
    this.#users = users;
    this.#storage = storage;
    this.#clock = clock;
    this.#hasher = hasher;
    this.#bus = bus;
  }

  async login(email, password) {
    await simulateNetwork();
    if (!email?.trim() || !password) {
      throw new AppError(ErrorCode.INVALID_INPUT, 'Please enter your email and password.');
    }
    const user = await this.#users.findByEmail(email);
    if (!user || !(await this.#hasher.matches(password, user.passwordHash))) {
      throw new AppError(ErrorCode.INVALID_INPUT, 'Email or password is wrong.');
    }
    if (user.status !== 'approved') {
      throw new AppError(ErrorCode.NOT_ALLOWED, 'Your account is waiting for admin approval.');
    }
    const session = {
      userId: user.id,
      name: user.name,
      role: user.role,
      expiresAt: this.#clock.now().getTime() + SESSION_HOURS * 60 * 60 * 1000,
    };
    this.#storage.setItem(SESSION_KEY, JSON.stringify(session));
    this.#bus?.publish(Events.USER_LOGGED_IN, { userId: user.id, role: user.role });
    return session;
  }

  logout() {
    const session = this.currentSession();
    this.#storage.removeItem(SESSION_KEY);
    if (session) this.#bus?.publish(Events.USER_LOGGED_OUT, { userId: session.userId });
  }

  /** The logged-in user's session, or null if nobody is logged in or it expired. */
  currentSession() {
    const saved = this.#storage.getItem(SESSION_KEY);
    if (!saved) return null;
    const session = JSON.parse(saved);
    if (this.#clock.now().getTime() > session.expiresAt) {
      this.#storage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  }

  /** FR-T1: a tourist signs up. Tourists don't need admin approval. */
  async registerTourist({ name, email, password, nationality, language }) {
    await simulateNetwork();
    if (!name?.trim() || !email?.includes('@') || !password || password.length < 6) {
      throw new AppError(
        ErrorCode.INVALID_INPUT,
        'Name, a valid email and a password of at least 6 characters are required.',
      );
    }
    if (await this.#users.findByEmail(email)) {
      throw new AppError(ErrorCode.CONFLICT, 'An account with this email already exists.');
    }
    const user = await this.#users.add({
      role: Roles.TOURIST,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: await this.#hasher.hash(password),
      status: 'approved',
      nationality: nationality ?? '',
      language: language ?? 'en',
    });
    this.#bus?.publish(Events.USER_REGISTERED, { userId: user.id, role: user.role });
    return user;
  }
}
