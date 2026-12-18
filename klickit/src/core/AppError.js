// One error type for the whole app, so every screen can show errors the same way.
// The four codes are the "realistic errors" the brief asks for.

export const ErrorCode = Object.freeze({
  INVALID_INPUT: 'INVALID_INPUT', // the user typed something wrong
  NOT_ALLOWED: 'NOT_ALLOWED',     // the user is not allowed to do this
  NOT_FOUND: 'NOT_FOUND',         // the thing asked for does not exist
  CONFLICT: 'CONFLICT',           // it clashes with existing data (e.g. email already used)
});

export class AppError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'AppError';
    this.code = code;
  }
}
