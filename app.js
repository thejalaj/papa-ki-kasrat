/* one picture. see: { arrow: false } hides the arrow, { spine: true } shows the straight-back line, { glow: 0-1 } lights the muscle */
function scene(ex, t, turn = 0, p = 0, see = {}) {
  const pose = ex.pose(t, turn, p), arrow = see.arrow === false || ex.breathing ? '' : arrows(ex, turn, p);
  return `<rect class="bg" x="-300" y="289" width="1000" height="92" fill="#bcd4ce"/><rect class="bg" x="-300" y="289" width="1000" height="2" fill="#9fbdb5"/>${ex.prop ? ex.prop(t) : ''}${shadow(pose)}${ex.front ? '' : arrow}${person(pose, ex.muscle, see.glow ?? t, see.spine)}${ex.over ? ex.over(t) : ''}${ex.front && arrow ? `<g transform="translate(${ex.front})">${arrow}</g>` : ''}`;
}

/* zoom in so the person fills the picture through the whole movement */
const ruler = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
ruler.setAttribute('style', 'position:absolute;top:0;left:0;width:1px;height:1px;overflow:hidden;visibility:hidden;pointer-events:none');
ruler.setAttribute('viewBox', '0 0 400 312'); ruler.setAttribute('aria-hidden', 'true');
document.body.append(ruler);
function frame(ex) {
  if (ex.view) return ex.view;
  const both = /turn/.test(ex.pose) ? [[0, 1, 1], [1, 1, 0]] : [];
  ruler.innerHTML = [[0, 0, 0], [.5, 0, 0], [1, 0, 1], ...both].map(a => scene(ex, ...a)).join('');
  ruler.querySelectorAll('.bg').forEach(e => e.remove());
  const b = ruler.getBBox(), top = b.y - 16, w = Math.max(b.width + 44, (306 - top) * 400 / 312, 250), h = w * 312 / 400;
  ruler.textContent = '';
  return ex.view = [b.x + b.width / 2 - w / 2, 306 - h, w, h].map(f).join(' ');
}

/* front (or back) view for the body part tiles */
function body(part) {
  const back = part === 'back', two = d => d + `<g transform="matrix(-1 0 0 1 120 0)">${d}</g>`, P = (d, c, more = '') => `<path d="${d}" fill="${c}" ${more}/>`;
  const hot = {
    chest: two(P('M59 53C52 49 44 51 43 57C43 64 51 67 59 63Z', C.hot)),
    back: P('M45 50C52 54 68 54 75 50C75 62 70 74 64 83H56C50 74 45 62 45 50Z', C.hot),
    shoulder: two(P('M41 44C33 45 29 52 29 61C35 61 42 55 44 47Z', C.hot)),
    arm: two(P('M30 63C27 68 26 76 28 81C33 81 37 74 37 66Z', C.hot)),
    belly: two([67, 76, 85].map(y => `<rect x="51" y="${y}" width="8" height="7.500" rx="2.500" fill="${C.hot}"/>`).join('')),
    leg: two(P('M45 109C43 122 45 140 49 147C54 140 57.500 122 57 111C54 106 47 105 45 109Z', C.hot)) }[part];
  return `<svg viewBox="8 0 104 200" aria-hidden="true"><ellipse cx="60" cy="193" rx="34" ry="5" fill="#04181c" opacity=".12"/>
    ${two(P('M43.500 182H56.500C58 187 58 192 55.500 194H40.500C37.500 192 39 186 43.500 182Z', C.shoe) + P('M38.500 192H57V195H40C38.500 195 38 193.500 38.500 192Z', '#fff'))}
    ${two(P('M42 97C40 120 42 150 43.500 185H56.500C58 160 59.500 138 60 114V97Z', C.pant) + P('M42 97C40 120 42 150 43.500 185H47C45 150 44 125 46 97Z', '#fff', 'opacity=".12"'))}
    ${two(P('M36 47C29 57 27 70 25 82C23 92 22 99 21.500 106C21 114 29 115 30 107C32 98 35 88 37 80C39 70 41 60 42 54Z', C.skin) + P('M38 43C31 46 28.500 55 27.500 66L39.500 69C41 60 43 52 44 47Z', C.teeFar))}
    <rect x="54.500" y="29" width="11" height="15" rx="4" fill="${C.skinFar}"/>${P('M50 39C44 41 38 42 36 47C38 60 41 72 41 84C41 92 40 98 40 102H80C80 98 79 92 79 84C79 72 82 60 84 47C82 42 76 41 70 39C66 45 54 45 50 39Z', C.tee)}
    ${two(`<ellipse cx="47" cy="21" rx="2.500" ry="4" fill="${C.skin}"/>`)}<path d="M60 5C51 5 47 12 48 21C49 30 54 36 60 36C66 36 71 30 72 21C73 12 69 5 60 5Z" fill="${back ? C.hair : C.skin}"/>
    ${back ? P('M50 27C52 33 56 36 60 36C64 36 68 33 70 27C66 31 54 31 50 27Z', C.skin) : P('M47 20C46 8 52 3 60 3C68 3 74 8 73 20C71.500 14 69 11.500 66 11C62 12.500 55 12.500 52 11.500C49.500 12.500 48.500 15 47 20Z', C.hair) + two('<ellipse cx="55" cy="20" rx="2" ry="1.500" fill="#fff"/><circle cx="55" cy="20" r="1.200" fill="#2a1a10"/><path d="M52 16.800Q55 15.500 57.500 16.800" fill="none" stroke="#767f83" stroke-width="1.500" stroke-linecap="round"/>') + P('M54 28C56 25.500 58.500 25.500 60 26.300C61.500 25.500 64 25.500 66 28C63 29 57 29 54 28Z', C.hair) + '<path d="M57.500 31H62.500" stroke="#8a4a33" stroke-width="1.200" stroke-linecap="round"/>'}
    ${hot}</svg>`;
}

