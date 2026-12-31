/* ---------- figure: a side-view person built from joints ---------- */
const L = { torso: 84, ua: 42, fa: 40, th: 62, sh: 62 };
const C = { skin: '#c98f62', skinFar: '#a06d47', tee: '#1f8577', teeFar: '#155e56', pant: '#4b6170', pantFar: '#2f3e47', shoe: '#2b4f7c', shoeFar: '#22405f', hair: '#8b9498', prop: '#8d6b4a', propDark: '#6f5238', iron: '#1d2a2d', frame: '#7d8f95', pad: '#a8432f', hot: '#f0492e', arrow: '#1f56c9', spine: '#12934a' };
const SHINE = { [C.frame]: '#b3c1c5', [C.prop]: '#b18d67', [C.propDark]: '#8d6c4b', [C.pad]: '#cf6a53' };   // light edge on equipment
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
const stroke = (a, b, w, c) => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round"/>`;
const seg = (a, b, w, c) => stroke(a, b, w, c) + (SHINE[c] && w > 5 ? stroke([a[0] - w * .2, a[1] - w * .2], [b[0] - w * .2, b[1] - w * .2], w * .26, SHINE[c]) : '');
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
function shift(a, b, off) {                 // move a segment sideways
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * off, ny = (b[0] - a[0]) / d * off;
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny]];
}
/* ---------- soft body shapes ---------- */
const LIGHT = [-.45, -.89];                  // the light comes from above, slightly behind
function blob(pts) {                         // smooth closed outline through the points
  const n = pts.length, at = i => pts[(i + n) % n];
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}
/* a limb or torso from a to b. front and back are its half-widths along the way; bend rounds it (+ hunched, - arched) */
function shape(a, b, front, back = front, bend = 0) {
  const n = front.length - 1, len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], out = [u[1], -u[0]];
  const at = (i, w) => { const k = i / n, q = mix(a, b, k), s = w + bend * 4 * k * (1 - k); return [q[0] + out[0] * s, q[1] + out[1] * s]; };
  const tip = (i, dir) => { const q = at(i, (front[i] - back[i]) / 2), c = (front[i] + back[i]) * .42 * dir; return [q[0] + u[0] * c, q[1] + u[1] * c]; };
  const neg = back.map(w => -w), side = (w, k) => w.map((x, i) => at(i, x * k)), lit = out[0] * LIGHT[0] + out[1] * LIGHT[1], k = Math.abs(lit);
  const band = (w, lo, hi) => blob([...side(w, lo), ...side(w, hi).reverse()]);
  return { d: blob([tip(0, -1), ...side(front, 1), tip(n, 1), ...side(neg, 1).reverse()]),
    over: `<path d="${band(lit > 0 ? neg : front, .3, 1)}" fill="#04181c" opacity="${(.26 * k).toFixed(2)}"/><path d="${band(lit > 0 ? front : neg, .35, .78)}" fill="#fff" opacity="${(.2 * k).toFixed(2)}"/>` };
}
const trunk = (a, b, front, back, bend) => shape(a, b, back, front, bend);   // the torso is drawn upwards, so its sides swap
const fill = (s, c) => `<path d="${s.d}" fill="${c}"/>${s.over}`;
const rim = (shapes, c, w = 3) => `<path d="${shapes.map(s => s.d).join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
const placed = (p, deg, art) => `<g transform="translate(${f(p[0])} ${f(p[1])}) rotate(${f(deg)})">${art}</g>`;
const aim = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI;   // direction in the same degrees as go()

const plate = (p, r) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="${C.iron}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r * .78)}" fill="none" stroke="#4d6268" stroke-width="${f(r * .12)}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r * .3)}" fill="#c3ced1"/><path d="M${f(p[0] - r * .62)} ${f(p[1] - r * .5)}A${f(r * .8)} ${f(r * .8)} 0 0 1 ${f(p[0] + r * .1)} ${f(p[1] - r * .8)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="${f(r * .14)}" stroke-linecap="round"/>`;
const FIST = 'M-6.500 -7C-8.500 -1 -8 5 -4 7C0 8.800 6 8 7.500 4C9 -1 7.500 -7 3.500 -8C-1 -9 -5 -9 -6.500 -7Z';
const LOOSE = 'M-4.800 -8C-6.300 -2 -6 4 -4.700 8.500C-3.700 13 -1 15 1.500 14.300C4 13.500 4.600 9 4.800 5C5.200 0 5 -4 4.300 -8Z';
const FLAT = 'M-4.500 -6C-4.800 2 -4.500 10 -3.500 15C-2.500 18 1 18 1.800 15C3.500 9 5 1 4.500 -6Z';
/* what the hand holds: 1 dumbbell seen end-on, 2 dumbbell seen lengthwise, 3 machine or cable handle, 4 barbell.
   palm: the hand lies flat on a wall, chair or floor with the fingers pointing that way */
