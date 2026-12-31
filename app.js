const scene = (ex, t, turn = 0) => `<rect y="291" width="400" height="30" fill="#b9d2cc"/>${ex.prop ? ex.prop(t) : ''}${person(ex.pose(t, turn), ex.muscle, t)}${ex.over ? ex.over(t) : ''}`;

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
const backTo = hash => `<a class="back" href="${hash}"><span aria-hidden="true">←</span> वापस</a>`;
let raf = 0;

function home() {
  app.innerHTML = `<h1>आज किस हिस्से की कसरत करनी है?</h1><div class="parts">${PARTS.map(([id, n]) => `<a class="part" href="#${id}">${body(id)}<b>${n}</b></a>`).join('')}</div>`;
}
let place = 'g';
try { place = localStorage.getItem('place') === 'h' ? 'h' : 'g'; } catch {}
function list(part) {
  const items = Object.entries(EX).filter(([, e]) => e.part === part && e.at.includes(place));
  app.innerHTML = `${backTo('#')}<h1>${PARTS.find(p => p[0] === part)[1]} की कसरत चुनें</h1>
    <div class="switch place"><button data-p="g" aria-pressed="${place === 'g'}">जिम में</button><button data-p="h" aria-pressed="${place === 'h'}">घर पर</button></div>
    <div class="rows">${items.map(([id, e]) => `<a class="row" href="#${part}/${id}"><svg viewBox="0 0 400 312" aria-hidden="true"></svg>
      <div><b>${e.name}</b><span>${e.count}</span><i class="see">${ICON.play}देखें</i></div></a>`).join('')}</div>`;
  app.querySelectorAll('.place button').forEach(b => b.onclick = () => {
    place = b.dataset.p; try { localStorage.setItem('place', place); } catch {}
    cancelAnimationFrame(raf); list(part); app.querySelector(`[data-p=${place}]`).focus({ preventScroll: true });
  });
  /* only the cards on screen move, at half speed of drawing, so old phones stay smooth */
  const svgs = [...app.querySelectorAll('.row > svg')], seen = new Set();
  svgs.forEach((g, i) => g.innerHTML = scene(items[i][1], .5));
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
  svgs.forEach(g => io.observe(g));
  let skip = false;
  animate((t, turn) => { if ((skip = !skip)) seen.forEach(g => g.innerHTML = scene(items[svgs.indexOf(g)][1], t, turn)); });
}
function animate(draw, onPhase = () => {}, HOLD = 450) {
  const UP = 1500, DOWN = 1700, REST = 350, ALL = UP + HOLD + DOWN + REST;
  const ease = x => x * x * (3 - 2 * x);
  let clock = 0, last = 0, paused = matchMedia('(prefers-reduced-motion: reduce)').matches, phase = -1;
  const step = now => {
    raf = requestAnimationFrame(step);
    const dt = last ? Math.min(now - last, 60) : 0; last = now;
    if (paused && phase >= 0) return;
    clock += dt;
    const c = clock % ALL, turn = Math.floor(clock / ALL) % 2;
    const t = c < UP ? ease(c / UP) : c < UP + HOLD ? 1 : c < UP + HOLD + DOWN ? 1 - ease((c - UP - HOLD) / DOWN) : 0;
    const p = c < UP + HOLD ? 0 : 1;
    if (p !== phase) onPhase(phase = p);
    draw(t, turn);
  };
  raf = requestAnimationFrame(step);
  return { toggle: () => (paused = !paused), get paused() { return paused; } };
}