/* ---------- movement ---------- */
let raf = 0;
const ease = x => x * x * (3 - 2 * x), calm = matchMedia('(prefers-reduced-motion: reduce)');
/* the free-running loop: move, stay, come back, rest */
function cycle({ hold = 700, speed = 1, timer = false, tempo } = {}) {
  const [UP, STAY, DOWN] = tempo || [1800 / speed, hold, 2400 / speed], ALL = UP + STAY + DOWN + 350 / speed;
  return clock => {
    const c = clock % ALL, p = c < UP + STAY ? 0 : 1;
    return { t: c < UP ? ease(c / UP) : !p ? 1 : c < UP + STAY + DOWN ? 1 - ease((c - UP - STAY) / DOWN) : 0, turn: Math.floor(clock / ALL) % 2, p, left: timer && !p && c >= UP ? Math.ceil((UP + STAY - c) / 1000) : 0 };
  };
}
/* the big picture: loops by itself until the narrator takes over with to() and wait() */
function performer(ex, draw, onPhase) {
  const at = cycle(ex), jobs = new Set();
  let clock = 0, last = 0, paused = calm.matches, loop = true, drawn = false, was = '', cost = 0, skip = false;
  const me = { now: { t: 0, turn: 0, p: 0 }, see: {},
    loop() { jobs.clear(); loop = true; clock = 0; was = ''; me.see = {}; },
    take() { jobs.clear(); loop = false; paused = false; me.see = {}; },
    to(t, ms) { const from = me.now.t; if (Math.abs(from - t) < .01) return Promise.resolve(); me.now.p = t < from ? 1 : 0; return me.job(ms, k => me.now.t = lerp(from, t, ease(k))); },
    wait(ms, tick) { let said = -1; return me.job(ms, (k, at) => { const left = Math.ceil((ms - at) / 1000); if (tick && left !== said) tick(said = left); }); },
    skip() { for (const j of jobs) j.at = j.ms; },
    job: (ms, run) => new Promise(done => jobs.add({ at: 0, ms: Math.max(ms, 1), run, done })),
    toggle: () => paused = !paused, get paused() { return paused; } };
  const step = ms => {
    raf = requestAnimationFrame(step);
    const dt = last ? Math.min(ms - last, 60) : 0; last = ms;
    if (paused && drawn) return;
    if (loop) { clock += dt; Object.assign(me.now, at(clock)); const k = me.now.turn + '/' + me.now.p + '/' + me.now.left; if (k !== was) { was = k; onPhase(me.now); } }
    for (const j of [...jobs]) { j.at = Math.min(j.at + dt, j.ms); j.run(j.at / j.ms, j.at); if (j.at === j.ms) { jobs.delete(j); j.done(); } }
    if (drawn && cost > 9 && (skip = !skip)) return;
    const begun = performance.now(); drawn = true; draw(me.now, me.see); cost = cost * .9 + (performance.now() - begun) * .1;
  };
  raf = requestAnimationFrame(step);
  return me;
}

/* ---------- screens ---------- */
const app = document.getElementById('app');
const ICON = {
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8a5 5 0 0 1 0 8M18.500 5a9 9 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  write: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16.5V20h3.5L18 9.500 14.500 6zM19.500 8l1.200-1.200a1 1 0 0 0 0-1.400l-2.100-2.100a1 1 0 0 0-1.400 0L16 4.500z"/></svg>',
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 9l6 6M22 9l-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14v14H5z"/></svg>' };
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
/* text size: the choice stays on this phone */
const SIZES = [.85, 1, 1.15, 1.3];
let size = SIZES[store.get('size') ?? 1] ? +(store.get('size') ?? 1) : 1;
/* sound on or off. Not remembered on purpose: every time the app is opened the sound is on */
let muted = false;
const soundButton = () => `<button class="sound" aria-label="${muted ? 'आवाज़ चालू करें' : 'आवाज़ बंद करें'}">${muted ? ICON.mute : ICON.speaker}</button>`;
function setMuted(on) {
  muted = on; const b = app.querySelector('.sound');
  if (b) { const had = document.activeElement === b; b.outerHTML = soundButton(); if (had) app.querySelector('.sound').focus({ preventScroll: true }); }
  if (on) cutSpeech(); voiceNote();
}
const sizeButtons = () => `<div class="size">${soundButton()}<button data-size="-1" aria-label="अक्षर छोटे करें">अ−</button><button data-size="1" aria-label="अक्षर बड़े करें">अ+</button></div>`;
function applySize() {
  document.documentElement.style.setProperty('--fs', SIZES[size]);
  app.querySelectorAll('[data-size]').forEach(b => b.disabled = !SIZES[size + +b.dataset.size]);
}
app.addEventListener('click', e => {
  if (e.target.closest('.sound')) return setMuted(!muted);
  const b = e.target.closest('[data-size]');
  if (b) { size += +b.dataset.size; store.set('size', size); applySize(); }
});
const backTo = hash => `<div class="head">${hash === null ? '' : `<a class="back" href="${hash}"><span aria-hidden="true">←</span> वापस</a>`}${sizeButtons()}</div>`;

/* small pictures: drawn only when they come on screen, and only one moves at a time, so lists stay light */
const pic = key => `<svg data-pic="${key}" aria-hidden="true"></svg>`;
const moveOf = key => { const [a, b, c] = key.split('/'); return a === 'ex' ? EX[b] : a === 'yoga' ? ASANA[b] : flowMoves(a, b)[+c || 0]; };
let watcher = null;
function wakePictures() {
  if (watcher) watcher.disconnect();
  const pics = [...app.querySelectorAll('svg[data-pic]')], shown = new Map();
  if (!pics.length) return;
  let live = null, at = null, start = 0, odd = false;
  const still = g => { const ex = moveOf(g.dataset.pic); if (!g.was) g.setAttribute('viewBox', frame(ex)); paintInto(g, scene(ex, .6)); };
  watcher = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting && !e.target.was) still(e.target); shown.set(e.target, e.intersectionRatio); });
    const best = pics.find(g => (shown.get(g) || 0) > .85) || null;
    if (best !== live) { if (live && live.isConnected) still(live); live = best; start = 0; if (live) at = cycle(moveOf(live.dataset.pic)); }
  }, { rootMargin: '120px 0px', threshold: [0, .86] });
  pics.forEach(g => watcher.observe(g));
  if (calm.matches) return;
  const step = ms => {
    raf = requestAnimationFrame(step);
    if (!live || (odd = !odd)) return;
    const { t, turn, p } = at(ms - (start ||= ms));
    paintInto(live, scene(moveOf(live.dataset.pic), t, turn, p));
  };
  raf = requestAnimationFrame(step);
}

