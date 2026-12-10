// small helpers shared by /x-connect and /x-connect/callback (files starting with _ are not pages)
export const b64url = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export { esc };
export const page = (title, body, status = 200, extra = {}) => new Response(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title>
<style>body{font:16px/1.6 system-ui,sans-serif;background:#05070d;color:#e8edf5;max-width:640px;margin:40px auto;padding:0 20px}h1{font-size:22px}textarea{width:100%;height:90px;font:14px monospace;background:#111827;color:#e8edf5;border:1px solid #334155;border-radius:8px;padding:10px}button{margin-top:10px;font-size:16px;padding:10px 18px;border-radius:8px;border:0;background:#6366f1;color:#fff;cursor:pointer}.warn{color:#fbbf24}</style></head>
<body><h1>${esc(title)}</h1>${body}</body></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY', 'Content-Security-Policy': "frame-ancestors 'none'", ...extra } });
