// Shared behaviour for index.html and style.html: tooltips, the toast and
// the focus trap used by the drawer and the mobile nav panel.

// ---------- Tooltips (spec §5.2, §5.3, §9) ----------
// One floating tooltip for every [data-tip]. Opens on hover and keyboard
// focus, toggles on tap, and closes with Esc.
export function wireTooltips() {
  const tip = document.createElement('div');
  tip.className = 'tip is-floating';
  tip.setAttribute('role', 'tooltip');
  tip.id = 'floating-tip';
  tip.hidden = true;
  document.body.append(tip);
  let current = null;
  let lastPointer = 'mouse';

  const show = (el) => {
    if (current && current !== el) current.removeAttribute('aria-describedby');
    current = el;
    el.classList.add('is-active');
    tip.textContent = el.dataset.tip;
    tip.hidden = false;
    el.setAttribute('aria-describedby', tip.id);
    const r = el.getBoundingClientRect();
    const tr = tip.getBoundingClientRect();
    let left = r.left + r.width / 2 - tr.width / 2 + window.scrollX;
    left = Math.max(8, Math.min(left, document.documentElement.clientWidth - tr.width - 8));
    let top = r.top + window.scrollY - tr.height - 8;
    if (r.top - tr.height - 8 < 0) top = r.bottom + window.scrollY + 8; // no room above: show below
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  };
  const hide = () => {
    current?.removeAttribute('aria-describedby');
    current?.classList.remove('is-active');
    current = null;
    tip.hidden = true;
  };

  document.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType; }, true);
  document.addEventListener('mouseover', (e) => {
    if (lastPointer === 'touch') return;
    const el = e.target.closest('[data-tip]');
    if (el) show(el);
  });
  document.addEventListener('mouseout', (e) => { if (lastPointer !== 'touch' && e.target.closest('[data-tip]')) hide(); });
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest('[data-tip]');
    if (el && lastPointer !== 'touch') show(el);
  });
  document.addEventListener('focusout', () => { if (lastPointer !== 'touch') hide(); });
  // Tap opens, the next tap (anywhere) closes
  document.addEventListener('click', (e) => {
    if (lastPointer !== 'touch') return;
    const el = e.target.closest('[data-tip]');
    if (el && el !== current) show(el);
    else hide();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current) { hide(); e.stopPropagation(); }
  }, true);
  window.addEventListener('resize', hide);
  return { hide };
}

// ---------- Toast ----------
export function makeToast() {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.append(toast);
  let timer;
  return (msg) => {
    toast.textContent = msg;
    toast.classList.add('is-shown');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('is-shown'), 2000);
  };
}

// ---------- Focus trap ----------
const FOCUSABLE = 'a[href], button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function focusables(root) {
  return [...root.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el.getClientRects().length);
}

/** Keeps Tab and Shift+Tab inside root. Returns a function that removes the trap. */
export function trapFocus(root) {
  const onKey = (e) => {
    if (e.key !== 'Tab') return;
    const items = focusables(root);
    if (!items.length) { e.preventDefault(); return; }
    const first = items[0];
    const last = items[items.length - 1];
    if (!root.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
