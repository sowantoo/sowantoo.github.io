/* 일기·메모 페이지 공용: Supabase 연결, 로그인 상태, 작은 도우미 함수 */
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
  return { sb, SB_URL, $, $$, esc, day, toast, get me(){ return me; }, onMe: f => listeners.push(f) };
})();
