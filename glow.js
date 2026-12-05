/* over anything that can be pressed, the pointer lights up: a soft glow fades in around it */
(() => {
  if (!matchMedia('(pointer: fine)').matches) return;
  const SEL = 'a[href],button:not(:disabled),[role=button],label,select,summary,input[type=checkbox],input[type=radio],.thing,.ring-node,.core,.pl,.ic,.obj,[data-slot],[data-open],#inkLayer span.mine,#seaCoord';
  const st = document.createElement('style');
  st.textContent = `.cglow{position:fixed;left:0;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;pointer-events:none;z-index:2147483646;opacity:0;transition:opacity .3s ease;
  background:radial-gradient(circle,rgba(240,244,255,.5) 0,rgba(170,188,255,.28) 32%,rgba(120,140,255,0) 70%);mix-blend-mode:screen;will-change:transform}
.cglow.on{opacity:.85}
`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.className = 'cglow'; el.setAttribute('aria-hidden', 'true');
  const add = () => document.body.appendChild(el);
  document.body ? add() : addEventListener('DOMContentLoaded', add);
  let over = false;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    el.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    const t = e.target, now = !document.body.classList.contains('holding') && (!!(t.closest && t.closest(SEL)) || document.documentElement.classList.contains('sea-hover'));
    if (now === over) return;
    over = now; el.classList.toggle('on', now);
  }, { passive: true });
  document.addEventListener('pointerleave', () => { over = false; el.classList.remove('on'); });
})();
