/* ---------- figure: a side-view person built from joints ---------- */
const L = { torso: 84, ua: 42, fa: 40, th: 62, sh: 62 };
const C = { skin: '#c48a5e', skinFar: '#a06d47', tee: '#1f8075', teeFar: '#155e56', pant: '#36454f', pantFar: '#263239', shoe: '#fff', shoeFar: '#cbd6d4', hair: '#8b9498', prop: '#8d6b4a', propDark: '#6f5238', iron: '#1d2a2d', frame: '#7d8f95', pad: '#a8432f', hot: '#f0492e' };
const rad = d => d * Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const go = (p, deg, len) => [p[0] + Math.sin(rad(deg)) * len, p[1] + Math.cos(rad(deg)) * len]; // 0 = down, 90 = forward
const rise = (p, deg, len) => [p[0] + Math.sin(rad(deg)) * len, p[1] - Math.cos(rad(deg)) * len]; // 0 = up
function ik(a, b, l1, l2, side) {           // middle joint between a and b
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01), base = Math.atan2(dy, dx);
  const k = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return [a[0] + Math.cos(base + side * k) * l1, a[1] + Math.sin(base + side * k) * l1];
}
const byAngles = (ua, fa) => s => { const e = go(s, ua, L.ua); return [e, go(e, fa, L.fa)]; };
const handAt = (x, y, side = 1) => s => [ik(s, [x, y], L.ua, L.fa, side), [x, y]];
const legAngles = (th, sh, foot = 0) => h => { const k = go(h, th, L.th); return [k, go(k, sh, L.sh), foot]; };
const footAt = (x, y, side = -1, foot = 0) => h => [ik(h, [x, y], L.th, L.sh, side), [x, y], foot];

const f = n => n.toFixed(1);
const seg = (a, b, w, c) => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
function shift(a, b, off) {                 // move a segment sideways
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * off, ny = (b[0] - a[0]) / d * off;
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny]];
}
/* what the hand holds: 1 dumbbell seen end-on, 2 dumbbell seen lengthwise, 3 machine or cable handle, 4 barbell plate */
function held(kind, p, elbow) {
  if (kind === 2) {
    const d = Math.hypot(p[0] - elbow[0], p[1] - elbow[1]) || 1, n = [-(p[1] - elbow[1]) / d, (p[0] - elbow[0]) / d];
    const at = k => [p[0] + n[0] * k, p[1] + n[1] * k];
    return seg(at(-14), at(14), 5, '#6d7f84') + seg(at(-17), at(-13), 15, C.iron) + seg(at(13), at(17), 15, C.iron);
  }
  if (kind === 3) return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="8.5" fill="${C.iron}"/>`;
  if (kind === 4) return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="25" fill="${C.iron}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="17" fill="#34474c"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="6" fill="#c9d3d5"/>`;
  return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="13" fill="${C.iron}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="6" fill="#6d7f84"/>`;
}
function arm([e, h], s, far, weight) {
  return seg(s, e, 14, far ? C.skinFar : C.skin) + seg(e, h, 12, far ? C.skinFar : C.skin) +
    seg(s, mix(s, e, .55), 18, far ? C.teeFar : C.tee) + (weight ? held(weight, h, e) : `<circle cx="${f(h[0])}" cy="${f(h[1])}" r="7.5" fill="${far ? C.skinFar : C.skin}"/>`);
}
function leg([k, a, foot], h, far) {
  const c = far ? C.pantFar : C.pant, toe = go(a, 90 + foot, 19), heel = go(a, 270 + foot, 4), d = go([0, 0], foot, 5);
  return seg([heel[0] + d[0], heel[1] + d[1]], [toe[0] + d[0], toe[1] + d[1]], 12, far ? C.shoeFar : C.shoe) + seg(h, k, 23, c) + seg(k, a, 17, c);
}
function head(p, deg) {
  return `<g transform="translate(${f(p[0])} ${f(p[1])}) rotate(${f(deg)})">
    <circle r="17.5" fill="${C.skin}"/><path d="M16 -1l6 5-6 2z" fill="${C.skin}"/>
    <path d="M12 -13A17.5 17.5 0 1 0 -9 15 Q-5 6 -5 -3 Q2 -5 12 -13Z" fill="${C.hair}"/>
    <circle cx="-3" cy="2" r="3.6" fill="${C.skinFar}"/><circle cx="9.5" cy="-2" r="1.9" fill="${C.iron}"/>
    <path d="M8 8.5Q14 5.5 18.5 8.5" stroke="${C.hair}" stroke-width="3.6" stroke-linecap="round" fill="none"/></g>`;
}
function person(p, muscle, effort) {
  const hip = p.hip, sh = rise(hip, p.torso, L.torso), hd = rise(sh, p.head ?? p.torso, 34);
  const near = p.arm(sh), far = (p.armFar || p.arm)(sh), nl = p.leg(hip), fl = (p.legFar || p.leg)(hip);
  const out = [], glow = [[244, 178, 140], [240, 73, 46]], tint = `rgb(${glow[0].map((v, i) => Math.round(lerp(v, glow[1][i], effort)))})`, hot = (a, b, w) => seg(a, b, w, tint);
  const part = (a, b, from, to, off, w) => { const [x, y] = shift(a, b, off); return hot(mix(x, y, from), mix(x, y, to), w); };
  if (p.lever) out.push(seg(near[1], p.lever, 7, C.frame));
  if (p.cable) out.push(seg(near[1], p.cable, 2.5, C.iron));
  out.push(arm(far, sh, true, p.weightFar), leg(fl, hip, true));
  if (muscle === 'thigh') out.push(part(hip, fl[0], .3, .75, -4, 9));
  out.push(seg(sh, hd, 13, C.skinFar), leg(nl, hip, false));
  out.push(seg(rise(hip, p.torso, 6), rise(hip, p.torso, 10), 31, C.pant), seg(rise(hip, p.torso, 22), rise(hip, p.torso, 76), 35, C.tee), head(hd, p.head ?? p.torso));
  if (muscle === 'chest') out.push(part(hip, sh, .68, .84, 10, 13));
  if (muscle === 'abs') out.push(part(hip, sh, .22, .5, 10, 12));
  if (muscle === 'thigh') out.push(part(hip, nl[0], .3, .75, -4, 11));
  if (muscle === 'ham') out.push(part(hip, nl[0], .3, .8, 5, 11));
  if (muscle === 'hip') out.push(part(hip, sh, -.04, .16, -9, 13));
  if (muscle === 'calf') out.push(part(nl[0], nl[1], .2, .55, 4, 9));
  out.push(arm(near, sh, false, p.weight));
  if (muscle === 'back') out.push(part(hip, sh, .4, .85, -13, 9));
  if (muscle === 'shoulder') out.push(hot(mix(sh, near[0], .02), mix(sh, near[0], .28), 15));
  if (muscle === 'biceps') out.push(part(sh, near[0], .35, .8, -3, 9));
  if (muscle === 'triceps') out.push(part(sh, near[0], .35, .8, 3, 9));
  return out.join('');
}

