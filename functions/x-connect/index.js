// https://closestasteroid.com/x-connect — step 1 of connecting the site's X account (OAuth 2.0 with PKCE, confidential client).
// Sends the visitor to X's "Authorize app" page; X then comes back to /x-connect/callback.
import { CLIENT_ID, REDIRECT, SCOPES } from '../_x-client.js';
import { page, b64url } from './_page.js';

export async function onRequestGet({ env }) {
  if (!CLIENT_ID || !env.X_CLIENT_SECRET) return page('Pas encore prêt', '<p>Cette page n\'est pas encore configurée. Il faut que Claude ait reçu le « Client ID » de l\'appli X et que le « Client Secret » soit enregistré dans Cloudflare (voir le guide).</p>', 503);
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const state = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
  const url = 'https://x.com/i/oauth2/authorize?' + new URLSearchParams({ response_type: 'code', client_id: CLIENT_ID, redirect_uri: REDIRECT, scope: SCOPES, state, code_challenge: challenge, code_challenge_method: 'S256' });
  return new Response(null, { status: 302, headers: {
    Location: url, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex',
    'Set-Cookie': `xconnect=${state}.${verifier}; Path=/x-connect; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
  } });
}