/* one-question Google Form, no sign-in or email needed; hl=hi shows its buttons in Hindi */
const FEEDBACK = 'https://docs.google.com/forms/d/e/1FAIpQLScd-XOeOHX0gvMYl4X9FUwLJyWIGCUqkxHDSVWNVLAC4YD48A/viewform?hl=hi';
function choose() {
  app.innerHTML = `${backTo(null)}<h1>आज योग करना है या जिम?</h1><div class="doors">
    <a class="door" href="#yoga">${pic('yoga/gahri')}<div><b>योग</b><span>आसन और साँस</span></div></a>
    <a class="door" href="#gym">${pic('ex/curl')}<div><b>जिम</b><span>मशीन, डम्बल और घर की कसरत</span></div></a></div>
    <p class="safe">दिल, ब्लड प्रेशर या जोड़ों की कोई तकलीफ़ हो, तो शुरू करने से पहले डॉक्टर से पूछ लें।</p>
    <a class="talk opinion" href="${FEEDBACK}" target="_blank" rel="noopener">${ICON.write}<span>अपनी राय लिखें</span></a>`;
}
function gym() {
  app.innerHTML = `${backTo('#')}<h1>आज किस हिस्से की कसरत करनी है?</h1><div class="parts">${PARTS.map(([id, n]) => `<a class="part" href="#${id}">${body(id)}<b>${n}</b></a>`).join('')}</div>`;
}
const row = (href, key, name, note) => `<a class="row" href="${href}">${pic(key)}<div><b>${name}</b><span>${note}</span><i class="see">${ICON.play}देखें</i></div></a>`;
function yoga() {
  app.innerHTML = `${backTo('#')}<h1>आज कौन सा योग करना है?</h1><div class="rows">${Object.entries(YOGA).map(([id, s]) => row(`#yoga/${id}`, `yoga/${s.moves[id === 'morning' ? 0 : 1]}`, s.title, `${s.note}, ${s.moves.length} आसन`)).join('')}</div>`;
}
function session(id) {
  const s = YOGA[id];
  app.innerHTML = `${backTo('#yoga')}<h1>${s.title}</h1>
    <a class="go guided" href="#yoga/${id}/1">${ICON.speaker}आवाज़ के साथ शुरू करें</a><p class="tip">आवाज़ बताती रहेगी और आसन अपने आप बदलते रहेंगे।</p>
    <div class="rows">${s.moves.map((m, i) => row(`#yoga/${id}/${i + 1}`, `yoga/${m}`, `${i + 1}. ${ASANA[m].name}`, ASANA[m].count)).join('')}</div>`;
}

let place = store.get('place') === 'h' ? 'h' : 'g', scrollToPick = false;
const partName = part => PARTS.find(p => p[0] === part)[1];
const HINT = { warm: ['पहले वार्म-अप करें', 'शरीर को तैयार करने के लिए'], cool: ['आख़िर में स्ट्रेचिंग करें', 'शरीर को आराम देने के लिए'] };
const stepCard = (part, kind, n) => `<section class="step"><h2><i>${n}</i>${HINT[kind][0]}</h2>
  <a class="duo" href="#${part}/${kind}/1">${pic(`${kind}/${part}`)}<span>${flowMoves(kind, part).length} आसान ${kind === 'warm' ? 'हलचल' : 'स्ट्रेच'}, ${HINT[kind][1]}</span><b class="go">${ICON.play}${FLOW[kind].title} शुरू करें</b></a></section>`;
