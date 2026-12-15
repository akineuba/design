// Mounts one onboarding flow: a 1440×900 wBizManager screen from src/generated, bound to scene state.
// Holes ({{ path }}) in text and attributes update in place, so CSS transitions play
// between scenes instead of the page being rebuilt.
//
// Two kinds of flow:
// - 'acc' and 'vat' share frame.html and scenes.json (the Accounting flows).
// - 'inv', 'pay' and 'exp' each have frame-<id>.html, described in flows.json. Their steps can be
//   optional (shown only for an answer the user ticked), scenes can need an answer, and a step can
//   wait on someone else.
import frameHtml from './generated/frame.html?raw';
import frameInv from './generated/frame-inv.html?raw';
import framePay from './generated/frame-pay.html?raw';
import frameExp from './generated/frame-exp.html?raw';
import data from './generated/scenes.json';
import flows from './generated/flows.json';
import logo from './generated/wbizmanager-logo.png';
import logoDark from './generated/wbizmanager-logo-dark.png';
import mark from './generated/wbizmanager-mark.png';
import markDark from './generated/wbizmanager-mark-dark.png';

const W = 1440;
const H = 900; // the ERP screen alone, no player header
const HOLE = /\{\{\s*([\w.]+)\s*\}\}/g;
const FRAMES = { acc: frameHtml, vat: frameHtml, inv: frameInv, pay: framePay, exp: frameExp };
const get = (o, path) => path.split('.').reduce((v, k) => (v == null ? v : v[k]), o);

// ---------------------------------------------------------------- Accounting and VAT
function accVals(flow, state, go) {
  const list = data.scenes[flow];
  const i = state.i;
  const sc = list[i];
  const p = flow === 'acc' ? 'a' : 'v';
  const st = {};
  const gr = {};
  for (const q of ['a', 'v']) {
    for (let n = 1; n <= 7; n++) {
      st[q + n] = q !== p ? 'todo' : n <= sc.done ? 'done' : n === sc.cur ? 'now' : 'todo';
    }
    for (const g of Object.keys(data.groups[q])) {
      gr[q + g] = q === p && data.groups[q][g].every((k) => k <= sc.done) ? 'fold' : '';
    }
  }
  return {
    count: list.length,
    rootCls: (flow === 'acc' ? 'fa ' : 'fv ') + sc.cls,
    st,
    gr,
    pct: ((sc.done / 7) * 100).toFixed(1) + '%',
    progText: sc.done + ' of 7 done',
    ...barVals(flow === 'acc' ? 'Accounting setup' : 'VAT setup', sc.cur ? sc.cur - 1 : 7, 7, data.titles[p]),
    next: () => go(i === list.length - 1 ? 0 : i + 1),
    prev: () => go(i - 1),
    // Add New on a page only moves the flow on in the scene that points at it.
    addAcc: () => sc.cls.includes('k-v1') && go(i + 1),
    addTax: () => sc.cls.includes('k-v3') && go(i + 1),
  };
}

// The slim bar a minimised checklist becomes, and the button a closed one leaves behind.
function barVals(name, at, n, titles) {
  const done = at >= n;
  return {
    setupName: name,
    barTitle: done ? name : `${name} · Step ${at + 1} of ${n}`,
    barSub: done ? 'All done' : titles[at],
  };
}

// ---------------------------------------------------------------- Inventory, Payroll, Expenses
function scenesFor(cfg, ans) {
  return cfg.scenes.filter((s) => !s.need || ans.has(s.need));
}

function flowVals(cfg, state, go) {
  const ans = state.ans;
  const list = scenesFor(cfg, ans);
  const i = Math.min(state.i, list.length - 1);
  const sc = list[i];
  const vis = cfg.steps.filter((s) => !s.opt || ans.has(s.opt));
  const at = sc.complete ? vis.length : vis.findIndex((s) => s.id === sc.at);
  const st = {};
  const num = {};
  const gr = {};
  const gspan = {};
  for (const s of cfg.steps) {
    const k = vis.indexOf(s);
    num[s.id] = k < 0 ? '' : k + 1;
    st[s.id] = k < 0 ? 'hide' : k < at ? 'done' : k === at ? (sc.wait ? 'now wait' : 'now') : 'todo';
  }
  for (const g of cfg.groups) {
    const ks = vis.filter((s) => s.group === g.id).map((s) => vis.indexOf(s) + 1);
    gr[g.id] = !ks.length ? 'gone' : ks.every((k) => k <= at) ? 'fold' : '';
    gspan[g.id] = ks.length === 1 ? `Step ${ks[0]} done` : ks.length ? `Steps ${ks[0]}–${ks[ks.length - 1]} done` : '';
  }
  const answers = [...ans].map((a) => 'ans-' + a).join(' ');
  return {
    count: list.length,
    scene: sc,
    rootCls: `fx fx-${cfg.id} ${sc.cls}${sc.complete ? ' complete' : ''} ${answers}`,
    st,
    num,
    gr,
    gspan,
    pct: ((at / vis.length) * 100).toFixed(1) + '%',
    progText: `${at} of ${vis.length} done`,
    ...barVals(cfg.title, at, vis.length, vis.map((s) => s.title)),
    stepOf: `${Math.min(at + 1, vis.length)} of ${vis.length}`,
    crumb: sc.crumb ?? '',
    bell: sc.bell ?? '3',
    unread: sc.unread ?? '3',
    next: () => go(i === list.length - 1 ? 0 : i + 1),
    prev: () => go(i - 1),
  };
}

