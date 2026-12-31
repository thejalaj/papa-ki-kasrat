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
};

/* What each body part gets. [move, muscle] shows a different working muscle for the same move. */
const FLOW = {
  warm: { title: 'वार्म-अप', moves: WARM, chest: ['march', 'circle', 'wallwarm'], back: ['march', 'circle', 'hinge'], shoulder: ['march', 'circle', 'raise'], arm: ['march', 'circle', 'empty'], belly: ['march', 'raise', 'hinge'], leg: ['march', 'legswing', 'half'] },
  cool: { title: 'स्ट्रेचिंग', moves: COOL, chest: ['open', 'uphold'], back: ['chairback', 'kneechest'], shoulder: ['uphold', 'tri'], arm: [['open', 'biceps'], 'tri'], belly: ['cobra', ['uphold', 'abs']], leg: ['quad', 'hamseat', 'calfwall'] },
};
const flowMoves = (kind, part) => FLOW[kind][part].map(m => Array.isArray(m) ? { ...FLOW[kind].moves[m[0]], muscle: m[1] } : FLOW[kind].moves[m]);
