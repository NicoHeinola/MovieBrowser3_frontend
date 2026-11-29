/**
 * The backend's limits for a user (`StoreUserRequest`, `UpdateUserRequest`, `RegisterRequest`). Change them together
 * with its `max:` rules.
 */
export const USER_REQUEST_LIMITS = {
  /** The most characters in a username. */
  username: 255,
} as const;
