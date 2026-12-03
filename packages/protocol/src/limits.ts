export const LIMITS = {
  messageMax: 500,
  nickMax: 40,
  roomMax: 64,
  history: 50,
  authTimeoutMs: 5000,
  rateWindowMs: 5000,
  rateMax: 5,
  tokenMaxTtlS: 300,
  refreshLeadS: 60,
} as const;

export const CLOSE = {
  authFailed: 4001,
  tokenExpired: 4002,
  identityChanged: 4003,
  authTimeout: 4004,
  wrongRoom: 4005,
} as const;
