// https://closestasteroid.com/x-connect/callback — step 2: X comes back here after "Authorize app".
// Swaps the one-time code for tokens, checks the account is the site's own, and shows the refresh token
// once, to paste into the GitHub secret X_REFRESH_TOKEN. Nothing is stored on the server.
import { CLIENT_ID, ACCOUNT, REDIRECT, CONNECT_KEY_SHA256, basic } from '../_x-client.js';
import { page, esc, sign, same, closed } from './_page.js';

const clear = { 'Set-Cookie': 'xconnect=; Path=/x-connect; HttpOnly; Secure; SameSite=Lax; Max-Age=0' };
const again = '<p>Pour recommencer, rouvre le lien d\'accès que Claude t\'a donné.</p>';

export async function onRequestGet({ request, env }) {
  if (!CONNECT_KEY_SHA256 || !CLIENT_ID || !env.X_CLIENT_SECRET) return closed();
  const authz = basic(env.X_CLIENT_SECRET);
  const q = new URL(request.url).searchParams;
  const cookie = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)xconnect=([^;]+)/);
  const [state, verifier, mac] = cookie ? cookie[1].split('.') : [];
  // the cookie must have been made by /x-connect itself (signed with the Client Secret), which only happens with the key:
  // otherwise stop here, before any call to X
  if (!state || !verifier || !mac || !same(mac, await sign(state + '.' + verifier, env.X_CLIENT_SECRET))) return closed();
  if (q.get('error')) return page('Connexion annulée', `<p>X a répondu : ${esc(q.get('error'))}. Rien n'a été changé.</p>${again}`, 400, clear);
  if (state !== q.get('state') || !q.get('code')) return page('Lien expiré', `<p>Cette page doit être ouverte juste après avoir cliqué sur « Authorize app » sur X, dans le même navigateur, en moins de 10 minutes.</p>${again}`, 400, clear);

  const tok = await fetch('https://api.x.com/2/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: authz },
    body: new URLSearchParams({ grant_type: 'authorization_code', code: q.get('code'), redirect_uri: REDIRECT, code_verifier: verifier, client_id: CLIENT_ID }) });
  const t = await tok.json().catch(() => ({}));
  if (!tok.ok || !t.refresh_token) return page('X a refusé la connexion', `<p>Réponse de X : ${esc(tok.status + ' ' + (t.error_description || t.error || ''))}</p>${again}`, 502, clear);

  const me = await fetch('https://api.x.com/2/users/me', { headers: { Authorization: 'Bearer ' + t.access_token } }).then(r => r.json()).catch(() => ({}));
  const username = me?.data?.username || '';
  if (username.toLowerCase() !== ACCOUNT.toLowerCase()) {
    // not the site's account: give the permission back at once
    await fetch('https://api.x.com/2/oauth2/revoke', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: authz }, body: new URLSearchParams({ token: t.refresh_token, token_type_hint: 'refresh_token', client_id: CLIENT_ID }) }).catch(() => {});
    return page('Mauvais compte X', `<p>Tu étais connecté sur X avec <b>@${esc(username || '?')}</b>, pas avec <b>@${esc(ACCOUNT)}</b>. L'autorisation a été annulée.</p><p>Sur x.com, passe sur le compte @${esc(ACCOUNT)}, puis recommence.</p>${again}`, 403, clear);
  }
  return page('Compte X connecté', `<p>Le compte <b>@${esc(username)}</b> est bien connecté au robot.</p>
<p><b>Dernière étape :</b> copie le code ci-dessous et colle-le dans GitHub, comme secret nommé <code>X_REFRESH_TOKEN</code> (Settings → Secrets and variables → Actions → New repository secret).</p>
<textarea id="t" readonly>${esc(t.refresh_token)}</textarea><button onclick="navigator.clipboard.writeText(document.getElementById('t').value).then(()=>this.textContent='Copié')">Copier le code</button>
<p class="warn">Ce code ne s'affiche qu'une fois : ne le partage avec personne et ferme cette page une fois collé dans GitHub. Il reste valable environ 6 mois s'il n'est pas utilisé ; le robot le renouvelle ensuite tout seul chaque jour.</p>`, 200, clear);
}
