/* Warm-up moves (before the exercise) and stretches (after it).
   Same format as exercises.js. Extra fields:
   hold + timer: stay in the position for that many milliseconds and count the seconds on screen
   speed: play faster than normal
   steady: breathe freely, not in time with the movement
   pose also gets p: 0 while going into the move, 1 while coming back */

const HOLD20 = { hold: 20000, timer: true, count: '20 सेकंड रुकें, 2 बार' };
const EACH20 = { hold: 20000, timer: true, count: 'हर तरफ़ 20 सेकंड रुकें' };
const swap = (turn, a, b) => turn ? { leg: b, legFar: a, hotFar: true } : { leg: a, legFar: b };

const WARM = {
  march: { name: 'जगह पर चलना', count: '1 मिनट तक', muscle: 'thigh', words: ['घुटना ऊपर', 'पैर नीचे'], steady: true, cue: 'srrr', speed: 2.4, hold: 100,
    posture: 'पीठ सीधी रखें, नज़र सामने, कंधे ढीले।',
    hands: 'कोहनियाँ मुड़ी, मुट्ठी ढीली। हाथ आगे-पीछे चलें।',
    pose: (t, turn) => { const up = legAngles(lerp(0, 62, t), lerp(-2, -14, t)), down = footAt(190, 282), fwd = byAngles(lerp(0, 34, t), lerp(10, 95, t)), bk = byAngles(lerp(0, -28, t), lerp(10, 45, t));
      return { hip: [190, 158], torso: 0, leg: turn ? down : up, legFar: turn ? up : down, arm: turn ? fwd : bk, armFar: turn ? bk : fwd }; },
    steps: ['सीधे खड़े हों, पैर कूल्हे जितने खुले रखें।', 'एक ही जगह पर चलना शुरू करें।', 'घुटने थोड़े ऊपर उठाएँ और हाथ भी हिलाएँ।', 'आराम से साँस लेते रहें।'] },
  circle: { name: 'हाथ गोल घुमाना', count: '10 बार', muscle: 'shoulder', words: ['सामने से ऊपर', 'पीछे से नीचे'], steady: true, cue: 'sudr', speed: 1.4, hold: 0,
    posture: 'पैर कंधे जितने खुले, पीठ सीधी, नज़र सामने।',
    hands: 'हाथ सीधे, उँगलियाँ ढीली, हथेलियाँ शरीर की ओर।',
    pose: (t, turn, p) => { const a = p ? 360 - 180 * t : 180 * t; return { ...stand(190), arm: byAngles(a, a) }; },
    steps: ['सीधे खड़े हों, हाथ ढीले छोड़ें।', 'दोनों हाथ सामने से ऊपर ले जाएँ।', 'पीछे से घुमाते हुए नीचे लाएँ।', 'धीरे-धीरे बड़े गोले बनाएँ।'] },
  wallwarm: { name: 'हल्के दीवार पुश-अप', count: '8 बार', muscle: 'chest', words: ['शरीर आगे', 'वापस पीछे'], inhale: true,
    posture: 'सिर से एड़ी तक शरीर सीधा रखें, कमर न झुकाएँ।',
    hands: 'पूरी हथेली दीवार पर, दोनों हाथ कंधों जितनी दूरी पर, उँगलियाँ ऊपर की ओर।', grip: 'flat wall shoulder', prop: EX.wall.prop, pose: EX.wall.pose, steps: EX.wall.steps },
  hinge: { track: 'head', name: 'कमर से आगे झुकना', count: '8 बार', muscle: 'back', words: ['आगे झुकें', 'सीधे हो जाएँ'], inhale: true, cue: 'suhd',
    posture: 'पीठ सीधी रखें, गोल न होने दें। घुटने हल्के मुड़े रखें।',
    hands: 'दोनों हथेलियाँ कूल्हों पर रखें।',
    care: 'कमर में दर्द हो तो थोड़ा ही झुकें।',
    pose: t => { const hip = [lerp(192, 172, t), lerp(158, 163, t)]; return { hip, torso: lerp(0, 58, t), head: lerp(0, 46, t), arm: handAt(hip[0] + 10, hip[1] - 8), leg: footAt(194, 282), legFar: footAt(184, 282) }; },
    steps: ['सीधे खड़े हों, दोनों हाथ कमर पर रखें।', 'कूल्हे पीछे ले जाते हुए आगे झुकें।', 'जहाँ तक आराम से जाएँ, वहीं रुक जाएँ।', 'धीरे-धीरे वापस सीधे हो जाएँ।'] },
  raise: { name: 'हाथ ऊपर-नीचे करना', count: '10 बार', muscle: 'shoulder', words: ['हाथ ऊपर', 'हाथ नीचे'], steady: true, cue: 'sudr', speed: 1.2,
    posture: 'पैर कंधे जितने खुले, पीठ सीधी, कमर पीछे न मोड़ें।',
    hands: 'हाथ सीधे, हथेलियाँ एक-दूसरे की ओर।',
    pose: t => ({ ...stand(190), arm: byAngles(lerp(4, 172, t), lerp(8, 177, t)) }),
    steps: ['सीधे खड़े हों, हाथ नीचे रखें।', 'दोनों हाथ सामने से सिर के ऊपर ले जाएँ।', 'आराम से हाथ नीचे लाएँ।', 'बिना रुके दोहराते रहें।'] },
  empty: { name: 'खाली हाथ मोड़ना', count: '10 बार', muscle: 'biceps', words: ['हाथ मोड़ें', 'हाथ सीधा करें'], steady: true, cue: 'sudr', speed: 1.3,
    posture: 'पैर कंधे जितने खुले, पीठ सीधी, कोहनियाँ शरीर के पास।',
    hands: 'हथेलियाँ सामने की ओर, मुट्ठी ढीली।',
    pose: t => ({ ...stand(190), arm: byAngles(lerp(0, 6, t), lerp(8, 142, t)) }),
    steps: ['सीधे खड़े हों, हाथ में कोई वज़न न लें।', 'कोहनियाँ मोड़कर हथेलियाँ कंधे तक लाएँ।', 'हाथ वापस सीधे करें।', 'धीरे-धीरे दोहराते रहें।'] },
  legswing: { name: 'पैर आगे-पीछे झुलाना', count: 'हर पैर से 10 बार', muscle: 'thigh', words: ['पैर आगे', 'पैर पीछे'], steady: true, cue: 'sudr', speed: 1.4, hold: 100,
    posture: 'पीठ सीधी रखें, दीवार का सहारा न छोड़ें।',
    hands: 'एक हथेली दीवार पर, कंधे की ऊँचाई पर। दूसरा हाथ ढीला रखें।', prop: () => wall(274),
    pose: t => ({ hip: [190, 158], torso: 0, leg: legAngles(lerp(-28, 26, t), lerp(-40, 20, t), lerp(-20, 10, t)), legFar: footAt(190, 282), arm: byAngles(-6, 6), armFar: handAt(269, 98), palmFar: 180 }),
    steps: ['दीवार के पास खड़े होकर एक हाथ से सहारा लें।', 'एक पैर को ढीला छोड़कर आगे ले जाएँ।', 'फिर उसी पैर को पीछे ले जाएँ।', '10 बार के बाद दूसरे पैर से करें।'] },
  half: { track: 'hip', name: 'आधा बैठना', count: '8 बार', muscle: 'thigh', words: ['थोड़ा बैठें', 'खड़े हो जाएँ'], inhale: true, cue: 'smud',
    posture: 'पीठ सीधी, छाती सामने, घुटने पंजों की सीध में।',
    hands: 'हाथ सामने सीधे, हथेलियाँ नीचे की ओर।',
    care: 'घुटनों में दर्द हो तो थोड़ा ही बैठें।',
    pose: t => ({ hip: [lerp(202, 178, t), lerp(158, 184, t)], torso: lerp(1, 24, t), arm: byAngles(lerp(10, 84, t), lerp(16, 90, t)), leg: footAt(208, 282), legFar: footAt(198, 282) }),
    steps: ['पैर कंधे जितने खुले रखकर खड़े हों।', 'हाथ सामने करें और कूल्हे पीछे ले जाएँ।', 'सिर्फ़ आधा नीचे जाएँ, पूरा न बैठें।', 'एड़ियों पर ज़ोर देकर वापस खड़े हों।'] },
  swing: { name: 'हाथ आगे-पीछे झुलाना', count: '15 बार', muscle: 'shoulder', words: ['हाथ आगे', 'हाथ पीछे'], steady: true, cue: 'sudr', speed: 1.6, hold: 0,
    posture: 'पैर कंधे जितने खुले, पीठ सीधी, घुटने हल्के ढीले।',
    hands: 'हाथ सीधे पर ढीले, हथेलियाँ एक-दूसरे की ओर।',
    pose: t => ({ ...stand(190), arm: byAngles(lerp(-38, 78, t), lerp(-30, 86, t)) }),
    steps: ['सीधे खड़े हों, कंधे ढीले छोड़ें।', 'दोनों हाथ सामने कंधे की ऊँचाई तक झुलाएँ।', 'फिर उन्हें आराम से पीछे जाने दें।', 'बिना झटके के झुलाते रहें।'] },
  punch: { name: 'हल्के मुक्के चलाना', count: 'हर हाथ से 10 बार', muscle: 'chest', words: ['मुक्का सामने', 'हाथ वापस'], steady: true, cue: 'ssrr', speed: 2, hold: 60,
    posture: 'एक पैर थोड़ा आगे, घुटने हल्के मुड़े, पीठ सीधी।',
    hands: 'दोनों मुट्ठियाँ ठोड़ी के सामने, अँगूठा मुट्ठी के बाहर।',
    pose: (t, turn) => { const out = byAngles(lerp(18, 86, t), lerp(148, 90, t)), guard = byAngles(20, 146); return { hip: [186, 161], torso: lerp(3, 7, t), head: 2, leg: footAt(212, 282), legFar: footAt(166, 282), arm: turn ? guard : out, armFar: turn ? out : guard }; },
    steps: ['एक पैर थोड़ा आगे रखकर खड़े हों।', 'दोनों मुट्ठियाँ ठोड़ी के सामने रखें।', 'एक हाथ सामने सीधा करें और तुरंत वापस लाएँ।', 'फिर दूसरे हाथ से करें, धीरे और हल्के से।'] },
  pull: { name: 'खाली हाथ पीछे खींचना', count: '10 बार', muscle: 'back', words: ['कोहनियाँ पीछे', 'हाथ सामने'], steady: true, cue: 'suhd', speed: 1.3, hold: 400,
    posture: 'पीठ सीधी, छाती खुली, कंधे नीचे रखें।',
    hands: 'मुट्ठी ढीली, हथेलियाँ एक-दूसरे की ओर।',
    pose: t => ({ ...stand(180), arm: byAngles(lerp(84, -46, t), lerp(90, 92, t)) }),
    steps: ['सीधे खड़े हों, दोनों हाथ सामने सीधे करें।', 'कोहनियाँ मोड़कर पीछे खींचें।', 'पीठ के बीच में हल्का कसाव महसूस करें।', 'हाथ फिर से सामने सीधे करें।'] },
  pressup: { name: 'खाली हाथ ऊपर दबाना', count: '10 बार', muscle: 'triceps', words: ['हाथ ऊपर', 'कंधों तक वापस'], steady: true, cue: 'suhd', speed: 1.3, hold: 200,
    posture: 'पैर कंधे जितने खुले, पीठ सीधी, कमर पीछे न मोड़ें।',
    hands: 'मुट्ठी ढीली, हथेलियाँ सामने की ओर, कलाई सीधी।',
    pose: t => ({ ...stand(190), arm: handAt(lerp(211, 195, t), lerp(66, -7, t)) }),
    steps: ['सीधे खड़े हों, मुट्ठियाँ कंधों के पास रखें।', 'दोनों हाथ सिर के ऊपर सीधे करें।', 'कंधे कान से दूर रखें।', 'धीरे-धीरे हाथ कंधों तक वापस लाएँ।'] },
  kneelift: { name: 'घुटना ऊपर, हाथ नीचे', count: 'हर पैर से 8 बार', track: 'hand', muscle: 'abs', words: ['घुटना ऊपर, हाथ नीचे', 'वापस सीधे हों'], steady: true, cue: 'suhr', speed: 1.4, hold: 150,
    posture: 'पीठ सीधी, पेट हल्का कसा हुआ, नज़र सामने।',
    hands: 'दोनों हाथ सिर के ऊपर सीधे, हथेलियाँ एक-दूसरे की ओर।',
    care: 'संतुलन न बने तो एक हाथ से कुर्सी या दीवार पकड़ें।',
    pose: (t, turn) => { const up = legAngles(lerp(0, 88, t), lerp(-2, 2, t)), down = footAt(190, 282); return { hip: [190, 158], torso: lerp(0, 7, t), head: lerp(0, 10, t), leg: turn ? down : up, legFar: turn ? up : down, arm: byAngles(lerp(168, 28, t), lerp(176, 52, t)) }; },
    steps: ['सीधे खड़े हों, दोनों हाथ ऊपर उठाएँ।', 'एक घुटना उठाएँ और हाथ घुटने की ओर नीचे लाएँ।', 'पेट को हल्का कसें।', 'वापस सीधे हों, फिर दूसरे पैर से करें।'] },
  heelback: { name: 'एड़ी पीछे उठाना', count: 'हर पैर से 10 बार', muscle: 'ham', words: ['एड़ी पीछे ऊपर', 'पैर नीचे'], steady: true, cue: 'suhr', speed: 1.6, hold: 100, prop: () => wall(274),
    posture: 'पीठ सीधी, दोनों घुटने पास-पास और नीचे की ओर।',
    hands: 'एक हथेली दीवार पर, कंधे की ऊँचाई पर। दूसरा हाथ ढीला रखें।',
    pose: (t, turn) => { const up = legAngles(lerp(0, -6, t), lerp(-2, -108, t), lerp(0, -78, t)), down = footAt(190, 282); return { hip: [190, 158], torso: lerp(0, 3, t), ...swap(turn, up, down), hotFar: !!turn, arm: byAngles(-4, 8), armFar: handAt(269, 98), palmFar: 180 }; },
    steps: ['दीवार के पास खड़े होकर एक हाथ से सहारा लें।', 'एक एड़ी को पीछे कूल्हे की ओर उठाएँ।', 'घुटना आगे न जाने दें।', 'पैर नीचे रखें, फिर दूसरे पैर से करें।'] },
  calfup: { name: 'एड़ियाँ ऊपर-नीचे करना', count: '12 बार', muscle: 'calf', words: ['एड़ियाँ ऊपर', 'एड़ियाँ नीचे'], steady: true, cue: 'suhd', speed: 1.4, hold: 300,
    posture: 'पीठ सीधी, नज़र सामने, पैर कूल्हे जितने खुले।',
    hands: 'हथेलियाँ दीवार पर कंधे की ऊँचाई पर, सिर्फ़ संतुलन के लिए।', grip: 'flat wall shoulder', prop: EX.heel.prop, pose: EX.heel.pose,
    steps: ['दीवार के सामने खड़े होकर हाथ दीवार पर रखें।', 'धीरे से दोनों एड़ियाँ ऊपर उठाएँ।', 'पंजों पर एक पल रुकें।', 'एड़ियाँ आराम से नीचे लाएँ।'] },
  kickout: { name: 'बैठकर पैर सीधे करना', count: 'हर पैर से 8 बार', muscle: 'thigh', words: ['पैर सीधा', 'पैर नीचे'], steady: true, cue: 'suhr', speed: 1.4, hold: 250, prop: () => chair(130, 224),
    posture: 'पीठ सीधी, दोनों पैर कूल्हे जितने खुले।',
    hands: 'दोनों हाथों से कुर्सी की सीट के किनारे पकड़ें।',
    pose: (t, turn) => ({ hip: [172, 207], torso: 0, ...swap(turn, legAngles(lerp(79, 84, t), lerp(0, 78, t), lerp(0, 66, t)), legAngles(79, 0)), arm: handAt(184, 204) }),
    steps: ['कुर्सी पर सीधे बैठें, दोनों पैर ज़मीन पर रखें।', 'एक पैर को सामने सीधा करें।', 'पंजा अपनी ओर खींचें।', 'पैर नीचे रखें, फिर दूसरे पैर से करें।'] },
};