function exercise(part, id) {
  const ex = EX[id];
  app.innerHTML = `${backTo('#' + part)}
    <div class="stage"><svg id="fig" viewBox="0 0 400 312" role="img" aria-label="${ex.name} करने का तरीका"></svg><span class="phase"></span>
      <button class="pause" aria-label="रोकें">${ICON.pause}</button></div>
    ${ex.clip ? `<div class="switch"><button data-v="0" aria-pressed="true">एनिमेशन</button><button data-v="1" aria-pressed="false">असली वीडियो</button></div><p class="credit" hidden>वीडियो: Goulart, wger.de (CC BY-SA 4.0)</p>` : ''}
    <h1 class="name">${ex.name}</h1><p class="meta"><b>${ex.count}</b><br>ज़रूरत: ${ex.need}</p>
    <button class="speak">${ICON.speaker}<span>सुनकर समझें</span></button><p class="novoice" role="status" hidden></p>
    <ol>${ex.steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol><p class="safe">${SAFE}</p>`;
  const $ = q => app.querySelector(q), fig = $('#fig'), stage = $('.stage'), label = $('.phase'), pause = $('.pause');
  fig.innerHTML = scene(ex, 0);
  const anim = animate((t, turn) => fig.innerHTML = scene(ex, t, turn), p => label.textContent = ex.words[p], ex.hold);
  const paint = () => { const v = $('video'), off = v ? v.paused : anim.paused; pause.innerHTML = off ? ICON.play : ICON.pause; pause.setAttribute('aria-label', off ? 'चलाएँ' : 'रोकें'); };
  pause.onclick = () => { const v = $('video'); if (v) v.paused ? v.play() : v.pause(); else anim.toggle(); paint(); };
  paint();
  app.querySelectorAll('.switch button').forEach(b => b.onclick = () => {
    const real = b.dataset.v === '1';
    app.querySelectorAll('.switch button').forEach(x => x.setAttribute('aria-pressed', x === b));
    stage.querySelectorAll('video, .wait').forEach(x => x.remove());
    fig.style.display = label.style.display = real ? 'none' : ''; $('.credit').hidden = !real;
    if (real) {
      const v = Object.assign(document.createElement('video'), { src: CLIPS + ex.clip, muted: true, loop: true, playsInline: true, autoplay: true });
      const w = Object.assign(document.createElement('div'), { className: 'wait', textContent: 'वीडियो आ रहा है…' });
      v.onplaying = () => { w.remove(); paint(); }; v.onpause = paint;
      v.onerror = () => w.textContent = 'वीडियो नहीं चला। इंटरनेट देखें।';
      stage.prepend(v); v.after(w);
    }
    paint();
  });
  $('.speak').onclick = () => speaking ? hush() : speak(ex);
}

/* ---------- read the steps aloud in Hindi ---------- */
let speaking = false, run = 0;
const synth = window.speechSynthesis;
if (synth) synth.getVoices();
function hush() {
  run++; speaking = false; if (synth) synth.cancel();
  app.querySelectorAll('li.now').forEach(l => l.classList.remove('now'));
  const b = app.querySelector('.speak'); if (b) b.innerHTML = `${ICON.speaker}<span>सुनकर समझें</span>`;
}
function speak(ex) {
  const note = app.querySelector('.novoice'), voices = synth ? synth.getVoices() : [], hindi = voices.find(v => /^hi/i.test(v.lang));
  if (!synth || (voices.length && !hindi)) { note.textContent = 'इस फ़ोन में हिंदी आवाज़ नहीं है। नीचे लिखे तरीके को पढ़ें।'; note.hidden = false; return; }
  hush(); speaking = true; const mine = run, rows = [...app.querySelectorAll('li')];
  app.querySelector('.speak').innerHTML = `${ICON.stop}<span>आवाज़ बंद करें</span>`;
  const lines = [ex.name + '।', ...ex.steps, ex.count + '।', SAFE];
  const next = i => {
    if (mine !== run) return;
    rows.forEach((r, k) => r.classList.toggle('now', k === i - 1));
    if (i >= lines.length) return hush();
    const u = new SpeechSynthesisUtterance(lines[i]); u.lang = 'hi-IN'; u.rate = .85; if (hindi) u.voice = hindi;
    u.onend = () => setTimeout(() => next(i + 1), 350);
    u.onerror = e => { if (mine === run && e.error !== 'canceled' && e.error !== 'interrupted') { hush(); note.textContent = 'आवाज़ नहीं चली। फिर से दबाएँ।'; note.hidden = false; } };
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
  cancelAnimationFrame(raf); hush();
  const [part, id] = location.hash.slice(1).split('/');
  const open = Object.hasOwn(EX, id || '') && EX[id].part === part;
  if (open) exercise(part, id); else if (PARTS.some(p => p[0] === part)) list(part); else home();
  stayAwake(open);
}
addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  e.preventDefault();
  const depth = history.state?.depth || 0, back = a.classList.contains('back');
  if (back && depth) return history.back();
  history[back ? 'replaceState' : 'pushState']({ depth: back ? 0 : depth + 1 }, '', a.getAttribute('href'));
  route(); scrollTo(0, 0);
});
addEventListener('popstate', route);
route();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
