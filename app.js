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
    return { t: c < UP ? ease(c / UP) : !p ? 1 : c < UP + STAY + DOWN ? 1 - ease((c - UP - STAY) / DOWN) : 0, turn: Math.floor(clock / ALL) % 2, p, k: c / ALL, left: timer && !p && c >= UP ? Math.ceil((UP + STAY - c) / 1000) : 0 };
  };
}
/* the big picture: loops by itself until the narrator takes over with to() and wait() */
function performer(ex, draw, onPhase) {
  const at = cycle(ex), jobs = new Set();
  let clock = 0, last = 0, paused = calm.matches, loop = true, drawn = false, was = '', cost = 0, skip = false;
  const me = { now: { t: 0, turn: 0, p: 0 }, see: {},
    loop() { jobs.clear(); loop = true; clock = 0; was = ''; me.see = {}; },
    take() { jobs.clear(); loop = false; paused = false; me.see = {}; me.now.k = null; },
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

/* a ring that fills up; k goes from 0 to 1 */
const RING = '<svg class="ring" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="34"/><circle cx="38" cy="38" r="34"/></svg>';
const pop = el => { if (el.animate && !calm.matches) el.animate([{ transform: 'scale(1.28)' }, { transform: 'none' }], { duration: 280, easing: 'ease-out' }); };

/* ---------- screens ---------- */
const app = document.getElementById('app');
const ICON = {
  help: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 9a4 4 0 1 1 6 3.500c-1.300.8-2 1.500-2 3" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><circle cx="12" cy="19.500" r="1.700"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8a5 5 0 0 1 0 8M18.500 5a9 9 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  write: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16.5V20h3.5L18 9.500 14.500 6zM19.500 8l1.200-1.200a1 1 0 0 0 0-1.400l-2.100-2.100a1 1 0 0 0-1.400 0L16 4.500z"/></svg>',
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 9l6 6M22 9l-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14v14H5z"/></svg>' };
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } } };
/* ---------- language and name: both stay on this phone ---------- */
let lang = 'hi', who = store.get('name');    // who is null until the name has been asked for once
const tr = (hi, en) => lang === 'en' ? en : hi;
const dot = () => tr('।', '.');
const esc = text => text.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const TABLES = () => [[EX, 'ex'], [FLOW.warm.moves, 'warm'], [FLOW.cool.moves, 'cool'], [ASANA, 'asana']];
/* how much to do, read once from the Hindi count line */
function planOf(ex) {
  const n = (re, d) => +(ex.count.match(re)?.[1] || d), sided = ex.count.match(/^(?:हर|दोनों) (\S+)/), flips = /turn/.test(ex.pose);
  return { reps: n(/(\d+) बार/, 1), sets: n(/(\d+) सेट/, 1), minutes: n(/(\d+) मिनट/, 0), flips, alternate: !!sided && flips && !ex.timer, sides: sided && !(flips && !ex.timer) ? 2 : 1,
    side: !sided ? '' : /हाथ/.test(sided[1]) ? 'arm' : /पैर/.test(sided[1]) ? 'leg' : 'side' };
}
for (const [moves] of TABLES()) for (const ex of Object.values(moves)) {
  ex.plan = planOf(ex);
  const { name, count, words, hands, posture, steps, mistakes, need, care, begin } = ex; ex.hindi = { name, count, words, hands, posture, steps, mistakes, need, care, begin };
}
function countInEnglish(ex) {
  const p = ex.plan, each = p.side ? ` ${p.side === 'side' ? 'on' : 'with'} each ${p.side}` : '', times = p.reps > 1 ? `, ${p.reps} times` : '', sets = p.sets > 1 ? `, ${p.sets} sets` : '';
  return p.minutes ? `For ${p.minutes} minute` : ex.timer ? `Hold for ${ex.hold / 1000} seconds${each}${times}${sets}` : `${p.reps} times${each}${sets}`;
}
/* put the words of one language into the moves; the rest of the app only ever reads ex.name, ex.steps and so on */
async function setLang(to) {
  if (to === 'en' && !window.EN) {
    const ok = await new Promise(r => document.head.append(Object.assign(document.createElement('script'), { src: 'english.js', onload: () => r(true), onerror: () => r(false) })));
    if (!ok) return false;
  }
  lang = to; store.set('lang', to); pace = tr(85, 62);
  document.documentElement.lang = to; document.title = tr('कसरत', 'Kasrat');
  document.querySelector('link[rel=manifest]').href = tr('manifest.webmanifest', 'manifest-en.webmanifest');
  for (const [moves, key] of TABLES()) for (const [id, ex] of Object.entries(moves)) {
    const e = to === 'en' && EN[key][id];
    Object.assign(ex, e ? { name: e.n, count: countInEnglish(ex), words: e.w, hands: e.h, posture: e.p, steps: e.s, mistakes: e.m, need: e.need, care: e.c, begin: e.b, aka: e.aka } : { ...ex.hindi, aka: '' });
  }
  return true;
}
/* first time: choose the language, then the name. Later the name can be changed from the first screen */
function welcome() {
  app.innerHTML = `${backTo(null)}<h1>भाषा चुनें<br><span lang="en">Choose your language</span></h1><div class="langs"><button data-lang="hi">हिंदी</button><button data-lang="en" lang="en">English</button></div><p class="novoice problem" role="status" hidden></p>`;
  app.querySelectorAll('[data-lang]').forEach(b => b.onclick = async () => {
    if (await setLang(b.dataset.lang)) return askName();
    const p = app.querySelector('.problem'); p.hidden = false; p.textContent = 'English could not be loaded. Please check the internet and try again.';
  });
}
function askName(typed = who || '') {
  const again = who !== null;
  app.innerHTML = `${backTo(again ? '#' : null)}<form class="ask"><h1><label for="name">${tr('आपका नाम क्या है?', 'What is your name?')}</label></h1>
    <input id="name" type="text" maxlength="30" autocomplete="given-name" autocapitalize="words" enterkeyhint="done" value="${esc(typed)}">
    <button class="go">${tr('आगे बढ़ें', 'Continue')}</button><p class="tip">${tr('नाम सिर्फ़ इसी फ़ोन में रहेगा, कहीं भेजा नहीं जाएगा।', 'Your name stays on this phone. It is not sent anywhere.')}</p></form>`;
  applySize(); scrollTo(0, 0);
  app.querySelector('.ask').onsubmit = e => {
    e.preventDefault(); who = app.querySelector('#name').value.trim(); store.set('name', who); document.activeElement.blur();
    if (again && history.state?.depth) return history.back();
    if (again) history.replaceState({ depth: 0 }, '', '#');
    way = 'on';
    route(); scrollTo(0, 0);
  };
}
app.addEventListener('click', async e => {
  if (!e.target.closest('.tongue')) return;
  const was = mode, typed = app.querySelector('#name')?.value, y = scrollY;
  if (!await setLang(tr('en', 'hi'))) return alert('English could not be loaded. Please check the internet and try again.');
  if (typed !== undefined) return askName(typed);
  hush(); guided = !!was; way = 'fade'; route(); if (!was) scrollTo(0, y);       // the voice carries on in the new language
});

/* text size: the choice stays on this phone */
const SIZES = [.85, 1, 1.15, 1.3];
let size = SIZES[store.get('size') ?? 1] ? +(store.get('size') ?? 1) : 1;
/* sound on or off. Not remembered on purpose: every time the app is opened the sound is on */
let muted = false;
const soundButton = () => `<button class="sound${muted ? ' off' : ''}" aria-label="${muted ? tr('आवाज़ चालू करें', 'Turn the sound on') : tr('आवाज़ बंद करें', 'Turn the sound off')}">${muted ? ICON.mute : ICON.speaker}</button>`;
function setMuted(on) {
  muted = on; const b = app.querySelector('.sound');
  if (b) { const had = document.activeElement === b; b.outerHTML = soundButton(); if (had) app.querySelector('.sound').focus({ preventScroll: true }); }
  if (on) cutSpeech(); voiceNote();
}
/* change the language from any screen; the button shows the other language */
const tongueButton = () => who === null && !app.querySelector('.langs, .ask') ? '' : `<button class="tongue" lang="${tr('en', 'hi')}" aria-label="${tr('Change to English', 'हिंदी में बदलें')}">${tr('Eng', 'हिंदी')}</button>`;
const sizeButtons = () => `<div class="size">${tongueButton()}${soundButton()}<button data-size="-1" aria-label="${tr('अक्षर छोटे करें', 'Make the text smaller')}">${tr('अ−', 'A−')}</button><button data-size="1" aria-label="${tr('अक्षर बड़े करें', 'Make the text bigger')}">${tr('अ+', 'A+')}</button></div>`;
function applySize() {
  document.documentElement.style.setProperty('--fs', SIZES[size]);
  app.querySelectorAll('[data-size]').forEach(b => b.disabled = !SIZES[size + +b.dataset.size]);
}
app.addEventListener('click', e => {
  if (e.target.closest('.sound')) return setMuted(!muted);
  const m = e.target.closest('[data-more]'), s = e.target.closest('[data-sore]');
  if (m) return changeFlow(m.closest('.step').dataset.kind, +m.dataset.more);
  if (s) return changeSore(s.dataset.sore);
  const b = e.target.closest('[data-size]');
  if (b) { size += +b.dataset.size; store.set('size', size); applySize(); }
});
const backTo = hash => `<div class="head">${hash === null ? '' : `<a class="back" href="${hash}"><span aria-hidden="true">←</span> ${tr('वापस', 'Back')}</a>`}${sizeButtons()}</div>`;

