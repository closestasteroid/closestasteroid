// X (Twitter) app of closestasteroid.com, used by /x-connect (connect the X account once) and by scripts/x.mjs (daily post).
// CLIENT_ID is public information (it appears in the X sign-in address); it is NOT a secret.
// ACCOUNT is the only X account allowed to connect: anybody else's sign-in is refused and its token revoked,
// so nobody can use this app (and its paid credits) for another account.
export const CLIENT_ID = '';
export const ACCOUNT = 'closestasteroid';
export const REDIRECT = 'https://closestasteroid.com/x-connect/callback';
export const SCOPES = 'tweet.read tweet.write users.read media.write offline.access';