function list(part) {
  app.innerHTML = `${backTo('#gym')}<h1>${partName(part)} की कसरत</h1>${stepCard(part, 'warm', 1)}
    <section class="step" id="pick"><h2><i>2</i>अब कसरत चुनें</h2><p class="tip">शुरू में 2 या 3 कसरत काफ़ी हैं।</p>
    <div class="switch place"><button data-p="g" aria-pressed="${place === 'g'}">जिम में</button><button data-p="h" aria-pressed="${place === 'h'}">घर पर</button></div>
    <div class="rows">${lineup(part).map(id => row(`#${part}/${id}`, `ex/${id}`, EX[id].name, EX[id].count + (EX[id].hard ? '<em>मुश्किल</em>' : ''))).join('')}</div></section>${stepCard(part, 'cool', 3)}`;
  app.querySelectorAll('.place button').forEach(b => b.onclick = () => {
    place = b.dataset.p; store.set('place', place);
    const y = scrollY; cancelAnimationFrame(raf); list(part); applySize(); wakePictures(); scrollTo(0, y); app.querySelector(`[data-p=${place}]`).focus({ preventScroll: true });
  });
  if (scrollToPick) requestAnimationFrame(() => app.querySelector('#pick').scrollIntoView());
  scrollToPick = false;
}

const wordsOf = (ex, turn) => Array.isArray(ex.words[0]) ? ex.words[turn] : ex.words;
const breathOf = (ex, p) => ex.breathing ? '' : ex.timer || ex.steady ? 'साँस लेते रहें' : (p === 0) === !ex.inhale ? 'साँस छोड़ें' : 'साँस लें';

