const scene = (ex, t, turn = 0, p = 0) => `<rect class="bg" x="-300" y="291" width="1000" height="90" fill="#b9d2cc"/>${ex.prop ? ex.prop(t) : ''}${ex.front ? '' : arrows(ex, turn, p)}${person(ex.pose(t, turn, p), ex.muscle, t)}${ex.over ? ex.over(t) : ''}${ex.front ? `<g transform="translate(${ex.front})">${arrows(ex, turn, p)}</g>` : ''}`;

/* zoom in so the person fills the picture through the whole movement */
const ruler = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
ruler.setAttribute('style', 'position:absolute;top:0;left:0;width:1px;height:1px;overflow:hidden;visibility:hidden;pointer-events:none');
ruler.setAttribute('viewBox', '0 0 400 312'); ruler.setAttribute('aria-hidden', 'true');
document.body.append(ruler);
function frame(ex) {
  if (ex.view) return ex.view;
  ruler.innerHTML = [[0, 0, 0], [.5, 0, 0], [1, 0, 1], [0, 1, 1], [1, 1, 0]].map(a => scene(ex, ...a)).join('');
  ruler.querySelectorAll('.bg').forEach(e => e.remove());
  const b = ruler.getBBox(), top = b.y - 16, w = Math.max(b.width + 44, (306 - top) * 400 / 312, 250), h = w * 312 / 400;
  ruler.innerHTML = '';
  return ex.view = [b.x + b.width / 2 - w / 2, 306 - h, w, h].map(f).join(' ');
}

/* front (or back) view for the home tiles */
function body(part) {
  const back = part === 'back', h = d => `<g stroke="${C.hot}" fill="${C.hot}" stroke-linecap="round">${d}</g>`;
  const l = (x1, y1, x2, y2, w, c) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const hot = {
    chest: '<ellipse cx="51" cy="57" rx="8" ry="6"/><ellipse cx="69" cy="57" rx="8" ry="6"/>',
    back: '<path d="M46 50h28l-6 32h-16z" stroke-width="4" stroke-linejoin="round"/>',
    shoulder: '<circle cx="38" cy="50" r="8"/><circle cx="82" cy="50" r="8"/>',
    arm: '<path d="M33 60L29 76M87 60L91 76" stroke-width="10"/>',
    belly: '<rect x="50" y="68" width="20" height="24" rx="7"/>',
    leg: '<path d="M51 114L50 138M69 114L70 138" stroke-width="12"/>' }[part];
  return `<svg viewBox="8 0 104 200" aria-hidden="true">
    ${l(50, 106, 48, 182, 17, C.pant)}${l(70, 106, 72, 182, 17, C.pant)}${l(47, 191, 42, 192, 9, '#9fb0ae')}${l(73, 191, 78, 192, 9, '#9fb0ae')}
    ${l(38, 52, 27, 82, 12, C.skin)}${l(27, 82, 24, 108, 10, C.skin)}${l(82, 52, 93, 82, 12, C.skin)}${l(93, 82, 96, 108, 10, C.skin)}
    ${l(38, 51, 34, 63, 15, C.tee)}${l(82, 51, 86, 63, 15, C.tee)}
    ${l(60, 30, 60, 44, 12, C.skinFar)}<rect x="37" y="42" width="46" height="58" rx="12" fill="${C.tee}"/><rect x="41" y="92" width="38" height="20" rx="7" fill="${C.pant}"/>
    <circle cx="60" cy="20" r="15" fill="${back ? C.hair : C.skin}"/>${back ? '' : `<path d="M45 20a15 15 0 0 1 30 0q-5-9-15-9t-15 9z" fill="${C.hair}"/><circle cx="54.500" cy="20" r="1.700"/><circle cx="65.500" cy="20" r="1.700"/><path d="M54 27q6-3 12 0" stroke="${C.hair}" stroke-width="3" stroke-linecap="round" fill="none"/>`}
    ${h(hot)}</svg>`;
}

