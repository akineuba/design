// Mounts one onboarding flow: the prototype markup from src/generated, bound to scene state.
// Holes ({{ path }}) in text and attributes update in place, so CSS transitions play
// between scenes instead of the page being rebuilt.
import frameHtml from './generated/frame.html?raw';
import data from './generated/scenes.json';
import logo from './generated/wbizmanager-logo.png';

const W = 1440;
const H = 1052;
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
    next: () => go(i + 1),
    prev: () => go(i - 1),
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
  tpl.innerHTML = frameHtml.replaceAll('__LOGO__', logo);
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

  // Scene chips under the caption.
  const chipList = root.querySelector('[data-chips]');
  const chips = list.map((c, j) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pl-chip';
    b.innerHTML = '<span class="pl-num"></span><span class="pl-lab"></span>';
    b.firstChild.textContent = String(j + 1);
    b.lastChild.textContent = c.label;
    b.addEventListener('click', () => {
      stopAuto();
      go(j);
    });
    li.appendChild(b);
    chipList.appendChild(li);
    return b;
  });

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
    chips.forEach((c, j) => {
      c.className = 'pl-chip ' + (j === state.i ? 'on' : j < state.i ? 'past' : '');
      c.setAttribute('aria-current', j === state.i ? 'step' : 'false');
    });
  }

  function go(i) {
    state.i = Math.max(0, Math.min(i, list.length - 1));
    render();
  }

  // Fit the whole 1440×1052 frame into the canvas, centred, never larger than 1:1.
  const fit = () => {
    if (!outer.isConnected) return window.removeEventListener('resize', fit);
    const s = Math.min(1, outer.clientWidth / W, Math.max(window.innerHeight, 400) / H);
    root.style.transform = s < 1 ? `scale(${s})` : '';
    root.style.marginLeft = Math.max(0, (outer.clientWidth - W * s) / 2) + 'px';
    outer.style.height = Math.floor(H * s) + 'px';
  };
  new ResizeObserver(fit).observe(outer);
  window.addEventListener('resize', fit);

  // Autoplay: a "Playing" mark in the header, one scene every few seconds, loops.
  let timer = 0;
  function stopAuto() {
    if (!timer) return;
    clearInterval(timer);
    timer = 0;
    root.querySelector('.sb-auto')?.remove();
  }
  if (opts.autoplay) {
    const mark = document.createElement('span');
    mark.className = 'sb-auto';
    mark.innerHTML = '<i></i>Playing. Click anything to take over.';
    root.querySelector('.pl-eyebrow')?.append(mark);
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
