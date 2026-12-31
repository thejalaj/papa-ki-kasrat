/* "How to use the app": walks over the real screens, lights up what to press, and reads it aloud. Loaded only when it is opened (#help).
   at: which screen; look: what is lit up; press: where the hand points; top: the explanation goes above; set: puts sample numbers on the screen; full: after a sample workout.
   Nothing he sees here is saved: the sample day and numbers are taken away again when the guide closes. */
(() => {
  const STEPS = [
    { at: '', look: '.doors', press: '.door:nth-child(2) b', hi: ['योग या जिम चुनें', 'आज जो करना है, उसे दबाएँ।'], en: ['Choose yoga or gym', 'Press the one you want to do today.'] },
    { at: 'gym', look: '.part[href="#leg"]', press: '.part[href="#leg"] b', hi: ['शरीर का हिस्सा चुनें', 'जिसकी कसरत करनी है, उसे दबाएँ। जैसे पैर।'], en: ['Choose a body part', 'Press the part you want to train. For example, legs.'] },
    { at: 'leg', look: '.sore', press: '.sore summary', hi: ['कहीं दर्द हो तो बताएँ', 'कोई हिस्सा दुख रहा हो, तो यहाँ चुनें। उसका हल्का वार्म-अप और स्ट्रेच जुड़ जाएगा।'], en: ['Tell the app if you are sore', 'If a body part is sore from your last workout, choose it here. A light warm-up and a stretch for it will be added.'] },
    { at: 'leg', look: '[data-kind=warm]', press: '[data-kind=warm] .go', hi: ['पहले वार्म-अप करें', 'हरा बटन दबाएँ। एक और जोड़ना हो, तो + दबाएँ।'], en: ['Warm up first', 'Press the green button. To add one more, press +.'] },
    { at: 'leg', look: '.rows .row', press: '.rows .see', hi: ['अब कसरत चुनें', '"देखें" दबाएँ। आवाज़ अपने आप शुरू हो जाएगी।'], en: ['Now choose an exercise', 'Press Open. The voice starts by itself.'] },
    { at: 'leg/legpress', look: '.stage', set: () => tally(4, tr('/ 10 बार, सेट 1/3', 'of 10, set 1/3'), .4), hi: ['देखें, सुनें और साथ में करें', 'आवाज़ पहले तरीका बताएगी, फिर आपके साथ गिनेगी।'], en: ['Watch, listen and do it together', 'The voice first explains the exercise, then counts with you.'] },
    { at: 'leg/legpress', look: '.sticky', press: '.again', top: true, set: () => offer('end'), hi: ['हर सेट के बाद चुनें', 'एक और सेट करें, या अगली कसरत पर जाएँ।'], en: ['Choose after every set', 'Do one more set, or go to the next exercise.'] },
    { at: 'leg/legpress', look: '.log', press: '.save', hi: ['वज़न और सेट लिखें', 'हर सेट का वज़न − और + से लिखें, फिर "लिख लें" दबाएँ। अगली बार यही दिखेगा।'], en: ['Write down weight and sets', 'Set the weight of each set with − and +, then press Save. You will see it next time.'] },
    { at: 'leg', look: '[data-kind=cool]', press: '[data-kind=cool] .go', hi: ['आख़िर में स्ट्रेचिंग करें', 'इससे शरीर को आराम मिलता है।'], en: ['Stretch at the end', 'This helps your body relax.'] },
    { at: 'leg', full: true, look: '.finish', press: '.finish .go', hi: ['आज का पूरा करें', 'सब हो जाए, तो यह बटन दबाएँ।'], en: ['Finish for today', 'When everything is done, press this button.'] },
    { at: 'done', full: true, look: '.sums', hi: ['अपना काम देखें', 'आज आपने क्या-क्या किया, सब यहाँ दिखेगा।'], en: ['See what you did', 'Everything you did today is shown here.'] },
    { at: '', look: '.size', hi: ['भाषा, आवाज़ और अक्षर', 'इन बटनों से भाषा बदलें, आवाज़ बंद या चालू करें, और अक्षर छोटे या बड़े करें।'], en: ['Language, sound and text size', 'Use these buttons to change the language, turn the sound off or on, and make the text smaller or bigger.'] },
  ];
  const HAND = '<svg class="point" viewBox="-3 -3 58 62" aria-hidden="true"><path d="M17 5a5.500 5.500 0 0 1 11 0v17l15 4a7 7 0 0 1 5 8l-3 14a8 8 0 0 1-8 6H23a8 8 0 0 1-6-3L4 37a5 5 0 0 1 7-7l6 5z"/></svg>';
  const box = Object.assign(document.createElement('div'), { className: 'guide', innerHTML: `<div class="lit"></div>${HAND}<section role="dialog" aria-modal="true" aria-labelledby="guide-title"></section>` });
  const [lit, hand, panel] = box.children, today = day();
  let step = STEPS[0], at = 0, real = null;
  function place() {
    const look = app.querySelector(step.look); if (!look) return;
    const tall = panel.offsetHeight, gap = 14, from = step.top ? tall + gap : gap, to = innerHeight - (step.top ? gap : tall + gap);
    app.style.paddingBottom = tall + 20 + 'px'; document.documentElement.classList.add('touring');
    let r = look.getBoundingClientRect();
    /* not moved if it can be seen from the top of the page; otherwise in the middle if it fits; if not, far enough down to see what to press */
    const press = step.press && app.querySelector(step.press), over = press ? Math.max(0, press.getBoundingClientRect().bottom + 30 - r.top - (to - from)) : 0, still = r.top + scrollY >= from - 10 && r.bottom + scrollY <= to;
    if (!step.top) { scrollTo(0, still ? 0 : scrollY + r.top - from - Math.max(0, (to - from - r.height) / 2) + (r.height > to - from ? over : 0)); r = look.getBoundingClientRect(); }
    const top = Math.max(4, r.top - 6), end = Math.min(step.top ? innerHeight - 4 : to + 6, r.bottom + 6);
    Object.assign(lit.style, { left: Math.max(4, r.left - 6) + 'px', top: top + 'px', width: Math.min(innerWidth - 8, r.width + 12) + 'px', height: end - top + 'px' });
    const p = press?.getBoundingClientRect(), y = p && p.top + p.height * .62;
    hand.style.display = p && y < end - 8 ? '' : 'none'; if (p) hand.style.translate = `${Math.min(p.left + p.width * .74, innerWidth - 60)}px ${Math.min(y, innerHeight - 62)}px`;
  }
  function show(i, one = STEPS[i], of = STEPS.length) {
    at = i; step = one; const [title, text] = tr(step.hi, step.en), last = i === of - 1;
    if (step.full) did[today] = { warm: ['march', 'legswing', 'anklerock', 'half'], ex: ['legpress', 'legext'], yoga: [], cool: ['quad', 'hamseat', 'calfwall', 'kneechest'] }; else delete did[today];
    if (step.at !== undefined) { way = 'fade'; route(step.at); hush(); }
    if (step.set) step.set();
    box.classList.toggle('top', !!step.top);
    panel.innerHTML = `<header><b>${i + 1}</b><span>${tr(`${of} में से ${i + 1}`, `${i + 1} of ${of}`)}</span><button class="shut">${tr('बंद करें', 'Close')}</button></header><h2 id="guide-title">${title}</h2><p>${text}</p>
      <nav>${i ? `<button class="go prior">${tr('पिछला', 'Previous')}</button>` : ''}<button class="go fwd">${last ? tr('अब शुरू करें', 'Start now') : tr('आगे', 'Next')}</button></nav>`;
    place(); panel.querySelector('.fwd').focus({ preventScroll: true });
    if (synth) synth.cancel();
    setTimeout(() => { if (touring && at === i) quick(`${title}${dot()} ${text}`); }, 250);
  }
  const close = () => { if (history.state?.depth) return history.back(); history.replaceState({ depth: 0 }, '', '#'); route(); };
  const next = () => at < STEPS.length - 1 ? show(at + 1) : close();
  box.onclick = e => { if (e.target.closest('.shut')) close(); else if (e.target.closest('.prior')) show(at - 1); else if (e.target.closest('.fwd, .lit')) next(); };
  box.onkeydown = e => { if (e.key === 'Escape') close(); };
  window.guide = {
    show, place, steps: STEPS,
    start() {
      real = { day: did[today], draft: draft.legpress }; touring = this; app.inert = true;
      draft.legpress = { w: spread([10, 15, 20]), hit: [true, true, true], s: 3 };
      document.body.append(box); addEventListener('resize', place); show(0);
    },
    stop() {
      touring = null; app.inert = false; app.style.paddingBottom = ''; document.documentElement.classList.remove('touring'); removeEventListener('resize', place); box.remove(); if (synth) synth.cancel();
      if (real.day) did[today] = real.day; else delete did[today];
      if (real.draft) draft.legpress = real.draft; else delete draft.legpress;
    },
  };
})();
