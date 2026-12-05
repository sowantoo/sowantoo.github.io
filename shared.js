/* 일기·메모 페이지 공용: Supabase 연결, 로그인 상태, 작은 도우미 함수 */
/* every page: a small pixel triangle in the top-left that goes back out; each page sets its colour with --exit */
(() => {
  const st = document.createElement('style');
  st.textContent = '.exit{position:fixed;z-index:120;left:max(12px,env(safe-area-inset-left,0px));top:12px;padding:6px;line-height:0;color:var(--exit,#8E97F2);transition:transform .2s steps(2),filter .2s}' +
    '.exit:hover,.exit:focus-visible{transform:translateX(-3px);filter:brightness(1.5)}.exit svg{display:block;shape-rendering:crispEdges}';
  document.head.appendChild(st);
  const go = () => { if (document.querySelector('.exit')) return; const a = document.createElement('a'); a.className = 'exit'; a.href = './'; a.setAttribute('aria-label', '나가기');
    a.innerHTML = '<svg viewBox="0 0 6 9" width="12" height="18" aria-hidden="true"><path d="M5 0h1v9H5V8H4V7H3V6H2V5H1V4h1V3h1V2h1V1h1z" fill="currentColor"/></svg>';
    document.body.prepend(a); };
  document.body ? go() : addEventListener('DOMContentLoaded', go);
})();
window.U = (() => {
  const SB_URL = 'https://pauevgilcdmjiksygqlp.supabase.co';
  const SB_KEY = 'sb_publishable_MNWBtA3RsnUigNiv-ekYdw_BfXH0QHP';
  const sb = window.supabase ? window.supabase.createClient(SB_URL, SB_KEY) : null;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const day = ts => {
    const o = { timeZone: 'Asia/Seoul' };
    const d = new Date(ts).toLocaleDateString('en-CA', o).replaceAll('-', '.');
    const w = new Date(ts).toLocaleDateString('ko-KR', { ...o, weekday: 'short' });
    return `${d} (${w})`;
  };
  function toast(m){
    let t = $('#toast'); if (!t){ t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 3200);
  }
  let me = null; const listeners = [];
  async function loadMe(session){
    if (!session) me = null;
    else {
      const { data } = await sb.from('profiles').select('id,nickname,is_admin').eq('id', session.user.id).maybeSingle();
      me = data || { id: session.user.id, nickname: session.user.email.split('@')[0], is_admin: false };
    }
    const a = $('#acct');
    if (a){
      const page = location.pathname.split('/').pop() || 'index.html';
      a.innerHTML = me ? `${esc(me.nickname)} · <button id="logout">LOG OUT</button>` : `<a href="./?login&back=${encodeURIComponent(page)}">LOG IN</a>`;
      const lo = $('#logout'); if (lo) lo.onclick = async () => { await sb.auth.signOut(); toast('로그아웃했어요.'); };
    }
    listeners.forEach(f => f(me));
  }
  if (sb){
    sb.auth.getSession().then(({ data }) => loadMe(data.session));
    sb.auth.onAuthStateChange((_e, s) => { setTimeout(() => loadMe(s), 0); });
  }
  // the pointer lights up over things that can be pressed
  { const gs = document.createElement('script'); gs.src = 'glow.js?v=3'; document.head.appendChild(gs); }
  return { sb, SB_URL, $, $$, esc, day, toast, get me(){ return me; }, onMe: f => listeners.push(f) };
})();