/* small pictures: drawn only when they come on screen, and only one moves at a time, so lists stay light */
const pic = key => `<svg data-pic="${key}" aria-hidden="true"></svg>`;
const moveOf = key => { const [a, b] = key.split('/'); return a === 'ex' ? EX[b] : a === 'yoga' ? ASANA[b] : a === 'cheer' ? CHEER : flowMove(a, FLOW[a][b][FLOW[a].face]); };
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
const FEEDBACK = 'https://docs.google.com/forms/d/e/1FAIpQLScd-XOeOHX0gvMYl4X9FUwLJyWIGCUqkxHDSVWNVLAC4YD48A/viewform?hl=';
function choose() {
  app.innerHTML = `${backTo(null)}<h1>${who ? esc(who) + ', ' : ''}${tr('आज योग करना है या जिम?', who ? 'yoga or gym today?' : 'Yoga or gym today?')}</h1><div class="doors">
    <a class="door" href="#yoga">${pic('yoga/gahri')}<div><b>${tr('योग', 'Yoga')}</b><span>${tr('आसन और साँस', 'Poses and breathing')}</span></div></a>
    <a class="door" href="#gym">${pic('ex/curl')}<div><b>${tr('जिम', 'Gym')}</b><span>${tr('मशीन, डम्बल और घर की कसरत', 'Machines, dumbbells and home exercises')}</span></div></a></div>
    <p class="safe">${tr('दिल, ब्लड प्रेशर या जोड़ों की कोई तकलीफ़ हो, तो शुरू करने से पहले डॉक्टर से पूछ लें।', 'If you have any heart, blood pressure or joint problem, ask your doctor before you start.')}</p>
    <a class="talk opinion" href="#help">${ICON.help}<span>${tr('ऐप कैसे चलाएँ, देखें', 'How to use the app')}</span></a>
    <a class="talk opinion" href="${FEEDBACK + lang}" target="_blank" rel="noopener">${ICON.write}<span>${tr('अपनी राय लिखें', 'Give your feedback')}</span></a>
    <a class="rename" href="#name">${who ? tr('नाम बदलें', 'Change name') : tr('अपना नाम लिखें', 'Add your name')}</a>`;
}
function gym() {
  app.innerHTML = `${backTo('#')}<h1>${tr('आज किस हिस्से की कसरत करनी है?', 'What do you want to train today?')}</h1><div class="parts">${PARTS.map(([id]) => `<a class="part" href="#${id}">${body(id)}<b>${partName(id)}</b></a>`).join('')}</div>${finishCard()}`;
}
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="tick" d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
const row = (href, key, name, note, done) => `<a class="row" href="${href}">${pic(key)}${done ? `<strong class="did">${TICK}${tr('आज हो गया', 'Done today')}</strong>` : ''}<div><b>${name}</b><span>${note}</span><i class="see">${ICON.play}${tr('देखें', 'Open')}</i></div></a>`;
const yogaTitle = id => tr(YOGA[id].title, window.EN?.yoga[id][0]);
function yoga() {
  app.innerHTML = `${backTo('#')}<h1>${tr('आज कौन सा योग करना है?', 'Which yoga today?')}</h1><div class="rows">${Object.entries(YOGA).map(([id, s]) => row(`#yoga/${id}`, `yoga/${s.moves[id === 'morning' ? 0 : 1]}`, yogaTitle(id), `${tr(s.note, window.EN?.yoga[id][1])}, ${s.moves.length} ${tr('आसन', 'poses')}`)).join('')}</div>`;
}
function session(id) {
  const s = YOGA[id];
  app.innerHTML = `${backTo('#yoga')}<h1>${yogaTitle(id)}</h1>
    <a class="go guided" href="#yoga/${id}/1">${ICON.speaker}${tr('आवाज़ के साथ शुरू करें', 'Start with the voice')}</a><p class="tip">${tr('आवाज़ बताती रहेगी और आसन अपने आप बदलते रहेंगे।', 'The voice will guide you, and the poses will change by themselves.')}</p>
    <div class="rows">${s.moves.map((m, i) => row(`#yoga/${id}/${i + 1}`, `yoga/${m}`, `${i + 1}. ${ASANA[m].name}`, (ASANA[m].aka ? ASANA[m].aka + '<br>' : '') + ASANA[m].count, isDone('yoga', m))).join('')}</div>${finishCard()}`;
}

let place = store.get('place') === 'h' ? 'h' : 'g', scrollToPick = false;
const partName = part => tr(PARTS.find(p => p[0] === part)[1], window.EN?.parts[part]);
const flowName = kind => tr(FLOW[kind].title, kind === 'warm' ? 'Warm-up' : 'Stretching');
/* ---------- how many warm-ups and stretches he wants, and which parts are sore today ---------- */
const readBook = key => { try { const b = JSON.parse(store.get(key)); return b && typeof b === 'object' && !Array.isArray(b) ? b : {}; } catch { return {}; } };
const extras = readBook('more');             // { 'leg/warm': 2 }: two more than usual, remembered for each body part
let soreBook = readBook('sore');             // { d: day, p: [parts] }: only counts on the day he said so
const soreParts = () => soreBook.d === day() && Array.isArray(soreBook.p) ? PARTS.map(p => p[0]).filter(p => soreBook.p.includes(p)) : [];
const flowItems = (kind, part, extra = extras[`${part}/${kind}`]) => flowKeys(kind, part, Math.max(0, Math.floor(+extra) || 0), soreParts());
const extraNow = (kind, part) => flowItems(kind, part).filter(x => !x.sore).length - FLOW[kind].usual(part);
const canAdd = (kind, part) => flowItems(kind, part, extraNow(kind, part) + 1).length > flowItems(kind, part).length;
function addFlow(kind, part, by) { extras[`${part}/${kind}`] = Math.max(0, extraNow(kind, part) + by); store.set('more', JSON.stringify(extras)); }
const hashPart = () => location.hash.slice(1).split('/')[0];
/* about how long the voice takes to explain and do these moves */
const minutesOf = (kind, items) => Math.round(items.reduce((sum, x) => {
  const m = flowMove(kind, x.key), P = m.plan || planOf(m), [up, stay, down] = m.tempo || [1800 / (m.speed || 1), m.hold ?? 700, 2400 / (m.speed || 1)];
  return sum + 12000 + [m.name, m.care || '', m.posture, m.hands, ...m.steps, feelOf(kind, m)].reduce((n, s) => n + (s ? guess(s) : 0), 0) + (P.minutes ? P.minutes * 60000 : m.timer ? (m.hold + 5000) * P.reps * P.sides + (P.sides - 1) * 6000 : (up + stay + down + 300) * P.reps * (P.alternate ? 2 : P.sides));
}, 0) / 60000);
function stepInside(part, kind) {
  const items = flowItems(kind, part), n = items.length, warm = kind === 'warm', nameOf = x => flowMove(kind, x.key).name, done = items.every(x => isDone(kind, x.id));
  return `<h2><i>${warm ? 1 : 3}</i>${warm ? tr('पहले वार्म-अप करें', 'Warm up first') : tr('आख़िर में स्ट्रेचिंग करें', 'Stretch at the end')}</h2>
  <a class="duo" href="#${part}/${kind}/1">${pic(`${kind}/${part}`)}<span>${warm ? tr(`${n} हलचल, शरीर को तैयार करने के लिए। लगभग ${minutesOf(kind, items)} मिनट।`, `${n} moves to get your body ready. About ${minutesOf(kind, items)} minutes.`) : tr(`${n} स्ट्रेच, शरीर को आराम देने के लिए। लगभग ${minutesOf(kind, items)} मिनट।`, `${n} stretches to relax your body. About ${minutesOf(kind, items)} minutes.`)}</span>
  <span class="which">${items.filter(x => !x.sore).map(nameOf).join(', ')}${items.filter(x => x.sore).map(x => `<b>+ ${tr(`${partName(x.sore)} के लिए`, `For your ${partName(x.sore).toLowerCase()}`)}: ${nameOf(x)}</b>`).join('')}</span><b class="go">${done ? TICK : ICON.play}${done ? tr('आज हो गया, फिर करें', 'Done today, do it again') : warm ? tr('वार्म-अप शुरू करें', 'Start the warm-up') : tr('स्ट्रेचिंग शुरू करें', 'Start stretching')}</b></a>
  <div class="dial many"><span>${tr('कितने करने हैं?', 'How many?')}</span><button data-more="-1" aria-label="${tr('एक कम करें', 'One less')}"${extraNow(kind, part) > 0 ? '' : ' disabled'}>−</button><output>${n}</output><button data-more="1" aria-label="${tr('एक और जोड़ें', 'Add one more')}"${canAdd(kind, part) ? '' : ' disabled'}>+</button></div>`;
}
const stepCard = (part, kind) => `<section class="step" data-kind="${kind}">${stepInside(part, kind)}</section>`;
function redraw(part) { cancelAnimationFrame(raf); app.querySelectorAll('.step[data-kind]').forEach(el => el.innerHTML = stepInside(part, el.dataset.kind)); wakePictures(); }
function changeFlow(kind, by) {
  addFlow(kind, hashPart(), by); redraw(hashPart());
  const box = app.querySelector(`.step[data-kind=${kind}] .many`), b = box.querySelector(`[data-more="${by}"]`); pop(box.querySelector('output')); (b.disabled ? box.querySelector('button:not(:disabled)') : b)?.focus({ preventScroll: true });
}
function soreInside(part) {
  const now = soreParts();
  return `<summary>${now.length ? `${tr('आज दुख रहा है', 'Sore today')}: <b>${now.map(partName).join(', ')}</b>` : tr('कोई हिस्सा दुख रहा है? यहाँ चुनें', 'Is any body part sore? Choose it here')}</summary>
    <p class="tip">${tr('उस हिस्से का एक हल्का वार्म-अप और एक स्ट्रेच जुड़ जाएगा।', 'One light warm-up and one stretch for that part will be added.')}</p>
    <div class="chips">${PARTS.map(([id]) => `<button data-sore="${id}" aria-pressed="${now.includes(id)}">${partName(id)}</button>`).join('')}</div>
    ${now.includes(part) ? `<p class="care">${tr(`${partName(part)} में दर्द है, तो आज किसी दूसरे हिस्से की कसरत करें, या बहुत हल्का वज़न लें।`, `Sore ${partName(part).toLowerCase()} today? Train another body part, or use a very light weight.`)}</p>` : ''}
    <p class="tip">${tr('तेज़ दर्द या सूजन हो तो कसरत न करें, डॉक्टर को दिखाएँ।', 'If the pain is sharp or there is swelling, don\'t exercise. See a doctor.')}</p>`;
}
function changeSore(id) {
  const now = soreParts(), part = hashPart(), box = app.querySelector('.sore');
  soreBook = { d: day(), p: now.includes(id) ? now.filter(p => p !== id) : [...now, id] }; store.set('sore', JSON.stringify(soreBook));
  box.innerHTML = soreInside(part); redraw(part); box.querySelector(`[data-sore=${id}]`).focus({ preventScroll: true });
}