/* ---------- screens ---------- */
const app = document.getElementById('app');
const ICON = {
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8a5 5 0 0 1 0 8M18.500 5a9 9 0 0 1 0 14" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14v14H5z"/></svg>' };
/* text size: the choice stays on this phone */
const SIZES = [.85, 1, 1.15, 1.3];
let size = 1;
try { const s = localStorage.getItem('size'); if (s !== null && SIZES[s]) size = +s; } catch {}
const sizeButtons = () => `<div class="size"><button data-size="-1" aria-label="अक्षर छोटे करें">अ−</button><button data-size="1" aria-label="अक्षर बड़े करें">अ+</button></div>`;
function applySize() {
  document.documentElement.style.setProperty('--fs', SIZES[size]);
  app.querySelectorAll('.size button').forEach(b => b.disabled = !SIZES[size + +b.dataset.size]);
}
app.addEventListener('click', e => {
  const b = e.target.closest('.size button');
  if (!b) return;
  size += +b.dataset.size; try { localStorage.setItem('size', size); } catch {}
  applySize();
});
const backTo = hash => `<div class="head"><a class="back" href="${hash}"><span aria-hidden="true">←</span> वापस</a>${sizeButtons()}</div>`;
let raf = 0;

function home() {
  app.innerHTML = `<div class="head">${sizeButtons()}</div><h1>आज किस हिस्से की कसरत करनी है?</h1><div class="parts">${PARTS.map(([id, n]) => `<a class="part" href="#${id}">${body(id)}<b>${n}</b></a>`).join('')}</div>`;
}
let place = 'g', scrollToPick = false;
try { place = localStorage.getItem('place') === 'h' ? 'h' : 'g'; } catch {}
const partName = part => PARTS.find(p => p[0] === part)[1];
const HINT = { warm: ['पहले वार्म-अप करें', 'शरीर को तैयार करने के लिए'], cool: ['आख़िर में स्ट्रेचिंग करें', 'शरीर को आराम देने के लिए'] };
const stepCard = (part, kind, n) => `<section class="step"><h2><i>${n}</i>${HINT[kind][0]}</h2>
  <a class="duo" href="#${part}/${kind}/1"><svg data-flow="${kind}" aria-hidden="true"></svg><span>${flowMoves(kind, part).length} आसान ${kind === 'warm' ? 'हलचल' : 'स्ट्रेच'}, ${HINT[kind][1]}</span><b class="go">${ICON.play}${FLOW[kind].title} शुरू करें</b></a></section>`;

function list(part) {
  const items = Object.entries(EX).filter(([, e]) => e.part === part && e.at.includes(place));
  app.innerHTML = `${backTo('#')}<h1>${partName(part)} की कसरत</h1>${stepCard(part, 'warm', 1)}
    <section class="step" id="pick"><h2><i>2</i>अब कसरत चुनें</h2>
    <div class="switch place"><button data-p="g" aria-pressed="${place === 'g'}">जिम में</button><button data-p="h" aria-pressed="${place === 'h'}">घर पर</button></div>
    <div class="rows">${items.map(([id, e]) => `<a class="row" href="#${part}/${id}"><svg data-ex="${id}" aria-hidden="true"></svg>
      <div><b>${e.name}</b><span>${e.count}</span><i class="see">${ICON.play}देखें</i></div></a>`).join('')}</div></section>${stepCard(part, 'cool', 3)}`;
  app.querySelectorAll('.place button').forEach(b => b.onclick = () => {
    place = b.dataset.p; try { localStorage.setItem('place', place); } catch {}
    const y = scrollY; cancelAnimationFrame(raf); list(part); applySize(); scrollTo(0, y); app.querySelector(`[data-p=${place}]`).focus({ preventScroll: true });
  });
  /* only the pictures on screen move, at half speed of drawing, so old phones stay smooth */
  const pics = new Map([...app.querySelectorAll('svg[data-ex], svg[data-flow]')].map(g => [g, g.dataset.ex ? EX[g.dataset.ex] : flowMoves(g.dataset.flow, part)[0]])), seen = new Set();
  pics.forEach((ex, g) => { g.setAttribute('viewBox', frame(ex)); g.innerHTML = scene(ex, .5); });
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
  pics.forEach((ex, g) => io.observe(g));
  let skip = false;
  animate((t, turn, p) => { if ((skip = !skip)) seen.forEach(g => g.innerHTML = scene(pics.get(g), t, turn, p)); });
  if (scrollToPick) { scrollToPick = false; requestAnimationFrame(() => app.querySelector('#pick').scrollIntoView()); }
}

/* one loop: move, stay, come back, rest. Tells onPhase what is happening and, for timed holds, the seconds left. */
function animate(draw, onPhase = () => {}, { hold = 700, speed = 1, timer = false } = {}) {
  const UP = 1800 / speed, DOWN = 2000 / speed, REST = 350 / speed, ALL = UP + hold + DOWN + REST;
  const ease = x => x * x * (3 - 2 * x);
  let clock = 0, last = 0, paused = matchMedia('(prefers-reduced-motion: reduce)').matches, was = '';
  const step = now => {
    raf = requestAnimationFrame(step);
    const dt = last ? Math.min(now - last, 60) : 0; last = now;
    if (paused && was) return;
    clock += dt;
    const c = clock % ALL, turn = Math.floor(clock / ALL) % 2, p = c < UP + hold ? 0 : 1;
    const t = c < UP ? ease(c / UP) : !p ? 1 : c < UP + hold + DOWN ? 1 - ease((c - UP - hold) / DOWN) : 0;
    const left = timer && !p && c >= UP ? Math.ceil((UP + hold - c) / 1000) : 0;
    if (was !== p + '/' + left) { was = p + '/' + left; onPhase(p, left); }
    draw(t, turn, p);
  };
  raf = requestAnimationFrame(step);
  return { toggle: () => (paused = !paused), get paused() { return paused; } };
}

/* one move on its own screen: exercise, warm-up or stretch */
function show(ex, { back, top = '', bottom = '', rest = false }) {
  app.innerHTML = `${backTo(back)}${top}
    <h1 class="name">${ex.name}</h1><p class="meta"><b>${ex.count}</b>${ex.need ? `<br>ज़रूरत: ${ex.need}` : ''}</p>
    ${rest ? `<div class="rest"><p><b>${REST} सेकंड आराम करें</b>हर सेट के बाद गहरी साँस लें</p><button aria-label="${REST} सेकंड का आराम शुरू करें"></button></div>` : ''}
    <div class="stage"><div class="view"><svg id="fig" viewBox="${frame(ex)}" role="img" aria-label="${ex.name} करने का तरीका"></svg></div>
      <div class="bar"><span class="phase"></span><button class="pause"></button></div></div>
    ${ex.clip ? `<div class="switch"><button data-v="0" aria-pressed="true">एनिमेशन</button><button data-v="1" aria-pressed="false">असली वीडियो</button></div><p class="credit" hidden>वीडियो: Goulart, wger.de (CC BY-SA 4.0)</p>` : ''}
    <p class="posture"><b>सही मुद्रा</b>${ex.posture}</p>
    <button class="speak"></button><p class="novoice" role="status" hidden></p>
    <ol>${ex.steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol>
    ${ex.mistakes ? `<details class="wrong"><summary>आम गलतियाँ देखें</summary><ul>${ex.mistakes.map(m => `<li>${m}</li>`).join('')}</ul></details>` : ''}<p class="safe">${SAFE}</p>${bottom}`;
  const $ = q => app.querySelector(q), fig = $('#fig'), view = $('.view'), label = $('.phase'), pause = $('.pause');
  fig.innerHTML = scene(ex, 0);
  const anim = animate((t, turn, p) => fig.innerHTML = scene(ex, t, turn, p), (p, left) => label.textContent = left ? `रुकें: ${left}` : ex.words[p], ex);
  const paint = () => { const v = $('video'), off = v ? v.paused : anim.paused; pause.innerHTML = off ? ICON.play : ICON.pause; pause.setAttribute('aria-label', off ? 'चलाएँ' : 'रोकें'); };
  pause.onclick = () => { const v = $('video'); if (v) v.paused ? v.play() : v.pause(); else anim.toggle(); paint(); };
  paint(); hush();
  app.querySelectorAll('.switch button').forEach(b => b.onclick = () => {
    const real = b.dataset.v === '1';
    app.querySelectorAll('.switch button').forEach(x => x.setAttribute('aria-pressed', x === b));
    view.querySelectorAll('video, .wait').forEach(x => x.remove());
    fig.style.display = real ? 'none' : ''; label.style.visibility = real ? 'hidden' : ''; $('.credit').hidden = !real;
    if (real) {
      const v = Object.assign(document.createElement('video'), { src: CLIPS + ex.clip, muted: true, loop: true, playsInline: true, autoplay: true });
      const w = Object.assign(document.createElement('div'), { className: 'wait', textContent: 'वीडियो आ रहा है…' });
      v.onplaying = () => { w.remove(); paint(); }; v.onpause = paint;
      v.onerror = () => w.textContent = 'वीडियो नहीं चला। इंटरनेट देखें।';
      view.prepend(v); v.after(w);
    }
    paint();
  });
  $('.speak').onclick = () => speaking ? hush() : speak([[ex.name + '। ' + ex.count + '।'], [ex.posture, $('.posture')], ...ex.steps.map((s, i) => [s, app.querySelectorAll('ol li')[i]]),
    ...($('.wrong')?.open ? [['ये गलतियाँ न करें।'], ...ex.mistakes.map((m, i) => [m, app.querySelectorAll('.wrong li')[i]])] : []),
    ...(rest ? [[`हर सेट के बाद गहरी साँस लें, और ${REST} सेकंड आराम करें।`, $('.rest')]] : []), [SAFE]]);
  if (rest) { restIdle(); $('.rest button').onclick = () => restTimer ? restStop() : restStart(); }
}
const exercise = (part, id) => show(EX[id], { back: '#' + part, rest: true,
  bottom: `<div class="after"><p>कसरत पूरी हो गई?</p><a class="go" href="#${part}/cool/1">${ICON.play}अब स्ट्रेचिंग करें</a></div>` });

/* warm-up or stretching: one move after another */
function flow(part, kind, n) {
  const moves = flowMoves(kind, part), last = n === moves.length;
  const next = !last ? `<a class="go next" href="#${part}/${kind}/${n + 1}">अगला: ${moves[n].name}</a>`
    : kind === 'warm' ? `<a class="go next done" href="#${part}">अब कसरत चुनें</a>` : `<a class="go next home" href="#">पूरा हुआ</a>`;
  show(moves[n - 1], { back: '#' + part, bottom: `<div class="sticky">${next}</div>`,
    top: `<p class="count"><b>${FLOW[kind].title}</b><span>${moves.length} में से ${n}</span></p><div class="dots" aria-hidden="true">${moves.map((_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</div>` });
}

/* ---------- 30 second rest between sets ---------- */
let restTimer = 0;
const restIdle = () => { const b = app.querySelector('.rest button'); if (b) { b.innerHTML = `${ICON.play}<span>${REST}</span>`; b.classList.remove('on'); } };
function restStop() { clearInterval(restTimer); restTimer = 0; restIdle(); }
function restStart() {
  hush();
  const end = Date.now() + REST * 1000, b = app.querySelector('.rest button');
  const tick = () => {
    const left = Math.ceil((end - Date.now()) / 1000);
    if (left > 0) { b.innerHTML = `<span>${left}</span>`; b.classList.add('on'); return; }
    restStop(); if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
    speak([['आराम पूरा हुआ। अगला सेट शुरू करें।']], true);
  };
  restTimer = setInterval(tick, 200); tick();
}

/* ---------- read aloud in Hindi: a list of [sentence, element to highlight] ---------- */
let speaking = false, run = 0;
const synth = window.speechSynthesis;
if (synth) synth.getVoices();
function hush() {
  run++; speaking = false; if (synth) synth.cancel();
  app.querySelectorAll('.now').forEach(l => l.classList.remove('now'));
  const b = app.querySelector('.speak'); if (b) b.innerHTML = `${ICON.speaker}<span>सुनकर समझें</span>`;
}
function speak(lines, quiet = false) {
  const note = app.querySelector('.novoice'), voices = synth ? synth.getVoices() : [], hindi = voices.find(v => /^hi/i.test(v.lang));
  const say = text => { if (!quiet) { note.textContent = text; note.hidden = false; } };
  if (!synth || (voices.length && !hindi)) return say('इस फ़ोन में हिंदी आवाज़ नहीं है। नीचे लिखे तरीके को पढ़ें।');
  hush(); speaking = true; const mine = run;
  app.querySelector('.speak').innerHTML = `${ICON.stop}<span>आवाज़ बंद करें</span>`;
  const next = i => {
    if (mine !== run) return;
    app.querySelectorAll('.now').forEach(l => l.classList.remove('now'));
    if (i >= lines.length) return hush();
    const u = new SpeechSynthesisUtterance(lines[i][0]); u.lang = 'hi-IN'; u.rate = .85; if (hindi) u.voice = hindi;
    if (lines[i][1]) lines[i][1].classList.add('now');
    u.onend = () => setTimeout(() => next(i + 1), 350);
    u.onerror = e => { if (mine === run && e.error !== 'canceled' && e.error !== 'interrupted') { hush(); say('आवाज़ नहीं चली। फिर से दबाएँ।'); } };
    synth.speak(u);
  };
  next(0);
}

/* ---------- keep the screen on while an exercise is open ---------- */
let lock = null;
async function stayAwake(on) {
  try {
    if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.onrelease = () => lock = null; }
    if (!on && lock) lock.release();
  } catch {}
}
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); else if (app.querySelector('.stage')) stayAwake(true); });

/* ---------- moving between screens; the phone's own back button works too ---------- */
function route() {
  cancelAnimationFrame(raf); restStop(); hush();
  const [part, id = '', n] = location.hash.slice(1).split('/'), known = PARTS.some(p => p[0] === part);
  const moves = known && Object.hasOwn(FLOW, id) ? flowMoves(id, part).length : 0, open = !!moves || (Object.hasOwn(EX, id) && EX[id].part === part);
  if (moves) flow(part, id, Math.min(Math.max(1, Math.floor(+n) || 1), moves)); else if (open) exercise(part, id); else if (known) list(part); else home();
  applySize(); stayAwake(open);
}
addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  e.preventDefault();
  const depth = history.state?.depth || 0, is = c => a.classList.contains(c);
  scrollToPick = is('done');
  if ((is('back') || is('done')) && depth) return history.back();
  if (is('home') && depth) return history.go(-depth);
  /* moving to the next warm-up or stretch replaces this one, so "back" always returns to the list */
  const same = is('back') || is('next');
  history[same ? 'replaceState' : 'pushState']({ depth: same ? depth : depth + 1 }, '', a.getAttribute('href'));
  route(); scrollTo(0, 0);
});
addEventListener('popstate', route);
route();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
