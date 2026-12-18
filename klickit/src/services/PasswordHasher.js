// Turns a password into a SHA-256 hash, so real passwords are never stored
// (business rule: "passwords are hashed").
// Uses the browser's built-in crypto (also built into Node, so tests work).

const SALT = 'klickit:';

export class PasswordHasher {
  async hash(password) {
    const bytes = new TextEncoder().encode(SALT + password);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  async matches(password, storedHash) {
    return (await this.hash(password)) === storedHash;
  }
}
