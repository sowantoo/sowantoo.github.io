/* Site-wide colour theme: one hue / saturation / brightness filter over every page.
   The admin picks it in edit mode on the main page; it is saved in site_config ("theme").
   Photos and videos get the opposite filter so they keep their real colours. */
/* a page opened on its own (typing /diary or /diary.html) goes through the main page, so it opens the same way as everywhere else */
{ const m = top === self && location.pathname.match(/^\/(diary|memo|bucket|writing|project|guestbook)(\.html)?$/);
  if (m) location.replace('/?p=' + encodeURIComponent(m[1] + '.html' + location.search + location.hash)); }
(() => {
  const URL = 'https://pauevgilcdmjiksygqlp.supabase.co/rest/v1/site_config?key=eq.theme&select=value';
  const KEY = 'sb_publishable_MNWBtA3RsnUigNiv-ekYdw_BfXH0QHP';
  const root = document.documentElement;
  const css = document.createElement('style');
  css.textContent =
    'html.themed{filter:hue-rotate(var(--th-h)) saturate(var(--th-s)) brightness(var(--th-b))}' +
    'html.themed img,html.themed video,html.themed iframe,html.themed .presets i{filter:brightness(calc(1 / var(--th-b))) saturate(calc(1 / var(--th-s))) hue-rotate(calc(-1 * var(--th-h)))}';
  document.head.appendChild(css);

  function apply(t){
    t = t || {};
    const h = +t.h || 0, s = t.s == null ? 1 : +t.s, b = t.b == null ? 1 : +t.b;
    const plain = !h && s === 1 && b === 1;
    root.classList.toggle('themed', !plain);
    root.style.setProperty('--th-h', h + 'deg');
    root.style.setProperty('--th-s', Math.max(s, .001));    // never 0, the photo filter divides by it
    root.style.setProperty('--th-b', Math.max(b, .1));
  }
  // last known theme first (no flash), then the saved one
  try { apply(JSON.parse(localStorage.getItem('sowon:theme') || 'null')); } catch (e) {}
  if (location.protocol.startsWith('http')) fetch(URL, { headers: { apikey: KEY } })
    .then(r => r.json()).then(rows => { const t = rows && rows[0] ? rows[0].value : null; apply(t);
      try { localStorage.setItem('sowon:theme', JSON.stringify(t)); } catch (e) {} }).catch(() => {});
  window.Theme = { apply, save(t){ try { localStorage.setItem('sowon:theme', JSON.stringify(t)); } catch (e) {} } };
})();