/**
 * @param {'acc'|'vat'|'inv'|'pay'|'exp'} flow
 * @param {number} scene index to land on
 * @param {{autoplay?: boolean}} opts autoplay steps through the whole flow until someone clicks.
 */
export function mountFlow(flow, scene = 0, opts = {}) {
  const cfg = flows[flow];
  const outer = document.createElement('div');
  outer.className = 'sb-fit';
  const tpl = document.createElement('template');
  tpl.innerHTML = FRAMES[flow]
    .replaceAll('__LOGO_DARK__', logoDark)
    .replaceAll('__MARK_DARK__', markDark)
    .replaceAll('__MARK__', mark)
    .replaceAll('__LOGO__', logo);
  const root = tpl.content.firstElementChild;
  outer.appendChild(root);

  const state = { i: 0, vals: {}, ans: new Set() };
  // Classes the chrome adds (collapsed menu, open menus). Scene changes rewrite the root's class
  // attribute, so these are kept here and put back after every render.
  const chrome = new Set();
  const setChrome = (c, on) => {
    if (on) chrome.add(c);
    else chrome.delete(c);
    root.classList.toggle(c, on);
    return on;
  };
  const binds = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let n = root; n; n = walker.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) {
      if (n.nodeValue.includes('{{')) binds.push({ n, kind: 'text', t: n.nodeValue });
      continue;
    }
    for (const a of [...n.attributes]) {
      if (!a.value.includes('{{')) continue;
      const key = a.value.replace(HOLE, '$1').trim();
      if (a.name === 'onclick') {
        n.removeAttribute(a.name);
        n.dataset.flow = key;
        n.addEventListener('click', (e) => {
          e.preventDefault();
          stopAuto();
          state.vals[key]?.();
        });
      } else if (a.name === 'disabled') {
        n.removeAttribute(a.name);
        binds.push({ n, kind: 'bool', key });
      } else {
        binds.push({ n, kind: 'attr', name: a.name, t: a.value });
      }
    }
  }

  // Chrome that works in every scene: menu collapse, light/dark theme, user menu, notifications.
  const btn = (act) => root.querySelector(`[data-act="${act}"]`);
  const closeMenu = () => {
    setChrome('sb-umenu', false);
    btn('profile')?.setAttribute('aria-expanded', 'false');
  };
  const notifOpen = () => (root.classList.contains('ntf') && !root.classList.contains('sb-ntfoff')) || root.classList.contains('sb-ntf');
  const closeNotif = () => {
    if (root.classList.contains('ntf')) setChrome('sb-ntfoff', true);
    setChrome('sb-ntf', false);
    btn('notif')?.setAttribute('aria-expanded', 'false');
  };
  btn('collapse')?.addEventListener('click', () => {
    const on = setChrome('sb-collapsed', !chrome.has('sb-collapsed'));
    btn('collapse').setAttribute('aria-expanded', String(!on));
    btn('collapse').setAttribute('aria-label', on ? 'Expand menu' : 'Collapse menu');
  });
  const themeBtns = root.querySelectorAll('[data-act="theme"]');
  themeBtns.forEach((t) =>
    t.addEventListener('click', () => {
      const dark = root.dataset.theme !== 'dark';
      root.classList.add('sb-theming');
      if (dark) root.dataset.theme = 'dark';
      else delete root.dataset.theme;
      themeBtns.forEach((b) => b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme'));
      setTimeout(() => root.classList.remove('sb-theming'), 400);
    }),
  );
  btn('profile')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeNotif();
    const open = setChrome('sb-umenu', !chrome.has('sb-umenu'));
    btn('profile').setAttribute('aria-expanded', String(open));
    if (open) root.querySelector('.onb-umenu [role="menuitem"]')?.focus({ preventScroll: true });
  });
  btn('notif')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeMenu();
    if (notifOpen()) closeNotif();
    else {
      setChrome('sb-ntfoff', false);
      if (!root.classList.contains('ntf')) setChrome('sb-ntf', true);
      btn('notif').setAttribute('aria-expanded', 'true');
    }
  });
  // The checklist: minimise it to a slim bar, close it to a small button, open it again from either.
  // The choice stays as scenes change, until the user opens the checklist again.
  const dock = (mode) => {
    for (const m of ['sb-dmin', 'sb-dclosed', 'sb-dopen']) setChrome(m, m === mode);
  };
  root.querySelectorAll('[data-act="dock-min"]').forEach((b) => b.addEventListener('click', () => dock('sb-dmin')));
  root.querySelectorAll('[data-act="dock-close"]').forEach((b) => b.addEventListener('click', () => dock('sb-dclosed')));
  root.querySelectorAll('[data-act="dock-open"]').forEach((b) => b.addEventListener('click', () => dock('sb-dopen')));
  // Answers (Payroll): ticking one adds its step to the checklist, unticking removes it.
  root.querySelectorAll('[data-act="ans"]').forEach((b) =>
    b.addEventListener('click', () => {
      stopAuto();
      toggleAnswer(b.dataset.k);
    }),
  );
  root.querySelector('.onb-umenu')?.addEventListener('click', (e) => {
    if (e.target.closest('[role="menuitem"]')) closeMenu();
  });
  root.addEventListener('click', (e) => {
    if (!e.target.closest('.onb-user')) closeMenu();
    if (!e.target.closest('.onb-ntf, [data-act="notif"]') && notifOpen()) closeNotif();
  });
  root.querySelector('.onb-umenu')?.addEventListener('keydown', (e) => {
    const items = [...root.querySelectorAll('.onb-umenu [role="menuitem"]')];
    const at = items.indexOf(document.activeElement);
    const to = { ArrowDown: (at + 1) % items.length, ArrowUp: (at - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[e.key];
    if (to !== undefined) {
      e.preventDefault();
      items[to].focus();
    }
  });
  const onKey = (e) => {
    if (!outer.isConnected) return document.removeEventListener('keydown', onKey);
    if (e.key === 'Escape' && root.classList.contains('sb-umenu')) {
      closeMenu();
      btn('profile')?.focus();
    } else if (e.key === 'Escape' && notifOpen()) {
      closeNotif();
      btn('notif')?.focus();
    } else if (e.key === 'ArrowRight' && !e.target.closest('.onb-umenu')) {
      stopAuto();
      state.vals.next?.();
    } else if (e.key === 'ArrowLeft' && !e.target.closest('.onb-umenu')) {
      stopAuto();
      state.vals.prev?.();
    }
  };
  document.addEventListener('keydown', onKey);

  function render() {
    const v = cfg ? flowVals(cfg, state, go) : accVals(flow, state, go);
    state.vals = v;
    for (const b of binds) {
      if (b.kind === 'bool') {
        b.n.disabled = !!get(v, b.key);
        continue;
      }
      const s = b.t.replace(HOLE, (_, path) => {
        const x = get(v, path);
        return x == null ? '' : String(x);
      });
      if (b.kind === 'text') {
        if (b.n.nodeValue !== s) b.n.nodeValue = s;
      } else if (b.n.getAttribute(b.name) !== s) b.n.setAttribute(b.name, s);
    }
    for (const c of chrome) root.classList.add(c);
    root.querySelectorAll('[data-act="ans"]').forEach((b) => b.setAttribute('aria-checked', String(state.ans.has(b.dataset.k))));
  }
  function toggleAnswer(k) {
    if (state.ans.has(k)) state.ans.delete(k);
    else state.ans.add(k);
    render();
  }

  let ticks = [];
  function go(i) {
    const n = cfg ? scenesFor(cfg, state.ans).length : data.scenes[flow].length;
    state.i = Math.max(0, Math.min(i, n - 1));
    chrome.delete('sb-ntf');
    chrome.delete('sb-ntfoff');
    chrome.delete('sb-dopen'); // "open" only overrides a scene that shows the bar; the next scene decides again
    btn('notif')?.setAttribute('aria-expanded', 'false');
    render();
    // Autoplay ticks the answers one by one on the question scene, so the checklist grows.
    ticks.forEach(clearTimeout);
    ticks = [];
    if (timer && cfg?.autotick && state.vals.scene?.autotick) {
      state.ans.clear();
      render();
      cfg.autotick.forEach((k, j) => ticks.push(setTimeout(() => timer && toggleAnswer(k), 1100 + j * 650)));
    }
  }

  // Fill the canvas (and Storybook's Fullscreen): scale so the 1440×900 design fits the
  // shorter side, then stretch the layout along the longer side, so there are no empty bands.
  const fit = () => {
    if (!outer.isConnected) return window.removeEventListener('resize', fit);
    const vw = outer.clientWidth || window.innerWidth;
    const vh = Math.max(window.innerHeight, 320);
    const s = Math.min(vw / W, vh / H);
    root.style.width = vw / s + 'px';
    root.style.height = vh / s + 'px';
    root.style.transform = `scale(${s})`;
    outer.style.height = vh + 'px';
  };
  new ResizeObserver(fit).observe(outer);
  window.addEventListener('resize', fit);

  // Autoplay: one scene every few seconds, looping, until someone clicks in the screen.
  let timer = 0;
  function stopAuto() {
    clearInterval(timer);
    timer = 0;
    ticks.forEach(clearTimeout);
    ticks = [];
  }
  if (opts.autoplay) {
    root.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('[data-act]:not([data-act="ans"]), .onb-umenu, .onb-ntf')) stopAuto();
    });
    timer = setInterval(() => {
      if (!outer.isConnected) return stopAuto();
      go(state.i === state.vals.count - 1 ? 0 : state.i + 1);
    }, 4200);
  }

  go(Math.max(0, scene));
  return outer;
}