function hand(h, e, far, kind, palm) {
  const c = far ? C.skinFar : C.skin, line = `stroke="#5a3115" stroke-opacity=".5" stroke-width="1.100" stroke-linecap="round" fill="none"`, along = -aim(e, h);
  const fist = placed(h, along, `<path d="${FIST}" fill="${c}"/><path d="M-3.500 1.500L-3 6M.5 1.800L.8 7M4.200 1L4.600 5.500" ${line}/>`);
  if (kind === 1) return fist + plate(h, 14);
  if (kind === 4) return fist + plate(h, 27);
  if (kind === 2) return placed(h, along, `${stroke([-15, 0], [15, 0], 5, '#8fa0a5')}<rect x="-21" y="-9.500" width="9" height="19" rx="3" fill="${C.iron}"/><rect x="12" y="-9.500" width="9" height="19" rx="3" fill="${C.iron}"/><path d="M-19 -6V5M14 -6V5" stroke="#4d6268" stroke-width="1.500"/>`) + fist;
  if (kind === 3) return fist + `<circle cx="${f(h[0])}" cy="${f(h[1])}" r="5" fill="${C.iron}"/><circle cx="${f(h[0] - 1.2)}" cy="${f(h[1] - 1.4)}" r="1.500" fill="#8fa0a5"/>`;
  if (palm !== undefined) return placed(h, -palm, `<path d="${FLAT}" fill="${c}"/><path d="M4 -1C7.500 1 8.500 4 7.500 7" stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none"/>`);
  return placed(h, along, `<path d="M3.500 -4C8 -2 9.500 2.500 8.300 6.800C7.300 8.700 5 7.500 4.400 4.500Z" fill="${c}"/><path d="${LOOSE}" fill="${c}"/><path d="M-2 6.500L-1.400 12.500M1.300 6.500L1.500 12.500" ${line}/>`);
}
function arm([e, h], s, far, weight, palm) {
  const skin = far ? C.skinFar : C.skin, tee = far ? C.teeFar : C.tee;
  const up = shape(s, e, [8, 8.8, 8, 6.4], [8, 8, 7, 6.2]), fore = shape(e, mix(e, h, .86), [6.2, 7.4, 6, 4.5], [6.2, 6.8, 5.3, 4.3]), sleeve = shape(s, mix(s, e, .54), [10.2, 10.6, 10.4], [10.2, 10.2, 9.8]);
  const [ha, hb] = [-9, 9].map(k => { const q = shift(s, e, k); return mix(q[0], q[1], .6); });
  return (far ? '' : rim([up, fore, sleeve], '#0f4a43')) + fill(up, skin) + fill(fore, skin) + fill(sleeve, tee) + stroke(ha, hb, 1.6, far ? '#0f4a43' : '#176a5f') + hand(h, e, far, weight, palm);
}
const SHOE = 'M-9.500 -5C-11.500 1 -11 6 -10 8.500L22 8.500C25 7.500 24.500 3.500 20.500 1.500C15 -.5 11.500 -3 8 -8L-6.500 -8.500Z';
const BARE = 'M-8.500 -6C-10.500 0 -10.800 7 -8.500 10.500L19.500 10.500C23.500 10 23.500 6.500 20 5C14 2.500 10.500 -2 7.500 -8L-5.500 -8.500Z';
function leg([k, a, foot], h, far, bare) {
  const c = far ? C.pantFar : C.pant, thigh = shape(h, k, [14.5, 15.5, 13, 10], [14.5, 14.5, 12, 9.6]), shank = shape(k, mix(k, a, .9), [9.6, 8.8, 7.8, 7.2], [9.6, 12.4, 9.8, 7.4]);
  const shoe = bare ? placed(a, -foot, `<path d="${BARE}" fill="${far ? C.skinFar : C.skin}"/><path d="M18 6.500L19 10M-8 8.500C2 10 10 10 19 9.500" stroke="#5a3115" stroke-opacity=".4" stroke-width="1.200" fill="none" stroke-linecap="round"/>`) : placed(a, -foot, `<path d="${SHOE}" fill="${far ? C.shoeFar : C.shoe}"/><path d="M-10.500 7.500H22.500a1.900 1.900 0 0 1 0 3.800H-9.500a1.900 1.900 0 0 1 -1 -3.800Z" fill="${far ? '#c4d0d3' : '#fff'}"/><path d="M8.500 -3.500L12.500 -6.200M12 -1L15.800 -3.800" stroke="#fff" stroke-opacity=".8" stroke-width="1.700" stroke-linecap="round"/>`);
  return shoe + (far ? '' : rim([thigh, shank], '#33444f', 2.4)) + fill(thigh, c) + fill(shank, c) +
    (far ? '' : `<path d="M${f(h[0])} ${f(h[1])}L${f(k[0])} ${f(k[1])}L${f(lerp(k[0], a[0], .92))} ${f(lerp(k[1], a[1], .92))}" fill="none" stroke="#dfe8ea" stroke-opacity=".7" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"/>`);
}
function head(p, deg, asleep) {
  const shut = asleep || performance.now() % 3800 < 130;
  return placed(p, deg, `<path d="M-2 -19C8 -20 15 -14.500 16 -7.500C16.300 -4.500 16 -3.500 17 -1.500L21.300 4C21.800 6 19.500 6.600 17.600 6.900C18.700 8 18.800 9.200 17.500 10C18.600 11 18.300 12.300 17 13C17.600 15.500 16.800 18.200 13.500 19C8.500 20 3 17.500 -1 14.500C-7 16 -12.500 13 -15 6C-18.500 -5 -14 -18 -2 -19Z" fill="${C.skin}"/>
    <path d="M17 13C17.600 15.500 16.800 18.200 13.500 19C8.500 20 3 17.500 -1 14.500C3 14 7 15.500 11 14.500C13.500 14 15 13.500 17 13Z" fill="#04181c" opacity=".12"/>
    <path d="M15.300 -11C11 -20.500 -5 -23.500 -13.500 -15C-20.500 -7.500 -19.500 4 -14 11.500C-11 12.500 -9 10.500 -8 7C-6.500 5 -5.500 3 -5 -.5C-3 -3 -1.500 -3.500 -.8 -6.500C2.500 -10.500 9 -12 15.300 -11Z" fill="${C.hair}"/>
    <path d="M-12 -12C-6 -18.500 4 -18.500 10 -14" fill="none" stroke="#c9d0d2" stroke-width="1.800" stroke-linecap="round" opacity=".8"/>
    <ellipse cx="-3.600" cy="3" rx="3.500" ry="4.900" fill="${C.skin}"/><path d="M-4.800 .8C-2.300 .5 -1.800 4 -4 5.500" fill="none" stroke="#7d4f2d" stroke-width="1.200" stroke-linecap="round"/>
    <ellipse cx="11.400" cy="-1.600" rx="2.900" ry="${shut ? .1 : 2}" fill="#fff"/><ellipse cx="${shut ? 11.4 : 12.4}" cy="-1.500" rx="${shut ? 2.6 : 1.7}" ry="${shut ? .7 : 1.7}" fill="#2a1a10"/>
    <path d="M7.800 -5.800C10 -7.500 13 -7.300 15 -5.800" fill="none" stroke="#767f83" stroke-width="2.100" stroke-linecap="round"/>
    <path d="M9.500 9.300C11.500 6.300 15.500 6 18.800 7.700C17.500 10.300 13 11 9.500 9.300Z" fill="${C.hair}"/><path d="M13.500 11.500L17 11.200" stroke="#8a4a33" stroke-width="1.300" stroke-linecap="round"/>`);
}
/* where the parts that can move are, used to draw the direction arrow */
function points(p) {
  const sh = rise(p.hip, p.torso, L.torso), far = (p.armFar || p.arm)(sh), nl = p.leg(p.hip), fl = (p.legFar || p.leg)(p.hip);
  return { hand: p.arm(sh)[1], handFar: far[1], foot: nl[1], footFar: fl[1], head: rise(sh, p.head ?? p.torso, 34), hip: p.hip };
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/* blue arrow(s) along the path of whatever moves most; ex.track names the part when that guess would mislead */
function arrows(ex, turn, p) {
  const key = turn + '/' + p; ex.paths ??= {};
  if (ex.paths[key] !== undefined) return ex.paths[key];
  /* the fingers and the knee get an arrow only when a move asks for it */
  const extra = q => ex.track === 'tip' ? { tip: go(q.arm(rise(q.hip, q.torso, L.torso))[1], q.palm, 34) } : ex.track === 'knee' ? { knee: q.leg(q.hip)[0] } : {};
  const steps = Array.from({ length: 13 }, (_, i) => { const q = ex.pose(p ? 1 - i / 12 : i / 12, turn, p); return { ...points(q), ...extra(q) }; });
  const all = Object.keys(steps[0]).map(k => { const pts = steps.map(s => s[k]); return { k, pts, len: pts.slice(1).reduce((n, q, i) => n + dist(q, pts[i]), 0) }; }).sort((a, b) => b.len - a.len);
  let pick = ex.track ? all.filter(a => a.k === ex.track) : all.filter(a => a.len > .68 * all[0].len);
  pick = pick.filter((a, i) => !pick.slice(0, i).some(b => dist(a.pts[6], b.pts[6]) < 45)).slice(0, 2);
  return ex.paths[key] = pick.map(({ pts }) => {
    let a = pts[0], z = pts[12], b = pts[10];
    if (dist(a, z) < 30) {                       // tiny move: a short arrow just beside the body part
      const n = dist(a, z) || 1, u = [(z[0] - a[0]) / n, (z[1] - a[1]) / n], o = [a[0] - 34, a[1] - (u[1] < 0 ? 4 : 30)];
      pts = [o, [o[0] + u[0] * 14, o[1] + u[1] * 14], [o[0] + u[0] * 24, o[1] + u[1] * 24]]; z = pts[2]; b = o;
    }
    const n = dist(b, z) || 1, u = [(z[0] - b[0]) / n, (z[1] - b[1]) / n], tip = [z[0] + u[0] * 36, z[1] + u[1] * 36], neck = [z[0] + u[0] * 18, z[1] + u[1] * 18];
    const line = `M${pts.map(q => f(q[0]) + ' ' + f(q[1])).join('L')}L${f(neck[0])} ${f(neck[1])}`, side = k => `${f(neck[0] - u[1] * k)} ${f(neck[1] + u[0] * k)}`;
    return `<path d="${line}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="${line}" fill="none" stroke="${C.arrow}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M${f(tip[0])} ${f(tip[1])}L${side(13)}L${side(-13)}Z" fill="${C.arrow}" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/>`;
  }).join('');
}
function person(p, muscle, effort, spine) {
  const hip = p.hip, sh = rise(hip, p.torso, L.torso), look = p.head ?? p.torso, hd = rise(sh, look, 33), bend = p.bend || 0;
  const near = p.arm(sh), far = (p.armFar || p.arm)(sh), nl = p.leg(hip), fl = (p.legFar || p.leg)(hip), hl = p.hotFar ? fl : nl;
  const belly = p.belly || 0, pale = [244, 178, 140], red = [240, 60, 36], tint = `rgb(${pale.map((v, i) => Math.round(lerp(v, red[i], effort)))})`, out = [];
  /* a working muscle: a spindle shape that turns red with effort */
  const flesh = (a, b, from, to, off, w) => { const [x, y] = shift(a, b, off), p1 = mix(x, y, from), p2 = mix(x, y, to), h = w / 2, m = shape(p1, p2, [h * .4, h * .92, h, h * .88, h * .4]);
    return `<path d="${m.d}" fill="${tint}" stroke="${tint}" stroke-width="5" stroke-opacity="${(.12 + .24 * effort).toFixed(2)}"/>${stroke(mix(p1, p2, .2), mix(p1, p2, .8), 1.6, 'rgba(255,255,255,.45)')}`; };
  const deep = (dx, dy, art) => `<g transform="translate(${dx} ${dy})">${art}</g>`;       // the far side sits a little behind
  if (p.lever) out.push(seg(near[1], p.lever, 7, C.frame));
  out.push(deep(p.armFar ? 1 : p.palm === 180 ? 0 : 5, p.armFar ? -2 : -5, arm(far, sh, true, p.weightFar, p.armFar ? p.palmFar : p.palm)), deep(0, -3, leg(fl, hip, true, p.bare)));
  if (p.strap) out.push(stroke(near[1], p.strap, 6, '#a5561c'), stroke(near[1], p.strap, 3.500, '#f0a04b'));
  if (p.cable) out.push(stroke(near[1], p.cable, 2.5, C.iron));
  if (muscle === 'thigh' && !p.one || p.hotFar) out.push(deep(0, -3, muscle === 'thigh' ? flesh(hip, fl[0], .22, .82, -4, 11) : muscle === 'ham' ? flesh(hip, fl[0], .25, .85, 5, 12) : muscle === 'calf' ? flesh(fl[0], fl[1], .1, .58, 4, 11) : ''));
  const neck = trunk(mix(sh, hd, -.15), mix(sh, hd, .62), [7, 6.6, 7.4], [8.4, 7.6, 8.4]), breath = Math.sin(performance.now() / 900) * .7;
  const hips = trunk(rise(hip, p.torso, -7), rise(hip, p.torso, 17), [13, 15, 15], [15.5, 17, 14.5]);
  const shirt = trunk(mix(hip, sh, .1), mix(hip, sh, .96), [15.6, 17 + belly, 17.2 + belly, 18.6 + breath + belly * .4, 17.6 + breath, 10.5], [15, 13.6, 13.2, 15.6, 16.6, 11.5], bend);
  out.push(fill(neck, C.skin), leg(nl, hip, false, p.bare), fill(hips, C.pant), rim([shirt], '#176a5f', 1.6), fill(shirt, C.tee), head(hd, look, p.shut));
  const b = o => o - bend * .8;
  if (muscle === 'chest') out.push(flesh(hip, sh, .6, .9, b(9), 15));
  if (muscle === 'abs') out.push(flesh(hip, sh, .16, .56, b(9), 13));
  if (muscle === 'thigh' && !(p.one && p.hotFar)) out.push(flesh(hip, nl[0], .22, .82, -5, 14));
  if (muscle === 'ham' && !p.hotFar) out.push(flesh(hip, nl[0], .25, .85, 5, 13));
  if (muscle === 'hip') out.push(flesh(hip, sh, -.1, .17, -9, 16));
  if (muscle === 'calf' && !p.hotFar) out.push(flesh(nl[0], nl[1], .1, .58, 4, 12));
  out.push(arm(near, sh, false, p.weight, p.palm));
  if (muscle === 'back') out.push(flesh(hip, sh, .34, .88, -(9 + bend * .8), 13));
  if (muscle === 'neck') out.push(flesh(sh, hd, -.3, .5, -7, 10));
  if (muscle === 'shoulder') out.push(flesh(sh, near[0], -.12, .42, 0, 16));
  if (muscle === 'fore') out.push(flesh(near[0], near[1], .08, .7, 1, 9));
  if (muscle === 'biceps') out.push(flesh(sh, near[0], .3, .88, -3, 11));
  if (muscle === 'triceps') out.push(flesh(sh, near[0], .3, .9, 3, 11));
  if (spine) { const a = rise(hip, p.torso, -4), z = rise(sh, look, 60), d = `M${f(a[0])} ${f(a[1])}L${f(sh[0])} ${f(sh[1])}L${f(z[0])} ${f(z[1])}`;
    out.push(`<path d="${d}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${C.spine}" stroke-width="5" stroke-dasharray="11 8" stroke-linecap="round" stroke-linejoin="round"/>`); }
  return out.join('');
}
/* soft shadow on the floor under whatever is close to it */
function shadow(p) {
  const q = points(p), sh = rise(p.hip, p.torso, L.torso), xs = [q.foot, q.footFar, q.hand, p.hip, sh, q.head].filter(v => v[1] > 238).map(v => v[0]);
  if (!xs.length) return '';
  const lo = Math.min(...xs), hi = Math.max(...xs);
  return `<ellipse class="bg" cx="${f((lo + hi) / 2 + 5)}" cy="293" rx="${f((hi - lo) / 2 + 26)}" ry="5.500" fill="#04181c" opacity=".17"/>`;
}

/* ---------- things around the person ---------- */
const chair = (x, seat, backLeft = true) => {
  const bx = backLeft ? x : x + 66;
  return seg([bx, seat], [bx, seat - 84], 8, C.prop) + seg([x + 4, seat], [x + 4, 288], 7, C.propDark) + seg([x + 62, seat], [x + 62, 288], 7, C.propDark) + seg([x, seat], [x + 66, seat], 10, C.prop);
};
const wall = x => `<g class="bg"><rect x="${x}" y="-90" width="400" height="382" fill="#a9c6bf"/><rect x="${x}" y="-90" width="7" height="382" fill="#86aaa1"/><rect x="${x + 7}" y="276" width="400" height="16" fill="#8fb0a8"/></g>`;
const mat = `<g class="bg"><path d="M52 281H350L366 292H34Z" fill="#6f93bd"/><rect x="34" y="291" width="332" height="6" rx="2.500" fill="#466a94"/></g>`;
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

/* Put a drawing on screen. After the first time only the shapes that moved are touched, which keeps old phones smooth. */
const TAG = /<([a-z]+)([^>]*)>/gi, ATTR = /([\w-]+)="([^"]*)"/g;
function paintInto(svg, html) {
  const was = svg.was, tags = html.match(TAG);
  if (was && was.length === tags.length) {
    let ok = true;
    for (let i = 0; ok && i < tags.length; i++) {
      if (tags[i] === was[i]) continue;
      const a = [...tags[i].matchAll(ATTR)], b = [...was[i].matchAll(ATTR)], node = svg.parts[i];
      ok = a.length === b.length && tags[i].startsWith('<' + node.localName) && a.every((x, j) => x[1] === b[j][1]);
      if (ok) a.forEach((x, j) => { if (x[2] !== b[j][2]) node.setAttribute(x[1], x[2]); });
    }
    if (ok) { svg.was = tags; return; }
  }
  svg.innerHTML = html; svg.was = tags; svg.parts = [...svg.querySelectorAll('*')];
}

