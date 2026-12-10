// Writes one small page per diary entry (diary/<id>.html) so that sowantoo.github.io/diary/<id>
// has its own link preview (title + start of the text). People are sent on to the real diary page.
// Only what anyone can already read is used (hidden parts stay hidden). Run by .github/workflows/diary-previews.yml.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';

const SB = 'https://pauevgilcdmjiksygqlp.supabase.co';
const KEY = 'sb_publishable_MNWBtA3RsnUigNiv-ekYdw_BfXH0QHP';
const SITE = 'https://sowantoo.github.io';
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const r = await fetch(`${SB}/rest/v1/rpc/diary_feed`, {
  method: 'POST',
  headers: { apikey: KEY, authorization: `Bearer ${KEY}`, 'content-type': 'application/json' },
  body: JSON.stringify({ p_author: null, p_dow: null, p_title: null, p_client: null }),
});
if (!r.ok) { console.error('diary_feed', r.status); process.exit(1); }
const rows = await r.json();
if (!Array.isArray(rows)) { console.error('unexpected answer'); process.exit(1); }

mkdirSync('diary', { recursive: true });
const keep = new Set();
for (const row of rows) {
  const file = `${row.id}.html`; keep.add(file);
  const title = row.title || 'diary';
  // line breaks are kept; the messenger cuts the text to its own box, so only a generous limit here
  const body = String(row.body || '').replace(/█+/g, '···').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
  const desc = body ? (body.length > 300 ? body.slice(0, 300).trimEnd() + '…' : body) : 'diary';
  // the entry's first photo if it has one; otherwise no picture at all (text only)
  const ph = (row.photos || []).find(x => x.public_path);
  const image = ph ? `${SB}/storage/v1/object/public/diary-public/${ph.public_path.split('/').map(encodeURIComponent).join('/')}` : '';
  const url = `${SITE}/diary/${row.id}`, to = `/?p=${encodeURIComponent(`diary.html#d-${row.id}`)}`;
  writeFileSync(`diary/${file}`, `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}"><meta property="og:type" content="article"><meta property="og:site_name" content="welcome">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">${image ? `<meta property="og:image" content="${esc(image)}">` : ''}
<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}">${image ? `<meta name="twitter:image" content="${esc(image)}">` : ''}
<meta name="theme-color" content="#000000"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><style>html{background:#000}</style></head>
<body><script>location.replace(${JSON.stringify(to)})</script><noscript><a href="${to}">${esc(title)}</a></noscript></body></html>
`);
}
// entries that no longer exist
for (const f of readdirSync('diary')) if (/^\d+\.html$/.test(f) && !keep.has(f)) rmSync(`diary/${f}`);
console.log(`${keep.size} entries`);
