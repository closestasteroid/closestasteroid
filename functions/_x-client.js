// X (Twitter) app of closestasteroid.com, used by /x-connect (connect the X account once) and by scripts/x.mjs (daily post).
// CLIENT_ID is public information (it appears in the X sign-in address); it is NOT a secret.
// The app is a CONFIDENTIAL client ("Web App, Automated App or Bot"): every token request also needs the Client Secret,
// kept only in Cloudflare (Pages secret X_CLIENT_SECRET) and in GitHub (secret X_CLIENT_SECRET). Without it, nobody can
// turn a sign-in code into a token, so nobody can use this app (and its paid credits) even though CLIENT_ID is public.
// ACCOUNT is the only X account allowed to connect: anybody else's sign-in is refused and its token revoked,
// so nobody can use this app (and its paid credits) for another account.
export const CLIENT_ID = 'VVFYZ1lOUHJiSjFoYlBOenFmRWQ6MTpjaQ';
export const ACCOUNT = 'asteroidtoday';
export const REDIRECT = 'https://closestasteroid.com/x-connect/callback';
// The /x-connect page is LOCKED: it only works with ?key=<connect key>, a long random key that Claude gives Romain in the chat
// when he needs to (re)connect. Only its SHA-256 is stored here (useless without the key). Empty = page closed for everybody.
// Without the key the page stops before calling X at all, so a stranger cannot cost anything.
export const CONNECT_KEY_SHA256 = '2c9ea3bf5e4ecb04ae5bff60cc467bf287a1731a2808417c78c34d24f522923e';
export const SCOPES = 'tweet.read tweet.write users.read media.write offline.access';
export const basic = secret => 'Basic ' + btoa(CLIENT_ID + ':' + secret);