const COOL = {
  open: { name: 'हाथ पीछे करके छाती खोलना', ...HOLD20, muscle: 'chest', words: ['हाथ पीछे ले जाएँ', 'आराम से छोड़ें'], cue: 'ssuh',
    posture: 'पीठ सीधी, छाती बाहर, कंधे नीचे रखें।',
    hands: 'उँगलियाँ पीठ के पीछे आपस में फँसाएँ, हथेलियाँ एक-दूसरे की ओर।',
    pose: t => ({ ...stand(200), torso: lerp(0, -5, t), arm: byAngles(lerp(-4, -38, t), lerp(-2, -50, t)) }),
    steps: ['सीधे खड़े हों, दोनों हाथ पीठ के पीछे ले जाएँ।', 'दोनों हथेलियाँ आपस में पकड़ लें।', 'हाथ थोड़े ऊपर उठाएँ और छाती बाहर निकालें।', '20 सेकंड रुकें, साँस लेते रहें।'] },
  uphold: { name: 'दोनों हाथ ऊपर खींचना', ...HOLD20, muscle: 'shoulder', words: ['ऊपर खींचें', 'आराम से छोड़ें'], cue: 'suhh',
    posture: 'पीठ सीधी, एड़ियाँ ज़मीन पर, नज़र सामने।',
    hands: 'उँगलियाँ आपस में फँसाएँ और हथेलियाँ छत की ओर करें।',
    pose: t => ({ ...stand(190), arm: byAngles(lerp(4, 176, t), lerp(8, 180, t)) }),
    steps: ['सीधे खड़े हों और उँगलियाँ आपस में फँसा लें।', 'दोनों हाथ सिर के ऊपर ले जाएँ।', 'शरीर को ऊपर की ओर हल्का खींचें।', '20 सेकंड रुकें, साँस लेते रहें।'] },
  chairback: { track: 'hip', name: 'कुर्सी पकड़कर पीठ खींचना', ...HOLD20, muscle: 'back', words: ['पीछे जाएँ', 'आराम से उठें'], cue: 'suhh',
    posture: 'पीठ सीधी और लंबी रखें, घुटने हल्के मुड़े।',
    hands: 'हथेलियाँ नीचे की ओर, कुर्सी की पीठ को कंधों जितनी चौड़ाई पर पकड़ें।', grip: 'over bar shoulder', prop: () => chair(288, 211),
    pose: t => ({ hip: [lerp(172, 136, t), lerp(160, 169, t)], torso: lerp(34, 80, t), head: lerp(30, 84, t), arm: handAt(288, 128), leg: footAt(176, 282), legFar: footAt(166, 282) }),
    steps: ['कुर्सी या मशीन को दोनों हाथों से पकड़ें।', 'धीरे-धीरे कूल्हे पीछे ले जाएँ।', 'हाथ सीधे और सिर हाथों के बीच में रखें।', '20 सेकंड रुकें, साँस लेते रहें।'] },
  kneechest: { track: 'hand', name: 'घुटना छाती तक लाना', ...EACH20, muscle: 'hip', words: ['घुटना छाती तक', 'आराम से छोड़ें'], cue: 'ssuh', prop: () => mat,
    posture: 'पीठ के बल लेटें, सिर और कंधे ज़मीन पर ढीले रखें।',
    hands: 'दोनों हाथों से घुटने के ठीक नीचे, पिंडली पर पकड़ें।',
    pose: (t, turn) => { const hip = [206, 268], th = lerp(133.6, 213, t), k = go(hip, th, L.th), up = legAngles(th, lerp(27.8, 72, t), lerp(0, 40, t));
      return { hip, torso: -90, ...swap(turn, up, footAt(280, 280)), arm: handAt(lerp(198, k[0] + 4, t), lerp(275, k[1] + 6, t)) }; },
    steps: ['चटाई पर पीठ के बल लेटें, घुटने मोड़ लें।', 'एक घुटने को दोनों हाथों से पकड़ें।', 'घुटने को धीरे-धीरे छाती की ओर खींचें।', '20 सेकंड रुकें, फिर दूसरा पैर करें।'] },
  tri: { track: 'hand', name: 'सिर के पीछे हाथ खींचना', ...EACH20, muscle: 'triceps', words: ['कोहनी ऊपर', 'आराम से छोड़ें'], cue: 'suhh', prop: () => chair(130, 224),
    posture: 'पीठ सीधी रखें, सिर आगे न झुकाएँ।',
    hands: 'एक हथेली पीठ पर, दूसरे हाथ से कोहनी पकड़ें।',
    pose: t => ({ ...sitting(168), arm: byAngles(lerp(30, 176, t), lerp(50, 312, t)), armFar: handAt(lerp(204, 174, t), lerp(186, 86, t)) }),
    steps: ['कुर्सी पर सीधे बैठें।', 'एक हाथ ऊपर उठाकर कोहनी मोड़ें, हथेली पीठ पर रखें।', 'दूसरे हाथ से कोहनी को हल्का पीछे दबाएँ।', '20 सेकंड रुकें, फिर दूसरा हाथ करें।'] },
  cobra: { track: 'head', name: 'भुजंगासन', ...HOLD20, muscle: 'abs', words: ['छाती ऊपर उठाएँ', 'आराम से नीचे'], cue: 'ssuh', prop: () => mat,
    posture: 'कूल्हे ज़मीन पर रहें, कंधे कान से दूर, नज़र सामने।',
    hands: 'हथेलियाँ कंधों के पास ज़मीन पर, उँगलियाँ आगे की ओर, कोहनियाँ शरीर के पास।', grip: 'flat floor shoulder',
    care: 'कमर में तेज़ दर्द हो तो यह स्ट्रेच न करें।',
    pose: t => ({ hip: [178, 272], torso: lerp(88, 60, t), bend: lerp(0, -9, t), head: lerp(80, 24, t), leg: legAngles(-90, -91, -170), arm: s => [[lerp(236, 230, t), lerp(270, 262, t)], [272, 280]], palm: 90 }),
    steps: ['चटाई पर पेट के बल लेटें।', 'हथेलियाँ कंधों के पास ज़मीन पर रखें।', 'धीरे-धीरे छाती ऊपर उठाएँ, कमर पर ज़ोर न दें।', '20 सेकंड रुकें, साँस लेते रहें।'] },
  quad: { track: 'foot', name: 'जाँघ के आगे का स्ट्रेच', ...EACH20, muscle: 'thigh', words: ['एड़ी पीछे खींचें', 'आराम से छोड़ें'], cue: 'suhh', prop: () => wall(270),
    posture: 'पीठ सीधी, दोनों घुटने पास-पास, दीवार का सहारा रखें।',
    hands: 'उसी तरफ़ के हाथ से पंजे का ऊपरी हिस्सा पकड़ें, दूसरी हथेली दीवार पर।',
    pose: t => { const hip = [192, 158], th = lerp(0, -8, t), sh = lerp(0, -158, t), a = go(go(hip, th, L.th), sh, L.sh);
      return { hip, torso: 0, leg: legAngles(th, sh, sh), legFar: footAt(192, 282), arm: handAt(lerp(196, a[0] - 2, t), lerp(154, a[1] - 6, t)), armFar: handAt(265, 100), palmFar: 180 }; },
    steps: ['दीवार के पास खड़े होकर एक हाथ से सहारा लें।', 'दूसरे हाथ से उसी तरफ़ का पंजा पीछे से पकड़ें।', 'एड़ी को कूल्हे की ओर हल्का खींचें।', '20 सेकंड रुकें, फिर दूसरा पैर करें।'] },
  hamseat: { track: 'head', name: 'बैठकर जाँघ के पीछे का स्ट्रेच', ...EACH20, muscle: 'ham', words: ['आगे झुकें', 'आराम से उठें'], cue: 'ssuh', prop: () => chair(130, 224),
    posture: 'पीठ सीधी रखकर कूल्हे से झुकें, कमर गोल न करें।',
    hands: 'हथेलियाँ जाँघ या पिंडली पर हल्के से रखें, पैर को नीचे न दबाएँ।',
    pose: (t, turn) => ({ hip: [172, 207], torso: lerp(0, 40, t), head: lerp(0, 34, t), ...swap(turn, footAt(274, 275, -1, 62), footAt(214, 282)), arm: handAt(lerp(205, 236, t), lerp(196, 224, t)) }),
    steps: ['कुर्सी के किनारे पर सीधे बैठें।', 'एक पैर सामने सीधा करें, एड़ी ज़मीन पर रखें।', 'दोनों हाथ आगे ले जाते हुए धीरे से झुकें।', '20 सेकंड रुकें, फिर दूसरा पैर करें।'] },
  calfwall: { track: 'head', name: 'पिंडली का स्ट्रेच', ...EACH20, muscle: 'calf', words: ['आगे झुकें', 'आराम से वापस'], cue: 'ssuh', prop: () => wall(292),
    posture: 'पीठ सीधी, पीछे वाली एड़ी ज़मीन पर दबी रहे।',
    hands: 'पूरी हथेली दीवार पर, दोनों हाथ कंधों जितनी दूरी पर, उँगलियाँ ऊपर की ओर।', grip: 'flat wall shoulder',
    pose: (t, turn) => ({ hip: [lerp(182, 202, t), lerp(166, 172, t)], torso: lerp(8, 18, t), ...swap(turn, footAt(144, 282), footAt(234, 282)), arm: handAt(287, 106), palm: 180 }),
    steps: ['दीवार के सामने खड़े होकर दोनों हाथ दीवार पर रखें।', 'एक पैर पीछे ले जाएँ, एड़ी ज़मीन पर रखें।', 'आगे वाला घुटना मोड़कर शरीर को आगे ले जाएँ।', '20 सेकंड रुकें, फिर दूसरा पैर करें।'] },
  wallopen: { name: 'दीवार से छाती खोलना', hold: 20000, timer: true, count: 'हर हाथ 20 सेकंड रुकें', track: 'foot', muscle: 'chest', words: ['शरीर आगे ले जाएँ', 'आराम से वापस'], cue: 'ssuh', prop: () => `<g transform="translate(240 0) scale(-1 1)">${wall(120)}</g>`,
    posture: 'पीठ सीधी, छाती सामने, कंधा नीचे रखें।',
    hands: 'एक हथेली पीछे की दीवार पर, कंधे की ऊँचाई पर। दूसरा हाथ ढीला रखें।',
    care: 'कंधे में दर्द हो तो हाथ थोड़ा नीचे रखें।',
    pose: t => { const x = lerp(180, 200, t); return { hip: [x, 158], torso: lerp(0, 2, t), leg: footAt(lerp(190, 230, t), 282), legFar: footAt(174, 282), arm: handAt(126, 92, -1), palm: 180, armFar: byAngles(4, 10) }; },
    steps: ['दीवार की ओर पीठ करके, एक क़दम दूर खड़े हों।', 'एक हाथ पीछे ले जाकर हथेली दीवार पर रखें।', 'एक पैर आगे बढ़ाएँ, जब तक छाती में हल्का खिंचाव न आए।', '20 सेकंड रुकें, फिर दूसरे हाथ से करें।'] },
  wrist: { name: 'कलाई का स्ट्रेच', hold: 20000, timer: true, count: 'हर हाथ 20 सेकंड रुकें', track: 'handFar', view: '122 8 200 156', muscle: 'fore', words: ['उँगलियाँ अपनी ओर', 'आराम से छोड़ें'], cue: 'ssuh',
    posture: 'पीठ सीधी, कंधे नीचे और ढीले रखें।',
    hands: 'एक हाथ सामने सीधा, उँगलियाँ ऊपर। दूसरे हाथ से उन उँगलियों को पकड़ें।',
    pose: t => ({ ...stand(180), arm: byAngles(72, 102), palm: lerp(128, 204, t), armFar: handAt(lerp(264, 251, t), lerp(74, 60, t)) }),
    steps: ['सीधे खड़े हों, एक हाथ सामने सीधा करें।', 'हथेली सामने और उँगलियाँ ऊपर की ओर करें।', 'दूसरे हाथ से उँगलियाँ हल्के से अपनी ओर खींचें।', '20 सेकंड रुकें, फिर दूसरे हाथ से करें।'] },
};