/* "10 बार, 3 सेट" in plain words, for someone who has never been to a gym */
function explain(ex) {
  const once = ex.count.replace(/, \d+ सेट$/, ''), { sets } = plan(ex);
  return sets > 1 ? `यानी ${once}${/रुकें$/.test(once) ? '' : ' करें'}, फिर आराम करें। ऐसा ${NUM[sets]} बार करें।` : '';
}
/* one move on its own screen: exercise, warm-up, stretch or asana */
let stage = null;                            // the picture the narrator controls
function show(ex, { back, top = '', bottom = '', rest = false, guided = false, finish }) {
  app.innerHTML = `${backTo(back)}${top}
    <h1 class="name">${ex.name}</h1><p class="meta"><b>${ex.count}</b>${explain(ex) ? `<br>${explain(ex)}` : ''}${ex.need ? `<br>ज़रूरत: ${ex.need}` : ''}${ex.label ? `<br>मशीन पर लिखा नाम: <span lang="en">${ex.label}</span>` : ''}</p>
    ${ex.care ? `<p class="care"><b>ध्यान दें</b>${ex.care}</p>` : ''}
    ${rest ? `<div class="rest"><p><b>${REST} सेकंड आराम करें</b>हर सेट के बाद गहरी साँस लें</p><button aria-label="${REST} सेकंड का आराम शुरू करें"></button></div>` : ''}
    <div class="stage"><div class="view"><svg id="fig" viewBox="${frame(ex)}" role="img" aria-label="${ex.name} करने का तरीका"></svg><div class="tally" hidden><b></b><span></span></div><button class="skip" hidden>${ICON.play}अभी शुरू करें</button><div class="closeup" hidden>${ex.grip ? gripPicture(ex.grip) : ''}</div></div>
      <div class="bar"><p class="phase"><span></span><small></small></p><button class="pause"></button></div></div>
    <button class="talk coach"></button><button class="talk teach"></button><p class="novoice" role="status" hidden></p>
    ${ex.clip ? `<div class="switch"><button data-v="0" aria-pressed="true">एनिमेशन</button><button data-v="1" aria-pressed="false">असली वीडियो</button></div><p class="credit" hidden>वीडियो: Goulart, wger.de (CC BY-SA 4.0)</p>` : ''}
    <div class="hands${ex.grip ? '' : ' plain'}">${ex.grip ? gripPicture(ex.grip) : ''}<p><b>हाथ ऐसे रखें</b>${ex.hands}</p></div>
    <p class="posture"><b>सही मुद्रा</b>${ex.posture}</p>
    ${ex.load ? `<p class="posture load"><b>कितना वज़न लें</b>${LOAD[ex.load]}</p>` : ''}
    <ol>${ex.steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol>
    ${ex.mistakes ? `<details class="wrong"><summary>आम गलतियाँ देखें</summary><ul>${ex.mistakes.map(m => `<li>${m}</li>`).join('')}</ul></details>` : ''}<p class="safe">${SAFE}</p>${bottom}`;
  const $ = q => app.querySelector(q), fig = $('#fig'), view = $('.view'), [label, small] = $('.phase').children, pause = $('.pause');
  paintInto(fig, scene(ex, 0));
  stage = performer(ex, (n, see) => { if (fig.style.display !== 'none') paintInto(fig, scene(ex, n.t, n.turn, n.p, see)); }, n => { label.textContent = n.left ? `रुकें: ${n.left}` : wordsOf(ex, n.turn)[n.p]; small.textContent = breathOf(ex, n.p); });
  const paint = () => { const v = $('video'), off = v ? v.paused : stage.paused; pause.innerHTML = off ? ICON.play : ICON.pause; pause.setAttribute('aria-label', off ? 'चलाएँ' : 'रोकें'); };
  pause.onclick = () => { const v = $('video'); if (v) v.paused ? v.play() : v.pause(); else stage.toggle(); paint(); };
  $('.skip').onclick = () => { skippable(false); if (stage.paused) { stage.toggle(); paint(); } cutSpeech(); stage.skip(); };
  stage.paint = paint; paint(); hush();
  const pickView = real => {
    app.querySelectorAll('.switch button').forEach(x => x.setAttribute('aria-pressed', (x.dataset.v === '1') === real));
    view.querySelectorAll('video, .wait').forEach(x => x.remove());
    fig.style.display = real ? 'none' : ''; label.parentNode.style.visibility = real ? 'hidden' : ''; if ($('.credit')) $('.credit').hidden = !real;
    if (real) {
      const v = Object.assign(document.createElement('video'), { src: CLIPS + ex.clip, muted: true, loop: true, playsInline: true, autoplay: true });
      const w = Object.assign(document.createElement('div'), { className: 'wait', textContent: 'वीडियो आ रहा है…' });
      v.onplaying = () => { w.remove(); paint(); }; v.onpause = paint;
      v.onerror = () => w.textContent = 'वीडियो नहीं चला। इंटरनेट देखें।';
      view.prepend(v); v.after(w);
    }
    paint();
  };
  app.querySelectorAll('.switch button').forEach(b => b.onclick = () => { if (b.dataset.v === '1') hush(); pickView(b.dataset.v === '1'); });
  const talk = (kind, act) => () => {
    if (mode === kind) return hush();
    if ($('video')) pickView(false);
    begin(kind); act(ex, { flow: !rest, finish }); paint();
    $('.stage').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
  };
  $('.teach').onclick = talk('teach', teach); $('.coach').onclick = talk('coach', coach);
  if (rest) { restIdle(); $('.rest button').onclick = () => restTimer ? restStop() : restStart(); }
  if (guided) $('.' + guided).onclick();
}
/* previous and next, always in reach at the bottom */
const steer = (prev, next, text, kind = '') => `<nav class="sticky">${prev ? `<a class="go prev" href="${prev}">पिछला</a>` : ''}<a class="go next ${kind}" href="${next}">${text}</a></nav>`;
const lineup = (part, all) => Object.keys(EX).filter(id => EX[id].part === part && (all || EX[id].at.includes(place))).sort((a, b) => !!EX[a].hard - !!EX[b].hard);
function exercise(part, id) {
  const ids = lineup(part, !EX[id].at.includes(place)), i = ids.indexOf(id), next = ids[i + 1], cool = `#${part}/cool/1`;
  show(EX[id], { back: '#' + part, rest: true, guided, finish: `सभी सेट पूरे हुए। ${next ? 'अब अगली कसरत करें, या' : 'अब'} स्ट्रेचिंग करें।`,
    bottom: `${next ? `<div class="after"><p>आज की कसरत पूरी हो गई?</p><a class="go calm" href="${cool}">${ICON.play}अब स्ट्रेचिंग करें</a></div>` : ''}${steer(i ? `#${part}/${ids[i - 1]}` : '', next ? `#${part}/${next}` : cool, next ? `अगला: ${EX[next].name}` : 'अब स्ट्रेचिंग करें')}` });
}

/* warm-up, stretching or a yoga session: one move after another. base is the address without the number */
let guided = false;                          // 'coach' or 'teach' while the voice goes on to the next move with him
function flow({ base, title, moves, back, end, kind, finish }, n) {
  const last = n === moves.length, prev = n > 1 ? `#${base}/${n - 1}` : '';
  show(moves[n - 1], { back, guided, bottom: last ? steer(prev, kind === 'done' ? back : '#', end, kind) : steer(prev, `#${base}/${n + 1}`, `अगला: ${moves[n].name}`),
    finish: last ? finish : async () => { await say('यह पूरा हुआ। अब अगला।'); app.querySelector('.next').click(); },
    top: `<p class="count"><b>${title}</b><span>${moves.length} में से ${n}</span></p><div class="dots" aria-hidden="true">${moves.map((_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</div>` });
}

/* ---------- 30 second rest between sets, started by hand ---------- */
let restTimer = 0;
const restIdle = () => { const b = app.querySelector('.rest button'); if (b) { b.innerHTML = `${ICON.play}<span>${REST}</span>`; b.classList.remove('on'); } };
function restStop() { clearInterval(restTimer); restTimer = 0; restIdle(); }
const buzz = () => { if (navigator.vibrate) navigator.vibrate([300, 150, 300]); };
function restStart() {
  hush();
  const end = Date.now() + REST * 1000, b = app.querySelector('.rest button');
  const tick = () => {
    const left = Math.ceil((end - Date.now()) / 1000);
    if (left > 0) { b.innerHTML = `<span>${left}</span>`; b.classList.add('on'); return; }
    restStop(); buzz(); quick('आराम पूरा हुआ। अगला सेट शुरू करें।');
  };
  restTimer = setInterval(tick, 200); tick();
}

/* ---------- the narrator ----------
   Speech and movement run together and wait for each other, so the figure always does what is being said,
   however fast or slow the phone's voice is. Stopping changes `run`; whatever was waiting then never continues. */
let mode = null, run = 0, pace = 85;         // pace: milliseconds per letter, learned from this phone's voice
const synth = window.speechSynthesis;
if (synth) synth.getVoices();
const guess = text => text.length * pace + 350;
function pickVoice() {
  const rank = v => (/natural|neural|premium|enhanced|online/i.test(v.name) ? 3 : 0) + (/google/i.test(v.name) ? 2 : 0) - (/compact|eloquence/i.test(v.name + v.voiceURI) ? 2 : 0) - (!navigator.onLine && !v.localService ? 9 : 0);
  return (synth ? synth.getVoices() : []).filter(v => /^hi/i.test(v.lang)).sort((a, b) => rank(b) - rank(a))[0];
}
const canSpeak = () => !muted && synth && (pickVoice() || !synth.getVoices().length);
function utter(text) {
  const u = new SpeechSynthesisUtterance(text), v = pickVoice(); u.lang = 'hi-IN'; u.rate = .92; if (v) u.voice = v;
  synth.speak(u); return u;
}
const quick = text => { if (canSpeak()) quick.last = utter(text); };    // said on the side, nothing waits for it
let current = null, cutNow = null;
/* stop the voice but not the lesson: the sentence stays on screen for as long as it would have taken to say */
function cutSpeech() { if (cutNow) cutNow(); if (synth) synth.cancel(); }
/* say one sentence, show it under the picture, light up its line below, and carry on when it is finished */
function say(text, el) {
  const mine = run, me = stage;
  return new Promise(done => {
    app.querySelectorAll('.now').forEach(l => l.classList.remove('now'));
    if (el) el.classList.add('now');
    const [label, small] = app.querySelector('.phase').children; label.textContent = text; small.textContent = '';
    const begun = performance.now(); let over = false, dog = 0, cut = false;
    const end = real => {
      if (over || (cut && real)) return; over = true; clearTimeout(dog);
      if (mine !== run) return;
      if (real && text.length > 12) pace = Math.min(160, Math.max(50, pace * .6 + .4 * (performance.now() - begun - 350) / text.length));
      me.wait(200).then(done);
    };
    cutNow = () => { if (over || cut) return; cut = true; clearTimeout(dog); dog = setTimeout(end, Math.max(500, guess(text) - (performance.now() - begun))); };
    if (!canSpeak()) { cut = true; dog = setTimeout(end, guess(text)); return; }
    current = utter(text); current.onend = () => end(true);
    current.onerror = e => { if (!cut && !/cancel|interrupt/.test(e.error)) end(false); };
    dog = setTimeout(end, guess(text) * 2 + 4000);                       // some phones forget to say they have finished
  });
}
function labels() {
  const set = (q, kind, icon, text) => { const b = app.querySelector(q); if (!b) return; b.hidden = !!mode && mode !== kind; b.innerHTML = mode === kind ? `${ICON.stop}<span>बंद करें</span>` : `${icon}<span>${text}</span>`; };
  set('.coach', 'coach', ICON.play, 'मेरे साथ करें'); set('.teach', 'teach', ICON.speaker, 'तरीका सुनकर समझें');
}
function tally(big, text) { const el = app.querySelector('.tally'); if (!el) return; el.hidden = big === undefined; if (big !== undefined) { el.firstChild.textContent = big; el.lastChild.textContent = text; } }
function hush() {
  run++; mode = null; if (synth) synth.cancel();
  app.querySelectorAll('.now').forEach(l => l.classList.remove('now'));
  if (stage) { stage.loop(); if (stage.paint) stage.paint(); }
  const big = app.querySelector('.closeup'); if (big) big.hidden = true;
  tally(); skippable(false); labels(); voiceNote();
}
function begin(kind) {
  hush(); restStop(); mode = kind; stage.take(); labels();
  voiceNote();
}
function voiceNote() {
  const note = app.querySelector('.novoice'); if (!note) return;
  note.hidden = !mode || !!canSpeak(); note.textContent = muted ? 'आवाज़ बंद है, इसलिए लिखकर दिखा रहे हैं। चालू करने के लिए ऊपर स्पीकर का बटन दबाएँ।' : 'इस फ़ोन में हिंदी आवाज़ नहीं है, इसलिए लिखकर दिखा रहे हैं।';
}
const together = (...all) => Promise.all(all);
const FEEL = { chest: 'छाती', back: 'पीठ', shoulder: 'कंधों', biceps: 'बाजू के आगे के हिस्से', triceps: 'बाजू के पिछले हिस्से', abs: 'पेट', thigh: 'जाँघों', ham: 'जाँघ के पिछले हिस्से', hip: 'कूल्हों', calf: 'पिंडली' };
const NUM = ['', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस', 'बीस'];
const LINK = ['सबसे पहले,', 'फिर', 'अब', 'इसके बाद'];

/* the hand position, with the close-up shown large over the picture */
async function doHands(ex) {
  const big = app.querySelector('.closeup'); big.hidden = !ex.grip;
  await say(`हाथ ऐसे रखें। ${ex.hands}`, app.querySelector('.hands')); big.hidden = true;
}
/* speak the four steps while the figure does each one */
async function doSteps(ex) {
  const cue = ex.cue || 'ssud';
  stage.see = { arrow: false };
  for (let i = 0; i < 4; i++) {
    const c = cue[i], text = /^(अब|फिर|जहाँ|बस|\d)/.test(ex.steps[i]) ? ex.steps[i] : `${LINK[i]} ${ex.steps[i]}`, ms = Math.min(4800, Math.max(1500, guess(text) * .85));
    if (c !== 's') stage.see = {};
    const speech = say(text, app.querySelectorAll('ol li')[i]);
    if (c === 'r') { let on = true; speech.then(() => on = false); const [u, , d] = ex.tempo || [1800 / (ex.speed || 1), 0, 2200 / (ex.speed || 1)]; let turn = 1; do { stage.now.turn = turn; await stage.to(1, u); await stage.to(0, d); turn = 1 - turn; } while (on); await speech; continue; }
    await together(speech, stage.to({ s: 0, m: .45, u: 1, h: 1, e: 1, d: 0 }[c], ms));
  }
}
/* "listen and understand": what it is for, posture, the steps, breathing */
async function teach(ex, { flow }) {
  const $ = q => app.querySelector(q);
  stage.see = { arrow: false }; await stage.wait(120); await together(say(`${ex.name}।`), stage.to(0, 500));
  if (ex.care) await say(`ध्यान दें। ${ex.care}`, $('.care'));
  if (FEEL[ex.muscle]) { stage.see = { arrow: false, glow: 1 }; await say(ex.timer && flow ? `इसमें खिंचाव ${FEEL[ex.muscle]} में महसूस होगा, जहाँ लाल रंग है।` : `इसमें ज़ोर ${FEEL[ex.muscle]} पर आता है, जहाँ लाल रंग है।`); }
  stage.see = { arrow: false, spine: true }; await say(`सही मुद्रा। ${ex.posture}`, $('.posture'));
  stage.see = { arrow: false }; await doHands(ex);
  if (ex.load) await say(`कितना वज़न लें। ${LOAD[ex.load]}`, $('.load'));
  await doSteps(ex);
  if (!ex.breathing) await say(ex.timer || ex.steady ? 'साँस रोकें नहीं, आराम से लेते रहें।' : 'ज़ोर लगाते समय साँस छोड़ें, वापस आते समय साँस लें।');
  await stage.to(0, 1500);
  await say(`${ex.count}। ${explain(ex)}`, $('.meta'));
  if ($('.wrong')?.open) { await say('ये गलतियाँ न करें।'); for (const [i, m] of ex.mistakes.entries()) await say(m, app.querySelectorAll('.wrong li')[i]); }
  await say($('.safe').textContent, $('.safe'));
  hush();
}
/* how much to do, read from the count line */
function plan(ex) {
  const n = (re, d) => +(ex.count.match(re)?.[1] || d), sided = ex.count.match(/^(?:हर|दोनों) (\S+)/), flips = /turn/.test(ex.pose);
  return { reps: n(/(\d+) बार/, 1), sets: n(/(\d+) सेट/, 1), minutes: n(/(\d+) मिनट/, 0), flips, alternate: !!sided && flips && !ex.timer, sides: sided && !(flips && !ex.timer) ? 2 : 1,
    other: !sided ? '' : /हाथ/.test(sided[1]) ? 'दूसरे हाथ' : /पैर/.test(sided[1]) ? 'दूसरे पैर' : 'दूसरी तरफ़' };
}
/* "start now": shown during a countdown or a rest, for when he is ready sooner */
function skippable(on) { const b = app.querySelector('.skip'); if (b) b.hidden = !on; }
async function pauseFor(secs, tick) { skippable(true); await stage.wait(secs * 1000, tick); skippable(false); }
const ready = secs => pauseFor(secs, left => { tally(left || 1, 'सेकंड में शुरू'); if (left && left < 4) quick(NUM[left]); });
/* "do it with me": counts every repetition, set, hold and rest */
async function coach(ex, { flow, finish }) {
  const P = plan(ex), S = stage, speed = ex.speed || 1, [UP, STAY, DOWN] = ex.tempo || [1800 / speed, ex.hold ?? 700, 2400 / speed];
  const move = (t, ms, text) => together(S.to(t, text ? Math.max(ms, Math.min(guess(text), 5200)) : ms), text && say(text));
  S.see = { arrow: false }; await S.wait(120);
  if (flow) { await together(say(`${ex.name}।`), S.to(0, 500)); if (ex.care) await say(`ध्यान दें। ${ex.care}`, app.querySelector('.care')); await doHands(ex); await doSteps(ex); await S.to(0, 1500); await say('अब साथ में करें।'); await ready(4); }
  else { await together(say(`${ex.name}।`), S.to(0, 500)); if (ex.care) await say(`ध्यान दें। ${ex.care}`, app.querySelector('.care')); say('अपनी जगह पर आ जाएँ। 15 सेकंड में शुरू करेंगे।'); await ready(15); }
  S.see = {};
  for (let set = 1; set <= P.sets; set++) {
    const ofSet = P.sets > 1 ? `, सेट ${set}/${P.sets}` : '';
    for (let side = 0; side < P.sides; side++) {
      S.now.turn = P.flips ? side : 0;
      if (side) { tally(); say(`अब ${P.other} से करें।`); await ready(6); }
      if (P.minutes) {
        say(ex.begin || 'शुरू करें, आराम से साँस लेते रहें।');
        let on = true; const whole = P.minutes * 60, all = S.wait(whole * 1000, left => { tally(left, 'सेकंड'); if (left === whole / 2) quick('आधा हो गया।'); if (left === 10) quick('दस सेकंड और।'); }).then(() => on = false);
        for (let u = 0; on; u = 1 - u) { S.now.turn = u; await S.to(1, UP); await S.wait(STAY); await S.to(0, DOWN); }
        await all;
      } else if (ex.timer) {
        for (let r = 1; r <= P.reps; r++) {
          const secs = ex.hold / 1000; tally(secs, `सेकंड${P.reps > 1 ? `, ${r}/${P.reps}` : ofSet}`);
          await move(1, 2000, wordsOf(ex, 0)[0] + '।');
          say(r === 1 ? `${secs} सेकंड रुकें, साँस लेते रहें।` : 'रुकें।');
          await S.wait(ex.hold, left => { tally(left, `सेकंड${P.reps > 1 ? `, ${r}/${P.reps}` : ofSet}`); if (secs >= 20 && left === secs / 2) quick('आधा हो गया।'); if (left && left < 4) quick(NUM[left]); });
          await move(0, 2400, wordsOf(ex, 0)[1] + '।'); await S.wait(600);
        }
      } else for (let r = 1; r <= P.reps; r++) for (let half = 0; half < (P.alternate ? 2 : 1); half++) {
        if (P.alternate) S.now.turn = half; else if (P.flips) S.now.turn = (r - 1) % 2;
        tally(r, `/ ${P.reps} बार${ofSet}`);
        const [go, come] = wordsOf(ex, S.now.turn), [b0, b1] = [breathOf(ex, 0), breathOf(ex, 1)], n = half ? '' : NUM[r] + '। ';
        await move(1, UP, ex.breathing ? go + '।' : r === 1 ? `${n}${go}, ${b0}।` : r === 2 && !ex.steady ? `${n}${b0}।` : n.trim());
        await S.wait(STAY);
        await move(0, DOWN, ex.breathing ? come + '।' : half || (P.alternate && r < P.reps - 1 && r > 2) ? '' : r === 1 ? (ex.steady ? `${come}।` : `${come}, ${b1}।`) : r === P.reps - 1 ? 'बस एक और।' : r === 2 && !ex.steady ? `${b1}।` : '');
        await S.wait(300);
      }
    }
    if (set < P.sets) {
      buzz(); S.see = { arrow: false }; say(`सेट पूरा हुआ। ${REST} सेकंड आराम करें। नाक से गहरी साँस लें, मुँह से धीरे-धीरे छोड़ें।`);
      await pauseFor(REST, left => { tally(left || 1, 'सेकंड आराम'); if (left === 4) quick('तैयार हो जाएँ।'); });
      await S.wait(150); buzz(); S.see = {}; await say(`${['', 'दूसरा', 'तीसरा', 'चौथा'][set]} सेट।`);
    }
  }
  tally(); buzz();
  if (typeof finish === 'function') return finish();
  await say(finish); hush();
}

/* ---------- keep the screen on while an exercise is open ---------- */
let lock = null;
async function stayAwake(on) {
  try {
    if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.onrelease = () => lock = null; }
    if (!on && lock) lock.release();
  } catch {}
}
let left = 0;                                // when he left the app; after a while, coming back counts as opening it again
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { left = Date.now(); return hush(); }
  if (muted && Date.now() - left > 5 * 60000) setMuted(false);
  if (app.querySelector('.stage')) stayAwake(true);
});

