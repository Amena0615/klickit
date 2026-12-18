// Names of every event that travels on the EventBus.
// Add new names here instead of typing strings by hand, so a typo can't break things.

export const Events = Object.freeze({
  CLOCK_ADVANCED: 'clock.advanced',
  DATA_RESET: 'data.reset',
  USER_LOGGED_IN: 'user.loggedIn',
  USER_LOGGED_OUT: 'user.loggedOut',
  USER_REGISTERED: 'user.registered',
  PROVIDER_STATUS_CHANGED: 'provider.statusChanged',
  VISA_UPDATED: 'visa.updated',
  BOOKING_CREATED: 'booking.created',
  BOOKING_CHANGED: 'booking.changed',
  BOOKING_CANCELLED: 'booking.cancelled',
  LISTING_CHANGED: 'listing.changed',
  NOTIFICATION_ADDED: 'notification.added',
});
