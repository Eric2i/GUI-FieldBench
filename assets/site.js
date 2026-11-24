// GUI-FieldBench page: replay player, results chart, task browser.
// Data comes from assets/data.js (window.FB: tasks, runs, per-task status) and assets/replays.js (window.REPLAYS).
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  /** el('p', {class: 'x', text: 'hi'}, child, ...): attributes are set as attributes, `text` as textContent. */
  const el = (tag, attrs = {}, ...kids) => {
    const n = attrs.svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'text') n.textContent = v; else if (k !== 'svg' && v != null) n.setAttribute(k, v);
    }
    n.append(...kids.filter((k) => k != null));
    return n;
  };
  const svg = (tag, attrs = {}, ...kids) => el(tag, {...attrs, svg: true}, ...kids);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FB = window.FB, REPLAYS = window.REPLAYS;

  // ---- What an action looks like in words and on the serial line to the ESP32 (the same commands the host sends). ----
  const ABS_MAX = 32767;  // the board maps 0..32767 on each axis to the full screen
  const at = (x, y) => `(${x.toFixed(2)}, ${y.toFixed(2)})`;
  function actionLabel(a) {
    switch (a.t) {
      case 'tap': return `tap ${at(a.x, a.y)}`;
      case 'hold': return `long press ${at(a.x, a.y)}`;
      case 'swipe': return `drag ${at(a.x, a.y)} → ${at(a.x2, a.y2)}`;
      case 'type': return `type “${a.text}”`;
      case 'key': return `key ${a.text}`;
      case 'home': return 'home gesture';
      case 'back': return 'back gesture';
      default: return 'wait';
    }
  }
  function serialLines(a) {
    const abs = (x, y) => `abs ${Math.round(x * ABS_MAX)} ${Math.round(y * ABS_MAX)}`;
    switch (a.t) {
      case 'tap': return [abs(a.x, a.y), 'click'];
      case 'hold': return [abs(a.x, a.y), 'press', 'release'];
      case 'swipe': return [abs(a.x, a.y), 'press', '…', abs(a.x2, a.y2), 'release'];
      case 'type': return [`type ${a.text}`];
      case 'key': return [`key ${a.text}`];
      case 'home': case 'back': return ['abs …', 'press', 'abs …', 'release'];  // both are edge swipes
      default: return [];
    }
  }
  const stepLabel = (ex, i) => {
    const acts = ex.steps[i].actions;
    return acts.length ? actionLabel(acts[0]) : ex.answer ? 'answer' : 'end the run';
  };

  // ---- Screens inside rendered device frames. ----
  // Each device picture was rendered three times: display white, display black, display painted with its own texture
  // coordinates. From those come a see-through frame picture and the four corners where the renderer puts the
  // screenshot's corners (fractions of the picture). A `.screen` element is mapped onto those corners with the
  // matching projective transform, so a screenshot sits on the display exactly as the renderer would draw it.
  const DEVICE = {
    // sw x sh: the screenshots' pixels. mm: the display's width, for the ring's true size (4 mm radius, 0.9 mm line).
    iphone: {sw: 540, sh: 1174, mm: 1206 / 460 * 25.4, keys: '5.4cqw', frame: 'assets/frames/iphone-17-pro.webp', label: ['iPhone', '6.3-inch'],
      corners: [[0.268080, 0.149610], [0.731910, 0.149567], [0.729735, 0.921096], [0.270293, 0.921053]]},
    ipad: {sw: 880, sh: 1174, mm: 2048 / 264 * 25.4, keys: '3.6cqw', frame: 'assets/frames/ipad-air-13.webp', label: ['iPad', '13-inch'],
      corners: [[0.135708, 0.161144], [0.865813, 0.161171], [0.862436, 0.908301], [0.139090, 0.908327]]},
  };
  // The hero's phone, in fractions of assets/rig.png (3520 x 1840): where the screenshot's corners land, the box the
  // screen is clipped to (the display and its soft rim), and the larger box the glass picture covers.
  const HERO = {corners: [[0.746102, 0.123432], [0.893033, 0.123402], [0.884504, 0.713832], [0.740791, 0.713803]],
    box: [2607 / 3520, 225 / 1840, 3143 / 3520, 1315 / 1840], glass: [2599 / 3520, 217 / 1840, 3151 / 3520, 1323 / 1840]};
  /** CSS matrix3d that maps an element of size w x h onto the quad [tl, tr, br, bl] (pixels), offset by (ox, oy). */
  function quadTransform([[x0, y0], [x1, y1], [x2, y2], [x3, y3]], w, h) {
    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    const den = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / den, k = (dx1 * dy3 - dx3 * dy1) / den;
    const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
    return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].join(',')})`;
  }
  /** Keep `screen` mapped onto `corners` (fractions of `box`'s size, shifted by `origin` fractions) as `box` resizes. */
  function mapScreen(screen, box, getCorners, origin = [0, 0]) {
    const fit = () => {
      const W = box.clientWidth, H = box.clientHeight, dev = screen.dev;
      if (!W || !dev) return;
      const w = W, h = (W * dev.sh) / dev.sw;
      screen.style.height = `${h}px`;
      screen.style.transform = quadTransform(getCorners().map(([x, y]) => [(x - origin[0]) * W, (y - origin[1]) * H]), w, h);
    };
    new ResizeObserver(fit).observe(box);
    return fit;
  }

  // ---- Replay: shows a run's screenshots on a mapped `.screen` and draws each step's action on top. ----
  const FRAME_MS = 800, ACT_MS = 1150, END_MS = 4600;
  class Replay {
    /** hooks: onFrame(i, ex) when a screenshot appears, onAction(i, ex) when its action is drawn, onState(playing). */
    constructor(screen, hooks = {}) {
      this.screen = screen; this.hooks = hooks; this.i = 0; this.playing = false; this.timer = 0; this.token = 0;
      // `under`: the current screenshot again, behind the fading frames, with its outermost pixels stretched outwards
      // (a border-image), which is what the renderer does where the glass is wider than the mapped screenshot (the
      // hero's phone). It also keeps the screen right if a browser never runs the fade.
      this.under = el('div', {class: 'under'});
      this.a = el('img', {class: 'frame', alt: ''}); this.b = el('img', {class: 'frame', alt: ''}); this.front = this.b;
      this.fx = el('div', {class: 'fx'});
      screen.append(this.under, this.a, this.b, this.fx);
    }
    load(ex) {
      this.pause(); this.ex = ex; this.dev = DEVICE[ex.kind];
      for (const s of ex.steps) new Image().src = s.img;  // warm the cache so frames swap without a flash
      this.go(0);
    }
    go(i) {
      const ex = this.ex, n = ex.steps.length; this.i = (i + n) % n;
      const next = this.front === this.a ? this.b : this.a, prev = this.front, token = ++this.token;
      next.classList.remove('on');  // it lies under `prev`, so this is not visible
      next.src = ex.steps[this.i].img;
      next.alt = `What the model saw at step ${this.i + 1}`;
      // Wait for the image to decode so the swap does not flash, but never longer than half a second:
      // a browser may hold decode() back (for example in a background tab) and the frame must still appear.
      const decoded = next.decode ? next.decode().catch(() => {}) : Promise.resolve();
      this.ready = Promise.race([decoded, new Promise((done) => setTimeout(done, 500))]).then(() => {
        if (token !== this.token) return;  // a later step was requested while this image was decoding
        // Fade the new frame in on top of the old one; fading both at once would dip through black.
        next.style.zIndex = 2; prev.style.zIndex = 1; next.classList.add('on'); this.front = next;
        this.under.style.borderImage = `url("${next.src}") 1 fill / 60px / 60px stretch`;
        setTimeout(() => { if (token === this.token) prev.classList.remove('on'); }, 320);
      });
      this.fx.replaceChildren();
      this.hooks.onFrame?.(this.i, ex);
    }
    act() {
      const ex = this.ex, {sw, sh, mm} = this.dev, px = sw / mm;  // screenshot pixels per millimetre of display
      const marks = svg('svg', {viewBox: `0 0 ${sw} ${sh}`, preserveAspectRatio: 'none'});
      const ring = (x, y, cls = '') => svg('circle', {class: `ring ${cls}`, cx: x * sw, cy: y * sh, r: 4 * px, 'stroke-width': 0.9 * px});
      for (const a of ex.steps[this.i].actions) {
        if (a.t === 'tap' || a.t === 'hold') {
          marks.append(ring(a.x, a.y, a.t === 'hold' ? 'hold' : ''));
        } else if (a.t === 'swipe') {
          // As in the README's replays: the ring where the drag starts, a line to where it ends, an open arrowhead.
          const [x, y, x2, y2] = [a.x * sw, a.y * sh, a.x2 * sw, a.y2 * sh], len = Math.hypot(x2 - x, y2 - y);
          const [nx, ny] = [(x2 - x) / len, (y2 - y) / len], r = 4 * px, head = 1.44 * r;
          const sx = x + nx * r, sy = y + ny * r;
          const side = (k) => `${x2 - nx * head + -ny * k * head * 0.6} ${y2 - ny * head + nx * k * head * 0.6}`;
          marks.append(ring(a.x, a.y), svg('path', {class: 'drag', pathLength: 1, 'stroke-width': 0.9 * px,
            d: `M${sx} ${sy}L${x2} ${y2}M${side(-1)}L${x2} ${y2}L${side(1)}`}));
        } else {
          this.fx.append(el('div', {class: 'keys', style: `--keys:${this.dev.keys}`, text: `⌨ ${actionLabel(a)}`}));
        }
      }
      if (marks.childNodes.length) this.fx.append(marks);
      this.hooks.onAction?.(this.i, ex);
    }
    /** One step of the loop: wait, draw the action, wait, next screenshot. The last step holds longer, then restarts. */
    schedule() {
      clearTimeout(this.timer);
      if (!this.playing) return;
      const last = this.i === this.ex.steps.length - 1;
      this.timer = setTimeout(() => {
        this.act();
        this.timer = setTimeout(() => { this.go(this.i + 1); this.schedule(); }, last ? END_MS : ACT_MS);
      }, FRAME_MS);
    }
    play() { if (this.playing) return; this.playing = true; this.hooks.onState?.(true); this.schedule(); }
    pause() { if (!this.playing) return; this.playing = false; clearTimeout(this.timer); this.hooks.onState?.(false); }
    /** Jump to a step by hand: stop the loop and show that step with its action already drawn. */
    jump(i) { this.pause(); this.go(i); this.act(); }
  }
  /** Play while on screen, stop when scrolled away; `wanted()` says whether the reader has paused it themselves. */
  const whileVisible = (node, replay, wanted = () => true) => new IntersectionObserver(([e]) => {
    if (e.isIntersecting && wanted() && !calm) replay.play(); else if (!e.isIntersecting) replay.pause();
  }, {threshold: 0.25}).observe(node);

  // ---- Hero: the recorded run plays on the rendered phone; the step and the serial command show under the picture. ----
  // Only with motion allowed: otherwise the still render (which already shows this run's last screen) stays.
  const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
  if (!calm) {
    const pic = $('#rig-pic'), [bx0, by0, bx1, by1] = HERO.box, [gx0, gy0, gx1] = HERO.glass;
    const pct = (v) => `${v * 100}%`;
    const clipBox = el('div', {style: `position:absolute;overflow:hidden;left:${pct(bx0)};top:${pct(by0)};width:${pct(bx1 - bx0)};height:${pct(by1 - by0)}`});
    const screen = el('div', {class: 'screen'});
    const glass = el('img', {class: 'rig-glass', src: 'assets/frames/hero-phone.webp', alt: '', style: `left:${pct(gx0)};top:${pct(gy0)};width:${pct(gx1 - gx0)}`});
    clipBox.append(screen); pic.append(clipBox, glass);
    const rig = new Replay(screen, {
      onFrame(i, ex) { $('#rig-out').textContent = `${i + 1}/${ex.steps.length} · reading the screen`; },
      onAction(i, ex) {
        const acts = ex.steps[i].actions;
        if (!acts.length) { $('#rig-out').textContent = `✓ ${clip(ex.answer || 'done', 40)}`; return; }
        $('#rig-out').textContent = `${i + 1}/${ex.steps.length} · ${actionLabel(acts[0])}`;
        $('#rig-serial').textContent = clip(serialLines(acts[0]).slice(0, 2).join(' · '), 26);
      },
    });
    rig.load(REPLAYS.find((r) => r.key === 'iphone-translate') || REPLAYS[0]);
    screen.dev = rig.dev;
    // The corners are fractions of the whole picture; the screen lives in the glass's box.
    const fit = (() => {
      const run = () => {
        const W = pic.clientWidth, H = pic.clientHeight, w = W, h = (W * rig.dev.sh) / rig.dev.sw;
        if (!W) return;
        screen.style.width = `${w}px`; screen.style.height = `${h}px`;
        screen.style.transform = quadTransform(HERO.corners.map(([x, y]) => [(x - bx0) * W, (y - by0) * H]), w, h);
      };
      new ResizeObserver(run).observe(pic);
      return run;
    })();
    fit();
    // Show the live layer only when the glass and the first screenshot are ready; until then the still shows.
    const glassReady = glass.decode ? glass.decode() : new Promise((ok, no) => { glass.onload = ok; glass.onerror = no; });
    Promise.all([glassReady, rig.ready]).then(() => { pic.classList.add('live'); whileVisible(pic, rig); }).catch(() => clipBox.remove());
  }

  // ---- Replay player with its side panel. ----
  let current = REPLAYS[0], userPaused = false;
  const stage = $('#player-stage'), pscreen = $('#player-screen');
  const fitPlayer = mapScreen(pscreen, stage, () => pscreen.dev.corners);
  function setDevice(kind) {
    const dev = DEVICE[kind];
    pscreen.dev = dev; $('#player-frame').src = dev.frame;
    $('#p-device').replaceChildren(el('b', {text: dev.label[0]}), ' ', el('span', {text: dev.label[1]}));
    $('#p-device').style.left = `${dev.corners[0][0] * 100}%`;   // in line with the screen's left edge, as in the README's panels
    fitPlayer();
  }
  const player = new Replay(pscreen, {
    onFrame(i) {
      $$('#p-steps li').forEach((li, k) => { li.className = k < i ? 'past' : k === i ? 'now' : ''; });
      $$('#p-ticks i').forEach((t, k) => t.classList.toggle('done', k <= i));
      const list = $('#p-steps'), now = list.children[i];
      if (now) list.scrollTop = now.offsetTop - list.clientHeight / 2 + now.offsetHeight / 2;
      $('#p-serial').replaceChildren(); $('#p-outcome').hidden = true;
    },
    onAction(i, ex) {
      const acts = ex.steps[i].actions;
      if (acts.length) {
        const lines = acts.flatMap(serialLines);
        $('#p-serial').replaceChildren(el('b', {text: 'serial to ESP32 ▸ '}), lines.length ? lines.join(' · ') : 'nothing: the model waits');
      } else { $('#p-outcome').hidden = false; }
    },
    onState(playing) {
      const b = $('#p-play'); b.textContent = playing ? '❚❚' : '▶'; b.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    },
  });
  function drawPanel() {
    const ex = current, n = ex.steps.length, passed = ex.verdict === 'pass';
    $('#p-meta').textContent = `${ex.id} · ${ex.level} · ${ex.app}`.toUpperCase();
    $('#p-instruction').textContent = `“${ex.instruction}”`;
    $('#p-chips').replaceChildren(...[ex.model, `${ex.device} · ${ex.os}`, `${n} steps`, `${ex.seconds} s`].map((t) => el('span', {text: t})));
    $('#p-steps').replaceChildren(...ex.steps.map((_, i) => {
      const li = el('li', {}, el('b', {text: String(i + 1).padStart(2, '0')}), el('span', {text: stepLabel(ex, i)}));
      li.addEventListener('click', () => { userPaused = true; player.jump(i); });
      return li;
    }));
    $('#p-ticks').replaceChildren(...ex.steps.map(() => el('i')));
    $('#p-verdict').replaceChildren(el('span', {class: `mark ${ex.verdict}`, text: passed ? '✓' : '✕'}),
      passed ? 'PASS · every condition holds and the model stopped by itself' : 'FAIL · judged against the task’s success conditions');
    $('#p-answer').textContent = ex.answer ? `The model’s answer: “${ex.answer}”` : 'The model ended the run without a message.';
    $('#p-note').replaceChildren(el('b', {text: `${ex.title}. `}), ex.note);
  }
  function select(k) {
    current = REPLAYS[k]; userPaused = false;
    $$('#replay-tabs button').forEach((b, j) => b.setAttribute('aria-selected', String(j === k)));
    drawPanel(); setDevice(current.kind); player.load(current);
    if (!calm) player.play(); else player.act();
  }
  $('#replay-tabs').replaceChildren(...REPLAYS.map((ex, k) => {
    const b = el('button', {type: 'button', role: 'tab', 'aria-selected': String(k === 0)},
      el('span', {text: ex.app}), el('small', {text: `${ex.kind === 'iphone' ? 'iPhone' : 'iPad'} · ${ex.model} · ${ex.verdict}`}));
    b.addEventListener('click', () => select(k));
    return b;
  }));
  $('#p-prev').addEventListener('click', () => { userPaused = true; player.jump(player.i - 1); });
  $('#p-next').addEventListener('click', () => { userPaused = true; player.jump(player.i + 1); });
  $('#p-play').addEventListener('click', () => { if (player.playing) { userPaused = true; player.pause(); } else { userPaused = false; player.play(); } });
  drawPanel(); setDevice(current.kind); player.load(current);
  if (calm) { player.act(); $('#p-play').textContent = '▶'; $('#p-play').setAttribute('aria-label', 'Play'); }  // it does not start by itself
  whileVisible($('#player'), player, () => !userPaused);

  // ---- Results: one tile per run, pass rate by level as grouped columns, and the same numbers as a table. ----
  const runName = (r) => `${r.model} · ${r.kind === 'iphone' ? 'iPhone' : 'iPad'}`;
  const pct = (p, s) => `${Math.round((100 * p) / s)}%`;
  const tip = $('#tip');
  function showTip(x, y, ...nodes) {
    tip.replaceChildren(...nodes); tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = `${Math.max(8, Math.min(x + 14, innerWidth - w - 8))}px`;
    tip.style.top = `${y + 18 + h > innerHeight ? y - h - 10 : y + 18}px`;
  }
  const hideTip = () => { tip.hidden = true; };

  const LEVEL_HINT = {L1: 'one screen', L2: 'multi-step', L3: 'cross-app or constrained'};  // the README's wording
  // Headline numbers are percentages only; the counts behind them are in "All numbers".
  $('#tiles').replaceChildren(...FB.runs.map((r, k) => el('div', {class: 'tile', style: `--c:var(--s${k + 1})`},
    el('p', {class: 'tile-label'}, el('i', {class: 'swatch'}), r.model),
    el('p', {class: 'tile-device', text: r.device}),
    el('p', {class: 'tile-value', text: pct(r.passed, r.scored)}),
    el('p', {class: 'tile-cap', text: 'of tasks passed'}),
    el('div', {class: 'lv-rows'}, ...['L1', 'L2', 'L3'].map((lv) => {
      const [p, s] = r.levels[lv], share = s ? p / s : 0;
      const row = el('div', {class: 'lv-row', tabindex: 0, 'aria-label': `${runName(r)}, ${lv} (${LEVEL_HINT[lv]}): ${pct(p, s)} passed`},
        el('code', {text: lv}), el('span', {class: 'lv-bar'}, el('i', {style: `width:${100 * share}%`})), el('b', {text: pct(p, s)}));
      const show = (x, y) => showTip(x, y, el('b', {text: `${lv} · ${pct(p, s)}`}), el('small', {text: `${runName(r)} · ${LEVEL_HINT[lv]}`}));
      row.addEventListener('pointermove', (e) => show(e.clientX, e.clientY));
      row.addEventListener('pointerleave', hideTip);
      row.addEventListener('focus', () => { const b = row.getBoundingClientRect(); show(b.left, b.bottom - 14); });
      row.addEventListener('blur', hideTip);
      return row;
    })))));

  // Failed tasks by primary reason: one ranked bar list per run, all on one scale so that the columns compare.
  const most = Math.max(...FB.runs.flatMap((r) => r.reasons.map(([, n]) => n)));
  $('#reasons').replaceChildren(...FB.runs.map((r, k) => el('div', {class: 'reason-col', style: `--c:var(--s${k + 1})`},
    el('p', {class: 'reason-head'}, el('i', {class: 'swatch'}), runName(r), el('small', {text: `${r.failed} failed`})),
    ...r.reasons.map(([reason, n]) => {
      const row = el('div', {class: 'reason', tabindex: 0}, el('span', {text: reason[0].toUpperCase() + reason.slice(1)}),
        el('div', {class: 'rbar'}, el('i', {style: `width:calc((100% - 2.4em) * ${n / most})`}), el('b', {text: String(n)})));
      const show = (x, y) => showTip(x, y, el('b', {text: `${n} of ${r.failed} failed tasks`}), el('small', {text: runName(r)}));
      row.addEventListener('pointermove', (e) => show(e.clientX, e.clientY));
      row.addEventListener('pointerleave', hideTip);
      row.addEventListener('focus', () => { const b = row.getBoundingClientRect(); show(b.left, b.bottom - 14); });
      row.addEventListener('blur', hideTip);
      return row;
    }))));

  const frac = (p, s) => el('td', {}, `${p} / ${s} `, el('small', {text: pct(p, s)}));
  $('#rtable').replaceChildren(
    el('thead', {}, el('tr', {}, ...['Run', 'Passed', 'L1', 'L2', 'L3', 'Ended by itself', 'Median of passed runs', 'Unscored'].map((h) => el('th', {scope: 'col', text: h})))),
    el('tbody', {}, ...FB.runs.map((r, k) => el('tr', {},
      el('th', {scope: 'row'}, el('span', {style: `--c:var(--s${k + 1})`}, el('i', {class: 'swatch'}), runName(r))),
      frac(r.passed, r.scored), ...['L1', 'L2', 'L3'].map((lv) => el('td', {text: r.levels[lv].join(' / ')})),
      el('td', {text: `${r.self_ended} / ${r.passed + r.failed + r.unscored}`}),
      el('td', {text: `${r.median_steps} steps · ${r.median_seconds} s`}),
      el('td', {text: String(r.unscored)})))));

  // ---- Task browser. ----
  const MARK = {pass: '✓', fail: '✕', unscored: '–'};
  const filter = {device: 'iphone', level: '', app: '', q: ''};
  const open = new Set();  // ids of expanded rows
  function taskRow(t, runs) {
    const outcome = (r) => FB.status[`${r.run}/${t.id}`];
    const head = el('button', {type: 'button', 'aria-expanded': String(open.has(t.id))},
      el('span', {class: 'tid', text: t.id}), el('span', {class: 'tapp', text: t.app}), el('span', {class: 'tlevel', text: t.level}),
      el('span', {class: 'tinstr', text: t.instruction}),
      el('span', {class: 'touts'}, ...runs.map((r) => {
        const [status] = outcome(r);
        return el('span', {class: 'tout'}, el('span', {class: `mark ${status}`, text: MARK[status]}), `${r.model.split('-').slice(0, 2).join('-')} ${status}`);
      })));
    const row = el('div', {class: 'trow'}, head);
    const more = () => el('div', {class: 'tmore'},
      el('p', {class: 'lab', text: 'Passes only if all of these hold'}),
      el('ul', {}, ...t.success.map((s) => el('li', {text: s}))),
      el('p', {class: 'lab', text: 'Runs'}),
      el('ul', {}, ...runs.map((r) => {
        const [status, steps, seconds, reason] = outcome(r);
        return el('li', {text: `${runName(r)}: ${status} · ${steps} steps · ${seconds} s${reason ? ` · ${reason}` : ''}`});
      })),
      el('p', {class: 'mono fine', text: `step limit ${t.max_steps} · ${t.kind} · ${t.risk}${t.skills.length ? ` · ${t.skills.join(', ')}` : ''}`}));
    if (open.has(t.id)) row.append(more());
    head.addEventListener('click', () => {
      if (open.delete(t.id)) row.lastChild.remove(); else { open.add(t.id); row.append(more()); }
      head.setAttribute('aria-expanded', String(open.has(t.id)));
    });
    return row;
  }
  function drawTasks() {
    const all = FB.tasks[filter.device], runs = FB.runs.filter((r) => r.kind === filter.device), q = filter.q.trim().toLowerCase();
    const apps = [...new Set(all.map((t) => t.app))];
    if (!apps.includes(filter.app)) filter.app = '';
    $('#f-app').replaceChildren(el('option', {value: '', text: 'All'}), ...apps.map((a) => el('option', {text: a})));
    $('#f-app').value = filter.app;
    const shown = all.filter((t) => (!filter.level || t.level === filter.level) && (!filter.app || t.app === filter.app)
      && (!q || `${t.id} ${t.app} ${t.instruction}`.toLowerCase().includes(q)));
    $('#f-count').textContent = `${shown.length} of ${all.length} tasks`;
    $('#tlist').replaceChildren(...(shown.length ? shown.map((t) => taskRow(t, runs)) : [el('p', {class: 'empty', text: 'No task matches these filters.'})]));
  }
  for (const b of $$('#f-device button')) b.addEventListener('click', () => {
    filter.device = b.dataset.v;
    for (const o of $$('#f-device button')) o.setAttribute('aria-pressed', String(o === b));
    drawTasks();
  });
  $('#f-level').addEventListener('change', (e) => { filter.level = e.target.value; drawTasks(); });
  $('#f-app').addEventListener('change', (e) => { filter.app = e.target.value; drawTasks(); });
  $('#f-q').addEventListener('input', (e) => { filter.q = e.target.value; drawTasks(); });
  drawTasks();
})();