/* ---------- moving between screens; the phone's own back button works too ---------- */
function route() {
  cancelAnimationFrame(raf); restStop(); hush(); stage = null; if (watcher) watcher.disconnect();
  const [a, b = '', c] = location.hash.slice(1).split('/'), part = PARTS.some(p => p[0] === a), has = (o, k) => Object.hasOwn(o, k), nth = m => Math.min(Math.max(1, Math.floor(+c) || 1), m.length);
  if (a === 'yoga' && has(YOGA, b) && c) { const moves = YOGA[b].moves.map(m => ASANA[m]); flow({ base: `yoga/${b}`, title: YOGA[b].title, moves, back: `#yoga/${b}`, end: 'योग पूरा हुआ', kind: 'home', finish: 'योग पूरा हुआ। अब थोड़ी देर आराम से बैठें।' }, nth(moves)); }
  else if (a === 'yoga') has(YOGA, b) ? session(b) : yoga();
  else if (part && has(FLOW, b)) { const moves = flowMoves(b, a), warm = b === 'warm'; flow({ base: `${a}/${b}`, title: FLOW[b].title, moves, back: `#${a}`, end: warm ? 'अब कसरत चुनें' : 'पूरा हुआ', kind: warm ? 'done' : 'home', finish: warm ? 'वार्म-अप पूरा हुआ। अब कसरत चुनें।' : 'स्ट्रेचिंग पूरी हुई।' }, nth(moves)); }
  else if (part && has(EX, b) && EX[b].part === a) exercise(a, b);
  else if (part) list(a); else if (a === 'gym') gym(); else choose();
  guided = false; applySize(); wakePictures(); stayAwake(!!stage);
}
addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  e.preventDefault();
  const depth = history.state?.depth || 0, is = c => a.classList.contains(c);
  scrollToPick = is('done'); if (is('guided')) guided = 'coach'; if ((is('next') || is('prev')) && mode) guided = mode;
  if ((is('back') || is('done')) && depth) return history.back();
  if (is('home') && depth) return history.go(-depth);
  /* moving to the next move replaces this one, so "back" always returns to the list */
  const same = is('back') || is('next') || is('prev');
  history[same ? 'replaceState' : 'pushState']({ depth: same ? depth : depth + 1 }, '', a.getAttribute('href'));
  route(); scrollTo(0, 0);
});
addEventListener('popstate', route);
route();

if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