/* ---------- things around the person ---------- */
const chair = (x, seat, backLeft = true) => {
  const bx = backLeft ? x : x + 66;
  return seg([bx, seat], [bx, seat - 84], 8, C.prop) + seg([x + 4, seat], [x + 4, 288], 7, C.propDark) + seg([x + 62, seat], [x + 62, 288], 7, C.propDark) + seg([x, seat], [x + 66, seat], 10, C.prop);
};
const wall = x => `<rect x="${x}" y="0" width="${400 - x}" height="292" fill="#9dbdb5"/><rect x="${x}" y="0" width="5" height="292" fill="#7fa49b"/>`;
const mat = `<rect x="46" y="287" width="308" height="9" rx="4" fill="#5c7fa8"/>`;
const post = (x, y1 = 20, y2 = 289, w = 9) => seg([x, y1], [x, y2], w, C.frame);
const pulley = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="${C.frame}"/><circle cx="${x}" cy="${y}" r="3" fill="${C.iron}"/>`;
const pad = (a, b, w = 13) => seg(a, b, w, C.pad);
const bench = (x1, x2, y) => seg([x1 + 24, y], [x1 + 24, 287], 8, C.frame) + seg([x2 - 24, y], [x2 - 24, 287], 8, C.frame) + pad([x1, y], [x2, y]);
/* padded back rest behind a sitting person */
const backrest = (hip, deg, from, to, off = 25) => {
  const bx = -Math.cos(rad(deg)) * off, by = -Math.sin(rad(deg)) * off, a = rise(hip, deg, from), b = rise(hip, deg, to);
  return pad([a[0] + bx, a[1] + by], [b[0] + bx, b[1] + by]);
};
const seat = (x1, x2, y) => seg([(x1 + x2) / 2, y], [(x1 + x2) / 2, 287], 9, C.frame) + seg([x1, 287], [x2, 287], 7, C.frame) + pad([x1, y], [x2, y]);
/* weight stack that rises as the person works */
function stack(x, t, top = 20) {
  const up = 46 * t, y = 196 - up, n = [0, 1, 2, 3].map(i => `<rect x="${x + 6}" y="${f(y + i * 12)}" width="34" height="10" rx="2" fill="${C.iron}"/>`).join('');
  const rest = [0, 1, 2].map(i => `<rect x="${x + 6}" y="${246 + i * 12}" width="34" height="10" rx="2" fill="#4a5c61"/>`).join('');
  return post(x) + post(x + 46) + seg([x, top], [x + 46, top], 9, C.frame) + seg([x + 23, top], [x + 23, y], 2.5, C.iron) + n + rest;
}