/* Every warm-up and stretch a body part can have, in the order they are given: the first `usual` ones to begin with, then one more each
   time he asks for one more. 'move:muscle' shows a different working muscle for the same move; yoga poses can be used too.
   sore: what is added when that part is sore from an earlier workout, gentlest first. */
const FLOW = {
  warm: { title: 'वार्म-अप', moves: WARM, usual: () => 3, face: 1,
    chest: ['punch', 'wallwarm', 'circle', 'swing:chest', 'raise', 'march'], back: ['march', 'pull', 'hinge', 'marjari', 'circle:back', 'swing:back'],
    shoulder: ['march', 'circle', 'raise', 'pressup:shoulder', 'swing', 'pull'], arm: ['punch:biceps', 'empty', 'pressup', 'swing:biceps', 'circle', 'march'],
    belly: ['march', 'kneelift', 'hinge:abs', 'marjari:abs', 'raise:abs', 'half'], leg: ['march', 'legswing', 'half', 'heelback', 'calfup', 'kickout'],
    sore: { chest: ['swing:chest', 'wallwarm', 'circle'], back: ['pull', 'marjari', 'hinge'], shoulder: ['circle', 'raise', 'pressup:shoulder'], arm: ['empty', 'pressup', 'swing:biceps'], belly: ['raise:abs', 'marjari:abs', 'kneelift'], leg: ['legswing', 'heelback', 'calfup', 'kickout'] } },
  cool: { title: 'स्ट्रेचिंग', moves: COOL, usual: part => part === 'leg' ? 3 : 2, face: 0,
    chest: ['open', 'uphold', 'wallopen', 'cobra:chest', 'bala'], back: ['chairback', 'kneechest', 'bala', 'uphold:back', 'paschim'],
    shoulder: ['uphold', 'tri', 'wallopen:shoulder', 'chairback:shoulder', 'bala:shoulder'], arm: ['open:biceps', 'tri', 'wrist', 'wallopen:biceps', 'uphold:triceps'],
    belly: ['cobra', 'uphold:abs', 'kneechest', 'bala', 'chairback'], leg: ['quad', 'hamseat', 'calfwall', 'kneechest', 'paschim'],
    sore: { chest: ['open', 'wallopen', 'cobra:chest'], back: ['chairback', 'kneechest', 'bala'], shoulder: ['uphold', 'tri', 'wallopen:shoulder'], arm: ['tri', 'wrist', 'wallopen:biceps'], belly: ['uphold:abs', 'cobra', 'bala'], leg: ['hamseat', 'quad', 'calfwall', 'paschim'] } },
};
/* the moves to do: the usual ones, one for every sore part, then `extra` more. The sore ones come second and keep their place,
   so asking for one more always adds a new move at the end */