/* ---------- what he did: { day: { ex: [ids], warm, cool, yoga } }, only on this phone. Opening a move once counts as doing it ---------- */
const did = readBook('done');
const moveBy = (kind, id) => kind === 'ex' ? EX[id] : kind === 'yoga' ? ASANA[id] : FLOW[kind].moves[id] || ASANA[id];
const doneOn = (d, kind) => { const l = did[d]?.[kind]; return Array.isArray(l) ? l.filter(id => typeof id === 'string' && moveBy(kind, id)?.name) : []; };
const isDone = (kind, id) => doneOn(day(), kind).includes(id);
const KINDS = ['warm', 'ex', 'yoga', 'cool'], anyOn = d => KINDS.some(k => doneOn(d, k).length);
function mark(kind, id) {
  if (touring) return;
  const d = day(), now = doneOn(d, kind); if (now.includes(id)) return;
  did[d] = { ...Object.fromEntries(KINDS.map(k => [k, doneOn(d, k)])), [kind]: [...now, id] };
  Object.keys(did).sort().slice(0, -60).forEach(k => delete did[k]); store.set('done', JSON.stringify(did));
}
const countName = (kind, n) => ({ ex: tr('कसरत', n === 1 ? 'exercise' : 'exercises'), warm: tr('वार्म-अप', n === 1 ? 'warm-up' : 'warm-ups'), cool: tr('स्ट्रेच', n === 1 ? 'stretch' : 'stretches'), yoga: tr('आसन', n === 1 ? 'yoga pose' : 'yoga poses') })[kind];
const sumUp = () => KINDS.map(k => [k, doneOn(day(), k).length]).filter(x => x[1]);
/* shown once something is done today */
const finishCard = () => anyOn(day()) ? `<section class="step finish"><h2>${tr('आज के लिए बस?', 'Finished for today?')}</h2><p class="tip">${tr('आज अब तक', 'So far today')}: ${sumUp().map(([k, n]) => `${n} ${countName(k, n)}`).join(', ')}</p><a class="go" href="#done">${TICK}${tr('हाँ, आज का पूरा हुआ', 'Yes, I am done')}</a></section>` : '';
/* the celebration: what he did today, and on how many of the last seven days */
function celebrate() {
  const week = [6, 5, 4, 3, 2, 1, 0].map(n => [day(n), n]), days = week.filter(([d]) => anyOn(d)).length, name = who ? esc(who) : '', bits = ['#ffc53d', '#e4572e', '#2a9d8f', '#1f56c9', '#8e5bd0'];
  app.innerHTML = `${backTo('#')}<div class="cheer" aria-hidden="true">${pic('cheer')}${Array.from({ length: 30 }, (_, i) => `<i style="left:${(i * 37 + 5) % 100}%;background:${bits[i % 5]};--wait:${((i * 0.19) % 1.6).toFixed(2)}s;--turn:${i % 2 ? 540 : -460}deg;--drift:${(i * 23) % 60 - 30}px"></i>`).join('')}</div>
    <h1 class="proud">${tr(`शाबाश${name ? ' ' + name : ''}!`, `Well done${name ? ', ' + name : ''}!`)}</h1><p class="proud">${proud()}</p>
    <div class="sums">${sumUp().map(([k, n]) => `<p><b>${n}</b>${countName(k, n)}</p>`).join('')}</div>
    <section class="week"><h2>${tr(`पिछले 7 दिन में ${days} दिन`, `${days} of the last 7 days`)}</h2><ol>${week.map(([d, n]) => `<li class="${anyOn(d) ? 'on' : ''}${n ? '' : ' today'}"><i>${anyOn(d) ? TICK : ''}</i>${new Date(d + 'T12:00').toLocaleDateString(tr('hi-IN', 'en-IN'), { weekday: 'short' })}</li>`).join('')}</ol></section>
    <section class="week"><h2>${tr('आज आपने यह किया', 'What you did today')}</h2><ul>${sumUp().flatMap(([k]) => doneOn(day(), k).map(id => `<li>${TICK}<span>${moveBy(k, id).name}</span>${k === 'ex' && entries(id).at(-1)?.d === day() ? `<b>${amount(id, entries(id).at(-1))}</b>` : ''}</li>`)).join('')}</ul></section>
    <a class="go home" href="#">${tr('पहली स्क्रीन पर जाएँ', 'Go to the first screen')}</a>`;
  const now = run; setTimeout(() => { if (run === now && app.querySelector('.cheer')) { buzz(); quick(`${tr(`शाबाश${who ? ' ' + who : ''}!`, `Well done${who ? ', ' + who : ''}!`)} ${proud()}`); } }, 350);
}
const proud = () => tr('आज का काम पूरा हुआ। अपने ऊपर गर्व कीजिए।', 'You finished today\'s workout. Be proud of yourself.');

/* ---------- weight and sets log, only on this phone ----------
   { exercise: [{ d: 'YYYY-MM-DD', s: sets, w: kilos, ws: [kilos of each set] }, ...] }, newest last. ws is there only when the sets differ; w is then the heaviest */
