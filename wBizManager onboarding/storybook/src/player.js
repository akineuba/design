// Mounts one onboarding flow: the prototype markup from src/generated, bound to scene state.
// Holes ({{ path }}) in text and attributes update in place, so CSS transitions play
// between scenes instead of the page being rebuilt.
import frameHtml from './generated/frame.html?raw';
import data from './generated/scenes.json';
import logo from './generated/wbizmanager-logo.png';
import logoDark from './generated/wbizmanager-logo-dark.png';
import mark from './generated/wbizmanager-mark.png';
import markDark from './generated/wbizmanager-mark-dark.png';

const W = 1440;
const H = 900; // the ERP screen alone, no player header
const HOLE = /\{\{\s*([\w.]+)\s*\}\}/g;
const get = (o, path) => path.split('.').reduce((v, k) => (v == null ? v : v[k]), o);

function sceneVals(flow, i, go) {
  const list = data.scenes[flow];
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
    rootCls: (flow === 'acc' ? 'fa ' : 'fv ') + sc.cls,
    title: sc.title,
    cap: sc.cap,
    st,
    gr,
    pct: ((sc.done / 7) * 100).toFixed(1) + '%',
    progText: sc.done + ' of 7 done',
    countText: i + 1 + ' / ' + list.length,
    atStart: i === 0,
    atEnd: i === list.length - 1,
    next: () => go(i === list.length - 1 ? 0 : i + 1),
    prev: () => go(i - 1),
    // Add New on a page only moves the flow on in the scene that points at it.
    addAcc: () => sc.cls.includes('k-v1') && go(i + 1),
    addTax: () => sc.cls.includes('k-v3') && go(i + 1),
  };
}

/**
 * @param {'acc'|'vat'} flow
 * @param {number} scene index to land on
 * @param {{playIn?: boolean, autoplay?: boolean}} opts playIn starts one scene earlier and
 *   animates into `scene`; autoplay steps through the whole flow until someone clicks.
 */
export function mountFlow(flow, scene = 0, opts = {}) {
  const list = data.scenes[flow];
  const outer = document.createElement('div');
  outer.className = 'sb-fit';
  const tpl = document.createElement('template');
  tpl.innerHTML = frameHtml
    .replaceAll('__LOGO_DARK__', logoDark)
    .replaceAll('__MARK_DARK__', markDark)
    .replaceAll('__MARK__', mark)
    .replaceAll('__LOGO__', logo);
  const root = tpl.content.firstElementChild;
  outer.appendChild(root);

  const state = { i: 0, vals: {} };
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

  // Chrome that works in every scene: menu collapse, light/dark theme, user menu.
  const btn = (act) => root.querySelector(`[data-act="${act}"]`);
  const closeMenu = () => {
    root.classList.remove('sb-umenu');
    btn('profile')?.setAttribute('aria-expanded', 'false');
  };
  btn('collapse')?.addEventListener('click', () => {
    const on = root.classList.toggle('sb-collapsed');
    btn('collapse').setAttribute('aria-expanded', String(!on));
    btn('collapse').setAttribute('aria-label', on ? 'Expand menu' : 'Collapse menu');
  });
  btn('theme')?.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    root.classList.add('sb-theming');
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    btn('theme').setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    setTimeout(() => root.classList.remove('sb-theming'), 400);
  });
  btn('profile')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = root.classList.toggle('sb-umenu');
    btn('profile').setAttribute('aria-expanded', String(open));
    if (open) root.querySelector('.onb-umenu [role="menuitem"]')?.focus({ preventScroll: true });
  });
  root.querySelector('.onb-umenu')?.addEventListener('click', (e) => {
    if (e.target.closest('[role="menuitem"]')) closeMenu();
  });
  root.addEventListener('click', (e) => {
    if (!e.target.closest('.onb-user')) closeMenu();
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
    const v = sceneVals(flow, state.i, go);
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
      if (b.kind === 'text') b.n.nodeValue = s;
      else b.n.setAttribute(b.name, s);
    }
  }

  function go(i) {
    state.i = Math.max(0, Math.min(i, list.length - 1));
    render();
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
  }
  if (opts.autoplay) {
    root.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('[data-act], .onb-umenu')) stopAuto();
    });
    timer = setInterval(() => {
      if (!outer.isConnected) return stopAuto();
      go(state.i === list.length - 1 ? 0 : state.i + 1);
    }, 4200);
  }

  const target = Math.max(0, Math.min(scene, list.length - 1));
  if (opts.playIn && target > 0) {
    go(target - 1);
    setTimeout(() => outer.isConnected && go(target), 900);
  } else {
    go(target);
  }
  return outer;
}