function flowKeys(kind, part, extra = 0, sore = []) {
  const F = FLOW[kind], id = k => k.split(':')[0], n = F.usual(part), first = F[part].slice(0, n), has = new Set(first.map(id)), added = [];
  for (const s of sore) { const k = [...F.sore[s], ...F[s]].find(k => !has.has(id(k))); if (k) { has.add(id(k)); added.push({ key: k, sore: s }); } }
  const rest = F[part].slice(n).filter(k => !has.has(id(k))).slice(0, extra);
  return [{ key: first[0] }, ...added, ...[...first.slice(1), ...rest].map(key => ({ key }))].map(x => ({ ...x, id: id(x.key) }));
}
const recast = {};
function flowMove(kind, key) {
  const [id, muscle] = key.split(':'), move = FLOW[kind].moves[id] || ASANA[id]; if (!muscle) return move;
  const k = kind + key; return recast[k]?.steps === move.steps ? recast[k] : recast[k] = { ...move, muscle };   // made again only when the language changes
}
/* the figure on the celebration screen: arms up, with a medal */
const CHEER = { name: '', muscle: '', breathing: true, tempo: [420, 260, 520], words: ['', ''], over: t => { const y = lerp(0, -9, t); return `<g transform="translate(0 ${f(y)})"><path d="M186 84L199 116L205 82" fill="none" stroke="#d4452b" stroke-width="5" stroke-linejoin="round"/><circle cx="199" cy="123" r="12" fill="#ffc53d" stroke="#b97a00" stroke-width="2.500"/><path d="M199 115.500L201.300 120.300L206.500 121L202.700 124.600L203.700 129.800L199 127.300L194.300 129.800L195.300 124.600L191.500 121L196.700 120.300Z" fill="#fff6dc"/></g>`; },
  pose: t => { const y = lerp(0, -9, t); return { hip: [190, 160 + y], torso: 0, head: lerp(0, -10, t), arm: byAngles(lerp(128, 146, t), lerp(156, 160, t)), armFar: byAngles(lerp(232, 214, t), lerp(204, 200, t)), leg: footAt(206, 282 + y * .8, -1, lerp(0, -16, t)), legFar: footAt(176, 282 + y * .8, -1, lerp(0, -16, t)) }; } };