let book = {}, bookSafe = true;
try { const b = JSON.parse(store.get('log')); if (b && typeof b === 'object' && !Array.isArray(b)) book = b; } catch {}
const entries = id => Array.isArray(book[id]) ? book[id].filter(e => e && /^\d{4}-\d\d-\d\d$/.test(e.d) && e.s > 0 && e.w >= 0) : [];
const day = (ago = 0) => { const t = new Date(); t.setDate(t.getDate() - ago); return [t.getFullYear(), t.getMonth() + 1, t.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
const dayName = d => d === day() ? tr('आज', 'Today') : d === day(1) ? tr('कल', 'Yesterday') : new Date(d + 'T12:00').toLocaleDateString(tr('hi-IN', 'en-IN'), { day: 'numeric', month: 'long', ...(d.slice(0, 4) === day().slice(0, 4) ? {} : { year: 'numeric' }) });
const weights = e => Array.isArray(e.ws) && e.ws.length && e.ws.every(w => typeof w === 'number' && w >= 0) ? e.ws.slice(0, 20) : Array(Math.min(20, Math.ceil(e.s))).fill(+e.w);
const amount = (id, e) => { const ws = weights(e), kg = tr('किलो', 'kg'); return [new Set(ws).size > 1 ? `${ws.join(', ')} ${kg}` : ws[0] ? `${ws[0]} ${kg}` : EX[id].load === 'plate' ? tr('बिना प्लेट', 'no plates') : '', `${e.s} ${tr('सेट', e.s === 1 ? 'set' : 'sets')}`].filter(Boolean).join(', '); };
const lastNote = id => { const e = entries(id).at(-1); return e ? `<small class="was">${dayName(e.d)}: ${amount(id, e)}</small>` : ''; };
function keep(id, list) { if (list.length) book[id] = list.slice(-60); else delete book[id]; bookSafe = store.set('log', JSON.stringify(book)); }
const WEIGH = { pin: ['मशीन का वज़न', 'Machine weight', 2.5], light: ['एक डम्बल का वज़न', 'Weight of one dumbbell', .5], gym: ['एक डम्बल का वज़न', 'Weight of one dumbbell', .5], bar: ['रॉड और प्लेट का वज़न', 'Bar and plates together', 2.5], plate: ['लगाई हुई प्लेट', 'Plates added', 2.5] };
const setsDone = {};                         // sets finished with the voice since the app was opened
const draft = {};                            // numbers changed but not saved yet, so moving around never loses them
/* a number as typed: comma for a point, or Hindi digits, are fine too */
const readNumber = text => parseFloat(text.replace(/[०-९]/g, c => c.charCodeAt(0) - 0x966).replace(',', '.'));
const dial = (key, label) => `<div class="dial" data-key="${key}"><label for="log-${key}">${label}</label><button data-step="-1" aria-label="${label}: ${tr('कम करें', 'less')}">−</button><input id="log-${key}" type="text" inputmode="decimal" maxlength="5" autocomplete="off"><button data-step="1" aria-label="${label}: ${tr('बढ़ाएँ', 'more')}">+</button></div>`;
const logCard = id => {
  const w = WEIGH[EX[id].load];
  return `<section class="log"><h2>${tr('आज कितना किया?', 'How much did you do today?')}</h2><p class="last" role="status"></p>${dial('s', tr('कितने सेट', 'How many sets'))}${w ? `<p class="unit">${tr(w[0], w[1])} (${tr('किलो', 'kg')})</p><div class="per"></div>` : ''}<button class="go save"></button><button class="undo" hidden>${tr('आज का रिकॉर्ड हटाएँ', 'Remove today\'s record')}</button><details class="past" hidden><summary>${tr('पिछला रिकॉर्ड', 'Past record')}</summary><ul></ul></details></section>`;
};
const spread = ws => Array.from({ length: 20 }, (_, i) => ws[i] ?? ws.at(-1) ?? 0);
/* now: { s: sets, w: [weight of every set], hit: [which weights he set himself] } */
function runLog(id) {
  const box = app.querySelector('.log'), $ = q => box.querySelector(q), one = (WEIGH[EX[id].load] || [])[2], nth = k => k.slice(1) - 1;
  const today = () => entries(id).find(e => e.d === day()), copy = n => ({ ...n, w: [...n.w], hit: [...n.hit] });
  const base = () => { const e = entries(id).at(-1), ws = e ? weights(e) : [0]; return { w: spread(ws), hit: new Set(ws).size > 1 ? ws.map(() => true) : [], s: Math.max(today()?.s || 0, setsDone[id] || 0) || EX[id].plan.sets }; };
  const now = draft[id] ? copy(draft[id]) : base(), save = $('.save'), least = k => k === 's' ? 1 : 0, value = k => k === 's' ? now.s : now.w[nth(k)];
  const fill = () => {
    const per = $('.per');
    while (per && per.children.length > now.s) per.lastChild.remove();
    while (per && per.children.length < now.s) { const n = per.children.length + 1; per.insertAdjacentHTML('beforeend', dial('w' + n, `${tr('सेट', 'Set')} ${n}`)); bind(per.lastChild); }
    box.querySelectorAll('.dial').forEach(l => { const k = l.dataset.key; l.querySelector('input').value = value(k); l.querySelector('[data-step="-1"]').disabled = value(k) <= least(k); });
  };
  const face = done => { save.classList.toggle('ok', !!done); save.innerHTML = done ? `${TICK}${tr('लिख लिया', 'Saved')}` : today() ? tr('बदलाव लिख लें', 'Save the change') : tr('लिख लें', 'Save'); };
  const tell = () => {
    const list = entries(id), e = list.at(-1);
    $('.last').innerHTML = !bookSafe ? tr('इस फ़ोन में लिखकर रखना बंद है, इसलिए यह ऐप बंद करने पर मिट जाएगा।', 'This phone does not allow saving, so this will be lost when the app is closed.') : e ? `${e.d === day() ? '' : tr('पिछली बार, ', 'Last time, ')}${dayName(e.d)}: <b>${amount(id, e)}</b>` : tr('कसरत के बाद यहाँ लिख लें। अगली बार यही दिखेगा।', 'Write it here after the exercise. You will see it next time.');
    $('.undo').hidden = !today(); $('.past').hidden = list.length < 2;
    $('.past ul').innerHTML = list.slice(-8).reverse().map(x => `<li><span>${dayName(x.d)}</span><b>${amount(id, x)}</b></li>`).join('');
  };
  /* a new weight also goes to the sets after it, up to the first one he has set himself, so the same weight is entered only once */
  const set = (k, v) => {
    const x = Math.min(k === 's' ? 20 : 500, Math.max(least(k), Math.round(v * 100) / 100));
    if (k === 's') now.s = Math.round(x); else { let i = nth(k); now.w[i] = x; now.hit[i] = true; while (++i < 20 && !now.hit[i]) now.w[i] = x; }
    draft[id] = copy(now); fill(); face();
  };
  function bind(l) {
    const k = l.dataset.key, input = l.querySelector('input');
    input.onfocus = () => input.select(); input.onchange = () => { const v = readNumber(input.value); set(k, isNaN(v) ? value(k) : v); }; input.onkeydown = e => { if (e.key === 'Enter') input.blur(); };
    /* one tap is one step; keep pressing to run through the numbers */
    l.querySelectorAll('button').forEach(b => {
      let timer = 0, held = false; const act = () => { set(k, value(k) + b.dataset.step * (k === 's' ? 1 : one)); pop(input); }, stop = () => clearTimeout(timer), again = ms => timer = setTimeout(() => { held = true; if (!b.isConnected || b.disabled) return; act(); again(110); }, ms);
      b.onpointerdown = () => { held = false; stop(); again(450); }; b.onpointerup = b.onpointerleave = b.onpointercancel = stop; b.oncontextmenu = e => e.preventDefault();
      b.onclick = () => { stop(); if (!held) act(); held = false; };
    });
  }
  bind($('[data-key=s]'));
  save.onclick = () => {
    if (document.activeElement?.matches?.('.dial input')) document.activeElement.blur();
    keep(id, [...entries(id).filter(e => e.d !== day()), { d: day(), s: now.s, ...(one ? now.w.slice(0, now.s) : [0]).reduce((e, w, i, ws) => ({ w: Math.max(e.w, w), ...(new Set(ws).size > 1 && { ws }) }), { w: 0 }) }]); setsDone[id] = now.s; delete draft[id]; tell(); fill(); face(bookSafe); if (navigator.vibrate) navigator.vibrate(40);
  };
  $('.undo').onclick = () => { keep(id, entries(id).filter(e => e.d !== day())); delete draft[id]; delete setsDone[id]; Object.assign(now, base()); tell(); fill(); face(); };
  /* a set was just finished with the voice */
  countSet = () => { const n = setsDone[id] = Math.min(20, (setsDone[id] ?? today()?.s ?? 0) + 1); now.s = draft[id] ? Math.max(now.s, n) : n; if (draft[id]) draft[id] = copy(now); fill(); face(); };
  tell(); fill(); face(!!today() && !draft[id] && today().s === now.s);
}
let countSet = null;
/* after the last set: bring the log into view */
function askLog() { const box = app.querySelector('.log'); if (!box) return; box.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); box.classList.add('look'); }

const choices = part => lineup(part).map(id => row(`#${part}/${id}`, `ex/${id}`, EX[id].name, EX[id].count + (EX[id].hard ? `<em>${tr('मुश्किल', 'Hard')}</em>` : '') + lastNote(id), isDone('ex', id))).join('');
function list(part) {
  app.innerHTML = `${backTo('#gym')}<h1>${tr(`${partName(part)} की कसरत`, `${partName(part).replace(/s$/, '')} exercises`)}</h1><details class="sore"${soreParts().includes(part) ? ' open' : ''}>${soreInside(part)}</details>${stepCard(part, 'warm')}
    <section class="step" id="pick"><h2><i>2</i>${tr('अब कसरत चुनें', 'Now choose an exercise')}</h2><p class="tip">${tr('शुरू में 2 या 3 कसरत काफ़ी हैं। पहला सेट हमेशा हल्का करें।', '2 or 3 exercises are enough to begin with. Always keep the first set light.')}</p>
    <div class="switch place" data-on="${place === 'g' ? 0 : 1}"><button data-p="g" aria-pressed="${place === 'g'}">${tr('जिम में', 'At the gym')}</button><button data-p="h" aria-pressed="${place === 'h'}">${tr('घर पर', 'At home')}</button></div>
    <div class="rows">${choices(part)}</div></section>${stepCard(part, 'cool')}${finishCard()}`;
  app.querySelectorAll('.place button').forEach(b => b.onclick = () => {
    if (place === b.dataset.p) return;
    place = b.dataset.p; store.set('place', place); b.parentNode.dataset.on = place === 'g' ? 0 : 1;
    app.querySelectorAll('.place button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const rows = app.querySelector('.rows'); cancelAnimationFrame(raf); rows.className = 'rows swap'; rows.innerHTML = choices(part); wakePictures();
  });
  if (scrollToPick) requestAnimationFrame(() => app.querySelector('#pick').scrollIntoView());
  scrollToPick = false;
}

const wordsOf = (ex, turn) => Array.isArray(ex.words[0]) ? ex.words[turn] : ex.words;
const breathOf = (ex, p) => ex.breathing ? '' : ex.timer || ex.steady ? tr('साँस लेते रहें', 'keep breathing') : (p === 0) === !ex.inhale ? tr('साँस छोड़ें', 'breathe out') : tr('साँस लें', 'breathe in');
const cap = text => text[0].toUpperCase() + text.slice(1);

/* "10 times, 3 sets" in plain words, for someone who has never been to a gym */
function explain(ex) {
  const { sets } = ex.plan; if (sets < 2) return '';
  const once = ex.count.replace(/, \d+ (सेट|sets)$/, '');
  return tr(`यानी ${once}${/रुकें$/.test(once) ? '' : ' करें'}, फिर आराम करें। ऐसा ${num(sets)} बार करें।`, `That means ${ex.timer ? once.toLowerCase() : `do it ${once}`}, then rest. Do this ${sets} times in all.`);
}
/* one move on its own screen: exercise, warm-up, stretch or asana */
const loadOf = ex => tr(LOAD, window.EN?.load)[ex.load], safety = () => tr(SAFE, window.EN?.safe);
let stage = null;                            // the picture the narrator controls
/* where a warm-up or stretch should be felt */
const feelOf = (kind, move) => { const k = move.feel || move.muscle; return tr(FELT, window.EN?.felt)[kind]?.[k] || ''; };
function show(ex, { back, feel = '', top = '', bottom = '', log = '', rest = false, guided = false, finish, id }) {
  app.innerHTML = `${backTo(back)}${top}
    <h1 class="name">${ex.name}</h1><p class="meta">${ex.aka ? `${ex.aka}<br>` : ''}<b>${ex.count}</b>${explain(ex) ? `<br>${explain(ex)}` : ''}${ex.need ? `<br>${tr('ज़रूरत', 'You need')}: ${ex.need}` : ''}${ex.label && !(ex.name + ex.need).toLowerCase().includes(ex.label.toLowerCase()) ? `<br>${tr('मशीन पर लिखा नाम', 'Name on the machine')}: <span lang="en">${ex.label}</span>` : ''}</p>
    ${ex.care ? `<p class="care"><b>${tr('ध्यान दें', 'Take care')}</b>${ex.care}</p>` : ''}
    ${rest ? `<div class="rest"><p><b>${tr(`${REST} सेकंड आराम करें`, `Rest for ${REST} seconds`)}</b>${tr('हर सेट के बाद गहरी साँस लें', 'Breathe deeply after each set')}</p><button aria-label="${tr(`${REST} सेकंड का आराम शुरू करें`, `Start a ${REST} second rest`)}"></button></div>` : ''}
    <div class="stage"><div class="view"><svg id="fig" viewBox="${frame(ex)}" role="img" aria-label="${tr(`${ex.name} करने का तरीका`, `How to do it: ${ex.name}`)}"></svg><div class="win" hidden><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34"/><path d="M25 41l11 11 20-23"/></svg></div><button class="skip" hidden>${ICON.play}${tr('अभी शुरू करें', 'Start now')}</button><div class="closeup" hidden>${ex.grip ? gripPicture(ex.grip) : ''}</div></div>
      <div class="tally" hidden><i>${RING}<b></b></i><span></span></div><div class="bar"><p class="phase"><span></span><small></small></p><div class="beat">${RING}<button class="pause"></button></div></div></div>
    <button class="talk coach"></button><p class="novoice" role="status" hidden></p>
    ${ex.clip ? `<div class="switch" data-on="0"><button data-v="0" aria-pressed="true">${tr('एनिमेशन', 'Animation')}</button><button data-v="1" aria-pressed="false">${tr('असली वीडियो', 'Real video')}</button></div><p class="credit" hidden>${tr('वीडियो', 'Video')}: Goulart, wger.de (CC BY-SA 4.0)</p>` : ''}${log}
    <div class="hands${ex.grip ? '' : ' plain'}">${ex.grip ? gripPicture(ex.grip) : ''}<p><b>${tr('हाथ ऐसे रखें', 'Hand position')}</b>${ex.hands}</p></div>
    <p class="posture"><b>${tr('सही मुद्रा', 'Posture')}</b>${ex.posture}</p>
    ${feel ? `<p class="posture feel"><b>${tr('कहाँ महसूस हो', 'Where you should feel it')}</b>${feel}</p>` : ''}
    ${ex.load ? `<p class="posture load"><b>${tr('कितना वज़न लें', 'How much weight')}</b>${loadOf(ex)}</p>` : ''}
    <ol>${ex.steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol>
    ${ex.mistakes ? `<details class="wrong"><summary>${tr('आम गलतियाँ देखें', 'See common mistakes')}</summary><ul>${ex.mistakes.map(m => `<li>${m}</li>`).join('')}</ul></details>` : ''}<p class="safe">${safety()}</p>${bottom}`;
  const $ = q => app.querySelector(q), fig = $('#fig'), view = $('.view'), beat = $('.beat').style, [label, small] = $('.phase').children, pause = $('.pause');
  paintInto(fig, scene(ex, 0));
  stage = performer(ex, (n, see) => { beat.setProperty('--k', n.k == null ? 0 : n.k.toFixed(3)); if (fig.style.display !== 'none') paintInto(fig, scene(ex, n.t, n.turn, n.p, see)); }, n => { label.textContent = n.left ? `${tr('रुकें', 'Hold')}: ${n.left}` : wordsOf(ex, n.turn)[n.p]; const b = breathOf(ex, n.p); small.textContent = b && cap(b); });
  const paint = () => { const v = $('video'), off = v ? v.paused : stage.paused; pause.innerHTML = off ? ICON.play : ICON.pause; pause.setAttribute('aria-label', off ? tr('चलाएँ', 'Play') : tr('रोकें', 'Pause')); };
  pause.onclick = () => { const v = $('video'); if (v) v.paused ? v.play() : v.pause(); else stage.toggle(); paint(); };
  $('.skip').onclick = () => { skippable(false); if (stage.paused) { stage.toggle(); paint(); } hurry = teaching; cutSpeech(); stage.skip(); if (hurry) endNow(); };
  stage.paint = paint; paint(); hush();
  const pickView = real => {
    app.querySelectorAll('.switch button').forEach(x => { x.setAttribute('aria-pressed', (x.dataset.v === '1') === real); x.parentNode.dataset.on = real ? 1 : 0; });
    view.querySelectorAll('video, .wait').forEach(x => x.remove());
    fig.style.display = real ? 'none' : ''; label.parentNode.style.visibility = real ? 'hidden' : ''; if ($('.credit')) $('.credit').hidden = !real;
    if (real) {
      const v = Object.assign(document.createElement('video'), { src: CLIPS + ex.clip, muted: true, loop: true, playsInline: true, autoplay: true });
      const w = Object.assign(document.createElement('div'), { className: 'wait', textContent: tr('वीडियो आ रहा है…', 'Loading the video…') });
      v.onplaying = () => { w.remove(); paint(); }; v.onpause = paint;
      v.onerror = () => w.textContent = tr('वीडियो नहीं चला। इंटरनेट देखें।', 'The video did not play. Check the internet.');
      view.prepend(v); v.after(w);
    }
    paint();
  };
  app.querySelectorAll('.switch button').forEach(b => b.onclick = () => { if (b.dataset.v === '1') hush(); pickView(b.dataset.v === '1'); });
  $('.coach').onclick = () => {
    if (mode) return hush();
    if ($('video')) pickView(false);
    go(false);
  };
  const go = extra => { begin(); coach(ex, { flow: !rest, finish, id, extra }); paint(); $('.stage').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' }); };
  offer(null); if ($('.again')) $('.again').onclick = () => offered === 'rest' ? $('.skip').onclick() : go(true);
  if (rest) { restIdle(); $('.rest button').onclick = () => restTimer ? restStop() : restStart(); }
  if (guided) $('.coach').onclick();
}
/* previous and next, always in reach at the bottom */
const steer = (prev, next, text, kind = '', more = '') => `<nav class="sticky">${prev ? `<a class="go prev" href="${prev}">${tr('पिछला', 'Previous')}</a>` : ''}<a class="go next ${kind}" href="${next}">${text}</a>${more}</nav>`;
/* after every set the bottom of the screen asks: one more set of this, or another exercise?
   'rest': the next planned set starts by itself if he presses nothing. 'end': all sets are done, nothing happens until he chooses */
let offered = null;
function offer(state) {
  offered = state; const nav = app.querySelector('.sticky'); if (!nav || !nav.querySelector('.again')) return;
  nav.classList.toggle('choosing', !!state);
  nav.querySelector('.ask2').textContent = state === 'end' ? tr('अब क्या करना है?', 'What next?') : tr('कुछ न दबाएँ, तो आराम के बाद अगला सेट अपने आप शुरू होगा।', 'Press nothing and the next set starts by itself after the rest.');
}
const lineup = (part, all) => Object.keys(EX).filter(id => EX[id].part === part && (all || EX[id].at.includes(place))).sort((a, b) => !!EX[a].hard - !!EX[b].hard);
function exercise(part, id) {
  const ids = lineup(part, !EX[id].at.includes(place)), i = ids.indexOf(id), next = ids[i + 1], cool = `#${part}/cool/1`;
  const write = EX[id].load ? tr('आज का वज़न और सेट भी लिख लें।', 'Also write down today\'s weight and sets.') : tr('आज के सेट भी लिख लें।', 'Also write down today\'s sets.');
  mark('ex', id);
  show(EX[id], { back: '#' + part, rest: true, guided, id, log: logCard(id), finish: async extra => {
    win(); offer('end'); await say(`${extra ? tr('यह सेट पूरा हुआ।', 'Set done.') : tr('सभी सेट पूरे हुए।', 'All sets done.')} ${tr('अब एक और सेट करें, या दूसरी कसरत करें।', 'Do one more set, or go to another exercise.')} ${write}`); hush(); offer('end'); askLog(); },
    bottom: `${next ? `<div class="after"><p>${tr('आज की कसरत पूरी हो गई?', 'Finished for today?')}</p><a class="go calm" href="${cool}">${ICON.play}${tr('अब स्ट्रेचिंग करें', 'Stretch now')}</a></div>` : ''}${steer(i ? `#${part}/${ids[i - 1]}` : '', next ? `#${part}/${next}` : cool, next ? `${tr('अगला', 'Next')}: ${EX[next].name}` : tr('अब स्ट्रेचिंग करें', 'Stretch now'), '',
      `<p class="ask2"></p><button class="go again">${tr('एक और सेट करें', 'Do one more set')}</button><a class="go calm other${next ? '' : ' done'}" href="#${part}${next ? '/' + next : ''}">${next ? tr('अगली कसरत करें', 'Next exercise') : tr('दूसरी कसरत चुनें', 'Choose another exercise')}</a>`)}` });
  runLog(id);
}

/* warm-up, stretching or a yoga session: one move after another. base is the address without the number */
let guided = false;                          // true when the next screen should start speaking by itself
function flow({ base, title, items, back, end, kind, finish }, n) {
  const last = n === items.length, prev = n > 1 ? `#${base}/${n - 1}` : '', [part, type] = base.split('/'), { move, id, sore } = items[n - 1], as = part === 'yoga' ? 'yoga' : type;
  const again = last && as !== 'yoga' && canAdd(as, part) ? `<div class="after"><p>${tr('थोड़ा और करना है?', 'Want to do a little more?')}</p><a class="go calm onemore" href="#${base}/${n + 1}">+ ${as === 'warm' ? tr('एक और वार्म-अप करें', 'One more warm-up') : tr('एक और स्ट्रेच करें', 'One more stretch')}</a></div>` : '';
  mark(as, id);
  show(move, { back, guided, feel: feelOf(as, move), bottom: again + (last ? steer(prev, kind === 'done' ? back : '#done', end, kind) : steer(prev, `#${base}/${n + 1}`, `${tr('अगला', 'Next')}: ${items[n].move.name}`)),
    finish: last ? finish : async () => { await say(tr('यह पूरा हुआ। अब अगला।', 'That one is done. Now the next one.')); app.querySelector('.next').click(); },
    top: `<p class="count"><b>${title}</b><span>${tr(`${items.length} में से ${n}`, `${n} of ${items.length}`)}</span></p><div class="dots" aria-hidden="true">${items.map((_, i) => `<i${i < n ? ` class="on${i === n - 1 ? ' new' : ''}"` : ''}></i>`).join('')}</div>${sore ? `<p class="tip">${tr(`${partName(sore)} में दर्द के लिए जोड़ा गया`, `Added for your sore ${partName(sore).toLowerCase()}`)}</p>` : ''}` });
}

/* ---------- 30 second rest between sets, started by hand ---------- */
let restTimer = 0;
const restIdle = () => { const b = app.querySelector('.rest button'); if (b) { b.innerHTML = `${ICON.play}<span>${REST}</span>`; b.classList.remove('on'); b.parentNode.style.setProperty('--k', 0); } };
function restStop() { clearInterval(restTimer); restTimer = 0; restIdle(); }
const buzz = () => { if (navigator.vibrate) navigator.vibrate([300, 150, 300]); };
function restStart() {
  hush();
  const end = Date.now() + REST * 1000, b = app.querySelector('.rest button');
  const tick = () => {
    const left = Math.ceil((end - Date.now()) / 1000);
    if (left > 0) { b.innerHTML = `<span>${left}</span>`; b.classList.add('on'); b.parentNode.style.setProperty('--k', Math.max(0, end - Date.now() - 200) / REST / 1000); return; }
    restStop(); buzz(); quick(tr('आराम पूरा हुआ। अगला सेट शुरू करें।', 'Rest is over. Start the next set.'));
  };
  restTimer = setInterval(tick, 200); tick();
}

/* ---------- the narrator ----------
   Speech and movement run together and wait for each other, so the figure always does what is being said,
   however fast or slow the phone's voice is. Stopping changes `run`; whatever was waiting then never continues. */
let mode = null, run = 0, pace = 85;         // pace: milliseconds per letter, learned from this phone's voice
const synth = window.speechSynthesis;
if (synth) synth.getVoices();
/* iPhones ignore speech until something has been said during a tap itself, so the first tap says a silent nothing */
let allowed = false;
addEventListener('click', () => { if (allowed || !synth) return; allowed = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); }, true);
const guess = text => text.length * pace + 350;
/* joke and robot voices that Macs and iPhones list as English */
const ODD = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;
/* Phones often hand out their most robotic voice first. This picks the most natural one already on the phone; nothing is downloaded.
   Order from Readium's list of tested browser voices (github.com/readium/speech), best first. */
const NICE = ['kiyara', 'isha', 'tara', 'aman', 'ava', 'zoe', 'alex', 'serena', 'jamie', 'allison', 'nicky', 'samantha', 'martha', 'daniel', 'karen', 'aaron', 'arthur', 'lekha'];
const failed = new Set();                    // voices that gave an error or stayed silent; not tried again until the app is reopened
const natural = v => /natural|neural|premium|enhanced|-network/i.test(v.name + v.voiceURI) || /^google/i.test(v.name);
function voiceRank(v) {
  const n = v.name + ' ' + v.voiceURI, nice = NICE.indexOf(v.name.split(' ')[0].toLowerCase());
  return (/natural|neural/i.test(n) ? 40 : /premium/i.test(n) ? 34 : natural(v) ? 28 : 0) + (nice < 0 ? 0 : 20 - nice)
    + (/en.IN/i.test(v.lang) ? 3 : /en.(GB|US)/i.test(v.lang) ? 1 : 0) - (ODD.test(v.name) ? 100 : 0) - (!navigator.onLine && !v.localService ? 60 : 0);
}
function pickVoice() {
  return (synth ? synth.getVoices() : []).filter(v => v.lang.toLowerCase().startsWith(lang) && !failed.has(v.voiceURI)).sort((a, b) => voiceRank(b) - voiceRank(a))[0];
}
const canSpeak = () => !muted && synth && (pickVoice() || (!synth.getVoices().length && !failed.size));
function utter(text) {
  const u = new SpeechSynthesisUtterance(text), v = pickVoice(); u.lang = v ? v.lang.replace('_', '-') : lang + '-IN'; u.rate = v && natural(v) ? tr(.96, 1) : tr(.92, .95); if (v) u.voice = v;
  synth.speak(u); return u;
}
const quick = text => { if (canSpeak()) quick.last = utter(text); };    // said on the side, nothing waits for it
let current = null, cutNow = null, endNow = () => {}, teaching = false, hurry = false, warned = false;      // hurry: he pressed "start now" during the explanation
/* stop the voice but not the lesson: the sentence stays on screen for as long as it would have taken to say */
function cutSpeech() { if (cutNow) cutNow(); if (synth) synth.cancel(); }
/* say one sentence, show it under the picture, light up its line below, and carry on when it is finished */
function say(text, el) {
  if (hurry) return Promise.resolve();
  const mine = run, me = stage;
  return new Promise(done => {
    app.querySelectorAll('.now').forEach(l => l.classList.remove('now'));
    if (el) el.classList.add('now');
    const [label, small] = app.querySelector('.phase').children; label.textContent = text; small.textContent = '';
    let begun = performance.now(), over = false, dog = 0, cut = false;
    const end = real => {
      if (over || (cut && real)) return; over = true; clearTimeout(dog);
      if (mine !== run) return;
      if (real && text.length > 12) pace = Math.min(160, Math.max(50, pace * .6 + .4 * (performance.now() - begun - 350) / text.length));
      me.wait(200).then(done);
    };
    endNow = () => end(false);
    cutNow = () => { if (over || cut) return; cut = true; clearTimeout(dog); dog = setTimeout(end, Math.max(500, guess(text) - (performance.now() - begun))); };
    if (!canSpeak()) { cut = true; dog = setTimeout(end, guess(text)); return; }
    const speak = () => {
      begun = performance.now(); let started = false; const u = current = utter(text), mineNow = () => !over && !cut && current === u;
      /* this voice does not work here: say the same sentence with the next best one, or only show it */
      const next = () => { if (u.voice) failed.add(u.voice.voiceURI); clearTimeout(dog); synth.cancel(); if (u.voice && canSpeak()) return speak(); cut = true; voiceNote(); dog = setTimeout(end, guess(text)); };
      u.onstart = () => started = true; u.onend = () => { if (current === u) end(true); };
      u.onerror = e => { if (mineNow() && !/cancel|interrupt/.test(e.error)) /not-allowed/.test(e.error) ? end(false) : next(); };
      dog = setTimeout(() => { if (!started && allowed && mineNow() && !synth.speaking) next(); else end(false); }, guess(text) * 2 + 4000);       // some phones forget to say they have finished
    };
    speak();
  });
}
function labels() { const b = app.querySelector('.coach'); if (b) b.innerHTML = mode ? `${ICON.stop}<span>${tr('बंद करें', 'Stop')}</span>` : `${ICON.play}<span>${tr('मेरे साथ करें', 'Do it with me')}</span>`; }
/* the big number under the picture. k: how full the ring is; kind: 'rep' counts up, 'time' and 'rest' run down */
function tally(big, text, k = 0, kind = 'rep') {
  const el = app.querySelector('.tally'); if (!el) return;
  el.hidden = big === undefined; if (el.hidden) return;
  const b = el.querySelector('b'); if (b.textContent !== String(big)) { b.textContent = big; if (kind === 'rep' || big < 4) pop(b); }
  el.lastChild.textContent = text; el.dataset.kind = kind; el.style.setProperty('--k', k);
}
/* a tick that draws itself when everything is finished */
function win() {
  const el = app.querySelector('.win'); if (!el) return;
  el.hidden = false; setTimeout(() => el.hidden = true, 2600);
}
function hush() {
  if (mode) offer(null);
  run++; mode = null; teaching = hurry = false; if (synth) synth.cancel();
  app.querySelectorAll('.now').forEach(l => l.classList.remove('now'));
  if (stage) { stage.loop(); if (stage.paint) stage.paint(); }
  const big = app.querySelector('.closeup'); if (big) big.hidden = true;
  tally(); skippable(false); labels(); voiceNote();
}
function begin() {
  hush(); restStop(); offer(null); mode = 'coach'; stage.take(); labels();
  voiceNote();
}
function voiceNote() {
  const note = app.querySelector('.novoice:not(.problem)'); if (!note) return;
  note.hidden = !mode || !!canSpeak(); note.textContent = muted ? tr('आवाज़ बंद है, इसलिए लिखकर दिखा रहे हैं। चालू करने के लिए ऊपर स्पीकर का बटन दबाएँ।', 'The sound is off, so the words are shown instead. To turn it on, press the speaker button at the top.') : tr('इस फ़ोन में हिंदी आवाज़ नहीं है, इसलिए लिखकर दिखा रहे हैं।', 'This phone has no English voice, so the words are shown instead.');
}
const together = (...all) => Promise.all(all);
const FEEL_EN = { chest: 'your chest', back: 'your back', shoulder: 'your shoulders', biceps: 'the front of your arms', triceps: 'the back of your arms', abs: 'your stomach', thigh: 'your thighs', ham: 'the back of your thighs', hip: 'your hips', calf: 'your calves' };
const FEEL = { chest: 'छाती', back: 'पीठ', shoulder: 'कंधों', biceps: 'बाजू के आगे के हिस्से', triceps: 'बाजू के पिछले हिस्से', abs: 'पेट', thigh: 'जाँघों', ham: 'जाँघ के पिछले हिस्से', hip: 'कूल्हों', calf: 'पिंडली' };
const NUM_EN = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];
const num = n => tr(NUM, NUM_EN)[n];
const NUM = ['', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस', 'बीस'];
const LINK = ['सबसे पहले,', 'फिर', 'अब', 'इसके बाद'], LINK_EN = ['First,', 'Then', 'Now', 'After that,'];
const linked = (text, i) => /^(अब|फिर|जहाँ|बस|Now|Then|Just|\d)/.test(text) ? text : tr(`${LINK[i]} ${text}`, `${LINK_EN[i]} ${text[0].toLowerCase()}${text.slice(1)}`);

/* the hand position, with the close-up shown large over the picture */
async function doHands(ex) {
  const big = app.querySelector('.closeup'); big.hidden = !ex.grip;
  await say(tr(`हाथ ऐसे रखें। ${ex.hands}`, `Hand position. ${ex.hands}`), app.querySelector('.hands')); big.hidden = true;
}
/* speak the four steps while the figure does each one */
async function doSteps(ex) {
  const cue = ex.cue || 'ssud';
  stage.see = { arrow: false };
  for (let i = 0; i < 4 && !hurry; i++) {
    const c = cue[i], text = linked(ex.steps[i], i), ms = Math.min(4800, Math.max(1500, guess(text) * .85));
    if (c !== 's') stage.see = {};
    const speech = say(text, app.querySelectorAll('ol li')[i]);
    if (c === 'r') { let on = true; speech.then(() => on = false); const [u, , d] = ex.tempo || [1800 / (ex.speed || 1), 0, 2200 / (ex.speed || 1)]; let turn = 1; do { stage.now.turn = turn; await stage.to(1, u); if (hurry) break; await stage.to(0, d); turn = 1 - turn; } while (on && !hurry); await speech; continue; }
    await together(speech, stage.to({ s: 0, m: .45, u: 1, h: 1, e: 1, d: 0 }[c], ms));
  }
}
/* how it is done: what it is for, posture, hands, weight, the steps, breathing. Shorter in a warm-up, stretch or yoga session.
   Resolves to true when he pressed "start now" instead of listening to the end */
async function lesson(ex, flow) {
  const $ = q => app.querySelector(q), S = stage;
  teaching = true; skippable(true);
  S.see = { arrow: false }; await S.wait(120); await together(say(ex.name + dot()), S.to(0, 500));
  if (ex.care) await say(tr(`ध्यान दें। ${ex.care}`, `Take care. ${ex.care}`), $('.care'));
  if (!flow && FEEL[ex.muscle]) { S.see = { arrow: false, glow: 1 }; await say(tr(`इसमें ज़ोर ${FEEL[ex.muscle]} पर आता है, जहाँ लाल रंग है।`, `This works ${FEEL_EN[ex.muscle]}, shown in red.`)); }
  S.see = { arrow: false, spine: true }; await say(tr(`सही मुद्रा। ${ex.posture}`, `Posture. ${ex.posture}`), $('.posture'));
  S.see = { arrow: false }; await doHands(ex);
  if (ex.load) await say(tr(`कितना वज़न लें। ${loadOf(ex)}`, `How much weight. ${loadOf(ex)}`), $('.load'));
  await doSteps(ex);
  if ($('.feel')) { S.see = { arrow: false, glow: 1 }; await say([...$('.feel').childNodes].map(x => x.textContent).join(dot() + ' '), $('.feel')); S.see = { arrow: false }; }
  await S.to(0, hurry ? 200 : 1500);
  if (!flow) {
    await say(ex.timer || ex.steady ? tr('साँस रोकें नहीं, आराम से लेते रहें।', 'Don\'t hold your breath. Keep breathing easily.') : tr('ज़ोर लगाते समय साँस छोड़ें, वापस आते समय साँस लें।', 'Breathe out as you push or pull, and breathe in as you come back.'));
    await say(`${ex.count}${dot()} ${explain(ex)}`, $('.meta'));
    if (!warned && !hurry) { warned = true; await say(safety(), $('.safe')); }           // once each time the app is opened
  }
  const skipped = hurry; teaching = hurry = false; skippable(false); return skipped;
}
/* "start now": shown during a countdown or a rest, for when he is ready sooner */
function skippable(on) { const b = app.querySelector('.skip'); if (b) b.hidden = !on; }
const ready = async secs => { skippable(true); await stage.wait(secs * 1000, left => { tally(left || 1, tr('सेकंड में शुरू', 'seconds to start'), (left - 1) / secs, 'time'); if (left && left < 4) quick(num(left)); }); skippable(false); };
/* "do it with me": explains it, then counts every repetition, set, hold and rest */
async function coach(ex, { flow, finish, id, extra }) {
  const P = ex.plan, S = stage, speed = ex.speed || 1, [UP, STAY, DOWN] = ex.tempo || [1800 / speed, ex.hold ?? 700, 2400 / speed];
  const move = (t, ms, text) => together(S.to(t, text ? Math.max(ms, Math.min(guess(text), 5200)) : ms), text && say(text));
  const skipped = !extra && await lesson(ex, flow), from = extra ? (setsDone[id] || P.sets) + 1 : 1, to = extra ? from : P.sets;
  S.see = { arrow: false };
  if (extra) { say(tr('एक और सेट। तैयार हो जाएँ।', 'One more set. Get ready.')); await S.to(0, 500); await ready(5); }
  else if (skipped) await ready(3);
  else if (flow) { await say(tr('अब साथ में करें।', 'Now do it with me.')); await ready(4); }
  else { say(tr('अब साथ में करेंगे। अपनी जगह पर आ जाएँ। 15 सेकंड में शुरू करेंगे।', 'Now do it with me. Get into position. We start in 15 seconds.')); await ready(15); }
  S.see = {};
  for (let set = from; set <= to; set++) {
    const ofSet = extra ? `, ${tr('सेट', 'set')} ${set}` : P.sets > 1 ? `, ${tr('सेट', 'set')} ${set}/${P.sets}` : '';
    for (let side = 0; side < P.sides; side++) {
      S.now.turn = P.flips ? side : 0;
      if (side) { say({ arm: tr('अब दूसरे हाथ से करें।', 'Now the other arm.'), leg: tr('अब दूसरे पैर से करें।', 'Now the other leg.'), side: tr('अब दूसरी तरफ़ से करें।', 'Now the other side.') }[P.side]); await ready(6); }
      if (P.minutes) {
        say(ex.begin || tr('शुरू करें, आराम से साँस लेते रहें।', 'Start, and keep breathing easily.'));
        let on = true; const whole = P.minutes * 60, all = S.wait(whole * 1000, left => { tally(left, tr('सेकंड', 'seconds'), (left - 1) / whole, 'time'); if (left === whole / 2) quick(tr('आधा हो गया।', 'Halfway there.')); if (left === 10) quick(tr('दस सेकंड और।', 'Ten more seconds.')); }).then(() => on = false);
        for (let u = 0; on; u = 1 - u) { S.now.turn = u; await S.to(1, UP); await S.wait(STAY); await S.to(0, DOWN); }
        await all;
      } else if (ex.timer) {
        for (let r = 1; r <= P.reps; r++) {
          const secs = ex.hold / 1000; tally(secs, `${tr('सेकंड', 'seconds')}${P.reps > 1 ? `, ${r}/${P.reps}` : ofSet}`, 1, 'time');
          await move(1, 2000, wordsOf(ex, 0)[0] + dot());
          say(r === 1 ? tr(`${secs} सेकंड रुकें, साँस लेते रहें।`, `Hold for ${secs} seconds and keep breathing.`) : tr('रुकें।', 'Hold.'));
          await S.wait(ex.hold, left => { tally(left, `${tr('सेकंड', 'seconds')}${P.reps > 1 ? `, ${r}/${P.reps}` : ofSet}`, (left - 1) / secs, 'time'); if (secs >= 20 && left === secs / 2) quick(flow ? tr('आधा हो गया। साँस छोड़ते हुए शरीर ढीला छोड़ें।', 'Halfway there. Breathe out and let your body relax.') : tr('आधा हो गया।', 'Halfway there.')); if (left && left < 4) quick(num(left)); });
          await move(0, 2400, wordsOf(ex, 0)[1] + dot()); await S.wait(600);
        }
      } else for (let r = 1; r <= P.reps; r++) for (let half = 0; half < (P.alternate ? 2 : 1); half++) {
        if (P.alternate) S.now.turn = half; else if (P.flips) S.now.turn = (r - 1) % 2;
        tally(r, tr(`/ ${P.reps} बार${ofSet}`, `of ${P.reps}${ofSet}`), r / P.reps);
        const [go, come] = wordsOf(ex, S.now.turn), [b0, b1] = [breathOf(ex, 0), breathOf(ex, 1)], n = half ? '' : num(r) + dot() + ' ';
        await move(1, UP, ex.breathing ? go + dot() : r === 1 ? `${n}${go}, ${b0}${dot()}` : r === 2 && !ex.steady ? `${n}${cap(b0)}${dot()}` : n.trim());
        await S.wait(STAY);
        await move(0, DOWN, ex.breathing ? come + dot() : half || (P.alternate && r < P.reps - 1 && r > 2) ? '' : r === 1 ? (ex.steady ? come + dot() : `${come}, ${b1}${dot()}`) : r === P.reps - 1 ? tr('बस एक और।', 'Just one more.') : r === 2 && !ex.steady ? cap(b1) + dot() : '');
        await S.wait(300);
      }
    }
    if (id) countSet();
    if (set < to) {
      buzz(); if (id) offer('rest'); S.see = { arrow: false }; say(tr(`सेट पूरा हुआ। ${REST} सेकंड आराम करें और गहरी साँस लें।`, `Set done. Rest for ${REST} seconds and breathe deeply.`)).then(() => { if (id && set === 1 && offered === 'rest') say(tr('चाहें तो दूसरी कसरत पर भी जा सकते हैं।', 'Or go to another exercise if you like.')); });
      await S.wait(REST * 1000, left => { tally(left || 1, tr('सेकंड आराम', 'seconds of rest'), (left - 1) / REST, 'rest'); if (left === 4) quick(tr('तैयार हो जाएँ।', 'Get ready.')); });
      offer(null);
      await S.wait(150); buzz(); S.see = {}; await say(tr(`${['', 'दूसरा', 'तीसरा', 'चौथा'][set]} सेट।`, `${['', 'Second', 'Third', 'Fourth'][set]} set.`));
    }
  }
  tally(); buzz();
  if (typeof finish === 'function') return finish(extra);
  win(); await say(finish); hush();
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
/* the last stretch or asana leads to the celebration */
const toDone = text => async () => { win(); await say(text); app.querySelector('.next').click(); };
let way = 'fade';                            // how the next screen comes in: 'on' deeper, 'off' back, 'fade' in place
let homing = false;                          // on the way to the first screen, also when the app was opened from a link to another one
let touring = null;                          // the how-to guide while it is open; it puts the real screens behind its explanations
async function openGuide() {
  if (!window.guide && !await new Promise(r => document.head.append(Object.assign(document.createElement('script'), { src: 'guide.js', onload: () => r(true), onerror: () => r(false) })))) return;
  if (location.hash === '#help' && !touring) guide.start();
}
/* at: a screen the guide wants to show; otherwise the address decides */
function route(at) {
  if (at === undefined && touring) touring.stop();
  if (homing) { homing = false; if (location.hash.length > 1) history.replaceState({ depth: 0 }, '', '#'); }
  app.dataset.way = way; way = 'off';        // the phone's own back button comes here without a click
  cancelAnimationFrame(raf); restStop(); hush(); stage = null; if (watcher) watcher.disconnect();
  const [a, b = '', c] = (at ?? location.hash.slice(1)).split('/'), part = PARTS.some(p => p[0] === a), has = (o, k) => Object.hasOwn(o, k), nth = m => Math.min(Math.max(1, Math.floor(+c) || 1), m.length);
  if (who === null) welcome();
  else if (a === 'name') askName();
  else if (a === 'done' && anyOn(day())) celebrate();
  else if (a === 'help') { choose(); openGuide(); }
  else if (a === 'yoga' && has(YOGA, b) && c) { const items = YOGA[b].moves.map(id => ({ id, move: ASANA[id] })); flow({ base: `yoga/${b}`, title: yogaTitle(b), items, back: `#yoga/${b}`, end: tr('योग पूरा हुआ', 'Yoga done'), kind: '', finish: toDone(tr('योग पूरा हुआ।', 'Yoga done.')) }, nth(items)); }
  else if (a === 'yoga') has(YOGA, b) ? session(b) : yoga();
  else if (part && has(FLOW, b)) { const items = flowItems(b, a).map(x => ({ ...x, move: flowMove(b, x.key) })), warm = b === 'warm'; flow({ base: `${a}/${b}`, title: flowName(b), items, back: `#${a}`, end: warm ? tr('अब कसरत चुनें', 'Now choose an exercise') : tr('आज का पूरा हुआ', 'Done for today'), kind: warm ? 'done' : '', finish: warm ? tr('वार्म-अप पूरा हुआ। अब कसरत चुनें।', 'Warm-up done. Now choose an exercise.') : toDone(tr('स्ट्रेचिंग पूरी हुई।', 'Stretching done.')) }, nth(items)); }
  else if (part && has(EX, b) && EX[b].part === a) exercise(a, b);
  else if (part) list(a); else if (a === 'gym') gym(); else choose();
  guided = false; applySize(); wakePictures(); stayAwake(!!stage);
}
/* a single exercise, warm-up, stretch or asana, not a list */
const isMove = hash => { const [a, b, c] = hash.slice(1).split('/'); return !!b && (a !== 'yoga' || !!c); };
addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  e.preventDefault();
  const depth = history.state?.depth || 0, is = c => a.classList.contains(c);
  scrollToPick = is('done'); way = is('back') || is('done') || is('home') || is('prev') ? 'off' : 'on';
  if ((is('back') || is('done')) && depth) return history.back();
  if (is('home') && depth) { homing = true; return history.go(-depth); }
  if (is('onemore')) { const [p, k] = a.getAttribute('href').slice(1).split('/'); addFlow(k, p, 1); }
  /* opening a move starts "do it with me" by itself, unless the sound was turned off at the top; one that is already running goes on */
  guided = isMove(a.getAttribute('href')) && (!muted || !!mode || is('guided'));
  /* moving to the next move replaces this one, so "back" always returns to the list */
  const same = is('back') || is('next') || is('prev') || is('other') || is('onemore');
  history[same ? 'replaceState' : 'pushState']({ depth: same ? depth : depth + 1 }, '', a.getAttribute('href'));
  scrollTo(0, 0); route();
});
addEventListener('popstate', () => route());
addEventListener('touchstart', () => {}, { passive: true });        // iPhones show the pressed look only when something listens
setLang(store.get('lang') === 'en' ? 'en' : 'hi').then(() => route());

if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