/* ---------- close-up of the hands, seen the way he sees his own hands ---------- */
function gripPicture(code) {
  const [palms, object, width] = code.split(' '), inside = '#e2b48f', back = C.skin, edge = 'stroke="#7d4f2d" stroke-width="1.300"';
  const gap = { narrow: 17, shoulder: 38, wide: 62, one: 0 }[width], xs = width === 'one' ? [[100, 1]] : [[100 - gap, 1], [100 + gap, -1]], Y = 46;   // the second number points towards the middle
  const bar = (x1, x2, y = Y) => stroke([x1, y], [x2, y], 9, C.iron) + stroke([x1, y - 2], [x2, y - 2], 1.8, '#7f9298');
  const one = ([x, m]) => {
    const far = 100 + (x - 100) * 1.05, wrist = (c, from) => stroke([far - m * 4, 118], [x, from], 19, c);
    if (palms === 'flat') { const finger = (dx, len, tilt) => stroke([x + dx, Y + 4], [x + dx + tilt, Y - len], 7.4, back);
      return wrist(back, Y + 26) + `<rect x="${x - 14}" y="${Y - 2}" width="28" height="29" rx="10" fill="${back}"/>` + finger(-10.5, 17, -3) + finger(-3.6, 23, -1) + finger(3.6, 23, 1) + finger(10.5, 17, 3) + stroke([x + m * 11, Y + 19], [x + m * 23, Y + 7], 7.6, back) +
        [-6.5, 0, 6.5].map(k => `<path d="M${x + k} ${Y + 6}V${Y - 3}" ${edge} stroke-opacity=".5" fill="none"/>`).join(''); }
    if (palms === 'neutral') { const v = object === 'dumbbell' ? stroke([x, Y - 22], [x, Y + 22], 7, '#8fa0a5') + `<rect x="${x - 13}" y="${Y - 32}" width="26" height="13" rx="4" fill="${C.iron}"/><rect x="${x - 13}" y="${Y + 19}" width="26" height="13" rx="4" fill="${C.iron}"/>` : object === 'rope' ? stroke([100, 2], [x, Y - 12], 6, '#b08a55') + stroke([x, Y - 12], [x, Y + 21], 7, '#b08a55') + `<circle cx="${x}" cy="${Y + 23}" r="6.500" fill="${C.iron}"/>` : stroke([x, Y - 24], [x, Y + 24], 8, C.iron) + stroke([x - 2, Y - 22], [x - 2, Y + 22], 1.6, '#7f9298');
      return wrist(back, Y + 17).replace('118', '122') + v + `<rect x="${x - 13}" y="${Y - 14}" width="26" height="29" rx="10" fill="${back}" ${edge}/>` + [-6, 1, 8].map(k => `<path d="M${x + m * 2} ${Y + k}H${x + m * 12}" ${edge} stroke-opacity=".6"/>`).join('') + stroke([x - m * 7, Y + 6], [x + m * 3, Y - 12], 8, inside) + (width === 'one' || width === 'narrow' ? '' : `<path d="M${x + m * 17} ${Y}H${x + m * 27}M${x + m * 22} ${Y - 5}L${x + m * 28} ${Y}L${x + m * 22} ${Y + 5}" fill="none" stroke="${C.arrow}" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>`); }
    const grip = object === 'dumbbell' ? bar(x - 20, x + 20) + `<rect x="${x - 31}" y="${Y - 14}" width="12" height="28" rx="4" fill="${C.iron}"/><rect x="${x + 19}" y="${Y - 14}" width="12" height="28" rx="4" fill="${C.iron}"/>` : object === 'handle' ? bar(x - 24, x + 24) : '';
    if (palms === 'over') return wrist(back, Y + 14) + grip + stroke([x + m * 8, Y + 9], [x + m * 19, Y + 5], 8, back) + `<rect x="${x - 15}" y="${Y - 11}" width="30" height="28" rx="10" fill="${back}" ${edge}/>` + [-10.5, -3.5, 3.5, 10.5].map(k => `<circle cx="${x + k}" cy="${Y - 9}" r="4.300" fill="${back}" ${edge}/>`).join('');
    return wrist(inside, Y + 14) + `<rect x="${x - 15}" y="${Y - 2}" width="30" height="21" rx="9" fill="${inside}" ${edge}/>` + grip + [-10.8, -3.6, 3.6, 10.8].map(k => `<rect x="${x + k - 3.5}" y="${Y - 11}" width="7" height="21" rx="3.500" fill="${back}" ${edge}/><rect x="${x + k - 2}" y="${Y + 3}" width="4" height="5" rx="1.800" fill="#f6dfcd"/>`).join('') + stroke([x - m * 17, Y + 10], [x - m * 5, Y + 12], 8, back);
  };
  const base = object === 'bar' ? bar(12, 188) : object === 'wall' ? '<rect x="0" y="0" width="200" height="118" fill="#a9c6bf"/>' : object === 'floor' ? '<rect x="0" y="0" width="200" height="118" fill="#8fb0d4"/>' : '';
  const guide = width === 'one' ? '' : `<path d="M62 6V112M138 6V112" stroke="#15262b" stroke-opacity=".35" stroke-width="1.600" stroke-dasharray="4 5"/>`;
  return `<svg viewBox="0 0 200 112" aria-hidden="true">${base}${guide}${xs.map(one).join('')}</svg>`;
}
