// https://closestasteroid.com/x-connect — step 1 of connecting the site's X account (OAuth 2.0 with PKCE, confidential client).
// Sends the visitor to X's "Authorize app" page; X then comes back to /x-connect/callback.
import { CLIENT_ID, REDIRECT, SCOPES, CONNECT_KEY_SHA256 } from '../_x-client.js';
import { page, b64url, sha256, sign, same, closed } from './_page.js';

export async function onRequestGet({ request, env }) {
  // locked page: nothing happens (and X is never called) without the right key
  const key = new URL(request.url).searchParams.get('key') || '';
  if (!CONNECT_KEY_SHA256 || !key || !same(await sha256(key), CONNECT_KEY_SHA256)) return closed();
  if (!CLIENT_ID || !env.X_CLIENT_SECRET) return page('Pas encore prêt', '<p>Cette page n\'est pas encore configurée. Il faut que Claude ait reçu le « Client ID » de l\'appli X et que le « Client Secret » soit enregistré dans Cloudflare (voir le guide).</p>', 503);
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const state = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
  const url = 'https://x.com/i/oauth2/authorize?' + new URLSearchParams({ response_type: 'code', client_id: CLIENT_ID, redirect_uri: REDIRECT, scope: SCOPES, state, code_challenge: challenge, code_challenge_method: 'S256' });
  return new Response(null, { status: 302, headers: {
    Location: url, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer',
    'Set-Cookie': `xconnect=${state}.${verifier}.${await sign(state + '.' + verifier, env.X_CLIENT_SECRET)}; Path=/x-connect; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
  } });
}
