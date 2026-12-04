// Collects posts from the blogs into one JSON list for the WRITING page.
// Public, read-only, cached for 30 minutes.
const SOURCES = [
  { key: "naver", name: "NAVER", home: "https://blog.naver.com/want8oo", rss: "https://rss.blog.naver.com/want8oo.xml" },
  { key: "tistory", name: "TISTORY", home: "https://yatta.tistory.com/tag/good", tag: "https://yatta.tistory.com/tag/good" },
  { key: "brunch-yatta", name: "BRUNCH", home: "https://brunch.co.kr/@yatta", rss: "https://brunch.co.kr/rss/@@dIDS" },
  { key: "brunch-request", name: "BRUNCH", home: "https://brunch.co.kr/@request", rss: "https://brunch.co.kr/rss/@@hXg9" },
];

type Post = { source: string; name: string; title: string; link: string; date: string | null; summary: string; body: string };

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};
const TTL = 30 * 60 * 1000;
let cache: { at: number; body: string } | null = null;

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", middot: "·" };
function decode(s: string) {
  return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") { const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
    return ENT[e.toLowerCase()] ?? m;
  });
}
const cdata = (s: string) => s.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1");
const text = (s: string) => decode(decode(cdata(s)).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const tag = (xml: string, name: string) => { const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i")); return m ? cdata(m[1]).trim() : ""; };
const clip = (s: string, n = 140) => (s.length > n ? s.slice(0, n).trimEnd() + "…" : s);
const iso = (s: string) => { const d = new Date(s); return isNaN(+d) ? null : d.toISOString(); };

async function get(url: string) {
  const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; feed-reader)" }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  return await r.text();
}

async function fromRss(src: typeof SOURCES[number]): Promise<Post[]> {
  const xml = await get(src.rss!);
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
    const guid = tag(it, "guid");
    let link = decode(tag(it, "link"));
    if (src.key === "naver" && /^https?:\/\//.test(guid)) link = guid;
    const full = text(tag(it, "description"));
    return { source: src.key, name: src.name, title: text(tag(it, "title")), link, date: iso(tag(it, "pubDate")), summary: clip(full), body: clip(full, 700) };
  }).filter((p) => p.title && p.link);
}

async function fromTistoryTag(src: typeof SOURCES[number]): Promise<Post[]> {
  const out: Post[] = [];
  for (let page = 1; page <= 6; page++) {
    const html = await get(`${src.tag}?page=${page}`);
    if (!html.includes('class="post_link"')) break;
    for (const m of html.matchAll(/<a href="(\/entry\/[^"]+)" class="post_link">([\s\S]*?)<li class="post_date">([^<]*)<\/li>/g)) {
      const [, path, body, rawDate] = m;
      const title = text((body.match(/<h2 class="post_title">([\s\S]*?)<\/h2>/) || [, ""])[1]);
      const full = text((body.match(/<p class="post_text">([\s\S]*?)<\/p>/) || [, ""])[1]);
      const summary = clip(full);
      const d = decode(rawDate).match(/(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})/);
      const date = d ? new Date(Date.UTC(+d[1], +d[2] - 1, +d[3], 3)).toISOString() : null;
      if (title) out.push({ source: src.key, name: src.name, title, link: "https://yatta.tistory.com" + path, date, summary, body: clip(full, 700) });
    }
  }
  return out;
}

// if the tag page is blocked, fall back to the RSS feed and keep only posts tagged "good"
async function tistory(src: typeof SOURCES[number]): Promise<Post[]> {
  try {
    const p = await fromTistoryTag(src);
    if (p.length) return p;
  } catch (_) { /* fall through */ }
  const xml = await get("https://yatta.tistory.com/rss");
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
    .filter(([, it]) => [...it.matchAll(/<category>([\s\S]*?)<\/category>/g)].some(([, c]) => cdata(c).trim().toLowerCase() === "good"))
    .map(([, it]) => { const full = text(tag(it, "description")); return { source: src.key, name: src.name, title: text(tag(it, "title")), link: decode(tag(it, "link")), date: iso(tag(it, "pubDate")), summary: clip(full), body: clip(full, 700) }; })
    .filter((p) => p.title && p.link);
}

async function collect() {
  const results = await Promise.allSettled(SOURCES.map((s) => (s.tag ? tistory(s) : fromRss(s))));
  const posts: Post[] = [];
  const failed: string[] = [];
  results.forEach((r, i) => (r.status === "fulfilled" ? posts.push(...r.value) : failed.push(`${SOURCES[i].key}: ${String(r.reason).slice(0, 120)}`)));
  const seen = new Set<string>();
  const uniq = posts.filter((p) => (seen.has(p.link) ? false : (seen.add(p.link), true)));
  uniq.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const quotes: { t: string; link: string }[] = [];
  for (const p of uniq.filter((x) => x.source === "naver" || x.source === "brunch-request")) {
    // only whole sentences: the feed cuts the text off mid-sentence, so anything without an ending is dropped
    for (const t of p.body.split(/(?<=[.!?。])\s+/).map((x) => x.trim()))
      if (/[.!?。]$/.test(t) && t.length >= 8 && t.length <= 90) quotes.push({ t, link: p.link });
  }
  return { updated_at: new Date().toISOString(), sources: SOURCES.map(({ key, name, home }) => ({ key, name, home })), failed, posts: uniq, quotes };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (!cache || Date.now() - cache.at > TTL) {
      const data = await collect();
      const body = JSON.stringify(data);
      if (data.posts.length) cache = { at: Date.now(), body };
      return new Response(body, { headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "public, max-age=600" } });
    }
    return new Response(cache.body, { headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "public, max-age=600" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...CORS, "Content-Type": "application/json" } });
  }
});
