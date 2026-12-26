import * as THREE from './three.js';
const $world_layout=(()=>{// The real layout of Mannat Resort Paota, measured from above. Metres; x = east, z = south, middle of the pool = 0,0.
const K = .0641, P = (x, y) => [(x - 735) * K, (y - 662) * K];
const POOL = { a: 12.3, b: 7.7, tilt: .135, y: -.10, floor: -1.35 };
const ell = (a, b, n, tilt = POOL.tilt, cx = 0, cz = 0) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, x = Math.cos(t) * a, z = Math.sin(t) * b, c = Math.cos(tilt), s = Math.sin(tilt); return [cx + x * c - z * s, cz + x * s + z * c]; });
// these five were corrected with their own dusk photo (4 px error in 2560)
const FIX = { 3: { x: 11.752, z: -16.83, yaw: -.364 }, 4: { x: 21.285, z: -10.247, yaw: -.819 }, 5: { x: 25.798, z: 1.734, yaw: -1.657 }, 6: { x: 19.427, z: 12.652, yaw: -2.545 }, 7: { x: 8.081, z: 16.473, yaw: -2.982 } };
// centre of each roof, and the middle of its front edge (the side facing the water)
const B = [[415, 432, 461, 494], [583, 360, 597, 443], [760, 362, 757, 443], [925, 403, 897, 480], [1070, 500, 1020, 556], [1138, 695, 1052, 690], [1027, 851, 985, 789], [862, 920, 850, 843], [692, 922, 700, 847], [523, 877, 552, 810], [375, 778, 430, 732]];
const BLOCKS = B.map(([x, y, u, v], i) => { const [cx, cz] = P(x, y), [fx, fz] = P(u, v); return { i, x: cx, z: cz, yaw: Math.atan2(fx - cx, fz - cz), ...FIX[i] }; });
// where their dusk photo (1G1A3756) was taken from, worked out from the roof corners in it
const DUSK = { x: -9.567, y: .418, z: -1.625, yaw: .0713, f: 1700.8 / 2560, horizon: 1334.8 / 1707 };
const HERO = 1;                                     // the cottage we walk into (north side, the pavilion on the right when you look out, as in their room photo)
const PAV = { x: P(525, 625)[0], z: P(525, 625)[1], yaw: -.09, r: 3.5 };
const KIDS = { x: 9.5, z: 1.35, r: 2.35 };
const PLANTERS = [[534, 497], [470, 525], [866, 503], [999, 570], [1025, 678], [991, 781], [849, 821], [695, 820], [455, 722], [565, 795]].map(p => P(...p));
const UMBRELLAS = [[828, 478], [937, 789], [650, 826]].map(p => P(...p));
const RECEPTION = { x: -27.6, z: -4.5, w: 12.4, d: 9.9 };
const rnd = s => { const x = Math.sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
// trees: north and south belts, east wall, and a loose scatter in the fields
const TREES = (() => {
  const o = []; let k = 0; const add = (x, z, s) => o.push({ x, z, s: s * (.82 + rnd(k * 3.1) * .42), r: rnd(k * 1.9) * 6.28, k: rnd(k++ * 5.7) > .62 ? 1 : 0 });
  for (let i = 0; i < 34; i++) { const t = i / 33; add(-31 + t * 58 + rnd(i) * 1.6, -30.5 - Math.sin(t * 2.6) * 1.8 + rnd(i + 50) * 3.4, 1); }
  for (let i = 0; i < 22; i++) { const t = i / 21; add(-26 + t * 50 + rnd(i + 9) * 2, -36.4 + rnd(i + 80) * 2.6, 1.12); }
  for (let i = 0; i < 36; i++) { const t = i / 35; add(-37 + t * 68 + rnd(i + 20) * 1.6, 30.2 - Math.sin(t * 2.4) * 1.2 + rnd(i + 70) * 3.6, 1.04); }
  for (let i = 0; i < 24; i++) { const t = i / 23; add(-34 + t * 64 + rnd(i + 33) * 2, 36.2 + rnd(i + 90) * 3, 1.16); }
  for (let i = 0; i < 14; i++) add(33.5 + rnd(i + 5) * 5, -24 + i * 3.9 + rnd(i + 15) * 1.6, .95);
  for (let i = 0; i < 150; i++) { const a = rnd(i + 200) * 6.28, d = 62 + rnd(i + 300) ** .7 * 240, x = Math.cos(a) * d + 20, z = Math.sin(a) * d; if (x < -44 && x > -200 && Math.abs(z + 40) < 95) continue; if (x < -140 && x > -185) continue; add(x, z, .9 + rnd(i + 400) * .9); }
  return o;
})();
const PARKED = Array.from({ length: 30 }, (_, i) => ({ x: [-104.5, -110.5, -132][i % 3], z: -72 + Math.floor(i / 3) * 9.4 + rnd(i * 3) * 1.2 + (i % 3) * 2, yaw: (i % 3 === 1 ? 1 : -1) * Math.PI / 2 + (rnd(i) - .5) * .06, c: i })).filter((_, i) => rnd(i * 9.3) > .28);
const HWAY = { x: -158, tilt: .20 };
// sun loungers sit in pairs beside the umbrellas, feet towards the water
const inward = (x, z) => { const e = POOL, c = Math.cos(e.tilt), s = Math.sin(e.tilt), u = x * c + z * s, v = -x * s + z * c, gx = u / (e.a * e.a), gz = v / (e.b * e.b), wx = gx * c - gz * s, wz = gx * s + gz * c; return Math.atan2(-wx, -wz); };
const LOUNGERS = UMBRELLAS.flatMap(([x, z], i) => { const y = inward(x, z), rx = Math.cos(y), rz = -Math.sin(y), fx = Math.sin(y), fz = Math.cos(y); return [-1, 1].map(k => ({ x: x + rx * k * .86 + fx * .35, z: z + rz * k * .86 + fz * .35, yaw: y + k * .03 })); }).concat([[-1.2, -11.6], [-3.0, -11.75], [17.2, 3.6], [17.6, -2.0], [3.2, 10.3]].map(([x, z]) => ({ x, z, yaw: inward(x, z) })));
const LADDERS = [[.953, -.304], [.9816, .1908], [.8886, .4587]].map(([dx, dz]) => { const c = Math.cos(POOL.tilt), s = Math.sin(POOL.tilt); let hit = null; for (let t = 4; t < 40; t += .01) { const x = -9.567 + dx * t, z = -1.625 + dz * t, u = x * c + z * s, v = -x * s + z * c; if ((u / POOL.a) ** 2 + (v / POOL.b) ** 2 < 1) hit = [x, z]; } return { x: hit[0], z: hit[1], yaw: inward(...hit) }; });
// a point in a cottage block's own space -> the world
const inBlock = (b, x, y, z) => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); return [b.x + x * c + z * s, y, b.z - x * s + z * c]; };
const inPav = (x, y, z) => inBlock(PAV, x, y, z);
const PAV_LAMPS = [[-1.9, 2.02, 1.7], [-.6, 1.86, .6], [.7, 2.06, 1.6], [1.9, 1.92, .2], [.5, 1.98, -1.2], [-1.4, 1.9, -1.1], [2.0, 2.05, -2.0], [-2.2, 2.0, .2]];
// low garden lamps along the outer path, and lamps under the trees
const BOLLARDS = ell(33.5, 26.9, 26).filter(([x, z]) => x > -27);
const TREELAMPS = [-24, -12, 0, 12, 24].flatMap(x => [[x + 1.5, -29.2 + Math.abs(x) * .05], [x - 2, 29.0 - Math.abs(x) * .02]]).concat([[33, -14], [33.2, 2], [33, 15]]);
// every lamp that is lit after dark: position, colour x strength
const LAMPS = [...BLOCKS.flatMap(b => [{ k: 'pendant', p: inBlock(b, -2.2, 2.30, 3.62), c: [1.0, .455, .165], i: .60 }, { k: 'pendant', p: inBlock(b, 2.2, 2.30, 3.62), c: [1.0, .455, .165], i: .60 }, { k: 'wall', p: inBlock(b, 0, 2.58, 4.92), c: [1.0, .50, .20], i: .92 }]), ...PAV_LAMPS.map(([x, y, z], i) => ({ k: 'pav', p: inPav(x, y, z), c: [[1, .55, .2], [1, .42, .22], [1, .68, .3], [.9, .5, .35]][i % 4], i: .34 })), ...PLANTERS.map(([x, z], i) => ({ k: 'uplight', p: [x + Math.cos(i * 2.1) * .55, .42, z + Math.sin(i * 2.1) * .55], c: [1, .78, .42], i: .16 })), ...BOLLARDS.map(([x, z]) => ({ k: 'path', p: [x, .62, z], c: [1, .64, .30], i: .30 })), ...TREELAMPS.map(([x, z]) => ({ k: 'tree', p: [x, .5, z], c: [1, .68, .32], i: .55 })),
  ...[[-20.6, 2.9, -8.2], [-20.6, 2.9, -.8], [-33.4, 3.2, 10], [-33.4, 3.2, -16]].map(p => ({ k: 'door', p, c: [1, .62, .28], i: 1.1 })), ...[-84, -62, -40].map(z => ({ k: 'front', p: [-84, 4.6, z], c: [1, .80, .52], i: 5 })), ...[[-96, -70], [-96, -30], [-96, 6], [-122, -52], [-122, -8], [-122, 28], [-60, 20]].map(([x, z]) => ({ k: 'pole', p: [x, 7.2, z], c: [1, .82, .56], i: 16 }))];

return{POOL,ell,BLOCKS,DUSK,HERO,PAV,KIDS,PLANTERS,UMBRELLAS,RECEPTION,rnd,TREES,PARKED,HWAY,LOUNGERS,LADDERS,inBlock,inPav,PAV_LAMPS,BOLLARDS,TREELAMPS,LAMPS};})();
const $world_mesher=(()=>{// Builds one big static mesh out of flat and unrolled patches, and gives every patch its own rectangle in the light map.
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
class Mesher {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.cu = []; this.mat = []; this.idx = []; this.charts = []; this.T = null; }
  at(x, y, z, yaw = 0) { const c = Math.cos(yaw), s = Math.sin(yaw); this.T = { p: q => [x + q[0] * c + q[2] * s, y + q[1], z - q[0] * s + q[2] * c], n: q => [q[0] * c + q[2] * s, q[1], -q[0] * s + q[2] * c] }; return this; }
  reset() { this.T = null; return this; }
  // verts: [{p, n, c:[s,t] light-map metres, u:[s,t] pattern metres}]
  patch(mat, verts, tris, { dens = 1 } = {}) {
    const b = this.pos.length / 3; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const v of verts) { const p = this.T ? this.T.p(v.p) : v.p, n = this.T ? this.T.n(v.n) : v.n; this.pos.push(...p); this.nor.push(...n); this.cu.push(v.c[0], v.c[1]); this.uv.push(...(v.u || v.c)); this.mat.push(mat); a0 = Math.min(a0, v.c[0]); a1 = Math.max(a1, v.c[0]); b0 = Math.min(b0, v.c[1]); b1 = Math.max(b1, v.c[1]); }
    for (const t of tris) this.idx.push(b + t);
    this.charts.push({ v0: b, v1: this.pos.length / 3, w: a1 - a0, h: b1 - b0, a0, b0, dens }); return this;
  }
  // a b c d anticlockwise seen from the front
  quad(mat, a, b, c, d, o = {}) {
    const n = V.norm(V.cross(V.sub(b, a), V.sub(d, a))), ux = V.norm(V.sub(b, a)), uy = V.cross(n, ux), q = [a, b, c, d].map(p => { const r = V.sub(p, a), s = [V.dot(r, ux), V.dot(r, uy)]; return { p, n: o.n || n, c: s, u: o.uv ? o.uv(p, s) : [s[0] + (o.u0 || 0), s[1] + (o.v0 || 0)] }; });
    const g = o.grid; if (!g) return this.patch(mat, q, [0, 1, 2, 0, 2, 3], o);
    const [nx, ny] = g, vs = [], ts = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const s = i / nx, t = j / ny, m = (k) => { const A = q[0][k], B = q[1][k], C = q[2][k], D = q[3][k]; return A.map((_, e) => (A[e] * (1 - s) + B[e] * s) * (1 - t) + (D[e] * (1 - s) + C[e] * s) * t); }; vs.push({ p: m('p'), n: q[0].n, c: m('c'), u: m('u') }); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; ts.push(k, k + 1, k + nx + 2, k, k + nx + 2, k + nx + 1); } return this.patch(mat, vs, ts, o);
  }
  tri(mat, a, b, c, o = {}) { const n = V.norm(V.cross(V.sub(b, a), V.sub(c, a))), ux = V.norm(V.sub(b, a)), uy = V.cross(n, ux); return this.patch(mat, [a, b, c].map(p => { const r = V.sub(p, a), s = [V.dot(r, ux), V.dot(r, uy)]; return { p, n, c: s, u: s }; }), [0, 1, 2], o); }
  // axis box: faces is a string made of  l r (x-, x+)  b t (y-, y+)  k f (z-, z+)
  box(mat, x0, y0, z0, x1, y1, z1, faces = 'lrtkf', o = {}) {
    const m = f => typeof mat === 'object' ? (mat[f] ?? mat._) : mat;
    if (faces.includes('f')) this.quad(m('f'), [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], o);
    if (faces.includes('k')) this.quad(m('k'), [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], o);
    if (faces.includes('r')) this.quad(m('r'), [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], o);
    if (faces.includes('l')) this.quad(m('l'), [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], o);
    if (faces.includes('t')) this.quad(m('t'), [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], o);
    if (faces.includes('b')) this.quad(m('b'), [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], o); return this;
  }
  // flat ring or disc between two closed outlines (arrays of [x,z]); inner may be null
  flat(mat, y, outer, inner, o = {}) {
    const n = outer.length, vs = [], ts = [], up = o.down ? -1 : 1, P = (x, z) => ({ p: [x, y, z], n: [0, up, 0], c: [x, -z], u: [x, -z] });
    if (!inner) { let cx = 0, cz = 0; outer.forEach(q => { cx += q[0] / n; cz += q[1] / n; }); vs.push(P(cx, cz)); outer.forEach(q => vs.push(P(...q))); for (let i = 0; i < n; i++) { const a = 1 + i, b = 1 + (i + 1) % n; up > 0 ? ts.push(0, b, a) : ts.push(0, a, b); } }
    else { outer.forEach(q => vs.push(P(...q))); inner.forEach(q => vs.push(P(...q))); for (let i = 0; i < n; i++) { const j = (i + 1) % n; up > 0 ? ts.push(i, n + i, n + j, i, n + j, j) : ts.push(i, n + j, n + i, i, j, n + j); } }
    return this.patch(mat, vs, ts, o);
  }
  // wall along a closed outline, unrolled; out = true faces away from the middle
  wall(mat, line, y0, y1, out = true, o = {}) {
    const n = line.length, vs = [], ts = []; let s = 0; const nm = line.map((q, i) => { const a = line[(i + n - 1) % n], b = line[(i + 1) % n], t = V.norm([b[0] - a[0], 0, b[1] - a[1]]); return out ? [t[2], 0, -t[0]] : [-t[2], 0, t[0]]; });
    const parts = o.parts || Math.max(1, Math.ceil(line.reduce((l, q, i) => l + Math.hypot(line[(i + 1) % n][0] - q[0], line[(i + 1) % n][1] - q[1]), 0) / 26)), step = Math.ceil(n / parts);
    for (let k = 0; k < n; k += step) { const V2 = [], T2 = []; s = 0; const m = Math.min(step, n - k); for (let i = 0; i <= m; i++) { const q = line[(k + i) % n], nn = nm[(k + i) % n]; if (i) { const p = line[(k + i - 1) % n]; s += Math.hypot(q[0] - p[0], q[1] - p[1]); } V2.push({ p: [q[0], y0, q[1]], n: nn, c: [s, 0], u: [s, y0] }, { p: [q[0], y1, q[1]], n: nn, c: [s, y1 - y0], u: [s, y1] }); if (i) { const a = 2 * i - 2; out ? T2.push(a, a + 1, a + 3, a, a + 3, a + 2) : T2.push(a, a + 3, a + 1, a, a + 2, a + 3); } } this.patch(mat, V2, T2, o); }
    return this;
  }
  // skyline packing of all rectangles into a square; returns texels per metre used
  pack(size, pad = 2) {
    const C = this.charts; const attempt = d => {
      const it = C.map((c, i) => ({ i, w: Math.max(2, Math.ceil(c.w * d * c.dens)) + 2 * pad + 1, h: Math.max(2, Math.ceil(c.h * d * c.dens)) + 2 * pad + 1 })); for (const q of it) { q.r = q.h > q.w; if (q.r) [q.w, q.h] = [q.h, q.w]; } it.sort((a, b) => b.h - a.h || b.w - a.w);
      let sky = [{ x: 0, y: 0, w: size }]; for (const q of it) {
        let best = null; for (let k = 0; k < sky.length; k++) { let x = sky[k].x, y = 0, left = q.w, j = k; if (x + q.w > size) continue; while (left > 0) { y = Math.max(y, sky[j].y); left -= sky[j].w; j++; if (j > sky.length) break; } if (y + q.h > size) continue; if (!best || y < best.y || (y === best.y && x < best.x)) best = { x, y }; }
        if (!best) return null; q.x = best.x; q.y = best.y; const ns = []; for (const s of sky) { const a = s.x, b = s.x + s.w, l = q.x, r = q.x + q.w; if (b <= l || a >= r) { ns.push(s); continue; } if (a < l) ns.push({ x: a, y: s.y, w: l - a }); if (b > r) ns.push({ x: r, y: s.y, w: b - r }); } ns.push({ x: q.x, y: q.y + q.h, w: q.w }); ns.sort((a, b) => a.x - b.x); sky = []; for (const s of ns) { const l = sky[sky.length - 1]; if (l && l.y === s.y && l.x + l.w === s.x) l.w += s.w; else sky.push({ ...s }); }
      } return it;
    };
    let lo = 1, hi = 200, ok = null, od = 0; for (let k = 0; k < 13; k++) { const m = (lo + hi) / 2, r = attempt(m); if (r) { ok = r; od = m; lo = m; } else hi = m; }
    const lm = new Float32Array(this.cu.length); for (const q of ok) { const c = C[q.i], d = od * c.dens; for (let v = c.v0; v < c.v1; v++) { const s = (this.cu[v * 2] - c.a0) * d + pad + .5, t = (this.cu[v * 2 + 1] - c.b0) * d + pad + .5; lm[v * 2] = (q.x + (q.r ? t : s)) / size; lm[v * 2 + 1] = (q.y + (q.r ? s : t)) / size; } }
    this.lm = lm; return od;
  }
}

return{V,Mesher};})();
const $world_resort=(()=>{// The resort itself: everything that stands still. Used twice, by the light calculator and by the website.
const { Mesher, V }=$world_mesher;
const { POOL, ell, BLOCKS, PAV, KIDS, PLANTERS, UMBRELLAS, RECEPTION, BOLLARDS, rnd, HWAY }=$world_layout;
const M = { WALL: 0, ROOF: 1, FASCIA: 2, SOFFIT: 3, DECK: 4, DARK: 5, TURF: 6, PATCH: 7, TILE: 8, COPING: 9, FRAME: 10, CURTAIN: 11, SHINGLE: 12, METAL: 13, WOOD: 14, PATH: 15, ASPHALT: 16, SOIL: 17, LAWN: 18, FIELD: 19, GREYROOF: 20, GLASS: 21, SIGN: 22, CONC: 23, FLOOR: 24, STONE: 25, PARK: 26, LEAF: 27, CLOTH: 28 };
// average colour of each material (linear), used for bounced light
const ALB = { 0: [.80, .79, .76], 1: [.56, .055, .085], 2: [.62, .035, .055], 3: [.115, .062, .042], 4: [.36, .375, .335], 5: [.07, .075, .085], 6: [.075, .17, .035], 7: [.045, .23, .02], 8: [.025, .13, .46], 9: [.56, .54, .49], 10: [.84, .85, .86], 11: [.62, .50, .33], 12: [.17, .17, .175], 13: [.025, .025, .03], 14: [.16, .075, .035], 15: [.40, .39, .36], 16: [.075, .075, .08], 17: [.17, .115, .07], 18: [.09, .165, .04], 19: [.17, .16, .075], 20: [.46, .48, .50], 21: [.05, .07, .09], 22: [.62, .03, .04], 23: [.52, .51, .48], 24: [.34, .37, .32], 25: [.22, .23, .23], 26: [.44, .42, .38], 27: [.06, .13, .03], 28: [.8, .8, .82] };
const EAVE = 3.34, F = 2.75, R = 4.80, RISE = 2.14, BAND = .31;
const rects = (m, mat, z, L, o) => { const vs = [], ts = []; L.forEach(([x0, y0, x1, y1]) => { const b = vs.length; [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].forEach(([x, y]) => vs.push({ p: [x, y, z], n: [0, 0, 1], c: [x, y], u: [x, y] })); ts.push(b, b + 1, b + 2, b, b + 2, b + 3); }); m.patch(mat, vs, ts, o); };
// upright faces along a path of corners, each flat, all in one chart
const folds = (m, mat, C, y0, y1, o = {}) => { const vs = [], ts = []; let s = 0; const n = C.length - (o.open ? 1 : 0); for (let i = 0; i < n; i++) { const a = C[i], b = C[(i + 1) % C.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nn = [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l], k = vs.length; vs.push({ p: [a[0], y0, a[1]], n: nn, c: [s, y0], u: [s, y0] }, { p: [b[0], y0, b[1]], n: nn, c: [s + l, y0], u: [s + l, y0] }, { p: [b[0], y1, b[1]], n: nn, c: [s + l, y1], u: [s + l, y1] }, { p: [a[0], y1, a[1]], n: nn, c: [s, y1], u: [s, y1] }); ts.push(k, k + 1, k + 2, k, k + 2, k + 3); s += l + .12; } m.patch(mat, vs, ts, o); };
const post = (m, mat, x, z, w, d, y0, y1, o) => folds(m, mat, [[x - w / 2, z + d / 2], [x + w / 2, z + d / 2], [x + w / 2, z - d / 2], [x - w / 2, z - d / 2]], y0, y1, o);
function hip(m, mat, x0, z0, x1, z1, y, rise, ridge = 0, o = {}) {           // hipped roof; ridge runs along x
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, a = [cx - ridge / 2, y + rise, cz], b = [cx + ridge / 2, y + rise, cz];
  if (!ridge) { m.tri(mat, [x0, y, z1], [x1, y, z1], a, o); m.tri(mat, [x1, y, z0], [x0, y, z0], a, o); } else { m.quad(mat, [x0, y, z1], [x1, y, z1], b, a, o); m.quad(mat, [x1, y, z0], [x0, y, z0], a, b, o); }
  m.tri(mat, [x1, y, z1], [x1, y, z0], b, o); m.tri(mat, [x0, y, z0], [x0, y, z1], a, o);
  if (o.cap !== undefined) for (const [c, e] of [[[x0, z1], a], [[x1, z1], b], [[x1, z0], b], [[x0, z0], a]]) cap(m, o.cap, [c[0], y, c[1]], e);
  if (ridge && o.cap !== undefined) cap(m, o.cap, a, b);
}
function cap(m, mat, a, b, w = .13, h = .07) { const d = V.norm(V.sub(b, a)), s = V.norm(V.cross(d, [0, 1, 0])), up = V.cross(s, d), l = (p, k, u) => V.add(V.add(p, V.mul(s, k)), V.mul(up, u)); m.quad(mat, l(a, w, 0), l(b, w, 0), l(b, 0, h), l(a, 0, h), { dens: .5 }); m.quad(mat, l(a, 0, h), l(b, 0, h), l(b, -w, 0), l(a, -w, 0), { dens: .5 }); }

function block(m, b) {                                     // one red roof = two cottages side by side; front faces +z
  m.at(b.x, 0, b.z, b.yaw); const y0 = .15, W = 4.25, B = -4.35;
  rects(m, M.WALL, F, [[-W, y0, -3.95, EAVE], [-.45, y0, .45, EAVE], [3.95, y0, W, EAVE], [-3.95, 2.46, -.45, EAVE], [.45, 2.46, 3.95, EAVE]]);
  folds(m, M.WALL, [[W, F], [W, B], [-W, B], [-W, F]], y0, EAVE, { open: true, dens: .72 });
  for (const s of [-1, 1]) { const c = s * 2.2, a = c - 1.75, e = c + 1.75;
    rects(m, M.DARK, F + .035, [[a - .06, y0, a + .05, 2.52], [e - .05, y0, e + .06, 2.52], [a + .05, 2.42, e - .05, 2.52]], { dens: .7 });
    rects(m, M.FRAME, F - .02, [[a + .05, y0, a + .15, 2.42], [e - .15, y0, e - .05, 2.42], [a + .15, y0, e - .15, y0 + .13], [a + .15, 2.31, e - .15, 2.42], [c - .62, y0 + .13, c - .50, 2.31], [c + .50, y0 + .13, c + .62, 2.31]]);
    m.quad(M.DARK, [a - .2, y0, F - .14], [e + .2, y0, F - .14], [e + .2, 2.8, F - .14], [a - .2, 2.8, F - .14], { dens: .2 });
    m.quad(M.CURTAIN, [a + .05, y0, F - .10], [e - .05, y0, F - .10], [e - .05, 2.42, F - .10], [a + .05, 2.42, F - .10], { uv: (p, q) => [q[0] / 3.4, q[1] / 2.27] });
    m.quad(M.WOOD, [s * 1.0 + .47, y0, B - .012], [s * 1.0 - .47, y0, B - .012], [s * 1.0 - .47, 2.2, B - .012], [s * 1.0 + .47, 2.2, B - .012], { dens: .5 });
    m.quad(M.PATCH, [s * 1.0 - .5, .012, B - .95], [s * 1.0 + .5, .012, B - .95].map((v, i) => v), [s * 1.0 + .5, .012, B - 1.75], [s * 1.0 - .5, .012, B - 1.75], { dens: .5 }); }
  m.quad(M.FLOOR, [-4.7, y0, 4.80], [4.7, y0, 4.80], [4.7, y0, F - .1], [-4.7, y0, F - .1]);
  folds(m, M.STONE, [[-4.7, 4.80], [4.7, 4.80], [4.7, F], [W + .02, F], [W + .02, B - .05], [-W - .02, B - .05], [-W - .02, F], [-4.7, F]], -.02, y0, { dens: .7 });
  for (const x of [-4.30, 0, 4.30]) { post(m, M.WALL, x, 4.40, .42, .42, y0, EAVE); post(m, M.STONE, x, 4.40, .48, .48, y0, y0 + .13, { dens: .6 }); }
  m.quad(M.SOFFIT, [-R + .03, EAVE, F], [R - .03, EAVE, F], [R - .03, EAVE, R - .03], [-R + .03, EAVE, R - .03]);
  m.quad(M.SOFFIT, [-R + .03, EAVE, -R + .03], [-W, EAVE, -R + .03], [-W, EAVE, F], [-R + .03, EAVE, F], { dens: .5 }); m.quad(M.SOFFIT, [W, EAVE, -R + .03], [R - .03, EAVE, -R + .03], [R - .03, EAVE, F], [W, EAVE, F], { dens: .5 }); m.quad(M.SOFFIT, [-W, EAVE, -R + .03], [W, EAVE, -R + .03], [W, EAVE, B], [-W, EAVE, B], { dens: .5 });
  folds(m, M.FASCIA, [[-R, R], [R, R], [R, -R], [-R, -R]], EAVE - .06, EAVE + BAND, { dens: .8 });
  hip(m, M.ROOF, -R, -R, R, R, EAVE + BAND, RISE, 0, { cap: M.FASCIA, dens: .8 }); m.reset();
}
const deckLine = ell(22.4, 16.0, 128), turfLine = ell(32.4, 25.8, 128), pathLine = ell(34.6, 28.0, 128), poolLine = k => ell(POOL.a + k, POOL.b + k, 128);
function build() {
  const m = new Mesher();
  BLOCKS.forEach(b => block(m, b));
  // reception and the long wing behind it
  const r = RECEPTION; m.at(r.x, 0, r.z, 0); const w = r.w / 2, d = r.d / 2;
  folds(m, M.WALL, [[-w, d], [w, d], [w, -d], [-w, -d]], 0, 3.5, { dens: .6 }); m.quad(M.GLASS, [w + .02, .1, 1.7], [w + .02, .1, -1.7], [w + .02, 2.6, -1.7], [w + .02, 2.6, 1.7], { dens: .6 }); folds(m, M.FASCIA, [[-w - .5, d + .5], [w + .5, d + .5], [w + .5, -d - .5], [-w - .5, -d - .5]], 3.4, 3.85, { dens: .5 }); m.box(M.SOFFIT, -w - .5, 3.45, -d - .5, w + .5, 3.45, d + .5, 'b', { dens: .3 }); hip(m, M.ROOF, -w - .5, -d - .5, w + .5, d + .5, 3.85, 1.95, 3.2, { cap: M.FASCIA, dens: .6 }); m.reset();
  m.at(-37.6, 0, -3.4, -1.5708 + .07); folds(m, M.WALL, [[-19, 3.9], [19, 3.9], [19, -3.9], [-19, -3.9]], 0, 3.7, { dens: .35 }); folds(m, M.FASCIA, [[-19.4, 4.3], [19.4, 4.3], [19.4, -4.3], [-19.4, -4.3]], 3.6, 4, { dens: .35 }); hip(m, M.ROOF, -19.4, -4.3, 19.4, 4.3, 4, 1.5, 30, { cap: M.FASCIA, dens: .5 }); m.reset();
  // pavilion over the west end of the pool
  m.at(PAV.x, 0, PAV.z, PAV.yaw); const p = PAV.r; m.quad(M.FLOOR, [-p + .25, .16, p - .25], [p - .25, .16, p - .25], [p - .25, .16, -p + .25], [-p + .25, .16, -p + .25]); folds(m, M.TILE, [[-p + .25, p - .25], [p - .25, p - .25], [p - .25, -p + .25], [-p + .25, -p + .25]], -.6, .16, { dens: .8 });
  for (const [x, z] of [[-1, 1], [1, 1], [1, -1], [-1, -1], [0, 1], [0, -1]]) post(m, M.METAL, x * (p - .5), z * (p - .5), .13, .13, .16, 2.62, { dens: .5 });
  folds(m, M.METAL, [[-p, p], [p, p], [p, -p], [-p, -p]], 2.56, 2.76, { dens: .6 }); m.box(M.SOFFIT, -p, 2.6, -p, p, 2.6, p, 'b', {}); hip(m, M.SHINGLE, -p, -p, p, p, 2.76, 1.5, 0, { cap: M.SHINGLE }); m.box({ _: M.WOOD, t: M.STONE }, -1.6, .16, -1.9, -1.0, 1.2, 1.9, 'lrtkf', { dens: .7 }); m.reset();
  // deck, edge of the pool, pool walls and floor
  m.flat(M.DECK, 0, deckLine, poolLine(.32)); m.flat(M.COPING, .025, poolLine(.33), poolLine(-.02)); m.wall(M.TILE, poolLine(0), POOL.floor, .02, false); m.flat(M.TILE, POOL.floor, poolLine(0), null);
  const ring = (r0, r1, a0, a1, y, yb) => { const n = 40, A = Array.from({ length: n + 1 }, (_, i) => a0 + (a1 - a0) * i / n), pt = (r, a) => [KIDS.x + Math.cos(a) * r, KIDS.z + Math.sin(a) * r], vs = [], ts = [];
    A.forEach((a, i) => { for (const r of [r0, r1]) { const [x, z] = pt(r, a); vs.push({ p: [x, y, z], n: [0, 1, 0], c: [x, -z], u: [x, -z] }); } if (i) { const k = 2 * i - 2; ts.push(k, k + 2, k + 3, k, k + 3, k + 1); } }); m.patch(M.TILE, vs, ts, { dens: .9 });
    const ws = [], wt = []; A.forEach((a, i) => { const [x, z] = pt(r1, a), nn = [Math.cos(a), 0, Math.sin(a)], s = (a - a0) * r1; ws.push({ p: [x, yb, z], n: nn, c: [s, 0], u: [s, yb] }, { p: [x, y, z], n: nn, c: [s, y - yb], u: [s, y] }); if (i) { const k = 2 * i - 2; wt.push(k, k + 1, k + 3, k, k + 3, k + 2); } }); m.patch(M.TILE, ws, wt, { dens: .9 }); };
  ring(0, KIDS.r, 0, 6.2832, -.62, -1.34); ring(KIDS.r, KIDS.r + .26, 0, 6.2832, -.14, -1.34); [[.72, -.42], [1.16, -.68], [1.6, -.94], [2.04, -1.16]].forEach(([k, y], i) => ring(KIDS.r + (i ? [.72, 1.16, 1.6][i - 1] : .26), KIDS.r + k, 1.42, 5.05, y, -1.34));
  // little squares of turf set into the stone
  let c = 0; for (const [ka, n, off] of [[.24, 26, 0], [.55, 30, .5], [.84, 36, 0]]) for (let i = 0; i < n; i++) { const t = (i + off) / n * 6.2832, A = POOL.a + .4 + (21 - POOL.a) * ka, B = POOL.b + .4 + (14.6 - POOL.b) * ka, ct = Math.cos(POOL.tilt), st = Math.sin(POOL.tilt), x0 = Math.cos(t) * A, z0 = Math.sin(t) * B, x = x0 * ct - z0 * st, z = x0 * st + z0 * ct; if (Math.hypot(x - PAV.x, z - PAV.z) < 4.8 || PLANTERS.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.9) || (c++ % 11) === 7) continue; m.at(x, 0, z, t + .785); m.box(M.PATCH, -.24, 0, -.24, .24, .035, .24, 'lrtkf', { dens: .8 }); m.reset(); }
  PLANTERS.forEach(([x, z]) => { const L = k => Array.from({ length: 28 }, (_, i) => [x + Math.cos(i / 28 * 6.2832) * k, z + Math.sin(i / 28 * 6.2832) * k]); m.wall(M.STONE, L(1.02), 0, .30, true, { parts: 1 }); m.flat(M.COPING, .30, L(1.05), L(.78)); m.flat(M.SOIL, .24, L(.8), null, { dens: .6 }); });
  UMBRELLAS.forEach(([x, z], k) => { const L = (r) => Array.from({ length: 8 }, (_, i) => [x + Math.cos(i / 8 * 6.2832 + k) * r, z + Math.sin(i / 8 * 6.2832 + k) * r]), o = L(1.45); for (let i = 0; i < 8; i++) { const a = o[i], b = o[(i + 1) % 8]; m.tri(M.CLOTH, [b[0], 2.25, b[1]], [a[0], 2.25, a[1]], [x, 2.95, z], { dens: .6 }); m.tri(M.CLOTH, [a[0], 2.24, a[1]], [b[0], 2.24, b[1]], [x, 2.92, z], { dens: .35 }); } post(m, M.METAL, x, z, .07, .07, 0, 2.9, { dens: .4 }); });
  // ground around the ring
  m.flat(M.TURF, -.02, turfLine, deckLine, { dens: .62 }); m.flat(M.PATH, -.01, pathLine, turfLine, { dens: .5 });
  const box = (x0, z0, x1, z1, n = 128) => ell(1, 1, n).map(([x, z]) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, k = Math.min((x > 0 ? x1 - cx : cx - x0) / Math.max(1e-6, Math.abs(x)), (z > 0 ? z1 - cz : cz - z0) / Math.max(1e-6, Math.abs(z))); return [cx + x * k, cz + z * k]; });
  const near = box(-46, -86, 88, 50), far = ell(2600, 2600, 128, 0); m.flat(M.LAWN, -.04, near, pathLine, { dens: .2 }); m.flat(M.FIELD, -.08, far, near, { dens: .0026 });
  BOLLARDS.forEach(([x, z]) => post(m, M.CONC, x, z, .3, .3, -.03, .02, { dens: .3 }));
  // east wall with its lane
  m.box(M.WALL, 38.2, -.05, -22, 38.45, 1.9, 24, 'lrt', { dens: .25 }); m.box(M.CONC, 34.9, 0, -21, 38.2, 0, 23, 't', { dens: .3 });
  // hall, shops, restaurant and car park between the resort and the highway
  const shed = (x0, z0, x1, z1, h, roof = M.GREYROOF) => m.box({ _: M.WALL, t: roof }, x0, -.05, z0, x1, h, z1, 'lrtkf', { dens: .17 });
  shed(-73, -29, -44.5, 13, 7.2, M.CONC); shed(-85, -29, -73, 13, 6.4); shed(-105, -104, -60, -87, 7); shed(-78, -87, -49, -38.5, 7.4); shed(-68, 26, -48, 34, 4);
  m.box(M.PARK, -146, -.03, -112, -46, -.03, 42, 't', { dens: .11 }); m.box(M.LAWN, -99, .02, -80, -80, .02, -42, 't', { dens: .2 }); m.box(M.LAWN, -101, .02, -20, -91, .02, 12, 't', { dens: .2 });
  // front of the restaurant: glass, white columns, dark gables and the red sign
  m.at(-78, 0, -62.7, -Math.PI / 2); rects(m, M.GLASS, .06, [[-23, .4, 23, 5.2]], { dens: .17 }); for (let i = -4; i <= 4; i++) post(m, M.WALL, i * 5.4, 2.6, .8, .8, 0, 5.4, { dens: .25 }); m.box(M.WALL, -24, 5.4, 0, 24, 6.2, 3.4, 'lrtbf', { dens: .2 }); for (const x of [-16, 0, 16]) { m.tri(M.SHINGLE, [x - 5, 6.2, 3.6], [x + 5, 6.2, 3.6], [x, 9, .6], { dens: .25 }); m.tri(M.SHINGLE, [x + 5, 6.2, 3.6], [x + 5, 6.2, -2], [x, 9, .6], { dens: .2 }); m.tri(M.SHINGLE, [x - 5, 6.2, -2], [x - 5, 6.2, 3.6], [x, 9, .6], { dens: .2 }); } rects(m, M.SIGN, 3.5, [[-3.4, 5.5, 3.4, 6.1]], { dens: .3 }); m.reset();
  // highway: two carriageways
  const dx = Math.sin(.13), dz = Math.cos(.13), lane = (o, w, mat, y) => { const c = t => [HWAY.x + dx * t + dz * o, y, dz * t - dx * o]; for (let i = -7; i < 7; i++) { const a = c(i * 100), b = c((i + 1) * 100), s = [dz * w / 2, 0, -dx * w / 2]; m.quad(mat, V.add(b, V.mul(s, -1)), V.add(b, s), V.add(a, s), V.add(a, V.mul(s, -1)), { dens: .05, uv: (p, q) => [q[0], q[1] + i * 100] }); } };
  lane(-8.5, 11, M.ASPHALT, 0); lane(8.5, 11, M.ASPHALT, 0); lane(0, 4.4, M.SOIL, -.02); lane(-17, 5, M.SOIL, -.03); lane(17, 5, M.SOIL, -.03);
  return m;
}

return{M,ALB,EAVE,deckLine,build,F,R,RISE,BAND,turfLine,pathLine,poolLine};})();
const $world_props=(()=>{// Furniture, lamps, palms and bushes. One mesh, lit per corner by the light calculator.
const { Mesher, V }=$world_mesher;
const { BLOCKS, PAV, PAV_LAMPS, PLANTERS, LOUNGERS, LADDERS, POOL, BOLLARDS, PARKED, rnd, inBlock, TREES }=$world_layout;
const PM = { WICKER: 40, CUSH: 41, TOWEL: 42, STEEL: 43, BLACK: 44, BULB: 45, BRASS: 46, BUSH: 47, PALM: 48, TRUNK: 49, LANTERN: 51, WOODDARK: 54, TREE: 55, CAR: 56, CARGLASS: 57 };
const PALB = { 40: [.17, .10, .055], 41: [.50, .40, .39], 42: [.45, .46, .52], 43: [.62, .64, .66], 44: [.02, .02, .024], 45: [.9, .7, .4], 46: [.45, .30, .12], 47: [.20, .10, .045], 48: [.13, .24, .035], 49: [.30, .25, .18], 51: [.5, .32, .14], 54: [.10, .05, .028], 55: [.05, .11, .025], 56: [.4, .4, .42], 57: [.03, .035, .045] };
class Solid extends Mesher {
  constructor() { super(); this.ext = []; this.sway = 0; this.tint = .5; this.hub = [0, 0]; }
  patch(mat, verts, tris, o = {}) { super.patch(mat, verts, tris, o); for (const v of verts) this.ext.push(v.sway ?? this.sway, v.tint ?? this.tint); this.charts.length = 0; return this; }
  tube(mat, pts, r, sides = 6, o = {}) {
    const vs = [], ts = [], n = pts.length; let up = Math.abs(V.norm(V.sub(pts[1], pts[0]))[1]) > .9 ? [1, 0, 0] : [0, 1, 0], s = 0;
    for (let i = 0; i < n; i++) { const t = V.norm(V.sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])); let b = V.norm(V.cross(t, up)); const u = V.cross(b, t); up = u; if (i) s += V.len(V.sub(pts[i], pts[i - 1])); const rr = typeof r === 'function' ? r(i / (n - 1)) : r;
      for (let k = 0; k <= sides; k++) { const a = k / sides * 6.28318, nn = V.add(V.mul(b, Math.cos(a)), V.mul(u, Math.sin(a))); vs.push({ p: V.add(pts[i], V.mul(nn, rr)), n: nn, c: [0, 0], u: [k / sides, s] }); }
      if (i) for (let k = 0; k < sides; k++) { const w = sides + 1, a = (i - 1) * w + k; ts.push(a, a + w + 1, a + 1, a, a + w, a + w + 1); } }
    return this.patch(mat, vs, o.flip ? ts.reverse() : ts, o);
  }
  // profile: [[radius, height], ...] from bottom to top, seen from outside
  lathe(mat, prof, sides = 18, o = {}) {
    const vs = [], ts = [], cx = o.x || 0, cy = o.y || 0, cz = o.z || 0; let s = 0; prof.forEach((q, i) => { if (i) s += Math.hypot(q[0] - prof[i - 1][0], q[1] - prof[i - 1][1]); const a = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nr = dy / l, ny = -dx / l;
      for (let k = 0; k <= sides; k++) { const t = k / sides * 6.28318, c = Math.cos(t), z = Math.sin(t); vs.push({ p: [cx + c * q[0], cy + q[1], cz + z * q[0]], n: [c * nr, ny, z * nr], c: [0, 0], u: [k / sides, s] }); }
      if (i) for (let k = 0; k < sides; k++) { const w = sides + 1, e = (i - 1) * w + k; ts.push(e, e + w, e + w + 1, e, e + w + 1, e + 1); } });
    return this.patch(mat, vs, ts, o);
  }
  sheet(mat, fn, nu, nv, o = {}) { const vs = [], ts = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = fn(u, v), a = fn(Math.min(1, u + .01), v), b = fn(u, Math.min(1, v + .01)), c = fn(Math.max(0, u - .01), v), d = fn(u, Math.max(0, v - .01)); vs.push({ p, n: V.norm(V.cross(V.sub(a, c), V.sub(b, d))), c: [0, 0], u: o.uv ? o.uv(u, v) : [u, v] }); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i, w = nu + 1; ts.push(k, k + 1, k + w + 1, k, k + w + 1, k + w); } return this.patch(mat, vs, ts, o); }
}
const D = Math.PI / 180;
function chair(m) {                                         // faces +z
  const rail = []; for (const s of [-1]) rail.push([.245 * s, 0, .235], [.255 * s, .22, .225], [.262 * s, .44, .20], [.268 * s, .575, .15]);
  for (let i = 0; i <= 14; i++) { const a = (-122 + i * 244 / 14) * D, k = Math.abs(i - 7) / 7; rail.push([Math.sin(a) * (.30 + .012 * (1 - k)), .80 - .185 * k ** 1.7, -Math.cos(a) * .30 - .045 * (1 - k)]); }
  rail.push([.268, .575, .15], [.262, .44, .20], [.255, .22, .225], [.245, 0, .235]); m.tube(PM.WICKER, rail, .0235, 7);
  m.sheet(PM.WICKER, (u, v) => { const a = (-84 + u * 168) * D, k = Math.abs(u - .5) * 2 * 84 / 122, top = .80 - .185 * k ** 1.7, r = .255 + v * .05, y = .42 + (top - .42) * v; return [Math.sin(a) * r, y, -Math.cos(a) * r - .045 * v * (1 - k)]; }, 12, 3, { uv: (u, v) => [u * .82, v * .38] });
  m.lathe(PM.WICKER, [[.205, .27], [.235, .33], [.262, .425]], 18); m.lathe(PM.CUSH, [[.262, .425], [.268, .455], [.252, .485], [.17, .497], [0, .5]], 18);
  for (const s of [-1, 1]) m.tube(PM.WICKER, [[.13 * s, .40, -.20], [.155 * s, .2, -.235], [.18 * s, 0, -.27]], .02, 6);
}
function table(m) {
  m.lathe(PM.WICKER, [[0, .665], [.33, .665], [.375, .68], [.378, .70], [.36, .712], [0, .715]], 26); for (let i = 0; i < 4; i++) { const a = (45 + i * 90) * D, c = Math.cos(a), s = Math.sin(a); m.tube(PM.WICKER, [[.24 * c, .67, .24 * s], [.15 * c, .54, .15 * s], [.125 * c, .40, .125 * s], [.17 * c, .2, .17 * s], [.235 * c, 0, .235 * s]], .019, 6); }
  m.lathe(PM.WICKER, [[.10, .22], [.15, .3], [.13, .42], [.11, .43], [0, .43]], 12);
}
function lounger(m) {                                       // feet towards +z
  const W = .33, H = .30, z0 = -1.0, zb = -.28, z1 = .98, back = 34 * D, bl = .76;
  m.box(PM.WICKER, -W, H - .10, zb - .1, W, H, z1, 'lrtbkf'); for (const x of [-W + .04, W - .04]) for (const z of [-.75, .86]) m.box(PM.WICKER, x - .03, 0, z - .03, x + .03, H - .08, z + .03, 'lrkf'); m.box(PM.WICKER, -W, H - .10, -.82, -W + .05, H - .03, zb, 'lrtb'); m.box(PM.WICKER, W - .05, H - .10, -.82, W, H - .03, zb, 'lrtb');
  const pt = (s, u) => { if (s < bl) { const k = bl - s; return [0, H + .055 + Math.sin(back) * k + u * Math.cos(back), zb - Math.cos(back) * k + u * Math.sin(back)]; } return [0, H + .055 + u, zb + (s - bl)]; }, L = bl + z1 - zb;
  const N = 16, strip = (u, flip, mat, w) => m.sheet(mat, (a, b) => { const e = b * L, q = pt(e, u - .018 * (Math.abs(a - .5) * 2) ** 6 * (u > 0 ? 1 : 0)); return [(flip ? .5 - a : a - .5) * 2 * w, q[1], q[2]]; }, 6, N, { uv: (a, b) => [(flip ? 1 - a : a) * w * 2, b * L] });
  strip(.045, true, PM.TOWEL, W - .015); strip(-.05, false, PM.WICKER, W - .01); for (const s of [-1, 1]) m.sheet(PM.TOWEL, (a, b) => { const q = pt((s > 0 ? a : 1 - a) * L, .03 * b - .012); return [s * (W - .013), q[1], q[2]]; }, N, 1, { uv: (a, b) => [0, (s > 0 ? a : 1 - a) * L] });
  m.sheet(PM.CUSH, (a, b) => { const q = pt(.06 + b * .24, .055 + Math.sin(b * Math.PI) * .05 * Math.sin(a * Math.PI) ** .5); return [(.5 - a) * .46, q[1], q[2]]; }, 6, 5);
}
function pendant(m, top, y) {                                // cord, wire cage, bulb
  m.tube(PM.BLACK, [[0, top, 0], [0, y + .21, 0]], .006, 4); m.lathe(PM.BLACK, [[.045, top - .03], [.05, top - .012], [.05, top]], 10); m.lathe(PM.BLACK, [[.018, y + .10], [.022, y + .2], [.008, y + .215]], 8);
  const P = (r, h, i) => [Math.cos(i / 6 * 6.28318) * r, y + h, Math.sin(i / 6 * 6.28318) * r], e = (a, b) => m.tube(PM.BLACK, [a, b], .0038, 3); for (let i = 0; i < 6; i++) { e(P(.02, .2, i), P(.125, .0, i)); e(P(.125, 0, i), P(.125, 0, i + 1)); e(P(.125, 0, i), P(.055, -.095, i + .5)); e(P(.125, 0, i + 1), P(.055, -.095, i + .5)); e(P(.055, -.095, i + .5), P(.055, -.095, i + 1.5)); }
  m.lathe(PM.BULB, [[0, y - .045], [.03, y - .03], [.042, y + .005], [.032, y + .05], [.016, y + .1]], 10);
}
function wallLamp(m) {                                      // on the front face of a column, looking towards +z
  m.lathe(PM.BRASS, [[0, 0], [.05, 0], [.05, .02], [0, .025]], 10, { y: 2.42, z: .26 }); m.tube(PM.BRASS, [[0, 2.44, .26], [0, 2.52, .33], [0, 2.57, .42], [0, 2.53, .49], [0, 2.46, .50]], .011, 6); m.lathe(PM.BRASS, [[.085, 2.36], [.09, 2.375], [.03, 2.45], [.01, 2.475]], 8, { z: .5 }); m.lathe(PM.LANTERN, [[.035, 2.20], [.06, 2.24], [.075, 2.36]], 8, { z: .5 }); m.lathe(PM.BRASS, [[0, 2.17], [.025, 2.18], [.04, 2.205]], 8, { z: .5 });
}
function lantern(m, x, y, z, k) {                            // hanging Moroccan lamp
  const s = .8 + rnd(k) * .5, r = .13 * s; m.tube(PM.BLACK, [[x, 2.6, z], [x, y + .3 * s, z]], .005, 4); m.lathe(PM.BRASS, [[r * .55, .14 * s], [r * .5, .19 * s], [r * .2, .27 * s], [.012, .31 * s]], 12, { x, y, z }); m.tint = (k % 4) / 4 + .1; m.lathe(PM.LANTERN, [[r * .18, -.17 * s], [r * .72, -.11 * s], [r, 0], [r * .82, .09 * s], [r * .55, .14 * s]], 14, { x, y, z }); m.tint = .5; m.lathe(PM.BRASS, [[0, -.23 * s], [r * .12, -.2 * s], [r * .2, -.165 * s]], 8, { x, y, z });
}
function ladder(m) {                                        // looks towards the water (+z)
  for (const s of [-1, 1]) m.tube(PM.STEEL, [[.25 * s, .03, -.42], [.25 * s, .42, -.44], [.25 * s, .72, -.36], [.25 * s, .86, -.16], [.25 * s, .80, .05], [.25 * s, .55, .14], [.25 * s, .1, .15], [.25 * s, -.95, .13]], .021, 8); for (const y of [-.28, -.55, -.82]) m.box(PM.STEEL, -.25, y - .015, .1, .25, y + .015, .19, 'lrtbkf');
}
function bollard(m) { m.tube(PM.BLACK, [[0, 0, 0], [0, .5, 0]], .035, 8); m.lathe(PM.LANTERN, [[.045, .5], [.05, .6]], 10); m.lathe(PM.BLACK, [[.062, .6], [.062, .625], [0, .635]], 10); }
// a small car, nose towards +z
function car(m, tint = .5, truck = false) { m.tint = tint; const W = truck ? 1.15 : .86, P = truck ? [[-3.6, .7], [3.4, .7], [3.4, 1.5], [3.3, 2.6], [2.2, 2.7], [2.15, 1.3], [2.0, 1.3], [2.0, 3.1], [-3.6, 3.1]] : [[-2.05, .28], [2.05, .28], [2.12, .55], [1.95, .78], [1.05, .92], [.42, 1.38], [-1.05, 1.42], [-1.75, .98], [-2.1, .9]];
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], gl = !truck && (i === 4 || i === 6), w1 = a[1] > 1.2 && !truck ? W * .82 : W, w2 = b[1] > 1.2 && !truck ? W * .82 : W; m.quad(gl ? PM.CARGLASS : PM.CAR, [-w1, a[1], a[0]], [w1, a[1], a[0]], [w2, b[1], b[0]], [-w2, b[1], b[0]].map(v => v)); }
  for (const s of [-1, 1]) { const at = q => [s * (q[1] > 1.2 && !truck ? W * .82 : W), q[1], q[0]], n = V.norm([s, .1, 0]); const vs = P.map(q => ({ p: at(q), n, c: [0, 0], u: [q[0], q[1]] })), ts = []; const tri = truck ? [[0, 1, 2], [0, 2, 6], [2, 3, 5], [3, 4, 5], [2, 5, 6], [0, 6, 7], [0, 7, 8]] : [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 7], [0, 7, 8], [4, 5, 6], [4, 6, 7]]; for (const t of tri) s > 0 ? ts.push(t[0], t[2], t[1]) : ts.push(...t); m.patch(PM.CAR, vs, ts);
    if (!truck) { const g = [[1.0, .93], [.42, 1.32], [-1.0, 1.35], [-1.6, .98]].map(q => ({ p: [s * (q[1] > 1.2 ? W * .83 + .012 : W + .006), q[1], q[0]], n, c: [0, 0], u: [0, 0] })); m.patch(PM.CARGLASS, g, s > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]); }
    for (const z of truck ? [-2.6, -1.5, 2.5] : [-1.3, 1.3]) { const r = truck ? .48 : .32, vs2 = [{ p: [s * (W + .02), r, z], n: [s, 0, 0], c: [0, 0], u: [0, 0] }], t2 = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * 6.2832; vs2.push({ p: [s * (W + .02), r + Math.sin(a) * r, z + Math.cos(a) * r], n: [s, 0, 0], c: [0, 0], u: [0, 0] }); if (i) s > 0 ? t2.push(0, i + 1, i) : t2.push(0, i, i + 1); } m.patch(PM.BLACK, vs2, t2); } } m.tint = .5; }
function palm(m, k) {
  const h = 1.75 + rnd(k * 5.3) * .5, lean = (rnd(k * 2.2) - .5) * .22, la = rnd(k) * 6.28, at = t => [Math.cos(la) * lean * t * t, .24 + h * t, Math.sin(la) * lean * t * t]; m.sway = 0;
  { const vs0 = m.ext.length; m.tube(PM.TRUNK, [0, .25, .5, .75, 1].map(at), t => .052 - .018 * t, 8); for (let i = vs0; i < m.ext.length; i += 2) m.ext[i] = Math.max(0, (m.pos[i / 2 * 3 + 1] - .3) / 3.2) ** 2 * .5; }
  const top = at(1), N = 9; for (let f = 0; f < N; f++) { const a = f / N * 6.28318 + rnd(k * 9 + f) * .5, up = f % 3 === 0 ? 1.15 : f % 3 === 1 ? .72 : .38, L = .95 + rnd(k * 7 + f) * .3, R = t => { const e = up * (1 - t) - t * 1.05; return e; }; let p = top.slice(), pts = [p], ang = up; const seg = 9; for (let i = 0; i < seg; i++) { ang -= (.16 + .035 * i) * (1.15 - up * .3); p = V.add(p, [Math.cos(a) * Math.cos(ang) * L / seg, Math.sin(ang) * L / seg, Math.sin(a) * Math.cos(ang) * L / seg]); pts.push(p); }
    m.sway = .35 + .1 * (f % 3); m.tint = rnd(k * 3 + f); m.tube(PM.TRUNK, pts.filter((_, i) => i % 2 === 0 || i === seg), t => .011 * (1 - t * .8), 4);
    const side = [-Math.sin(a), 0, Math.cos(a)], n = 17; for (let i = 0; i < n; i++) { const t = .16 + i / (n - 1) * .84, q = t * seg, i0 = Math.min(seg - 1, Math.floor(q)), b = V.mix(pts[i0], pts[i0 + 1], q - i0), dir = V.norm(V.sub(pts[i0 + 1], pts[i0])), ll = .36 * Math.sin(Math.PI * (.16 + t * .74)) ** .8 + .04; for (const s of [-1, 1]) { const out = V.norm(V.add(V.add(V.mul(side, s), V.mul(dir, .75)), [0, .32, 0])), tip = V.add(V.add(b, V.mul(out, ll)), [0, -ll * .34, 0]), mid = V.add(b, V.mul(out, ll * .5)), w = V.mul(dir, .021), nn = V.norm(V.cross(V.sub(tip, b), dir)), nu = nn[1] < 0 ? V.mul(nn, -1) : nn; m.sway = .4 + .35 * t; m.patch(PM.PALM, [{ p: V.sub(b, V.mul(w, .4)), n: nu, c: [0, 0], u: [0, 0] }, { p: V.add(mid, w), n: nu, c: [0, 0], u: [1, .5] }, { p: tip, n: nu, c: [0, 0], u: [.5, 1], sway: .75 + .3 * t }, { p: V.sub(mid, w), n: nu, c: [0, 0], u: [0, .5] }], [0, 1, 2, 0, 2, 3]); } } }
  m.sway = 0; m.tint = .5;
}
// a cloud of leaf cards on lumps; used for the planter bushes and for trees
function foliage(m, mat, lumps, n, size, seed, o = {}) {
  const tot = lumps.reduce((a, l) => a + l[3] ** 2, 0); let c = 0; const cy = lumps.reduce((a, l) => a + l[1], 0) / lumps.length, cx = lumps.reduce((a, l) => a + l[0], 0) / lumps.length, cz = lumps.reduce((a, l) => a + l[2], 0) / lumps.length; const y0 = Math.min(...lumps.map(l => l[1] - l[3])), y1 = Math.max(...lumps.map(l => l[1] + l[3]));
  for (const l of lumps) { const q = Math.round(n * l[3] ** 2 / tot); for (let i = 0; i < q; i++) { const k = seed + c++ * 1.37, u = 1 - 2 * (i + .5) / q, a = i * 2.39996 + seed, r = Math.sqrt(1 - u * u); let d = [Math.cos(a) * r, u, Math.sin(a) * r]; if (d[1] < -.55) d[1] *= -.4; d = V.norm(d); const j = .74 + rnd(k) * .32, p = [l[0] + d[0] * l[3] * j, l[1] + d[1] * l[3] * j * (o.flat || .86), l[2] + d[2] * l[3] * j], g = V.norm(V.add(V.mul(V.norm(V.sub(p, [cx, cy - .5 * (y1 - y0) * .3, cz])), .55), V.mul(d, .6)));
      const s = size * (.7 + rnd(k + 5) * .6), f = V.norm(V.add(d, [(rnd(k + 1) - .5) * 1.1, (rnd(k + 2) - .5) * 1.1, (rnd(k + 3) - .5) * 1.1])), x = V.norm(V.cross(Math.abs(f[1]) > .9 ? [1, 0, 0] : [0, 1, 0], f)), y = V.cross(f, x), rot = rnd(k + 4) * 6.28, ca = Math.cos(rot) * s / 2, sa = Math.sin(rot) * s / 2, X = V.add(V.mul(x, ca), V.mul(y, sa)), Y = V.add(V.mul(x, -sa), V.mul(y, ca)), hh = (p[1] - y0) / (y1 - y0), cell = Math.floor(rnd(k + 6) * 4), ux = (cell % 2) * .5, uy = Math.floor(cell / 2) * .5;
      const depth = .35 + .65 * Math.min(1, Math.max(0, hh * 1.15)), w = (o.sway ?? .2) * (.3 + hh); m.tint = Math.min(1, Math.max(0, depth * .8 + rnd(k + 7) * .2)); if (o.occ) { const e = o.occ; m.patch(mat, [[-e, 0], [0, -e], [e, 0], [0, e]].map(([a, b]) => ({ p: V.add(p, V.add(V.mul(X, a), V.mul(Y, b))), n: f, c: [0, 0], u: [0, 0], sway: 0 })), [0, 1, 2, 0, 2, 3]); }
      else m.patch(mat, [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]].map(([a, b, s, t]) => ({ p: V.add(p, V.add(V.mul(X, a), V.mul(Y, b))), n: V.norm(V.add(g, V.mul(V.add(V.mul(X, a), V.mul(Y, b)), .35 / s0(size)))), c: [0, 0], u: [ux + s * .5, uy + t * .5], sway: w })), [0, 1, 2, 0, 2, 3]); } }
  m.tint = .5;
}
const s0 = s => Math.max(.4, s);
const bushLumps = k => [[0, .56, 0, .42], ...[0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * 6.28 + rnd(k) * 3; return [Math.cos(a) * .36, .46 + rnd(k * 3 + i) * .12, Math.sin(a) * .36, .33]; })];
// ---- one tree; crowns are lumps on a short trunk. kind 0 = broad, 1 = tall
const treeLumps = kind => kind === 1 ? [[0, 5.0, 0, 1.25], [.5, 3.9, .3, 1.35], [-.5, 3.7, -.4, 1.35], [.1, 2.9, .5, 1.25], [0, 6.1, 0, .85]] : [[0, 4.3, 0, 1.55], [1.25, 3.5, .3, 1.35], [-1.15, 3.6, .5, 1.35], [.2, 3.4, -1.2, 1.35], [-.1, 3.2, 1.25, 1.25], [.7, 4.6, -.5, 1.1]];
function tree(kind, n = 210, occ = 0) { const m = new Solid(); if (!occ) for (const [a, b] of [[[0, 0, 0], [.06, 2.6, .03]], [[.05, 2.0, .02], [.75, 3.5, .25]], [[.05, 2.0, .02], [-.7, 3.5, .3]], [[.04, 2.3, .02], [.1, 3.7, -.8]]]) m.tube(PM.TRUNK, [a, V.mix(a, b, .5), b], t => (a[1] < .1 ? .17 : .09) * (1 - t * .5), 5); foliage(m, PM.TREE, treeLumps(kind), n, n > 160 ? 1.12 : n > 80 ? 1.45 : 2.1, kind * 40 + 3, { sway: .25, occ }); return m; }
function buildProps({ occ = false } = {}) {
  const m = new Solid(); BLOCKS.forEach((b, bi) => { const put = (x, z, yaw, f, y = .15) => { const p = inBlock(b, x, y, z); m.at(p[0], p[1], p[2], b.yaw + yaw); f(m); m.reset(); };
    for (const s of [-1, 1]) { const c = s * 2.2 + (rnd(bi * 7 + s) - .5) * .5, j = rnd(bi * 3 + s * 5); put(c, 3.62, j, table); put(c - .74, 3.5, 1.05 + j * .3, chair); put(c + .74, 3.5, -1.05 - j * .3, chair); put(s * 2.2, 3.62, 0, q => pendant(q, 3.34 - .15, 2.30 - .15)); } put(0, 4.35, 0, wallLamp, .28); });
  LOUNGERS.forEach(l => { m.at(l.x, 0, l.z, l.yaw); lounger(m); m.reset(); }); LADDERS.forEach(l => { m.at(l.x, 0, l.z, l.yaw); ladder(m); m.reset(); });
  m.at(PAV.x, 0, PAV.z, PAV.yaw); PAV_LAMPS.forEach(([x, y, z], k) => lantern(m, x, y, z, k)); for (const z of [-1.35, -.45, .45, 1.35]) { m.lathe(PM.WICKER, [[.17, .74], [.185, .76], [.185, .8], [0, .81]], 14, { y: .16, x: -.45, z }); m.tube(PM.BLACK, [[-.45, .18, z], [-.45, .9, z]], .02, 6); m.lathe(PM.BLACK, [[.19, .165], [.19, .18], [.03, .2]], 14, { x: -.45, z }); } m.at(...inBlock(PAV, 1.7, .16, .1), PAV.yaw); table(m); m.at(...inBlock(PAV, 1.7, .16, .86), PAV.yaw + Math.PI); chair(m); m.at(...inBlock(PAV, 1.7, .16, -.66), PAV.yaw); chair(m); m.reset();
  BOLLARDS.forEach(([x, z]) => { m.at(x, 0, z); bollard(m); m.reset(); }); PARKED.forEach(q => { m.at(q.x, 0, q.z, q.yaw); car(m, rnd(q.c * 7.7)); m.reset(); });
  PLANTERS.forEach(([x, z], k) => { m.at(x, 0, z, rnd(k * 4) * 6.28); palm(m, k + 1); foliage(m, PM.BUSH, bushLumps(k), 150, .30, k * 31 + 7, { sway: .06, occ: occ ? .62 : 0, flat: .8 }); m.reset(); });
  return m;
}
// solid stand-ins for the trees around the ring, only for shadows
function treeOccluders(R = 75) { const out = new Solid(), T = [tree(0, 130, .78), tree(1, 130, .78)]; for (const t of TREES) { if (Math.hypot(t.x, t.z) > R) continue; const g = T[t.k || 0], c = Math.cos(t.r), s = Math.sin(t.r), b = out.pos.length / 3; for (let i = 0; i < g.pos.length; i += 3) { const x = g.pos[i], y = g.pos[i + 1], z = g.pos[i + 2]; out.pos.push(t.x + (x * c + z * s) * t.s, y * t.s, t.z + (-x * s + z * c) * t.s); out.nor.push(0, 1, 0); out.mat.push(PM.TREE); } for (const i of g.idx) out.idx.push(b + i); } return out; }

return{PM,PALB,Solid,car,foliage,bushLumps,treeLumps,tree,buildProps,treeOccluders};})();
const $world_sky=(()=>{// One sky for everything: the light calculator, the visible sky, the reflections. t: 0 day, 1 golden hour, 2 night (blue hour), 3 deep night.
const n3 = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
const SUNS = [
  { d: n3([-.46, .64, .62]), c: [1.32, 1.20, 1.02], r: .012 },          // day: south-west, fairly high
  { d: n3([-.93, .272, .35]), c: [1.62, .86, .345], r: .02 },            // golden hour: low in the west, behind the pavilion
  { d: n3([.42, .74, -.52]), c: [.020, .027, .046], r: .02 },           // the moon
];
const SKY_GLSL = /* glsl */`
const vec3 SUN0=vec3(${SUNS[0].d.map(x => x.toFixed(5)).join(',')}),SUN1=vec3(${SUNS[1].d.map(x => x.toFixed(5)).join(',')}),SUN2=vec3(${SUNS[2].d.map(x => x.toFixed(5)).join(',')});
vec3 skyDay(vec3 d){ float y=max(d.y,0.); vec3 c=mix(vec3(.46,.70,.95),vec3(.030,.165,.56),pow(clamp(y*1.35,0.,1.),.50)); float s=max(dot(d,SUN0),0.); c+=vec3(.55,.50,.40)*pow(s,24.)*.55+vec3(.2,.2,.18)*pow(s,5.)*.35; c=mix(c,vec3(.80,.88,.95),exp(-y*15.)*.55); return c*.92; }
vec3 skyGold(vec3 d){ float y=max(d.y,0.),s=dot(d,SUN1),f=pow(clamp(s*.5+.5,0.,1.),2.2); vec3 hz=mix(vec3(.62,.44,.44),vec3(1.55,.74,.27),f),md=mix(vec3(.37,.34,.45),vec3(.86,.55,.40),f*.9),zn=vec3(.105,.175,.375); vec3 c=mix(hz,md,smoothstep(0.,.26,y)); c=mix(c,zn,smoothstep(.10,.86,y)); float q=max(s,0.); c+=vec3(1.5,.62,.18)*pow(q,60.)*.8+vec3(1.,.42,.14)*pow(q,9.)*.38; return c*.95; }
vec3 skyDusk(vec3 d){ float y=max(d.y,0.); vec2 h=normalize(d.xz+1e-5); float pk=pow(clamp(dot(h,vec2(.80,-.60))*.5+.5,0.,1.),8.),ws=pow(clamp(dot(h,vec2(-.94,.33))*.5+.5,0.,1.),3.); vec3 hz=vec3(.060,.082,.122)+pk*vec3(.215,.056,.052)+ws*vec3(.46,.155,.030),md=vec3(.043,.062,.096)+pk*vec3(.060,.022,.030)+ws*vec3(.085,.040,.040),zn=vec3(.021,.034,.058); vec3 c=mix(hz,md,smoothstep(.0,.24,y)); c=mix(c,zn,smoothstep(.10,.72,y)); return c; }
vec3 skyDeep(vec3 d){ float y=max(d.y,0.); return mix(vec3(.040,.040,.090),vec3(.0045,.0085,.028),pow(clamp(y*1.2,0.,1.),.5)); }
vec3 skyAt(vec3 d,float t){ if(t<=0.) return skyDay(d); if(t<1.) return mix(skyDay(d),skyGold(d),t); if(t<2.) return mix(skyGold(d),skyDusk(d),t-1.); return mix(skyDusk(d),skyDeep(d),min(t-2.,1.)); }
`;

return{SUNS,SKY_GLSL};})();
const $world_glsl=(()=>{// Shader pieces shared by everything in the scene.
const { SKY_GLSL }=$world_sky;const { POOL, PAV }=$world_layout;
const f = x => { const s = String(+x.toFixed(5)); return /[.e]/.test(s) ? s : s + '.'; };
const HEAD = /* glsl */`precision highp float;precision highp int;precision highp sampler2D;
uniform float uTime,uTod,uPass,uGlow,uHazeD,uWind;uniform vec3 uW,uEye,uSun,uSunC,uSkyUp,uHazeA,uHazeB,uGround;uniform vec2 uRes;
#define S(a,b,x) smoothstep(a,b,x)
const float WY=${f(POOL.y)},PA=${f(POOL.a)},PB=${f(POOL.b)},TC=${f(Math.cos(POOL.tilt))},TS=${f(Math.sin(POOL.tilt))};const vec2 PAVC=vec2(${f(PAV.x)},${f(PAV.z)});
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float lum(vec3 c){return dot(c,vec3(.3,.55,.15));}
vec2 toPool(vec2 p){return vec2(p.x*TC+p.y*TS,-p.x*TS+p.y*TC);}
vec3 hazeCol(vec3 v){vec2 h=normalize(v.xz+1e-5),s=normalize(uSun.xz+1e-5);float k=dot(h,s)*.5+.5;return mix(uHazeA,uHazeB,k*k);}
vec3 haze(vec3 c,vec3 p){vec3 v=p-uEye;float d=length(v);v/=d;float f=1.-exp(-pow(d*uHazeD,1.35));return mix(c,hazeCol(v),f*(1.-.35*S(0.,260.,p.y)));}
`;
const NOISE = /* glsl */`uniform sampler2D uNoise;vec4 nz(vec2 p,float lod){return textureLod(uNoise,p,lod);}
float ln(float x,float w,float f){float d=abs(fract(x-.5)-.5);return mix(clamp((w+f*.5-d)/max(f,1e-5),0.,1.),min(1.,2.*w),S(.35,1.1,f));}
`;
const RIPPLE = /* glsl */`uniform sampler2D uRip;uniform vec4 uDrops[8];
vec2 slope(vec2 p,float t){vec2 a=texture(uRip,p*.115+vec2(.013,.009)*t).rg-.5,b=texture(uRip,p.yx*.071-vec2(.008,.011)*t).gr-.5,c=texture(uRip,p*.33+vec2(-.021,.017)*t).rg-.5;vec2 s=a*1.1+b*1.2+c*.42;
 for(int i=0;i<8;i++){float age=uDrops[i].z;if(age<=0.||age>4.)continue;vec2 v=p-uDrops[i].xy;float d=length(v)+1e-4,r=age*1.25,k=d-r;float a2=exp(-k*k*9.)*exp(-age*1.15)*uDrops[i].w/(1.+d*.6);s+=v/d*cos(k*15.)*a2*2.6;}return s;}
float caustic(vec2 p,float t){vec2 w=(texture(uRip,p*.05+t*.004).rg-.5)*.10;float a=texture(uRip,p*.205+w+vec2(.017,.012)*t).b,b=texture(uRip,p*.185-w+vec2(-.014,.019)*t+.37).b;return min(a,b)*1.55+a*b*.8;}
`;

const OUT = 'layout(location=0) out vec4 o;\n';

return{HEAD,NOISE,RIPPLE,OUT,SKY_GLSL};})();
const $world_surfaces=(()=>{// How every surface of the resort looks: stone, tiles, roof sheets, plaster, curtains, fields.
const { HEAD, NOISE, RIPPLE, OUT }=$world_glsl;
const STATIC_V = /* glsl */`${HEAD}
in vec3 position,normal;in vec2 uv,lm;in float mat;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 vP,vN;out vec2 vU,vL;flat out int vM;
void main(){vP=position;vN=normal;vU=uv;vL=lm;vM=int(mat+.5);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`;
const FRAG = /* glsl */`${HEAD}${NOISE}${RIPPLE}${OUT}
in vec3 vP,vN;in vec2 vU,vL;flat in int vM;uniform sampler2D uL0,uL1,uL2,uMirror;uniform vec4 uHero;uniform float uDoor,uPolish,uUnder,uFest,uFar;
vec3 light(){vec3 l=vec3(0);if(uW.x>.001)l+=texture(uL0,vL).rgb*2.*uW.x;if(uW.y>.001)l+=texture(uL1,vL).rgb*2.*uW.y;if(uW.z>.001)l+=texture(uL2,vL).rgb*3.*uW.z;return l;}
vec3 gT,gB;vec2 gF;float gLod;
void frame(){vec3 a=dFdx(vP),b=dFdy(vP);vec2 u=dFdx(vU),v=dFdy(vU);float d=u.x*v.y-u.y*v.x,s=d<0.?-1.:1.;gT=normalize((a*v.y-b*u.y)*s+1e-9);gB=normalize((b*u.x-a*v.x)*s+1e-9);gF=abs(u)+abs(v);gLod=log2(max(1e-6,max(length(u),length(v)))*256.);}
float relief(vec2 g,vec3 n,float sun){float k=dot(n,uSun);return mix(1.,clamp(1.+(g.x*dot(gT,uSun)+g.y*dot(gB,uSun))/max(k,.22),.35,1.75),sun);}
vec3 mirror(vec2 off,float lod){return textureLod(uMirror,gl_FragCoord.xy/uRes+off,lod).rgb;}
`;
const GROUND = /* glsl */`
vec3 fields(vec2 q,float lod){vec2 p=vec2(q.x*.992+q.y*.126,-q.x*.126+q.y*.992);float c=floor(p.x/88.),h0=h21(vec2(c,3.7)),H=62.+h0*56.;float yy=p.y+h0*70.;vec2 id=vec2(c,floor(yy/H)),f=vec2(fract(p.x/88.)*88.,fract(yy/H)*H);float h=h21(id+.5),g=h21(id+9.1),fw=length(vec2(dFdx(p.x),dFdy(p.x)))+length(vec2(dFdx(p.y),dFdy(p.y)));
 vec3 a=h<.22?vec3(.50,.40,.035):h<.47?vec3(.115,.19,.040):h<.60?vec3(.055,.115,.026):h<.84?vec3(.315,.235,.135):vec3(.235,.205,.105);float along=g<.5?p.x:p.y;float grow=h<.6?1.:.75;a*=1.-.20*grow*(ln(along/1.1,.23,fw/1.1)-.46);a*=1.+.10*(ln(along/7.4,.25,fw/7.4)-.5);
 float n=nz(q*.0117,lod-6.).r,m=nz(q*.0031+.3,max(0.,lod-8.)).r;a*=.72+.42*n+.18*m;float e=min(min(f.x,88.-f.x),min(f.y,H-f.y));a=mix(vec3(.085,.12,.035),a,S(.6,1.5+fw,e));return a;}
vec3 grass(vec2 p,float lod){float n=nz(p*.021,lod-5.5).r,m=nz(p*.23,lod-2.).g,b=nz(p*1.9,lod+1.).a;return mix(vec3(.060,.120,.022),vec3(.125,.180,.042),n)*(.72+.38*m)*(.75+.5*b);}
void main(){frame();vec3 n=normalize(vN),L=light(),v=normalize(uEye-vP);vec2 p=vP.xz;float r=length(vP-uEye),sun=S(.12,.55,lum(L)/max(lum(uSunC),.05))*uW.x+S(.10,.5,lum(L)/max(lum(uSunC),.05))*uW.y;float lod=log2(max(1e-6,length(vec2(length(dFdx(p)),length(dFdy(p)))))*256.);vec3 a=vec3(.4);float gloss=0.,rough=3.;
 float cs=1.-uW.x*.38*S(.50,.68,nz(p*.0021+vec2(uTime*.0011,uTime*.0006),0.).r)*S(16.,60.,length(p));L*=cs;
 if(vM==4||vM==9||vM==24||vM==15||vM==23||vM==25){ // stone
  vec2 q=toPool(p);
  if(vM==4){vec2 s=q/.74;s.x+=.5*mod(floor(s.y),2.);vec2 id=floor(s);float h=h21(id),h2=h21(id+7.7);vec2 fs=fwidth(q)/.74;float j=max(ln(s.x,.006,fs.x),ln(s.y,.006,fs.y));a=mix(vec3(.350,.350,.298),vec3(.425,.415,.350),h);a=mix(a,vec3(.44,.385,.295),step(.80,h2)*.55);a=mix(a,vec3(.300,.335,.310),step(h2,.16)*.5);float m=nz(p*.31+h*3.,lod-1.5).r,g=nz(p*1.7,lod+.8).g;a*=.80+.30*m+.14*g;a*=1.-.48*j;
   float th=atan(q.y/PB,q.x/PA)/6.2831853*16.;float fth=min(fwidth(th),fwidth(fract(th+.5)));float rr=length(q/vec2(PA,PB));float w=.026/(length(q)*.3927);a*=1.-.55*ln(th,w,fth);float ring=(rr-1.42)*9.;a*=1.-.42*(1.-S(.02,.02+fwidth(ring)*1.5,abs(ring)));gloss=.55;rough=2.2+m*1.6;a*=1.-.16*S(1.18,1.0,rr);}
  else if(vM==9){float th=atan(q.y,q.x)*22.;float fth=min(fwidth(th),fwidth(fract(th+.5)));a=vec3(.52,.50,.44)*(.86+.26*nz(p*.5,lod-1.).r)*(1.-.35*ln(th,.012,fth));gloss=.5;rough=2.;}
  else if(vM==24){vec2 s=vU/.72;vec2 id=floor(s);vec2 fs=gF/.72;float j=max(ln(s.x,.005,fs.x),ln(s.y,.005,fs.y));a=mix(vec3(.30,.335,.29),vec3(.36,.385,.335),h21(id+floor(vP.xz*.1)))*(.86+.24*nz(p*.4,lod-1.).r)*(1.-.4*j);gloss=.8;rough=1.6;}
  else if(vM==25){float s=vU.x/.62;float h=h21(vec2(floor(s),2.));a=mix(vec3(.17,.18,.18),vec3(.27,.28,.26),h)*(.72+.5*nz(vU*.7+h,gLod-1.).g)*(1.-.5*ln(s,.012,gF.x/.62));}
  else if(vM==15){a=vec3(.42,.405,.365)*(.80+.34*nz(p*.12,lod-3.).r+.1*nz(p*1.3,lod).g);float th=atan(q.y/28.,q.x/34.6)*24.;float fth=min(fwidth(th),fwidth(fract(th+.5)));a*=1.-.3*ln(th,.014,fth);gloss=.2;}
  else a=vec3(.46,.45,.42)*(.74+.42*nz(p*.05,lod-4.).r+.1*nz(p*.6,lod-1.).g);}
 else if(vM==7){float b=nz(p*3.1,lod+1.7).a,c=nz(p*7.,lod+2.8).g;a=mix(vec3(.026,.105,.012),vec3(.075,.235,.028),b*.6+c*.4);}
 else if(vM==6)a=grass(p,lod)*1.02;
 else if(vM==17){a=vec3(.20,.135,.08)*(.6+.8*nz(p*.9,lod).g);}
 else if(vM==18||vM==19){vec2 q=p;float w=nz(q*.009,lod-6.).r-.5;float east=S(44.,47.,q.x+w*7.),south=S(41.,44.,q.y+w*7.),north=S(-80.,-84.,q.y+w*7.),west=S(-43.,-46.,q.x+w*7.);float out1=max(max(east,south),max(north,west)),yard=S(33.6,34.8,q.x)*S(56.,53.5,q.x+w*4.)*S(-25.,-22.,q.y)*S(25.,21.,q.y),k=out1*(1.-yard),fq=fwidth(q.x);vec3 g=vec3(0);
  if(k<.999){g=grass(q,lod);float belt=max(S(-29.,-32.,q.y)*S(-43.,-39.,q.y),S(28.5,32.,q.y)*S(43.,39.,q.y))*S(47.,42.,abs(q.x));g=mix(g,vec3(.115,.095,.05)*(.6+.7*nz(q*.4,lod-1.).g),belt*.62*(.5+.7*nz(q*.06,lod-4.).r));float mow=q.y<-42.?ln((q.x*.96+q.y*.28)/5.2,.25,fq/5.2):.5;g*=.90+.20*mow;if(q.y<-42.)g*=1.08;g=mix(g,vec3(.36,.30,.205)*(.7+.5*nz(q*.05,lod-4.).r),yard);}
  a=out1>.001?mix(g,fields(q,lod),k):g;a=mix(a,mix(vec3(lum(a)),a,.62)*vec3(.40,.47,.62),uW.z*S(30.,60.,length(q)));}
 else if(vM==16){float x=vU.x,y=vU.y;a=vec3(.062,.062,.066)*(.75+.5*nz(vec2(x*.4,y*.012),lod-4.).r);float fx=gF.x;float e=max(1.-S(.08,.08+fx,abs(x-.7)),1.-S(.08,.08+fx,abs(x-10.3)));float d=max(1.-S(.07,.07+fx,abs(x-3.95)),1.-S(.07,.07+fx,abs(x-7.1)))*step(fract(y/9.),.34);a=mix(a,vec3(.62),max(e,d*.9)*clamp(.16/max(fx,.05),.25,1.));}
 else if(vM==26){a=vec3(.40,.375,.33)*(.70+.42*nz(p*.03,lod-5.).r+.16*nz(p*.45,lod-1.).g);float bay=S(-100.6,-101.,p.x)*S(-107.2,-106.8,p.x)+S(-107.6,-108.,p.x)*S(-114.,-113.6,p.x);a=mix(a,vec3(.7),.7*bay*ln(p.y/2.7,.022,fwidth(p.y)/2.7));}
 vec3 c=a*L;
 if(gloss>0.&&uPass<.5&&uFar<.5){float nv=max(dot(n,v),0.),F=(.03+.62*pow(1.-nv,4.2))*gloss*uPolish;vec3 m=mirror((nz(p*.21,0.).rg-.5)*.012,rough);c=mix(c,m,clamp(F,0.,.6));}
 o=vec4(haze(c,vP),1.);}`;
const BUILD = /* glsl */`
void main(){frame();vec3 n=normalize(vN),L=light(),v=normalize(uEye-vP);float ls=lum(L)/max(lum(uSunC)*max(dot(n,uSun),.15),.03),sun=S(.35,.8,ls)*(uW.x+uW.y);vec3 a=vec3(.8),em=vec3(0);float gl=0.;vec2 u=vU;
 if(vM==0){float g=nz(u*.11+vP.xz*.03,gLod-3.).r,k=nz(u*.9,gLod).g;a=vec3(.800,.782,.745)*(.93+.09*g+.03*k);float low=vP.y<3.?S(.75,.12,vP.y):0.;a*=1.-low*(.10+.22*nz(vec2(u.x*.35,.2),gLod-1.5).r)*.8;}
 else if(vM==1){L*=1.+1.5*uW.z*(1.-.72*S(2.,2.2,uTod));float x=u.x/.205,y=u.y/.345;float fx=gF.x/.205,fy=gF.y/.345,ax=1.-S(.20,.62,fx),ay=1.-S(.16,.55,fy);float wv=sin(x*6.2831853),y2=y+.10*cos(x*6.2831853)*ax;float st=fract(y2);vec2 g=vec2(-cos(x*6.2831853)*.52*ax,(.16-.95*S(.12,.0,st))*ay*.55);float id=h21(vec2(floor(u.x/1.05),floor(vP.x*.02+vP.z*.03)));vec2 bl=floor((vP.xz+200.)/7.);
  a=mix(vec3(.475,.050,.075),vec3(.545,.072,.092),id*.7);float dust=nz(u*.07+vP.xz*.021,gLod-3.).r;a=mix(a,vec3(.50,.17,.125),.34*S(.42,.8,dust));a*=1.+.06*wv*ax;a*=1.-.30*S(.13,.02,st)*ay;a*=1.-.15*ln(u.x/1.05,.012,gF.x/1.05);L*=relief(g,n,sun*.95);float sp=pow(max(dot(reflect(-v,n),uSun),0.),22.);em+=uSunC*sp*.10*sun*(.6+.4*wv*ax);gl=.02;}
 else if(vM==2){L*=1.+.7*uW.z*(1.-.6*S(2.,2.2,uTod));float y=u.y-3.28;float x=u.x/.21,ax=1.-S(.25,.75,gF.x/.21);a=vec3(.56,.030,.048);if(y<.21&&u.y<3.8&&u.y>3.2){float sc=.030*(.5+.5*cos(x*6.2831853));if(y<sc*ax&&uPass<.5)discard;a*=.84+.22*sin(x*6.2831853)*ax;L*=relief(vec2(-cos(x*6.2831853)*.6*ax,0.),n,sun);a*=1.-.5*S(.018,.0,abs(y-.205));}else a*=1.06;}
 else if(vM==3){float y=(abs(n.y)>.5?u.y:u.x)/.115;float id=floor(y);float k=h21(vec2(id,4.));a=mix(vec3(.100,.052,.034),vec3(.155,.084,.055),k)*(.72+.55*nz(vec2(u.x*.10+k*7.,y*.13),gLod-2.).g)*(1.-.6*ln(y,.055,(abs(n.y)>.5?gF.y:gF.x)/.115));if(length(vP.xz-PAVC)<5.2){float q=caustic(vP.xz*1.1,uTime*1.3);em+=uSunC*a*q*.24*uW.y+vec3(.1,.35,.6)*a*q*.5*uW.z*uGlow;}}
 else if((vM==5||vM==10)&&uDoor>1.5&&length(vP.xz-uHero.xy)<5.2&&(vP.x-uHero.x)*uHero.z-(vP.z-uHero.y)*uHero.w>.3)discard;
 else if(vM==5)a=vec3(.055,.060,.070)*(.7+.7*nz(u*1.3,gLod+.4).g);
 else if(vM==10){a=vec3(.80,.81,.82);gl=.05;}
 else if(vM==11){vec2 d=vP.xz-uHero.xy;vec2 lp=vec2(d.x*uHero.z-d.y*uHero.w,d.x*uHero.w+d.y*uHero.z);bool hero=abs(lp.y-2.65)<.1&&lp.x>.4&&lp.x<4.;if(hero&&uDoor>1.5)discard;float id=h21(floor(vP.xz*.31));float x=u.x*3.4;float w=nz(vec2(x*.19+id,.1+u.y*.03),1.).r;float fo=sin((x+w*.55)*33.)*.5+sin((x-w*.3)*57.+id*9.)*.26+sin(x*17.+w*8.)*.34;float fd=1.-S(.3,.9,gF.x*3.4*33./3.14);fo*=fd;float open=0.;
  a=vec3(.86,.715,.49)*(.80+.20*fo)*(.93+.12*nz(vec2(x*2.,u.y*3.),gLod+2.).g);float gap=S(.010,.0,abs(u.x-.5-.004*sin(u.y*5.+id*9.)));a*=1.-.38*gap*(1.-uW.z*.8);float on=id>.10?1.:.22;float gr=.62+.62*exp(-pow((u.y-.70)*2.1,2.))*(.7+.5*exp(-pow((u.x-.5+(id-.5)*.5)*2.6,2.)));
  em+=vec3(1.,.385,.082)*.60*uW.z*on*gr*(.62+.38*fo)*(.92+.16*id);em+=vec3(1.,.42,.12)*.26*uW.y*on*gr*(.72+.28*fo);
  if(hero&&uDoor>0.){float half_=uDoor*.47,e=abs(u.x-.5);open=1.-S(half_-.03,half_+.004,e);float edge=S(half_+.20*uDoor,half_,e)*(1.-open);a*=1.-.35*edge;}
  vec3 r=reflect(-v,normalize(n+vec3((nz(u*vec2(1.7,.6),1.).r-.5)*.05,0.,0.)));float F=.045+.75*pow(1.-max(dot(n,v),0.),4.5);float az=atan(r.x,r.z);float sil=.085+.055*abs(fract(az*1.75)-.5)*2.;float sk=S(sil,sil+.012,r.y);vec3 rc=mix(uGround*.55,mix(hazeCol(r),uSkyUp,S(.0,.55,r.y)),sk);vec3 c=a*L*.86+em;c=mix(c,rc,F);if(open>0.){vec3 warm=mix(vec3(1.25,1.02,.70),vec3(1.0,.62,.28),uW.z)*(1.15+.5*(1.-length(u-.5)));c=mix(c,warm*1.25,open);}o=vec4(haze(c,vP),1.);return;}
 else if(vM==12){float y=u.y/.17,id=floor(y);float x=(u.x+.165*mod(id,2.))/.33;float k=h21(vec2(floor(x),id));a=vec3(.165,.165,.175)*(.66+.62*k)*(.8+.4*nz(u*2.1,gLod+1.).g);a*=1.-.55*ln(y,.05,gF.y/.17);a*=1.-.35*ln(x,.03,gF.x/.33);}
 else if(vM==13)a=vec3(.022);
 else if(vM==14){float x=u.x/.14;float k=h21(vec2(floor(x),9.));a=mix(vec3(.115,.050,.024),vec3(.205,.098,.046),k)*(.65+.7*nz(vec2(x*.17,u.y*.08+k),gLod-1.).g)*(1.-.5*ln(x,.03,gF.x/.14));gl=.03;}
 else if(vM==20||vM==23){float x=u.x/.28;a=(vM==20?vec3(.40,.43,.47):vec3(.52,.48,.40))*(.66+.55*nz(u*.018,gLod-5.).r+.1*nz(u*.3,gLod-1.).g);a*=1.-.16*ln(u.x/1.1,.02,gF.x/1.1);a*=1.-.10*(ln(x,.25,gF.x/.28)-.5);a*=1.-.22*ln(u.y/9.5,.006,gF.y/9.5);}
 else if(vM==21){float x=u.x/1.45;a=vec3(.05,.065,.08);float fr=max(ln(x,.022,gF.x/1.45),0.);vec3 r=reflect(-v,n);vec3 rc=mix(hazeCol(r)*.8,uSkyUp,S(.05,.6,r.y))*(.55+.45*S(.0,.1,r.y));a=mix(a,vec3(.5),fr);vec3 c=mix(a*L,rc,(.12+.6*pow(1.-max(dot(n,v),0.),3.))*(1.-fr));c+=vec3(1.,.70,.38)*uW.z*(1.-fr)*(.42+.55*nz(vec2(u.x*.05,.4),2.).r)*1.1;o=vec4(haze(c,vP),1.);return;}
 else if(vM==22){a=vec3(.56,.02,.03);em+=vec3(1.4,.10,.09)*uW.z;}
 else if(vM==28){float k=atan(vN.x,vN.z);a=vec3(.82,.82,.80);float back=n.y<0.?1.:0.;em+=uSunC*vec3(.8,.78,.7)*.20*back*(uW.x+uW.y);}
 else if(vM==25){a=vec3(.24,.25,.245)*(.7+.5*nz(u*.7,gLod).g);}
 else if(vM==9)a=vec3(.52,.50,.44);
 vec3 c=a*L+em;o=vec4(haze(c,vP),1.);}`;
const TILE = /* glsl */`uniform float uSwim;
void main(){vec3 n=normalize(vN),L=light();frame();bool wet=vP.y<WY+.002;float dep=max(WY-vP.y,0.);vec2 q=vU;if(abs(n.y)>.5)q=toPool(vP.xz);vec3 v=uEye-vP;float r=length(v);v/=r;vec2 sl=wet?slope(vP.xz+(uUnder>.5?vec2(0):v.xz/max(v.y,.25)*dep*.3),uTime):vec2(0);q+=sl*(uUnder>.5?0.:.30)*S(0.,.5,dep);
 float sz=.105;vec2 s=q/sz,id=floor(s),fs=gF/sz;float h=h21(id),h2=h21(floor(s/3.)+4.);float far=S(.3,1.2,max(fs.x,fs.y));float g=max(ln(s.x,.040,fs.x),ln(s.y,.040,fs.y));vec3 a=mix(vec3(.018,.115,.40),vec3(.040,.195,.56),mix(h,.5,far));a=mix(a,vec3(.03,.25,.56),(h2-.5)*.35*(1.-far));a=mix(a,vec3(.40,.55,.66),g*.50);
 if(vP.y>-.40&&vP.y<-.02&&abs(n.y)<.5&&length(vP.xz)>5.)a=mix(a,vec3(.62,.70,.76),.0);
 float ca=caustic(vP.xz+n.xz*vP.y*.6,uTime*1.35),sun=S(.18,.6,lum(L)/max(lum(uSunC),.05));vec3 add=vec3(0);if(wet){float m=S(0.,.35,dep);add+=uSunC*(ca*1.45-.30)*m*sun*(uW.x*.85+uW.y*.6)*max(.25,abs(n.y));add+=vec3(.12,.42,.62)*(ca-.12)*uW.z*.34*uGlow*m*clamp(lum(L)*7.,0.,1.4);if(uW.z>0.)L=mix(L,L*mix(.35,1.,uGlow)+vec3(.012,.045,.075)*uGlow,uW.z);}
 vec3 c=a*max(L+add,0.);
 if(wet&&uUnder<.5){float path=dep*(1.+.75/max(v.y,.22));c*=exp(-path*vec3(.62,.125,.040));c+=vec3(.006,.075,.140)*(1.-exp(-path*.42))*(lum(L)*1.1+.05);}
 if(uUnder>.5){float f=1.-exp(-r*.135);vec3 fog=mix(vec3(.010,.17,.34),vec3(.018,.27,.46),clamp(-v.y*.7+.5,0.,1.))*(uW.x*1.25+uW.y*.62+uW.z*.28);c*=exp(-r*vec3(.16,.035,.012));c=mix(c,fog,f);o=vec4(c,1.);return;}
 o=vec4(haze(c,vP),1.);}`;
const GROUND_F = FRAG + GROUND, BUILD_F = FRAG + BUILD, TILE_F = FRAG + TILE;
const GROUND_IDS = new Set([4, 6, 7, 9, 15, 16, 17, 18, 19, 23, 24, 25, 26]);

return{STATIC_V,GROUND_F,GROUND_IDS,BUILD_F,TILE_F};})();
const $world_living=(()=>{// Shaders for things that move or glow: water, sky, plants, furniture, lamps, clouds, traffic, lanterns.
const { HEAD, NOISE, RIPPLE, SKY_GLSL, OUT }=$world_glsl;
const MVP = 'uniform mat4 modelMatrix,viewMatrix,projectionMatrix;';
// ---------------------------------------------------------------- water
const WATER_V = `${HEAD}in vec3 position;${MVP}out vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`;
const WATER_F = `${HEAD}${RIPPLE}${SKY_GLSL}${OUT}in vec3 vP;uniform sampler2D uMirror;uniform float uUnder,uChop,uFar;
void main(){vec3 v=uEye-vP;float r=length(v);v/=r;float fade=1./(1.+r*.035);vec2 s=slope(vP.xz,uTime)*uChop*fade;
 if(uUnder>.5){vec3 n=normalize(vec3(s.x*.55,-1.,s.y*.55));vec3 t=refract(-v,n,1.33);float win=dot(t,t)>.01?1.:0.;vec3 sky=skyAt(normalize(vec3(t.x,abs(t.y)+.05,t.z)+1e-4),uTod);sky+=uSunC*pow(max(dot(normalize(t+1e-4),uSun),0.),40.)*3.;float F=win>.5?pow(1.-abs(dot(v,n)),3.):1.;vec3 deep=vec3(.012,.19,.36)*(uW.x*1.2+uW.y*.6+uW.z*.3);vec3 c=mix(sky*vec3(.62,.95,1.05),deep,clamp(F,0.,1.));float f=1.-exp(-r*.14);o=vec4(mix(c,deep*1.15,f),1.);return;}
 vec3 n=normalize(vec3(-s.x*.17,1.,-s.y*.17));float nv=max(dot(n,v),0.);float F=.022+.978*pow(1.-nv,5.);vec2 suv=gl_FragCoord.xy/uRes+vec2(n.x,n.z)*vec2(.34,.62)*(.35+.65*fade);vec3 m=uFar>.5?mix(hazeCol(reflect(-v,n)),uSkyUp,.7):textureLod(uMirror,clamp(suv,.002,.998),0.).rgb;
 vec3 rf=reflect(-v,n);float g=pow(max(dot(rf,uSun),0.),uW.y>.5?260.:900.);vec3 gl=uSunC*min(g*14.,9.)*(uW.x+uW.y)*S(.0,.12,uSun.y);vec3 c=m*F+gl*min(1.,F*6.+.12);float edge=length(toPool(vP.xz)/vec2(PA,PB));c+=vec3(.5,.6,.7)*(uW.x*.25+uW.y*.12+uW.z*.02)*S(.985,1.,edge)*.35;o=vec4(haze(c,vP)*1.,F);}`;
// ---------------------------------------------------------------- sky
const SKY_V = `${HEAD}in vec3 position;${MVP}uniform float uFlip;out vec3 vD;void main(){vD=position;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*vec3(position.x,position.y*uFlip,position.z),1.);gl_Position=vec4(q.xy,q.w*.999999,q.w);}`;
const SKY_F = `${HEAD}${NOISE}${SKY_GLSL}${OUT}in vec3 vD;uniform vec3 uMoon;uniform float uCirrus;
void main(){vec3 d=normalize(vD);vec3 c=skyAt(d,uTod);float y=max(d.y,0.);float s=dot(d,uSun);
 if(uW.x+uW.y>.01){float r=acos(clamp(s,-1.,1.));c+=uSunC*(S(.0125,.0095,r)*26.+exp(-r*26.)*1.9+exp(-r*7.)*.24)*(uW.x*.7+uW.y);}
 if(uTod>1.05){vec2 a=vec2(atan(d.z,d.x),asin(clamp(d.y,-1.,1.)))*vec2(cos(asin(clamp(d.y,-1.,1.))),1.);float nt=S(1.35,2.7,uTod)*.92+S(1.4,2.,uTod)*.08;vec3 st=vec3(0);for(int i=0;i<2;i++){float k=i==0?92.:170.;vec2 g=a*k+float(i)*17.3,id=floor(g);float h=h21(id);if(h>(i==0?.972:.955)){vec2 q=fract(g)-.5-.32*(vec2(h21(id+3.1),h21(id+8.7))-.5)*2.;float tw=.72+.28*sin(uTime*(1.4+3.*h21(id+5.))+h*90.);float m=exp(-dot(q,q)*(i==0?230.:150.))*tw*(i==0?1.05:.42)*(.25+1.75*pow(h21(id+2.),2.5));st+=m*mix(vec3(.72,.82,1.),vec3(1.,.86,.66),h21(id+6.));}}c+=st*nt*S(.02,.30,y);
  float mr=acos(clamp(dot(d,uMoon),-1.,1.));c+=vec3(.92,.93,.98)*S(.0225,.0205,mr)*.95*nt*(.82+.3*nz(d.xy*1.6,1.).r)+vec3(.35,.42,.62)*exp(-mr*11.)*.10*nt;}
 if(uCirrus>.0&&d.y>.012&&uPass<.5){vec2 p=d.xz/(d.y+.16);float w1=nz(p*vec2(.052,.021)+vec2(uTime*.0006,.13),0.).r,w2=nz(p*vec2(.135,.062)+w1*.13+vec2(uTime*.0011,.4),0.).r,w3=nz(p*vec2(.45,.24)+w2*.2,0.).g;float k=S(.50,.82,w1*.55+w2*.42+w3*.10+.03*uW.z)*S(.012,.13,d.y)*uCirrus;vec3 lit=uW.x*vec3(.98,.99,1.)+uW.y*mix(vec3(.62,.38,.44),vec3(1.55,.72,.36),pow(clamp(s*.5+.5,0.,1.),2.4))+uW.z*mix(vec3(.19,.12,.22),vec3(.035,.035,.06),S(1.9,2.9,uTod)+S(.1,.55,d.y)*.35);c=mix(c,lit,k*(uW.x*.5+uW.y*.62+uW.z*.55));}
 if(d.y<.0)c=mix(c,hazeCol(d),S(.0,-.02,d.y));o=vec4(c,1.);}`;
// ---------------------------------------------------------------- furniture, palms, bushes, lamps
const PROP_V = `${HEAD}in vec3 position,normal;in vec2 uv,ext;in float mat;${MVP}uniform sampler2D uPL;uniform int uRows;out vec3 vP,vN,vC;out vec2 vU,vX;flat out int vM;
void main(){int i=gl_VertexID;ivec2 q=ivec2(i%256,i/256);vec3 l=vec3(0);if(uW.x>.001)l+=texelFetch(uPL,q,0).rgb*2.*uW.x;if(uW.y>.001)l+=texelFetch(uPL,q+ivec2(0,uRows),0).rgb*2.*uW.y;if(uW.z>.001)l+=texelFetch(uPL,q+ivec2(0,uRows*2),0).rgb*3.*uW.z;vC=l;vec3 p=position;float sw=ext.x*uWind;p.x+=sw*(.050*sin(uTime*1.3+p.x*.7+p.z*.5)+.022*sin(uTime*3.1+p.x*5.+p.y*3.));p.z+=sw*(.040*sin(uTime*1.1+p.z*.8)+.018*sin(uTime*2.7+p.z*5.));p.y+=sw*.022*sin(uTime*1.9+p.x*3.+p.z*4.);vP=p;vN=normal;vU=uv;vX=ext;vM=int(mat+.5);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`;
const PROP_F = `${HEAD}${NOISE}${OUT}in vec3 vP,vN,vC;in vec2 vU,vX;flat in int vM;uniform sampler2D uLeaf;
vec3 paint(float t){return t<.34?vec3(.62,.63,.64):t<.52?vec3(.30,.31,.33):t<.66?vec3(.035,.037,.042):t<.78?vec3(.36,.018,.025):t<.9?vec3(.035,.075,.20):vec3(.42,.36,.27);}
void main(){vec2 gx=dFdx(vU),gy=dFdy(vU);vec2 f=abs(gx)+abs(gy);vec3 n=normalize(vN),v=normalize(uEye-vP),L=vC,a=vec3(.2),em=vec3(0);if(dot(n,v)<0.&&vM!=47&&vM!=48)n=-n;float on=uW.z+uW.y*.62;vec3 r=reflect(-v,n);
 if(vM==47){vec4 t=textureGrad(uLeaf,vU,gx,gy);if(t.a<.42)discard;float red=S(.45,.95,vX.y+.35*(t.g-.5));a=mix(mix(vec3(.050,.085,.018),vec3(.115,.165,.030),t.g),mix(vec3(.155,.040,.020),vec3(.275,.105,.036),t.g),red*.72)*(.40+.85*t.r)*(.42+.75*vX.y);L*=.75+.5*t.b;a+=0.;em+=uSunC*a*pow(max(dot(-v,uSun),0.),3.)*.5*(uW.x+uW.y);}
 else if(vM==48){float e=abs(vU.x-.5)*2.;a=mix(vec3(.070,.150,.020),vec3(.165,.270,.045),vX.y*.6+.4*vU.y)*(.86+.2*e);float back=max(dot(-n,uSun)*sign(dot(n,v)),0.);em+=uSunC*vec3(.16,.27,.03)*(back*.45+pow(max(dot(-v,uSun),0.),4.)*.6)*(uW.x+uW.y)*clamp(lum(L)*2.,.2,1.);}
 else if(vM==40){float s=vU.x*26.,t=vU.y*92.;float w=sin(s*6.2831)*sin(t*3.1416);float k=1.-S(.4,1.4,max(f.x*26.,f.y*46.));a=vec3(.150,.088,.048)*(1.+.42*w*k)*(.85+.3*nz(vU*2.3,0.).g);float band=S(.10,.06,abs(vU.y-.23))*step(.40,vP.y);em+=uSunC*pow(max(dot(r,uSun),0.),18.)*.06*(uW.x+uW.y)*clamp(lum(L)*1.4,0.,1.);}
 else if(vM==41)a=vec3(.47,.38,.37)*(.9+.2*nz(vP.xz*3.,0.).g);
 else if(vM==42){float x=vU.x/.088;float st=mix(S(.5-f.x*6.,.5+f.x*6.,abs(fract(x)-.5)*2.),.5,S(.4,1.2,f.x/.088));a=mix(vec3(.80,.80,.78),vec3(.016,.045,.135),st);float hem=S(.035,.03,abs(fract(vU.y*.55+.12)-.5)*1.8);a*=.93+.12*nz(vU*6.,0.).g;}
 else if(vM==43){vec3 e=mix(uGround*.7,mix(hazeCol(r),uSkyUp,S(0.,.5,r.y)),S(-.03,.05,r.y));a=vec3(.05);em+=e*(.42+.5*pow(1.-max(dot(n,v),0.),2.))+L*.10+uSunC*pow(max(dot(r,uSun),0.),70.)*2.2*(uW.x+uW.y);}
 else if(vM==44)a=vec3(.018);
 else if(vM==45){a=vec3(.60,.42,.20);em+=vec3(1.,.56,.20)*(5.5*uW.z+3.0*uW.y);}
 else if(vM==46){a=vec3(.40,.25,.095);em+=uSunC*vec3(1.,.72,.38)*pow(max(dot(r,uSun),0.),24.)*.5*(uW.x+uW.y);}
 else if(vM==49)a=mix(vec3(.25,.215,.155),vec3(.10,.17,.035),S(1.55,1.95,vP.y))*(.78+.3*S(.2,.5,abs(fract(vP.y*17.)-.5)));
 else if(vM==51){vec2 q=vec2(vU.x*9.,vU.y*22.);vec2 c=fract(q)-.5;c.x+=0.;float st=max(abs(c.x)+abs(c.y),max(abs(c.x),abs(c.y))*1.35);float hole=1.-S(.30,.36,st);vec3 tn=vX.y<.2?vec3(1.,.52,.16):vX.y<.45?vec3(1.,.22,.12):vX.y<.7?vec3(1.,.66,.22):vec3(.30,.72,.80);if(vX.y==.5)tn=vec3(1.,.64,.28);a=mix(vec3(.30,.17,.06),tn*.5,hole);em+=tn*on*(.55+3.0*hole);}
 else if(vM==54)a=vec3(.09,.045,.025);
 else if(vM==56){a=paint(vX.y);float F=.05+.5*pow(1.-max(dot(n,v),0.),4.);em+=mix(hazeCol(r),uSkyUp,S(0.,.6,r.y))*F*.8+uSunC*pow(max(dot(r,uSun),0.),60.)*.8*(uW.x+uW.y);}
 else if(vM==57){a=vec3(.02,.025,.03);em+=mix(hazeCol(r),uSkyUp,S(0.,.6,r.y))*.28;}
 vec3 c=a*L+em;o=vec4(haze(c,vP),1.);}`;
// ---------------------------------------------------------------- trees (one model, many places)
const TREE_V = `${HEAD}in vec3 position,normal;in vec2 uv,ext;in float mat;in vec4 iA,iB;${MVP}out vec3 vP,vN;out vec2 vU;out vec4 vT;out vec2 vG;flat out int vM;
void main(){float c=cos(iA.w),s=sin(iA.w);vec3 p=position*iA.z;p.y*=iB.w;float sw=ext.x*uWind;p.x+=sw*(.10*sin(uTime*.9+iA.x*.3)+.05*sin(uTime*2.3+position.y*2.+iA.y));p.z+=sw*.08*sin(uTime*.8+iA.y*.3+position.x);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+vec3(iA.x,0.,iA.y);vN=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c);vP=p;vU=uv;vT=vec4(ext.y,iB.xyz);vG=vec2(position.y/6.6,length(position.xz)/2.6);vM=int(mat+.5);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`;
const TREE_F = `${HEAD}${OUT}in vec3 vP,vN;in vec2 vU;in vec4 vT;in vec2 vG;flat in int vM;uniform sampler2D uLeaf;
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);vec3 a,c;if(vM==55){vec4 t=texture(uLeaf,vU);float al=t.a;if(al<.40)discard;a=mix(mix(vec3(.020,.056,.012),vec3(.050,.092,.018),vT.y),mix(vec3(.044,.080,.015),vec3(.080,.115,.024),vT.y),t.g)*(.45+.85*t.r)*(.55+.6*vT.x);
 float ao=.22+.78*vT.x*vT.x;float d=max(dot(n,uSun)*.72+.28,0.);vec3 sun=uSunC*d*ao*(.8+.3*t.b);vec3 sky=mix(uGround*.55,uSkyUp*1.15+hazeCol(n)*.35,n.y*.5+.5)*(.35+.65*ao);c=a*(sun+sky);c+=uSunC*a*vec3(1.4,1.5,.5)*pow(max(dot(-v,uSun),0.),4.)*.6*ao;c+=a*vec3(1.,.66,.32)*vT.z*uW.z*(1.-S(.0,.85,vG.x))*(.4+.8*vG.y)*2.4;}
 else{a=vec3(.13,.095,.065);c=a*(uSunC*max(dot(n,uSun),0.)*.6+uSkyUp*.5+vec3(1.,.66,.32)*vT.z*uW.z*.8);}o=vec4(haze(c,vP),1.);}`;
// ---------------------------------------------------------------- soft round lights
const GLOW_V = `${HEAD}in vec3 position;in vec4 iA,iB;${MVP}uniform float uFest;uniform vec3 uBack;out vec2 vQ;out vec3 vC;
void main(){vQ=position.xy;float k=iB.w>=0.?1.:0.;float a=1.;if(iB.w>0.){a=S(iB.w-.02,iB.w+.03,uFest)*(.80+.2*sin(uTime*2.+iB.w*170.));}vec4 c=viewMatrix*modelMatrix*vec4(iA.xyz,1.);float d=-c.z;float sz=iA.w*max(1.,d*.0085/iA.w*.6);c.xy+=position.xy*sz;c.z+=min(.22,d*.2);vC=iB.rgb*a*(iB.w>0.?1.:(uW.z+uW.y*.45))*min(1.,2.4*iA.w/(d*.0085)*.55+.25);gl_Position=projectionMatrix*c;if(a<.004||vC.r<.001)gl_Position=vec4(2.,2.,2.,1.);}`;
const GLOW_F = `${HEAD}${OUT}in vec2 vQ;in vec3 vC;void main(){float r=dot(vQ,vQ);if(r>1.)discard;float a=exp(-r*7.)*.55+exp(-r*60.)*1.6;a*=1.-r;o=vec4(vC*a,0.);}`;
// ---------------------------------------------------------------- traffic: cars, and their lights after dark
const ROAD = `const float RX=-158.,SX=${Math.sin(.13).toFixed(5)},CX=${Math.cos(.13).toFixed(5)};vec3 road(vec4 a,out vec2 dir){float s=a.x>0.?1.:-1.;float t=mod(a.y+uTime*a.z*s,1300.)-650.;dir=vec2(SX,CX)*s;return vec3(RX+SX*t+CX*a.x,.0,CX*t-SX*a.x);}`;
const CAR_V = `${HEAD}in vec3 position,normal;in vec2 uv,ext;in float mat;in vec4 iA;${MVP}${ROAD}out vec3 vP,vN;flat out int vM;out float vT;void main(){vec2 d;vec3 c=road(iA,d);vec3 p=vec3(position.x*d.y+position.z*d.x,position.y,-position.x*d.x+position.z*d.y)+c;vN=vec3(normal.x*d.y+normal.z*d.x,normal.y,-normal.x*d.x+normal.z*d.y);vP=p;vM=int(mat+.5);vT=iA.w;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`;
const CAR_F = `${HEAD}${OUT}in vec3 vP,vN;flat in int vM;in float vT;vec3 paint(float t){return t<.34?vec3(.62,.63,.64):t<.52?vec3(.30,.31,.33):t<.62?vec3(.035,.037,.042):t<.78?vec3(.42,.03,.02):t<.9?vec3(.035,.085,.24):vec3(.60,.36,.05);}
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP),r=reflect(-v,n);vec3 a=vM==57?vec3(.02):vM==44?vec3(.02):paint(vT);vec3 L=uSunC*max(dot(n,uSun),0.)+mix(uGround*.4,uSkyUp+hazeCol(n)*.3,n.y*.5+.5);vec3 c=a*L+mix(hazeCol(r),uSkyUp,S(0.,.6,r.y))*(vM==56?.10:vM==57?.3:.02);o=vec4(haze(c,vP),1.);}`;
const BEAM_V = `${HEAD}in vec3 position;in vec4 iA;in vec2 iE;${MVP}${ROAD}out vec2 vQ;out vec3 vC;void main(){vec2 d;vec3 c=road(iA,d);float back=iE.x;c+=vec3(d.x,0.,d.y)*(back>0.?-2.2:2.3)+vec3(d.y,0.,-d.x)*iE.y*.62+vec3(0.,.72,0.);vec3 v=normalize(uEye-c);float f=dot(normalize(v.xz+1e-4),d)*(back>0.?-1.:1.);vec4 q=viewMatrix*modelMatrix*vec4(c,1.);float dist=-q.z;float sz=max(.55,dist*.0052);q.xy+=position.xy*sz;vQ=position.xy;vC=(back>0.?vec3(1.,.05,.03)*1.25:vec3(1.,.86,.62)*2.6)*S(-.25,.75,f)*(uW.z+uW.y*.12);gl_Position=projectionMatrix*q;if(uW.z+uW.y<.05)gl_Position=vec4(2.,2.,2.,1.);}`;
// ---------------------------------------------------------------- paper lanterns that rise after dark
const PAPER_V = `${HEAD}in vec3 position,normal;in vec4 iA;${MVP}uniform float uRise;out vec3 vN;out float vH,vK;void main(){float t=uTime*(.012+.010*fract(iA.w*7.3))*min(1.,110./iA.y)+iA.w;float k=fract(t);float H=iA.y;vec3 c=vec3(iA.x+sin(t*9.+iA.w*40.)*2.4+k*9.,2.6+k*H,iA.z+cos(t*7.+iA.w*31.)*2.2-k*5.);float sc=S(0.,.05,k)*S(1.,.86,k)*step(fract(iA.w*13.7),uRise)*1.15;float an=t*14.+iA.w*9.;vec3 p=position*sc;p=vec3(p.x*cos(an)-p.z*sin(an),p.y,p.x*sin(an)+p.z*cos(an));vH=position.y;vK=.75+.25*sin(uTime*5.+iA.w*60.);vN=normal;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p+c,1.);if(sc<.001)gl_Position=vec4(2.,2.,2.,1.);}`;
const PAPER_F = `${HEAD}${OUT}in vec3 vN;in float vH,vK;void main(){float g=S(.62,-.45,vH);vec3 c=mix(vec3(.72,.20,.045),vec3(1.9,.95,.32),g*g)*vK*(uW.z*1.15+uW.y*.4);o=vec4(c,1.);}`;
// ---------------------------------------------------------------- clouds, drawn at half size on their own sheet
const CLOUD_V = `${HEAD}in vec3 position;in vec4 iA,iB;${MVP}out vec2 vU;out float vF,vD,vA,vY;void main(){vec4 c=viewMatrix*vec4(iA.xyz,1.);vec2 q=position.xy;float fl=iB.z;c.xy+=vec2(q.x,q.y)*iA.w*vec2(1.,iB.w);vD=-c.z;vec2 cell=vec2(mod(iB.x,4.),floor(iB.x/4.));vec2 t=q*.5+.5;if(fl<0.)t.x=1.-t.x;vU=(cell+vec2(t.x,1.-t.y)*.992+.004)/vec2(4.,2.);vF=fl;vA=iB.y;vY=iA.y+q.y*iA.w*iB.w;gl_Position=projectionMatrix*c;}`;
const CLOUD_F = `${HEAD}${OUT}in vec2 vU;in float vF,vD,vA,vY;uniform sampler2D uCloud;uniform float uVeil;void main(){vec4 t=texture(uCloud,vU);vec3 k=t.rgb*t.rgb*vec3(.80,.95,.70);float a=t.a*vA*S(4.,46.,vD)*uVeil;if(a<.003)discard;vec3 f=-vec3(viewDir());float bk=clamp(dot(f,uSun)*.5+.5,0.,1.);
 vec3 c=uSunC*(pow(k.r,1.5)*mix(1.15,.30,bk)+pow(k.b,1.35)*bk*bk*1.9)*(uW.x*.95+uW.y*.98)+(uSkyUp*1.35+hazeCol(f)*.20)*(.25+.75*k.g)*(uW.x*.80+uW.y*.80+uW.z*.55)+vec3(.55,.64,.95)*(k.r*.10+k.b*.12*pow(clamp(dot(f,normalize(vec3(-.80,.26,-.54)))*.5+.5,0.,1.),2.))*uW.z+vec3(1.,.50,.22)*.045*uW.z*(1.-k.g);
 float h=1.-exp(-pow(vD*uHazeD*.42,1.4));c=mix(c,hazeCol(f),h);o=vec4(c*a,a);}`.replace('void main(){vec4 t=', 'uniform mat4 viewMatrix;vec3 viewDir(){return vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);}void main(){vec4 t=');
// ---------------------------------------------------------------- birds and hills
const BIRD_V = `${HEAD}in vec3 position;in vec4 iA;${MVP}uniform vec3 uFlock;out float vS;void main(){float t=uTime*.16+iA.w*.12;float a=t*1.4;vec3 c=uFlock+vec3(cos(a)*(46.+iA.x),iA.y+sin(t*3.+iA.w)*2.,sin(a)*(34.+iA.z));vec2 d=normalize(vec2(-sin(a)*(46.+iA.x),cos(a)*(34.+iA.z)));float fl=sin(uTime*(8.+iA.w)+iA.w*20.)*(.55+.45*sin(uTime*.7+iA.w*5.));vec3 p=position*1.15;p.y+=abs(p.x)*fl*.75;p=vec3(p.x*d.y+p.z*d.x,p.y,-p.x*d.x+p.z*d.y);vS=fl;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(c+p,1.);}`;
const BIRD_F = `${HEAD}${OUT}in float vS;void main(){o=vec4((uHazeA*.16+uSunC*.05)*(uW.x+uW.y*.7),1.);}`;
const HILL_V = `${HEAD}in vec3 position,normal;${MVP}out vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`;
const HILL_F = `${HEAD}${NOISE}${OUT}in vec3 vP,vN;void main(){vec3 n=normalize(vN);float m=nz(vP.xz*.0016+vP.y*.002,0.).r,g=nz(vP.xz*.009,0.).g;vec3 a=mix(vec3(.135,.120,.070),vec3(.085,.095,.045),m)*(.8+.4*g);vec3 L=uSunC*max(dot(n,uSun),0.)+(uSkyUp+hazeCol(n)*.4)*(.6+.4*n.y);vec3 c=a*L;float d=length(vP-uEye);float f=1.-exp(-pow(d*uHazeD*.42,1.1));vec3 h=mix(hazeCol(vP-uEye),uSkyUp,.20);o=vec4(mix(c,h,clamp(f,0.,.93)),1.);}`;
// long soft shadows for far trees, and the cables of the light strings
const SHADE_V = `${HEAD}in vec3 position;in vec4 iA;${MVP}out vec2 vQ;void main(){vec2 d=-normalize(uSun.xz);float len=min(5.2*iA.z*length(uSun.xz)/max(uSun.y,.12),34.);vec2 q=position.xy;vec2 c=iA.xy+d*(q.y*.5+.5)*len+vec2(d.y,-d.x)*q.x*2.3*iA.z-d*1.4*iA.z*(1.-q.y)*.5;vQ=q;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(c.x,.03,c.y,1.);}`;
const SHADE_F = `${HEAD}${OUT}in vec2 vQ;void main(){vec2 q=vQ;q.x*=1.15;float r=max(length(vec2(q.x,max(abs(q.y)-.55,0.)*2.2)),abs(q.x));float a=S(1.,.35,r)*(uW.x*.62+uW.y*.45);o=vec4(vec3(.01,.02,.03)*a,a);}`;
// small clay lamps floating on the pool
const DIYA_V = `${HEAD}in vec3 position,normal;in vec2 uv;in vec4 iA;${MVP}uniform float uFest;out vec3 vN;out float vK,vH;void main(){float s=S(iA.w*.5+.25,iA.w*.5+.42,uFest)*iA.z;vec3 p=position*s;p.y+=WY+.012*sin(uTime*1.1+iA.w*40.);vH=position.y;vK=uv.x;vN=normal;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p+vec3(iA.x,0.,iA.y),1.);if(s<.01)gl_Position=vec4(2.,2.,2.,1.);}`;
const DIYA_F = `${HEAD}${OUT}in vec3 vN;in float vK,vH;void main(){vec3 a=vK<.5?mix(vec3(.62,.10,.16),vec3(.95,.52,.46),S(.02,.14,vH)):vec3(.42,.17,.07);vec3 c=a*(vec3(1.,.58,.24)*(.55+1.5*S(.0,.12,vH))*uW.z+uSkyUp*1.6);o=vec4(haze(c,vec3(0)),1.);}`;
const LINE_V = `${HEAD}in vec3 position;${MVP}void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`;
const LINE_F = `${HEAD}${OUT}uniform float uFest;void main(){o=vec4(vec3(.012),.75*S(0.,.2,uFest));}`;

return{WATER_V,WATER_F,SKY_V,SKY_F,PROP_V,PROP_F,TREE_V,TREE_F,GLOW_V,GLOW_F,CAR_V,CAR_F,BEAM_V,PAPER_V,PAPER_F,CLOUD_V,CLOUD_F,BIRD_V,BIRD_F,HILL_V,HILL_F,SHADE_V,SHADE_F,DIYA_V,DIYA_F,LINE_V,LINE_F};})();
const $world_post=(()=>{// The last step for every picture: glow, film tone, water on the lens, the curtain, and the change from model to photo.

const V = 'in vec3 position;out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', H = 'precision highp float;precision highp sampler2D;in vec2 u;out vec4 o;\n';
const mat = (f, uniforms, o = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'precision highp float;' + V, fragmentShader: H + f, uniforms, depthTest: false, depthWrite: false, ...o });
// Each effect is left out of the shader when the moment does not need it. One shader with everything in it costs a small chip twice as much.
const WET = 1, PHOTO = 2, CLOUD = 4, RAYS = 8, CURTAIN = 16, WHITE = 32, ALL = 63;
// tMain may be drawn into a part of its sheet only (fewer pixels while the camera moves); win is that part
const OUT = `uniform sampler2D tMain,tBloom,tCloud,tRip,tNoise,tPhoto;uniform vec2 res,win,px;uniform vec4 fit;uniform float ex,bloom,photo,curtain,white,line,under,t,warm,night,rays;uniform vec3 whiteC,sunUv;
#define S(a,b,x) smoothstep(a,b,x)
vec3 tone(vec3 x){x=max(x,0.);float l=dot(x,vec3(.25,.6,.15));x=mix(vec3(l),x,1.06);return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));}
#ifdef AA
float lu(vec3 c){float l=dot(c,vec3(.25,.6,.15))*ex;return l/(.3+l);}
// smooths the steps along edges: looks at the four corners, then blends along the edge
vec3 view(vec2 p){p*=win;vec3 m=texture(tMain,p).rgb;float M=lu(m),a=lu(texture(tMain,p-.5*px).rgb),b=lu(texture(tMain,p+vec2(.5,-.5)*px).rgb),c=lu(texture(tMain,p+vec2(-.5,.5)*px).rgb),d=lu(texture(tMain,p+.5*px).rgb),lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));if(hi-lo<max(.022,hi*.09))return m;
 vec2 r=vec2((c+d)-(a+b),(a+c)-(b+d));r=clamp(r/(min(abs(r.x),abs(r.y))+max((a+b+c+d)*.03,.008)),-8.,8.)*px;vec3 A=.5*(texture(tMain,p-r/6.).rgb+texture(tMain,p+r/6.).rgb),B=A*.5+.25*(texture(tMain,p-r*.5).rgb+texture(tMain,p+r*.5).rgb);float l=lu(B);return l<lo||l>hi?A:B;}
#else
vec3 view(vec2 p){return texture(tMain,p*win).rgb;}
#endif
#ifdef CURTAIN
vec3 cloth(vec2 q,float side,float lead){float x=q.x*side*9.+sin(q.y*2.1+q.x*4.)*.10;float f=sin(x*6.2831)*.5+sin(x*14.7+1.3)*.25+sin(x*3.1)*.35;vec3 a=mix(vec3(.30,.185,.075),vec3(.86,.66,.36),clamp(f*.42+.52,0.,1.));a*=.86+.16*texture(tNoise,q*vec2(3.,9.)).g;a*=.72+.42*S(.0,.9,q.y);float e=S(.030,.0,lead);a=mix(a,vec3(.95,.72,.30)*(.8+.4*sin(q.y*260.)),S(.012,.009,abs(lead-.020)));return a*(1.-.35*e);}
#endif
void main(){vec2 uv=u;float asp=res.x/res.y;vec3 c;
#ifdef WET
 if(under>.5){vec2 w=texture(tRip,uv*vec2(asp,1.)*.35+t*.02).rg-.5;uv+=w*.010;}
 float wl=0.;if(line>-.2&&under<.5){float y=line+(texture(tRip,vec2(u.x*asp*.22+t*.05,t*.03)).r-.5)*.10;wl=S(y+.004,y-.004,u.y);if(wl>0.)uv+=(texture(tRip,uv*vec2(asp,1.)*.4+t*.05).rg-.5)*.035+vec2(0.,.035);}
#endif
#ifdef PHOTO
 float ring=0.,ph=0.;if(photo<1.){vec2 q=(u-vec2(.5,.36))*vec2(asp,1.);float r=length(q),R=photo*photo*(1.05*length(vec2(asp,1.))+.35)-.12;float k=r-R;ring=exp(-k*k*70.)*S(0.,.12,photo)*S(1.,.86,photo);uv+=normalize(q+1e-4)*sin(k*46.)*ring*.022;ph=S(.03,-.05,k+.012*sin(atan(q.y,q.x)*7.+t));}else ph=1.;
#endif
 uv=clamp(uv,.0015,.9985);c=view(uv);
#ifdef WET
 if(wl>0.)c=mix(c,c*vec3(.30,.72,.92)+vec3(.004,.05,.085),wl);
#endif
#ifdef CLOUD
 {vec4 k=texture(tCloud,uv);c=c*(1.-k.a)+k.rgb;}
#endif
#ifdef WET
 if(under>.5){float a=(u.x-.42)*asp/(1.32-u.y*.62);float s1=texture(tNoise,vec2(a*.19+t*.006,.31)).r,s2=texture(tNoise,vec2(a*.43-t*.009,.72)).r;float sh=pow(smoothstep(.30,.95,s1*.62+s2*.55),2.)*pow(u.y,1.4);c+=mix(vec3(.30,.78,.86),vec3(1.,.80,.46),warm)*sh*(1.-night)*.62*(1.-warm*.35)+vec3(.05,.22,.36)*sh*night;c*=1.+.35*u.y;}
#endif
 c+=texture(tBloom,uv).rgb*bloom;
#ifdef RAYS
 {vec2 d=(sunUv.xy-u);float a=0.;vec2 p=u;for(int i=0;i<18;i++){p+=d*.042;a+=min(dot(texture(tBloom,clamp(p,.002,.998)).rgb,vec3(.33)),1.6)*(1.-float(i)/18.);}c+=vec3(1.,.72,.42)*a*.018*rays*sunUv.z;}
#endif
 c*=ex;c=tone(c);c=mix(c,c*vec3(1.045,1.0,.93)+vec3(.012,.004,-.004)*(1.-c),warm);c=mix(c,c*vec3(.985,.995,1.012),night);c=enc(c);
#ifdef PHOTO
 if(ph>0.){vec2 pu=(uv-.5)*fit.xy+.5+fit.zw;vec3 p=texture(tPhoto,pu).rgb;c=mix(c,p,ph);}c+=vec3(1.,.9,.72)*ring*.16;
#endif
 float vg=length((u-.5)*vec2(1.,.86));c*=1.-.30*S(.42,.86,vg);
#ifdef CURTAIN
 {float k=curtain<1.?curtain:2.-curtain;k=k*k*(3.-2.*k);float w=k*.53+(texture(tNoise,vec2(u.y*.35,t*.02)).r-.5)*.05*S(0.,.3,k)*(1.-k);float L=w-u.x,R=u.x-(1.-w);if(L>0.||R>0.){vec2 q=vec2(L>R?u.x-w:1.-w-u.x,u.y);q.x*=asp/1.78*(1.+.6*(1.-k));vec3 a=cloth(vec2(q.x,u.y),1.,max(L,R));c=mix(c,enc(tone(a*1.05)),S(0.,.0025,max(L,R)));}else{float e=max(L,R);c*=1.-.4*S(-.06,0.,e)*k;}}
#endif
#ifdef WHITE
 {vec2 q=u*vec2(asp,1.);float n=texture(tNoise,q*.30+vec2(t*.012,0.)).r*.62+texture(tNoise,q*.95-vec2(t*.02,.3)).r*.38;float a=clamp(white*1.7-(1.-n)*.7,0.,1.);a=a*a*(3.-2.*a);c=mix(c,whiteC*(.90+.12*n),a);}
#endif
 c+=(texture(tNoise,gl_FragCoord.xy/256.+fract(t*7.)).a-.5)/255.*1.6;o=vec4(c,1.);}`;
const NAMES = [['WET', WET], ['PHOTO', PHOTO], ['CLOUD', CLOUD], ['RAYS', RAYS], ['CURTAIN', CURTAIN], ['WHITE', WHITE]];
class Post {
  constructor(r, noise, ripple, weak, lean) {
    this.weak = weak; this.lean = lean; this.r = r; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.q = new THREE.Mesh(g); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q);
    this.down = mat('uniform sampler2D t;uniform vec2 p,win;uniform float th;void main(){vec2 v=u*win,m=win-p;vec3 a=texture(t,min(v+p*vec2(-1,-1),m)).rgb,b=texture(t,min(v+p*vec2(1,-1),m)).rgb,c=texture(t,min(v+p*vec2(-1,1),m)).rgb,d=texture(t,min(v+p*vec2(1,1),m)).rgb,e=texture(t,v).rgb;if(th>0.){a=min(a,vec3(14.));b=min(b,vec3(14.));c=min(c,vec3(14.));d=min(d,vec3(14.));e=min(e,vec3(14.));}vec3 k=e*.4+(a+b+c+d)*.15;if(th>0.){float l=max(k.r,max(k.g,k.b));k*=smoothstep(th*.6,th*1.9,l);}o=vec4(k,1.);}', { t: { value: null }, p: { value: new THREE.Vector2() }, win: { value: new THREE.Vector2(1, 1) }, th: { value: 0 } });
    this.up = mat('uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 a=vec3(0);a+=texture(t,u+p*vec2(-1,-1)).rgb+texture(t,u+p*vec2(1,-1)).rgb+texture(t,u+p*vec2(-1,1)).rgb+texture(t,u+p*vec2(1,1)).rgb;a+=2.*(texture(t,u+p*vec2(0,-1)).rgb+texture(t,u+p*vec2(0,1)).rgb+texture(t,u+p*vec2(-1,0)).rgb+texture(t,u+p*vec2(1,0)).rgb);a+=4.*texture(t,u).rgb;o=vec4(a/16.*k,1.);}', { t: { value: null }, p: { value: new THREE.Vector2() }, k: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    const v = x => ({ value: x }); this.U = { tMain: v(null), tBloom: v(null), tCloud: v(null), tRip: v(ripple), tNoise: v(noise), tPhoto: v(null), res: v(new THREE.Vector2()), win: v(new THREE.Vector2(1, 1)), px: v(new THREE.Vector2()), fit: v(new THREE.Vector4(1, 1, 0, 0)), ex: v(1), bloom: v(.1), photo: v(0), curtain: v(0), white: v(0), whiteC: v(new THREE.Vector3(1, 1, 1)), line: v(-1), under: v(0), t: v(0), warm: v(0), night: v(0), rays: v(0), sunUv: v(new THREE.Vector3()) };
    this.outs = new Map(); this.ready = new Set(); this.mips = [];
  }
  // the finishing shader for this moment; if it is not prepared yet, the one that can do everything takes over
  make(key) { let m = this.outs.get(key); if (!m) { const d = NAMES.filter(([, b]) => key & b).map(([n]) => `#define ${n}\n`).join('') + (this.weak ? '#define AA\n' : ''); m = mat(d + OUT, this.U); this.outs.set(key, m); } return m; }
  finish(key) { this.pass(this.ready.has(key) || !this.ready.size ? this.make(key) : this.make(ALL), null); }
  size(w, h) { for (const m of this.mips) { m.a.dispose(); } this.mips = []; let x = this.weak ? Math.round(w / 3) : w >> 1, y = this.weak ? Math.round(h / 3) : h >> 1; for (let i = 0; i < (this.weak ? 5 : 6) && Math.min(x, y) > 6; i++) { this.mips.push({ a: new THREE.WebGLRenderTarget(x, y, { ...this.lean, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter }), x, y }); x >>= 1; y >>= 1; } this.U.res.value.set(w, h); this.U.px.value.set(1 / w, 1 / h); }
  pass(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.s, this.cam); }
  glow(tex, w, h, th) { const D = this.down.uniforms, Uu = this.up.uniforms; let src = tex, sw = w, sh = h; this.mips.forEach((m, i) => { D.t.value = src; D.p.value.set(1 / sw, 1 / sh); D.th.value = i ? 0 : th; if (i) D.win.value.set(1, 1); else D.win.value.copy(this.U.win.value); this.pass(this.down, m.a); src = m.a.texture; sw = m.x; sh = m.y; }); for (let i = this.mips.length - 1; i > 0; i--) { const m = this.mips[i]; Uu.t.value = m.a.texture; Uu.p.value.set(1 / m.x, 1 / m.y); Uu.k.value = [1, .9, .85, .8, .7, .6][i]; this.pass(this.up, this.mips[i - 1].a); } this.U.tBloom.value = this.mips[0].a.texture; }
}

return{WET,Post,PHOTO,CLOUD,RAYS,CURTAIN,WHITE,ALL};})();
const $world_room=(()=>{// Their real room photo, laid back over the room it was taken in. The window panes are cut out, so the live resort shows outside
// and you can fly out through the glass. Room measures come from the photo itself (3 px error).

const { Mesher }=$world_mesher;
const { BLOCKS, HERO, inBlock }=$world_layout;
const { HEAD, OUT }=$world_glsl;
const RM = { x: 1.121, y: .790, z: -4.432, yaw: 35.37 * Math.PI / 180, pitch: 1.89 * Math.PI / 180, f: 2020 / 2560, asp: 2560 / 1707 };
// room space (x to the left as you look out, z = 0 at the glass, inside is negative) -> world
const inRoom = (x, y, z) => inBlock(BLOCKS[HERO], 2.75 + x, .15 + y, 2.65 + z);
const roomLook = (d = 10, dy = 0) => inRoom(RM.x - Math.sin(RM.yaw) * d, RM.y - Math.tan(RM.pitch) * d + dy, RM.z + Math.cos(RM.yaw) * d);
class Room {
  constructor(stage) {
    const m = new Mesher(), R = -2.724, L = 2.9, B = -4.9, C = 2.82; const box = (x0, z0, x1, z1, y0, y1) => m.box(0, x0, y0, z0, x1, y1, z1, 'lrtk');
    m.quad(0, [L, 0, 0], [R, 0, 0], [R, 0, B], [L, 0, B].map(v => v)); m.quad(0, [L, 0, 0], [L, C, 0], [R, C, 0], [R, 0, 0], { grid: [1, 1] }); m.quad(0, [R, 0, 0], [R, C, 0], [R, C, B], [R, 0, B]); m.quad(0, [L, C, 0], [L, C, B], [R, C, B], [R, C, 0]); m.quad(0, [L, 0, B], [L, C, B], [L, C, 0], [L, 0, 0]);
    box(R, -3.02, -.38, -1.08, 0, .31); box(R, -2.94, -.47, -1.15, .31, .575); box(.22, -1.33, .78, -.78, 0, .405); box(.82, -1.12, 1.8, -.36, 0, .70);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(m.pos, 3)); g.setIndex(m.idx); const sy = Math.sin(RM.yaw), cy = Math.cos(RM.yaw), sp = Math.sin(RM.pitch), cp = Math.cos(RM.pitch), F = [-sy * cp, -sp, cy * cp], Rt = [-cy, 0, -sy], U = [Rt[1] * F[2] - Rt[2] * F[1], Rt[2] * F[0] - Rt[0] * F[2], Rt[0] * F[1] - Rt[1] * F[0]]; if (U[1] < 0) U.forEach((_, i) => { U[i] *= -1; });
    this.u = { uPhoto: { value: null }, uC: { value: new THREE.Vector3(RM.x, RM.y, RM.z) }, uF: { value: new THREE.Vector3(...F) }, uR: { value: new THREE.Vector3(...Rt) }, uV: { value: new THREE.Vector3(...U) }, uEx: { value: 1 }, uTint: { value: new THREE.Vector3(1, 1, 1) } };
    const mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthWrite: true, uniforms: { ...stage.U, ...this.u }, vertexShader: `${HEAD}in vec3 position;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;out vec3 vR;void main(){vR=position;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
      fragmentShader: `${HEAD}${OUT}in vec3 vR;uniform sampler2D uPhoto;uniform vec3 uC,uF,uR,uV,uTint;uniform float uEx;
vec3 back(vec3 c){c=min(mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)),vec3(.965));vec3 a=2.51-2.43*c,b=.03-.59*c;return(-b+sqrt(b*b+4.*a*.14*c))/(2.*a);}
void main(){vec3 d=vR-uC;float w=dot(d,uF);vec2 p=vec2(.5+${RM.f.toFixed(5)}*dot(d,uR)/w,.5-${(RM.f * RM.asp).toFixed(5)}*dot(d,uV)/w);if(w<.02)p=vec2(.5,1.);vec2 q=clamp(p,.002,.998);vec4 t=texture(uPhoto,q);if(p.x!=q.x||p.y!=q.y)t.a=1.;if(t.a<.004)discard;vec3 c=back(t.rgb);o=vec4(c*uTint/uEx,t.a);}` });
    this.o = new THREE.Mesh(g, mat); this.o.frustumCulled = false; this.o.renderOrder = 30; this.o.visible = false; const b = BLOCKS[HERO], o = inRoom(0, 0, 0), M = new THREE.Matrix4().makeRotationY(b.yaw); M.setPosition(...o); this.o.matrixAutoUpdate = false; this.o.matrix.copy(M); stage.root.add(this.o); this.stage = stage;
  }
  show(on, k) { this.o.visible = on && !!this.u.uPhoto.value; if (on) { this.u.uEx.value = k.ex; const g = k.gold; this.u.uTint.value.set(1 - .06 * g, 1 - .24 * g, 1 - .46 * g).multiplyScalar(1 - .22 * g); } }
}

return{RM,inRoom,roomLook,Room};})();
const $world_stage=(()=>{// Puts the whole resort on screen. Everything still is lit by the light calculator; everything that moves is drawn live.

const { build }=$world_resort;
const { buildProps, tree, car, Solid }=$world_props;
const { SUNS }=$world_sky;
const { BLOCKS, HERO, POOL, PAV, TREES, TREELAMPS, LAMPS, ell, rnd, inBlock, inPav }=$world_layout;
const { STATIC_V, GROUND_F, BUILD_F, TILE_F, GROUND_IDS }=$world_surfaces;
const $world_living_=$world_living;const L=$world_living;
const { Post, WET, PHOTO, CLOUD, RAYS, CURTAIN, WHITE, ALL }=$world_post;
const { Room }=$world_room;
const v3 = a => new THREE.Vector3(...a), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const KEY = { // day, golden hour, dusk, deep night
  up: [[.17, .345, .70], [.235, .235, .345], [.030, .044, .074], [.0060, .0085, .021]], hazeA: [[.50, .67, .86], [.590, .420, .420], [.30, .155, .125], [.038, .038, .085]], hazeB: [[.74, .80, .87], [1.40, .67, .26], [.165, .110, .155], [.040, .042, .092]], hazeD: [1 / 1750, 1 / 1350, 1 / 4200, 1 / 3400],
  ground: [[.40, .385, .33], [.36, .25, .17], [.060, .043, .030], [.040, .030, .022]], ex: [.90, 1.02, 1.72, 1.86], bloom: [.045, .075, .115, .125], sun: [SUNS[0].c, SUNS[1].c, SUNS[2].c, SUNS[2].c], dir: [SUNS[0].d, SUNS[1].d, SUNS[2].d, SUNS[2].d] };
const lean = gl => (gl.getExtension('EXT_color_buffer_float') ? { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat } : (gl.getExtension('EXT_color_buffer_half_float'), { type: THREE.HalfFloatType }));
const pick = (k, t) => { const i = Math.min(2, Math.floor(t)), f = t - i, a = KEY[k][i], b = KEY[k][i + 1]; return Array.isArray(a) ? a.map((x, j) => mix(x, b[j], f)) : mix(a, b, f); };
function noiseTex() { // four kinds of noise in one small tile
  const N = 256, d = new Uint8Array(N * N * 4), h = (x, y, s) => { const q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return q - Math.floor(q); }, vn = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const m = q => ((q % p) + p) % p, a = h(m(i), m(j), s), b = h(m(i + 1), m(j), s), c = h(m(i), m(j + 1), s), e = h(m(i + 1), m(j + 1), s); return (a + (b - a) * f) * (1 - g) + (c + (e - c) * f) * g; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let r = 0, g = 0, a = .5; for (let o = 0; o < 5; o++) { const p = 4 << o; r += a * vn(x / N * p, y / N * p, p, 1); if (o < 4) { const q = 24 << o; g += a * vn(x / N * q, y / N * q, q, 2); } a *= .5; } const i = (y * N + x) * 4; d[i] = clamp((r / .97 - .5) * 1.7 + .5, 0, 1) * 255; d[i + 1] = clamp((g / .94 - .5) * 1.8 + .5, 0, 1) * 255; d[i + 2] = vn(x / N * 9, y / N * 9, 9, 4) * 255; d[i + 3] = h(x, y, 6) * 255; }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
class Stage {
  constructor(canvas, { base = '', low = false, max = 1.75, weak = null } = {}) {
    this.base = base; this.low = low; this.max = max; this.scale = 1; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' }); r.autoClear = false; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.sortObjects = true; r.info.autoReset = false; r.debug.checkShaderErrors = false; { const g = r.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); this.lean = lean(g); const n = x ? String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; this.chip = n; this.weak = low || (weak ?? /Intel(?!.*Arc)|UHD|HD Graphics|Iris|Mali|Adreno|PowerVR|SwiftShader|llvmpipe|Basic Render|Radeon\(TM\) (Vega|Graphics)/i.test(n)); } if (this.weak && !low) this.max = Math.min(max, 1.1);
    { const g = r.getContext(); this.meter = g.getExtension('EXT_disjoint_timer_query_webgl2'); this.asked = []; this.spare = []; this.gpu = 0; } this.k = 1; this.tiny = 0;   // gpu = milliseconds the graphics chip needs for one picture (0 = the browser does not say), k = sharpness
    this.cam = new THREE.PerspectiveCamera(50, 1, .1, 9000); this.eye = v3([0, 0, 0]); this.noise = noiseTex(); const v = x => ({ value: x });
    this.U = { uTime: v(0), uTod: v(0), uPass: v(0), uGlow: v(1), uHazeD: v(.0005), uWind: v(1), uW: v(v3([1, 0, 0])), uEye: v(this.eye), uSun: v(v3([0, 1, 0])), uSunC: v(v3([1, 1, 1])), uSkyUp: v(v3([0, 0, 0])), uHazeA: v(v3([0, 0, 0])), uHazeB: v(v3([0, 0, 0])), uGround: v(v3([0, 0, 0])), uRes: v(new THREE.Vector2(1, 1)), uNoise: v(this.noise), uRip: v(null), uDrops: v(Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -1, 0))), uL0: v(null), uL1: v(null), uL2: v(null), uMirror: v(null), uDoor: v(0), uPolish: v(1), uUnder: v(0), uFest: v(0), uRise: v(0), uLeaf: v(null), uPL: v(null), uRows: v(1), uCloud: v(null), uVeil: v(1), uFlip: v(1), uChop: v(1), uMoon: v(v3([-.905, .265, -.335]).normalize()), uCirrus: v(1), uFlock: v(v3([0, 20, 0])), uSwim: v(0), uBack: v(v3([0, 0, 0])), uFar: v(0), uHero: v(new THREE.Vector4()) };
    { const b = BLOCKS[HERO]; this.U.uHero.value.set(b.x, b.z, Math.cos(b.yaw), Math.sin(b.yaw)); }
    this.world = new THREE.Scene(); this.root = new THREE.Group(); this.world.add(this.root); this.sky = new THREE.Scene(); this.drop = 0; this.last = -1; this.frame = 0;
  }
  mat(vs, fs, o = {}) { return new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: this.U, forceSinglePass: true, ...o }); }
  mesh(q, m, order, par = this.root) { const o = new THREE.Mesh(q, m); o.frustumCulled = false; o.renderOrder = order; o.matrixAutoUpdate = false; par.add(o); return o; }
  geo(q, keep) { const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), k)); f('position', q.pos, 3); f('normal', q.nor, 3); f('uv', q.uv, 2); f('mat', q.mat, 1); if (q.lm) f('lm', q.lm, 2); if (q.ext) f('ext', q.ext, 2); g.setIndex(keep ? q.idx.filter((_, i) => keep(q.mat[q.idx[i - i % 3]])) : q.idx); return g; }
  // pictures are unpacked beside the page, not in it, so nothing on screen waits for them
  async tex(url, o = {}) {
    const set = { colorSpace: THREE.NoColorSpace, flipY: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, premultiplyAlpha: false, ...o }; let im = null;
    if (typeof createImageBitmap === 'function' && !/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) try { const a = await fetch(this.base + url); if (a.ok) im = await createImageBitmap(await a.blob(), { imageOrientation: set.flipY ? 'flipY' : 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { im = null; }
    if (im) set.flipY = false; else im = await new Promise((res, rej) => { const m = new Image(); m.decoding = 'async'; m.onload = async () => { try { await m.decode?.(); } catch {} res(m); }; m.onerror = () => rej(new Error('could not load ' + url)); m.src = this.base + url; });
    const t = new THREE.Texture(im); Object.assign(t, set); if (im.close) t.onUpdate = () => { im.close(); t.onUpdate = null; }; t.needsUpdate = true; return t;
  }
  async load(tick = () => {}) {
    const U = this.U, s = this.low ? 's' : '', m = this.low ? '-s' : '', sr = { colorSpace: THREE.SRGBColorSpace, flipY: true, anisotropy: this.weak ? 2 : 8 }, rep = { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 4 }; let n = 0; const jobs = [['uL0', `bake/light0${s}.webp`, sr], ['uL1', `bake/light1${s}.webp`, sr], ['uL2', `bake/light2${s}.webp`, sr], ['uPL', 'bake/props.webp', { colorSpace: THREE.SRGBColorSpace, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }], ['uRip', 'img/ripple.webp', rep], ['uLeaf', 'img/leaves.webp', { anisotropy: 4 }], ['uCloud', 'img/clouds.webp', {}]];
    const T = [], breath = () => new Promise(r => setTimeout(r)), step = k => tick(k * .86), all = jobs.length + 2, late = [['room', `img/room${m}.webp`, { anisotropy: this.weak ? 4 : 8 }], ['dusk', `img/dusk${m}.webp`, { flipY: true, generateMipmaps: false, minFilter: THREE.LinearFilter }]], pics = {};
    const got = Promise.all([...jobs.map(async ([k, u, o]) => { U[k].value = await this.tex(u, o); T.push(U[k].value); step(++n / all); }), ...late.map(async ([k, u, o]) => { try { pics[k] = await this.tex(u, o); T.push(pics[k]); } catch (e) { console.warn(e); } step(++n / all); })]); got.catch(() => {});
    await breath(); await this.make(breath); await got; this.post = new Post(this.r, this.noise, U.uRip.value, this.weak, this.lean); this.resize(); this.room.u.uPhoto.value = pics.room || null; this.post.U.tPhoto.value = pics.dusk || null;
    for (const x of T) { this.r.initTexture(x); await breath(); } tick(.88);
  }
  async make(breath) {
    const low = this.low, D = THREE.DoubleSide, m = build(); await breath(); m.pack(4096, 4); await breath(); const all = this.geo(m), sub = k => { const g = new THREE.BufferGeometry(); for (const n in all.attributes) g.setAttribute(n, all.attributes[n]); g.setIndex(m.idx.filter((_, i) => k(m.mat[m.idx[i - i % 3]]))); return g; };
    this.build = this.mesh(sub(k => k !== 8 && !GROUND_IDS.has(k)), this.mat(STATIC_V, BUILD_F), 1); this.floor = this.mesh(sub(k => GROUND_IDS.has(k)), this.mat(STATIC_V, GROUND_F), 3); this.tiles = this.mesh(sub(k => k === 8), this.mat(STATIC_V, TILE_F, { side: D }), 2);
    await breath(); const p = buildProps(); await breath(); this.U.uRows.value = Math.ceil(p.mat.length / 256);
    { // furniture in blocks of 16 metres, so blocks out of view can be left out
      const q = this.geo(p), M = this.mat(L.PROP_V, L.PROP_F, { side: D }), box = new Map(), X = p.pos, I = p.idx; for (let i = 0; i < I.length; i += 3) { const k = Math.floor((X[I[i] * 3] + 400) / 16) * 1000 + Math.floor((X[I[i] * 3 + 2] + 400) / 16); let b = box.get(k); if (!b) box.set(k, b = []); b.push(I[i], I[i + 1], I[i + 2]); }
      this.props = [...box.values()].map(ix => { const g = new THREE.BufferGeometry(); for (const n in q.attributes) g.setAttribute(n, q.attributes[n]); g.setIndex(ix); const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const v of ix) for (let k = 0; k < 3; k++) { const x = X[v * 3 + k]; if (x < lo[k]) lo[k] = x; if (x > hi[k]) hi[k] = x; } const o = this.mesh(g, M, 0); o.ball = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + .3]; return o; }); }
    await breath();
    // trees: detailed ones round the ring, light ones far away
    const glow = t => TREELAMPS.reduce((a, [x, z]) => a + 5 / ((t.x - x) ** 2 + (t.z - z) ** 2 + 6), 0), near = TREES.filter(t => Math.hypot(t.x, t.z) < 62), far = TREES.filter(t => Math.hypot(t.x, t.z) >= 62), F = low ? 260 : this.weak ? 460 : 820;
    for (let i = 0; i < F; i++) { const a = rnd(i + 900) * 6.2832, d = 95 + rnd(i + 1900) ** .62 * 1500, x = Math.cos(a) * d, z = Math.sin(a) * d; if (x < -44 && x > -205 && Math.abs(z + 35) < 120) continue; if (Math.abs(x + 158 - z * .131) < 34) continue; far.push({ x, z, s: .8 + rnd(i + 2900) * .95, r: rnd(i) * 6.28, k: rnd(i + 3900) > .6 ? 1 : 0 }); }
    const treeM = this.mat(L.TREE_V, L.TREE_F, { side: D, alphaToCoverage: false }); this.trees = []; for (const [list, n] of [[near, low ? 130 : this.weak ? 210 : 420], [far, low ? 26 : this.weak ? 34 : 46]]) for (const kind of [0, 1]) { const T = list.filter(t => t.k === kind); if (!T.length) continue; const src = this.geo(tree(kind, n)), g = new THREE.InstancedBufferGeometry(); for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); g.setIndex(src.index); const slot = n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(T.length * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }; const o = this.mesh(g, treeM, 4); o.a = slot('iA'); o.b = slot('iB'); o.far = list === far; o.list = T.map(t => ({ x: t.x, z: t.z, s: t.s, d: 0, a: [t.x, t.z, t.s, t.r], b: [rnd(t.x * 3.3 + t.z), Math.min(1.6, glow(t)), 0, .86 + rnd(t.z * 1.7) * .34] })); o.pick = []; this.trees.push(o); await breath(); }
    this.room = new Room(this); await breath();
    this.quad = new THREE.PlaneGeometry(2, 2); const inst = (base, attrs, n) => { const g = new THREE.InstancedBufferGeometry(); for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); g.setIndex(base.index); for (const [k, a, s, dyn] of attrs) { const b = new THREE.InstancedBufferAttribute(a, s); if (dyn) b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); } g.instanceCount = n; return g; };
    { const A = new Float32Array(far.length * 4); far.forEach((t, i) => A.set([t.x, t.z, t.s, 0], i * 4)); this.shade = this.mesh(inst(this.quad, [['iA', A, 4]], far.length), this.mat(L.SHADE_V, L.SHADE_F, { side: D, transparent: true, depthWrite: false }), 5); }
    // hills
    { const pos = [], nor = [], idx = [], ridge = (R, H, seed, a0, a1, N) => { const b = pos.length / 3, rows = 7, hf = (a, k) => { let h = 0, q = 1; for (let o = 0; o < 6; o++) { const f = 5 * 2 ** o; h += q * Math.abs(Math.sin(a * f + seed * 7.1 + o * 1.9 + Math.sin(a * f * .37 + seed) * 1.7)); q *= .52; } const env = Math.sin(Math.PI * clamp((a - a0) / (a1 - a0), 0, 1)) ** .55; return H * env * (h / 1.75) * k; }; const P = (i, j) => { const a = a0 + (a1 - a0) * i / N, k = j / (rows - 1), r = R + k * H * 3.4 - Math.abs(Math.sin(a * 31 + j * 2.1 + seed)) * H * .5 * k; return [Math.cos(a) * r, -30 + (hf(a, k ** 1.25) + 30) * 1.0 - (j === 0 ? 40 : 0), Math.sin(a) * r]; };
      for (let i = 0; i <= N; i++) for (let j = 0; j < rows; j++) { const p0 = P(i, j), px = P(Math.min(N, i + 1), j), pm = P(Math.max(0, i - 1), j), py = P(i, Math.min(rows - 1, j + 1)), pn = P(i, Math.max(0, j - 1)); pos.push(...p0); const u = px.map((q, k) => q - pm[k]), w = py.map((q, k) => q - pn[k]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (n[1] < 0) n = n.map(q => -q); const l = Math.hypot(...n) || 1; nor.push(...n.map(q => q / l)); } for (let i = 0; i < N; i++) for (let j = 0; j < rows - 1; j++) { const k = b + i * rows + j; idx.push(k, k + 1, k + rows, k + 1, k + rows + 1, k + rows); } };
      ridge(3100, 210, 1, 2.35, 4.25, 260); ridge(4300, 330, 2, 1.7, 4.9, 300); ridge(3900, 190, 3, -.9, 1.2, 220); ridge(5600, 420, 4, -2.2, 2.2, 260); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); this.hills = this.mesh(g, this.mat(L.HILL_V, L.HILL_F, { side: D }), 7); }
    this.dome = this.mesh(new THREE.SphereGeometry(10, 48, 32), this.mat(L.SKY_V, L.SKY_F, { side: D, depthWrite: false }), 8);
    { const g = new THREE.CircleGeometry(1, 128); g.rotateX(-Math.PI / 2); const a = g.attributes.position, c = Math.cos(POOL.tilt), s = Math.sin(POOL.tilt); for (let i = 0; i < a.count; i++) { const x = a.getX(i) * POOL.a, z = a.getZ(i) * POOL.b; a.setXYZ(i, x * c - z * s, POOL.y, x * s + z * c); } this.water = this.mesh(g, this.mat(L.WATER_V, L.WATER_F, { side: D, transparent: true, depthWrite: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }), 9); }
    await breath();
    // lamps, and the strings of lights for a celebration
    const G = [], add = (p, sz, c, k) => G.push([...p, sz, ...c, k]); const SZ = { pendant: [.34, 1.5], wall: [.44, 1.7], pav: [.34, 1.25], path: [.30, 1.0], door: [.5, 1.2], front: [1.2, 1.5], pole: [1.8, 1.9] }; for (const l of LAMPS) if (SZ[l.k]) add(l.p, SZ[l.k][0], l.c.map(c => c * SZ[l.k][1]), 0);
    const apex = inPav(0, 4.35, 0), lines = []; [2, 3, 4, 5, 6, 7, 8, 9].forEach((bi, q) => { const e = inBlock(BLOCKS[bi], 0, 3.72, 4.86), n = Math.round(Math.hypot(e[0] - apex[0], e[2] - apex[2]) / .82); let pr = null; for (let i = 0; i <= n; i++) { const t = i / n, sag = 4 * t * (1 - t) * (.55 + n * .022), p = [mix(apex[0], e[0], t), mix(apex[1], e[1], t) - sag, mix(apex[2], e[2], t)]; if (i && i < n) add([p[0], p[1] - .07, p[2]], .135, [1.9, 1.05, .40], .04 + .90 * t); if (pr) lines.push(...pr, ...p); pr = p; } });
    BLOCKS.forEach((b, bi) => { const c = BLOCKS[(bi + 1) % 11]; if (bi === 10 || bi === 0) return; const a = inBlock(b, 4.75, 3.2, 4.86), e = inBlock(b, -4.75, 3.2, 4.86); for (let i = 0; i < 20; i++) { const t = (i + .5) / 20; add([mix(a[0], e[0], t), 3.20 - .06 * Math.abs(Math.sin(t * Math.PI * 5)), mix(a[2], e[2], t)], .10, [1.6, 1.0, .42], .35 + .5 * t); } });
    { const q = new Solid(), pet = (n, r0, r1, h, w, off) => { for (let i = 0; i < n; i++) { const a = (i + off) / n * 6.2832, c = Math.cos(a), s = Math.sin(a), P = (r, y, k) => [c * r - s * k, y, s * r + c * k], A = P(r0, .02, 0), B = P((r0 + r1) / 2, h * .55, w), C = P(r1, h, 0), D2 = P((r0 + r1) / 2, h * .55, -w), nn = [-c * .5, .8, -s * .5]; q.patch(1, [A, B, C, D2].map(p => ({ p, n: nn, c: [0, 0], u: [0, 0] })), [0, 1, 2, 0, 2, 3]); } }; pet(8, .05, .26, .075, .055, 0); pet(8, .04, .17, .135, .045, .5); q.lathe(1, [[.05, .02], [.085, .075], [.06, .08], [0, .06]], 10); for (let i = q.uv.length - 88; i < q.uv.length; i += 2) q.uv[i] = 1; const n = low ? 22 : 40, A = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = i * 2.39996, r = Math.sqrt((i + .7) / n) * .90, u = Math.cos(a) * r * POOL.a, w = Math.sin(a) * r * POOL.b, c = Math.cos(POOL.tilt), s = Math.sin(POOL.tilt), x = u * c - w * s, z = u * s + w * c, k = rnd(i * 3.3); if (Math.hypot(x - PAV.x, z - PAV.z) < 4.6) { A.set([999, 999, 0, 0], i * 4); continue; } A.set([x, z, 1.05 + rnd(i) * .35, k], i * 4); G.push([x, POOL.y + .15, z, .23, 1.6, .74, .22, .30 + k * .5]); } this.diya = this.mesh(inst(this.geo(q), [['iA', A, 4]], n), this.mat(L.DIYA_V, L.DIYA_F, { side: D }), 6); }
    { const A = new Float32Array(G.length * 4), B = new Float32Array(G.length * 4); G.forEach((g, i) => { A.set(g.slice(0, 4), i * 4); B.set(g.slice(4), i * 4); }); this.glows = this.mesh(inst(this.quad, [['iA', A, 4], ['iB', B, 4]], G.length), this.mat(L.GLOW_V, L.GLOW_F, { side: D, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }), 12); const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3)); this.cable = new THREE.LineSegments(lg, this.mat(L.LINE_V, L.LINE_F, { transparent: true, depthWrite: false })); this.cable.frustumCulled = false; this.cable.renderOrder = 10; this.root.add(this.cable); }
    await breath();
    // traffic
    { const c0 = new Solid(); car(c0); const t0 = new Solid(); car(t0, .5, true); const N = low ? 26 : 64, lane = [-11.6, -8.5, -5.4, 5.4, 8.5, 11.6], mk = (n, off) => { const A = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const o = lane[Math.floor(rnd(i * 3 + off) * 6)]; A.set([o, rnd(i * 7 + off) * 1300, (Math.abs(o) > 10 ? 13 : Math.abs(o) > 7 ? 19 : 25) * (.9 + rnd(i + off) * .2) * (off ? .7 : 1), rnd(i * 5 + off)], i * 4); } return A; }; const a = mk(N, 0), b = mk(Math.round(N * .4), 40); this.cars = [this.mesh(inst(this.geo(c0), [['iA', a, 4]], N), this.mat(L.CAR_V, L.CAR_F, { side: D }), 6), this.mesh(inst(this.geo(t0), [['iA', b, 4]], b.length / 4), this.mat(L.CAR_V, L.CAR_F, { side: D }), 6)]; const n = N + b.length / 4, BA = new Float32Array(n * 4 * 4), BE = new Float32Array(n * 4 * 2); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const src = i < N ? a.subarray(i * 4, i * 4 + 4) : b.subarray((i - N) * 4, (i - N) * 4 + 4); BA.set(src, (i * 4 + k) * 4); BE.set([k < 2 ? 1 : 0, k % 2 ? 1 : -1], (i * 4 + k) * 2); } this.beams = this.mesh(inst(this.quad, [['iA', BA, 4], ['iE', BE, 2]], n * 4), this.mat(L.BEAM_V, L.GLOW_F, { side: D, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }), 12); }
    // paper lanterns
    { const q = new Solid(); q.lathe(1, [[.20, -.36], [.245, -.1], [.27, .18], [.22, .36], [0, .43]], 12); const n = low ? 90 : 210, A = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = rnd(i * 3.7) * 6.2832, d = Math.sqrt(rnd(i * 9.1)) * 30, far = i % 3 === 2; A.set([far ? -30 + (rnd(i * 9.1) - .5) * 170 : Math.cos(a) * d * 1.15, far ? 330 : 46 + rnd(i * 2.3) * 90, far ? 5 + (rnd(i * 3.7) - .5) * 130 : Math.sin(a) * d * .85, rnd(i * 5.9)], i * 4); } this.paper = this.mesh(inst(this.geo(q), [['iA', A, 4]], n), this.mat(L.PAPER_V, L.PAPER_F, { side: D }), 6); }
    { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .32, .12, 0, 0, 0, 0, -.30, 0, 0, .32, 0, 0, -.30, -.12, 0, 0, .10, 0, .12, .95, .02, -.10, .10, 0, -.14, -.10, 0, .12, -.10, 0, -.14, -.95, .02, -.10], 3)); const n = 18, A = new Float32Array(n * 4); for (let i = 0; i < n; i++) A.set([(rnd(i) - .5) * 26, (rnd(i + 9) - .5) * 9, (rnd(i + 19) - .5) * 20, i * 1.0], i * 4); this.birds = this.mesh(inst(g, [['iA', A, 4]], n), this.mat(L.BIRD_V, L.BIRD_F, { side: D }), 6); }
    // the sea of clouds
    { const n = low ? 104 : this.weak ? 130 : 190, C = this.clouds = []; for (let i = 0; i < n; i++) { const a = rnd(i * 2.7 + 5) * 6.2832, wide = i % 5 > 2, d = wide ? 900 + rnd(i * 5.3 + 1) * 2700 : Math.sqrt(rnd(i * 5.3 + 1)) * 960, hi = !wide && rnd(i * 7.7) > .86, s = wide ? 230 + rnd(i * 3.3) * 260 : (hi ? 105 : 78) + rnd(i * 3.3) * 84; C.push({ wide, x: Math.cos(a) * d, y: (wide ? 92 : 120) + (rnd(i * 1.9) - .5) * 34 + (hi ? 30 : 0), z: Math.sin(a) * d, s, c: hi ? [2, 7][i % 2] : [0, 1, 3, 4, 6, 0, 1, 5][Math.floor(rnd(i * 4.1) * 8)], f: rnd(i * 6.1) > .5 ? 1 : -1, a: .86 + rnd(i) * .14 }); } this.cA = new Float32Array(n * 4); this.cB = new Float32Array(n * 4); const g = inst(this.quad, [['iA', this.cA, 4, 1], ['iB', this.cB, 4, 1]], n); this.cloudG = g; this.mesh(g, this.mat(L.CLOUD_V, L.CLOUD_F, { side: D, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }), 0, this.sky); }
  }
  resize() {
    const w = this.cw = this.r.domElement.clientWidth || innerWidth, h = this.ch = this.r.domElement.clientHeight || innerHeight, d = Math.min(devicePixelRatio || 1, this.max, Math.sqrt(4.2e6 / (w * h))) * this.scale; this.w = Math.max(2, Math.round(w * d)); this.h = Math.max(2, Math.round(h * d)); this.r.setPixelRatio(1); this.r.setSize(this.w, this.h, false); for (const o of [this.main, this.fog, ...(this.mirrors || [])]) o?.dispose();
    this.main = new THREE.WebGLRenderTarget(this.w, this.h, { ...this.lean, samples: this.weak ? 0 : 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.mirrors = (this.weak ? [.42, .28] : [.5]).map(k => new THREE.WebGLRenderTarget(Math.round(this.w * k), Math.round(this.h * k), { ...this.lean, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter })); this.mirror = this.mirrors[0]; const q = this.weak ? 2.6 : 2; this.fog = new THREE.WebGLRenderTarget(Math.round(this.w / q), Math.round(this.h / q), { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.U.uMirror.value = this.mirror.texture; this.post?.size(this.w, this.h); this.aspect = w / h;
  }
  // draw into a part of a sheet: the sheet itself stays, so changing the sharpness costs nothing
  part(rt, k) { const w = Math.max(2, Math.round(rt.width * k)), h = Math.max(2, Math.round(rt.height * k)); rt.viewport.set(0, 0, w, h); rt.scissor.set(0, 0, w, h); rt.scissorTest = k < 1; return [w, h]; }
  // what can not be in the picture is not sent to the graphics chip; near trees go first, so they hide what is behind them
  sift(pool) {
    const c = this.cam, F = this.view || (this.view = new THREE.Frustum()), M = this.vp || (this.vp = new THREE.Matrix4()); F.setFromProjectionMatrix(M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); const Q = F.planes, hit = (x, y, z, r) => { for (let i = 0; i < 4; i++) { const p = Q[i], n = p.normal; if (n.x * x + n.y * y + n.z * z + p.constant < -r) return false; } return true; }, X = c.position.x, Z = c.position.z, W = 2 * POOL.y;
    for (const o of this.props) { const [x, y, z, r] = o.ball; o.visible = hit(x, y, z, r) || (pool && hit(x, W - y, z, r)); }
    for (const o of this.trees) { const L = o.pick, two = pool && !o.far; let n = 0; for (const t of o.list) { const y = 4.1 * t.s, r = 5.4 * t.s; if (hit(t.x, y, t.z, r) || (two && hit(t.x, W - y, t.z, r))) { t.d = (t.x - X) ** 2 + (t.z - Z) ** 2; L[n++] = t; } } L.length = n; if (!o.far) L.sort((a, b) => a.d - b.d); const A = o.a.array, B = o.b.array; for (let i = 0; i < n; i++) { const t = L[i], k = i * 4; for (let j = 0; j < 4; j++) { A[k + j] = t.a[j]; B[k + j] = t.b[j]; } } o.a.needsUpdate = o.b.needsUpdate = true; o.geometry.instanceCount = n; }
  }
  // draws every kind of moment once, very small, behind the loading screen, so that nothing has to be prepared during a flight
  async warm(states, tick = () => {}) {
    const r = this.r, g = r.getContext(), P = this.post, keys = new Set([0, ALL]), breath = () => new Promise(r => setTimeout(r)); for (const s of states) { const k = this.key(s, s.pos[1]); for (const q of [k, k & ~RAYS, s.tod < 1.5 && !this.low ? k | RAYS : k]) { keys.add(q); keys.add(q | WHITE); } }
    const all = new THREE.Scene(); for (const k of keys) { const m = new THREE.Mesh(P.q.geometry, P.make(k)); all.add(m); } for (const m of [P.down, P.up]) all.add(new THREE.Mesh(P.q.geometry, m));
    await Promise.all([r.compileAsync(this.world, this.cam), r.compileAsync(this.sky, this.cam), r.compileAsync(all, P.cam)]); tick(.94);
    for (const p of r.info.programs) { if (!g.getProgramParameter(p.program, g.LINK_STATUS)) throw new Error('a shader does not work here: ' + g.getProgramInfoLog(p.program)); p.getUniforms(); p.getAttributes(); }
    this.tiny = .05; const was = this.meter; this.meter = null; let t = 0, n = 0; for (const s of states) { if (s.draw) { this.render(s, t += .05); if (++n % 3 === 0) await breath(); } }
    r.setViewport(0, 0, 64, 36); for (const k of keys) { P.pass(P.make(k), null); P.ready.add(k); } r.setViewport(0, 0, this.w, this.h); this.tiny = 0; this.meter = was; this.last = -1; g.flush(); const f = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0), t0 = performance.now(); while (f && performance.now() - t0 < 4000 && g.getSyncParameter(f, g.SYNC_STATUS) !== g.SIGNALED) await new Promise(r => setTimeout(r, 12)); if (f) g.deleteSync(f); tick(1);
  }
  // which effects this moment needs
  key(st, y) { const line = (POOL.y + .16 - y) / .205, c = st.curtain || 0; return (line > -.2 ? WET : 0) | (st.photo > 0 ? PHOTO : 0) | ((st.veil ?? 1) > .004 && y > 24 ? CLOUD : 0) | (c > 0 && c < 2 ? CURTAIN : 0) | (st.white > 0 ? WHITE : 0); }
  // a drop falls into the pool at world x,z
  splash(x, z, k = 1) { this.U.uDrops.value[this.drop++ % 8].set(x, z, .001, k); }
  time(t) { const U = this.U, w = U.uW.value; t = clamp(t, 0, 3); U.uTod.value = t; w.set(Math.max(0, 1 - t), t < 1 ? t : Math.max(0, 2 - t), clamp(t - 1, 0, 1)); const d = v3(pick('dir', t)).normalize(); U.uSun.value.copy(d); for (const [u, k] of [['uSunC', 'sun'], ['uSkyUp', 'up'], ['uHazeA', 'hazeA'], ['uHazeB', 'hazeB'], ['uGround', 'ground']]) U[u].value.set(...pick(k, t)); U.uHazeD.value = pick('hazeD', t); }
  render(st, now) {
    const U = this.U, r = this.r, c = this.cam, P = this.post.U, g = r.getContext(), dt = this.last < 0 ? .016 : Math.min(.1, now - this.last), k = this.tiny || this.k; this.last = now; r.info.reset(); this.read(); const q = this.meter && this.asked.length < 5 ? this.spare.pop() || g.createQuery() : null; if (q) g.beginQuery(this.meter.TIME_ELAPSED_EXT, q); U.uTime.value = now; this.time(st.tod); for (const d of U.uDrops.value) if (d.z > 0) d.z += dt;
    c.position.set(...st.pos); c.up.set(Math.sin(st.roll || 0), Math.cos(st.roll || 0), 0); c.lookAt(...st.at); c.fov = st.fov; c.aspect = this.aspect; const y = c.position.y; c.near = st.near || clamp((y - 5) * .10, .07, 14); c.far = 9000; c.updateProjectionMatrix(); if (st.shift || st.sx) { c.projectionMatrix.elements[9] = st.shift || 0; c.projectionMatrix.elements[8] = -(st.sx || 0); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); } c.updateMatrixWorld(true); const ex = pick('ex', st.tod) * (st.ex ?? 1); this.room.show(!!st.room, { ex, gold: clamp(st.tod, 0, 1) });
    { const e = c.matrixWorld.elements, p = this.prev || (this.prev = new Float32Array(16)); let d = 0; for (let i = 0; i < 16; i++) { d += Math.abs(e[i] - p[i]); p[i] = e[i]; } this.still = d < .02; } const under = y < POOL.y - .045; U.uUnder.value = under ? 1 : 0; U.uDoor.value = st.door || 0; U.uFest.value = st.fest || 0; U.uRise.value = st.rise || 0; U.uGlow.value = st.glow ?? 1; U.uVeil.value = st.veil ?? 1; U.uPolish.value = st.polish ?? 1; U.uFlock.value.set(...(st.flock || [0, 24, 0])); U.uCirrus.value = st.cirrus ?? 1; U.uChop.value = st.chop ?? 1; const deep = st.tod > .05, night = U.uW.value.z > .02;
    this.glows.visible = U.uW.value.z + U.uW.value.y > .02; this.beams.visible = this.glows.visible; this.cable.visible = U.uFest.value > .01; this.diya.visible = U.uFest.value > .2 && !under; this.paper.visible = U.uRise.value > .003; this.birds.visible = U.uW.value.z < .6; for (const o of this.cars) o.visible = y > 9; this.hills.visible = !under; this.shade.visible = !night && !under;
    // the mirror picture for water and polished stone
    const seesPool = y < (this.weak ? 34 : 95) && !under && !(st.nomirror); U.uFar.value = seesPool ? 0 : 1; this.sift(seesPool); if (seesPool) { const m = this.mirrors[k < .9 && this.mirrors[1] ? 1 : 0]; if (m !== this.mirror) { this.mirror = m; U.uMirror.value = m.texture; this.fresh = true; } } if (seesPool && !(this.weak && this.frame % 2 && this.still && !this.fresh)) { this.fresh = false; U.uPass.value = 1; { const [w, h] = this.part(this.mirror, this.tiny || 1); U.uRes.value.set(w, h); } this.eye.set(c.position.x, 2 * POOL.y - y, c.position.z); this.root.scale.y = -1; this.root.position.y = 2 * POOL.y; this.root.updateMatrixWorld(true); U.uFlip.value = -1; const hide = [this.diya, this.room.o, this.floor, this.tiles, this.water, ...this.cars, this.shade, ...this.trees.filter(t => t.far), this.beams], was = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; }); const hv = this.hills.visible; if (this.weak) this.hills.visible = false; r.setRenderTarget(this.mirror); r.clear(); r.render(this.world, c); hide.forEach((o, i) => { o.visible = was[i]; }); this.hills.visible = hv; this.root.scale.y = 1; this.root.position.y = 0; this.root.updateMatrixWorld(true); U.uFlip.value = 1; }
    U.uPass.value = 0; { const [w, h] = this.part(this.main, k); U.uRes.value.set(w, h); P.win.value.set(w / this.w, h / this.h); } this.eye.copy(c.position); this.water.visible = true; r.setRenderTarget(this.main); r.clear(); r.render(this.world, c); if (st.after) st.after(this);
    const clouds = (st.veil ?? 1) > .004 && y > 24; if (clouds) { this.part(this.fog, this.tiny || 1); const f = new THREE.Vector3(); c.getWorldDirection(f); const C = this.clouds, W = 1000; for (const q of C) { q.X = q.wide ? q.x : ((q.x + now * 1.6 + W * 3) % (W * 2)) - W; q.d = (q.X - c.position.x) * f.x + (q.y - y) * f.y + (q.z - c.position.z) * f.z; } C.sort((a, b) => b.d - a.d); C.forEach((q, i) => { this.cA.set([q.X, q.y, q.z, q.s], i * 4); this.cB.set([q.c, q.d > 0 ? q.a : 0, q.f, 1], i * 4); }); this.cloudG.attributes.iA.needsUpdate = this.cloudG.attributes.iB.needsUpdate = true; r.setRenderTarget(this.fog); r.setClearColor(0, 0); r.clear(); r.render(this.sky, c); }
    P.tMain.value = this.main.texture; P.tCloud.value = this.fog.texture; this.post.glow(this.main.texture, this.w, this.h, 1.05 / pick('ex', st.tod)); P.t.value = now; P.under.value = under ? 1 : 0; P.line.value = (POOL.y + .16 - y) / .205; P.ex.value = ex; P.bloom.value = pick('bloom', st.tod) * (st.bloom ?? 1); P.warm.value = U.uW.value.y; P.night.value = U.uW.value.z; for (const k of ['photo', 'curtain', 'white']) P[k].value = st[k] || 0; if (st.whiteC) P.whiteC.value.set(...st.whiteC);
    { const s = U.uSun.value.clone().multiplyScalar(4000).add(c.position).project(c), on = s.z < 1 && U.uW.value.z < .5 ? clamp(1.35 - Math.max(Math.abs(s.x), Math.abs(s.y)), 0, 1) : 0; P.sunUv.value.set(s.x * .5 + .5, s.y * .5 + .5, on); P.rays.value = on > .01 && !this.low ? (st.rays ?? (U.uW.value.y * .9 + .25)) : 0; }
    if (this.tiny) r.setViewport(0, 0, this.w * k, this.h * k); this.post.finish(this.key(st, y) | (P.rays.value > 0 ? RAYS : 0)); if (this.tiny) r.setViewport(0, 0, this.w, this.h); if (q) { g.endQuery(this.meter.TIME_ELAPSED_EXT); this.asked.push(q); } this.frame++;
  }
  // the answers of the time meter come a few pictures later
  read() { const g = this.r.getContext(), m = this.meter; while (m && this.asked.length && g.getQueryParameter(this.asked[0], g.QUERY_RESULT_AVAILABLE)) { const q = this.asked.shift(), v = g.getQueryParameter(q, g.QUERY_RESULT) / 1e6; this.spare.push(q); if (v > .05 && v < 400 && !g.getParameter(m.GPU_DISJOINT_EXT)) this.gpu = this.gpu ? this.gpu + (v - this.gpu) * .22 : v; } }
  // screen place of a world point: [x, y, in front?]
  spot(p) { const v = v3(p).project(this.cam); return [(v.x * .5 + .5), (-v.y * .5 + .5), v.z < 1]; }
}

return{lean,Stage};})();
const $world_flight=(()=>{// The route: one unbroken flight from sunrise above the clouds to the stars. s counts the pages: 0 sky, 1 above, 2 pool ... 10 night sky.
const { BLOCKS, HERO, DUSK, inBlock }=$world_layout;
const { inRoom, roomLook, RM }=$world_room;
const PAGES = ['sky', 'above', 'pool', 'cottages', 'room', 'dining', 'dark', 'celebrate', 'packages', 'reach', 'book'];
const H = (x, y, z) => inBlock(BLOCKS[HERO], x, y, z), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const fwd = (p, d, k = 40) => p.map((x, i) => x + d[i] * k), duskAt = [DUSK.x + Math.cos(DUSK.yaw) * 10, DUSK.y, DUSK.z + Math.sin(DUSK.yaw) * 10], room0 = inRoom(RM.x, RM.y, RM.z);
const K = [ // s, where the camera is, what it looks at, lens
  [0, [172, 252, -8], fwd([172, 252, -8], [-.745, .078, .667]), 46],
  [.25, [158, 244, 2], fwd([158, 244, 2], [-.76, .035, .65]), 47],
  [.45, [122, 205, 20], [-26, 92, 26], 50], [.60, [90, 150, 36], [-10, 8, 2], 50], [.76, [62, 102, 42], [-5, 0, -3], 47],
  [1, [31, 59, 41], [-4, 0, -4], 43], [1.25, [20, 56, 45], [-4, 0, -4], 43],
  [1.48, [45, 33, 20], [-2, 0, -2], 48], [1.70, [35, 13, 6.5], [-5, 1, -1.5], 54], [1.86, [21.5, 4.7, 3.0], [-10, 1.2, -2.2], 56],
  [2, [12.6, 1.05, 1.7], [-13, 2.05, -2.5], 52], [2.25, [9.0, .82, 1.1], [-13, 1.9, -2.5], 52],
  [2.48, [2.6, .72, -.6], [-9.5, 1.5, -7.5], 54], [2.74, [.0, 1.15, -5.2], [-8, 1.7, -14.5], 53],
  [3, [-1.2, 1.5, -8.2], [-9.4, 1.95, -15.6], 50], [3.25, [-2.4, 1.52, -8.9], [-9.2, 1.9, -15.8], 49],
  [3.42, H(2.3, 1.52, 8.4), H(2.2, 1.48, 2.6), 48], [3.55, H(2.2, 1.46, 6.0), H(2.2, 1.42, 2.6), 46], [3.70, H(2.2, 1.42, 4.1), H(2.2, 1.40, 2.0), 44], [3.72, H(2.2, 1.42, 4.05), H(2.2, 1.40, 2.0), 44],
  [3.721, room0, roomLook(), 'room'], [4, inRoom(RM.x - .06, RM.y + .01, RM.z + .10), roomLook(), 'room'], [4.25, inRoom(RM.x - .22, RM.y + .04, RM.z + .42), roomLook(10, .06), 'room'],
  [4.33, inRoom(.72, .82, -3.45), inRoom(-4.05, .95, 6.55), 30], [4.42, inRoom(.36, .86, -2.40), inRoom(-3.0, 1.0, 7.6), 28], [4.54, inRoom(-.30, 1.0, -.80), inRoom(-3.6, 1.0, 8), 41], [4.60, inRoom(-.60, 1.16, .30), inRoom(-3.6, 1.0, 9), 50], [4.70, H(2.05, 1.50, 5.2), [-10.5, 1.2, -3], 54], [4.86, [-6.0, 1.55, -8.0], [-13.4, 1.75, -2.6], 54],
  [5, [-3.9, 1.15, -1.9], [-13.6, 2.15, -2.5], 50], [5.25, [-4.9, 1.10, -1.8], [-13.6, 2.10, -2.5], 50],
  [5.42, [-5.9, .55, -1.5], [-13.4, .9, -2.2], 54], [5.52, [-6.2, -.18, -1.3], [-13, -.55, -1.6], 60], [5.64, [-6.1, -.82, -1.0], [-10.2, -1.0, 5.5], 64], [5.76, [-7.0, -.86, -1.3], [2, -.7, 4.6], 64], [5.88, [-8.9, -.52, -1.6], [8, -.2, .2], 60],
  [6, [DUSK.x, DUSK.y, DUSK.z], duskAt, 'dusk'], [6.25, [DUSK.x, DUSK.y, DUSK.z], duskAt, 'dusk'],
  [6.5, [-8.9, 2.2, .2], [12, 1.6, .8], 54], [7, [-9.2, 5.0, 4.6], [8.5, 1.9, -2.4], 52], [7.25, [-9.9, 5.7, 5.4], [8.0, 1.9, -2.6], 52],
  [7.6, [-14, 21, 27], [1, 0, -1], 50], [8, [13, 43, 41], [-6, 0, -3], 46], [8.25, [21, 45, 37], [-6, 0, -3], 46],
  [8.6, [56, 58, 40], [-26, 0, -8], 46], [9, [82, 50, 38], [-74, 4, -22], 44], [9.25, [88, 53, 31], [-76, 4, -22], 44],
  [9.55, [92, 150, 20], [-120, 110, -40], 50], [10, [70, 232, 24], fwd([70, 232, 24], [-.93, .035, -.36]), 48], [10.3, [60, 236, 28], fwd([60, 236, 28], [-.93, .045, -.36]), 48],
];
// single values along the way: [s, value] ...
const T = {
  tod: [[0, .94], [.40, .90], [.585, .8], [.587, 0], [3.9, 0], [4.02, .02], [4.30, .92], [4.7, 1], [5.5, 1], [5.86, 2], [7.3, 2.02], [8, 2.22], [9.3, 2.32], [9.7, 2.75], [10, 2.86]],
  white: [[.43, 0], [.56, 1], [.60, 1], [.76, 0], [4.30, 0], [4.40, .42], [4.54, .55], [4.68, 0], [9.38, 0], [9.52, .92], [9.62, .92], [9.80, 0]],
  door: [[3.40, 0], [3.66, 1], [3.72, 1], [3.721, 2], [4.665, 2], [4.666, 0]], curtain: [[3.56, 0], [3.715, 1], [3.74, 1], [3.93, 2], [3.94, 0]], room: [[3.72, 0], [3.721, 1], [4.70, 1], [4.701, 0]],
  match: [[5.93, 0], [6, 1], [6.25, 1], [6.32, 0]], chop: [[1.9, .85], [2.6, .75], [4.8, .55], [5.4, .9], [5.9, .5], [6, .05], [6.25, .05], [6.6, .30], [7.4, .5]], fest: [[6.34, 0], [6.96, 1], [8.4, 1], [8.9, .9]], rise: [[6.5, 0], [7.05, 1], [10.2, 1]],
  glow: [[5.9, .55], [6, .28], [6.25, .28], [6.9, 1]], ex: [[0, .46], [.3, .50], [.5, .80], [.585, .95], [.6, 1], [3.70, 1], [3.721, 1.42], [4.25, 1.30], [4.62, 1.04], [5, 1.0], [7, 1.02], [8, 1.16], [9, 1.30], [9.6, 1.12], [10, 1.18]], roll: [[0, 0], [.3, 0], [.52, .10], [.8, .03], [1, 0], [1.3, 0], [1.55, -.09], [1.9, 0], [2.3, 0], [2.6, .05], [2.95, 0], [4.7, 0], [4.8, .035], [4.97, 0]],
  veil: [[0, 1], [.78, 1], [.98, 0], [9.32, 0], [9.5, 1]],
  sx: [[0, 0], [.6, .1], [.95, .24], [1.28, .24], [1.6, 0], [1.9, .10], [2.3, .10], [2.7, .1], [2.95, .20], [3.28, .20], [3.45, 0], [4.7, 0], [4.95, .24], [5.3, .24], [5.6, 0], [6.4, 0], [6.9, .22], [7.3, .22], [7.8, 0], [8.4, 0], [8.9, .22], [9.3, .22], [9.6, 0]],
  // on a tall phone the camera steps back (metres) so the whole ring still fits
  pull: [[.7, 0], [1, 46], [1.3, 46], [1.7, 0], [4.8, 0], [5, 4.2], [5.3, 4.2], [5.42, 0], [7.5, 0], [8, 46], [8.4, 46], [8.7, 40], [9, 40], [9.3, 40], [9.5, 0]],
  sy: [[0, .10], [.4, .1], [.95, .34], [1.3, .34], [1.7, 0], [1.95, .30], [2.3, .30], [2.6, .1], [2.95, .30], [3.28, .30], [3.5, 0], [3.72, 0], [3.722, .20], [4.25, .20], [4.5, 0], [4.95, .36], [5.3, .36], [5.5, 0], [6.4, 0], [6.95, .34], [7.3, .34], [7.6, .1], [7.95, .42], [8.3, .42], [8.95, .56], [9.3, .56], [9.6, 0]], bloom: [[0, .75], [.6, 1], [3.7, 1], [3.721, .55], [4.4, .7], [4.7, 1], [6, .8], [6.25, .8], [7, 1.1]], flockY: [[0, 226], [.4, 200], [.8, 70], [2, 17], [5.4, 15]], hour: [[0, 7.2], [.3, 7.4], [1, 10], [2, 12.5], [2.3, 12.7], [3, 14], [3.6, 14.1], [4, 15.5], [4.25, 17.1], [5, 17.6], [5.3, 17.7], [6, 18.4], [7, 20.5], [8, 22], [9, 23.7], [10, 30]],
};
const lin = (A, s) => { if (s <= A[0][0]) return A[0][1]; for (let i = 1; i < A.length; i++) if (s <= A[i][0]) { const [a, x] = A[i - 1], [b, y] = A[i], t = (s - a) / Math.max(1e-6, b - a); return x + (y - x) * (b - a < .003 ? t : t * t * (3 - 2 * t)); } return A[A.length - 1][1]; };
// smooth curves through the points that never overshoot (monotone cubic), cut where the scene changes behind the curtain
const CUT = K.findIndex(k => k[0] === 3.721); const keys = K.map(([s, p, a, f]) => { const d = a.map((x, i) => x - p[i]), l = Math.hypot(...d); return { s, p, f, yaw: Math.atan2(d[2], d[0]), pit: Math.asin(d[1] / l) }; }); for (let i = 1; i < keys.length; i++) if (i !== CUT) { while (keys[i].yaw - keys[i - 1].yaw > Math.PI) keys[i].yaw -= 2 * Math.PI; while (keys[i].yaw - keys[i - 1].yaw < -Math.PI) keys[i].yaw += 2 * Math.PI; }
const parts = [keys.slice(0, CUT), keys.slice(CUT)]; const curve = (P, get) => { const n = P.length, x = P.map(k => k.s), y = P.map(get), d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i])); m.push(d[0]); for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m.push(0); else { const a = x[i] - x[i - 1], b = x[i + 1] - x[i], w1 = 2 * b + a, w2 = b + 2 * a; m.push((w1 + w2) / (w1 / d[i - 1] + w2 / d[i])); } } m.push(d[n - 2]); return s => { let i = 0; while (i < n - 2 && s > x[i + 1]) i++; const h = x[i + 1] - x[i], t = clamp((s - x[i]) / h), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h * m[i + 1]; }; };
const deg = 180 / Math.PI, vfov = (f, A) => { if (f === 'room') return A >= 1.4997 ? 2 * Math.atan(Math.tan(32.0 / deg) / A) * deg : 45.2; if (f === 'dusk') return duskLens(A).fov; const v = 2 * Math.atan(Math.tan(f / 2 / deg) * (A < 1 ? Math.min(1.42, .62 / A + .38) : 1)) * deg; return A > 2.2 ? v * .92 : v; };
const duskLens = A => { const wide = A >= 1.49971, k = wide ? 1 : 1.49971 / A, h = wide ? 1.49971 / A : 1, v0 = wide ? .975 - h : 0, m0 = 2 * DUSK.f * k; return { fov: 2 * Math.atan(1 / (m0 * A)) * deg, shift: -(1 - 2 * (DUSK.horizon - v0) / h), fit: [1 / k, h, 0, wide ? .025 + .5 * h - .5 : 0] }; };
let cache = { A: 0 };
const curves = A => { if (cache.A === A) return cache.c; const c = parts.map(P => { const q = { x: curve(P, k => k.p[0]), y: curve(P, k => k.p[1]), z: curve(P, k => k.p[2]), yaw: curve(P, k => k.yaw), pit: curve(P, k => k.pit), fov: curve(P, k => vfov(k.f, A)) }; return q; }); cache = { A, c }; return c; };
// ---- an even pace. The keys above say where the camera goes. This says how fast: along the "way" the picture always changes at
// the same rate, so no part of a flight rushes and none drags. Turning and drifting sideways count more than flying straight ahead,
// because they move the whole picture across the screen. s = place on the route, way = how much the picture has moved so far.
const DU = .005, END = 2060, SPLIT = 745, EXACT = [[3.7205, 3.7205], [5.97, 6.28], ...[1, 2, 3, 4, 5, 7, 8, 9, 10].map(i => [i, i])]; let made = { A: 0 };
function road(A) {
  if (made.A === A) return made; const C = curves(A), n = END + 1, U = Float64Array.from({ length: n }, (_, i) => i * DU), P = {}, part = i => (i < SPLIT ? 0 : 1), tall = A < .95 ? clamp((.95 - A) / .45) : 0;
  for (const k of ['x', 'y', 'z', 'yaw', 'pit', 'fov']) P[k] = Float64Array.from(U, (u, i) => C[part(i)][k](u));
  if (tall) for (let i = 0; i < n; i++) { const b = lin(T.pull, U[i]) * tall, c = Math.cos(P.pit[i]); P.x[i] -= Math.cos(P.yaw[i]) * c * b; P.y[i] -= Math.sin(P.pit[i]) * b; P.z[i] -= Math.sin(P.yaw[i]) * c * b; }
  // round off what is left of the corners, except where the place must be exact: where a page rests, the doors, and the real dusk photo
  const wide = U.map(u => .03 / DU * ss(0, .08, Math.min(u, 10.3 - u, ...EXACT.map(([a, b]) => (u < a ? a - u : u > b ? u - b : 0)))));
  for (const k in P) { const a = P[k], o = P[k] = a.slice(); for (let i = 0; i < n; i++) { const g = wide[i]; if (g < .3) continue; const lo = part(i) ? SPLIT : 0, hi = part(i) ? END : SPLIT - 1, m = Math.min(Math.ceil(3 * g), i - lo, hi - i); let sum = 0, all = 0; for (let j = -m; j <= m; j++) { const q = Math.exp(-.5 * (j / g) ** 2); sum += a[i + j] * q; all += q; } o[i] = sum / all; } }
  P.sh = Float64Array.from(U, u => { const m = lin(T.match, u); return duskLens(A).shift * m - (A < .95 ? lin(T.sy, u) * (1 - m) : 0); }); P.sx = Float64Array.from(U, u => (A > 1.05 ? lin(T.sx, u) * (1 - lin(T.match, u)) : 0));
  const tr = (k, f = x => x) => Float64Array.from(U, u => f(lin(T[k], u))), white = tr('white'), cloth = tr('curtain', c => (c <= 1 ? c : Math.max(0, 2 - c))), tod = tr('tod'), door = tr('door', c => Math.min(1, c)), fest = tr('fest'), roll = tr('roll'), inside = tr('room');
  const d = (a, i) => { const lo = part(i) ? SPLIT : 0, hi = part(i) ? END : SPLIT - 1, p = Math.max(lo, i - 1), q = Math.min(hi, i + 1); return (a[q] - a[p]) / ((q - p) * DU); };
  const rate = U.map((u, i) => { const far = inside[i] > .5 ? 4 : clamp(Math.abs(P.y[i]) * 1.15 + 6, 5, 200), c = Math.cos(P.pit[i]), v = [d(P.x, i), d(P.y, i), d(P.z, i)], ahead = v[0] * Math.cos(P.yaw[i]) * c + v[1] * Math.sin(P.pit[i]) + v[2] * Math.sin(P.yaw[i]) * c, side = Math.sqrt(Math.max(0, v[0] ** 2 + v[1] ** 2 + v[2] ** 2 - ahead ** 2)), go = Math.hypot(side, .5 * ahead) / far, turn = 1.15 * Math.hypot(d(P.yaw, i) * c, d(P.pit, i), .5 * d(roll, i)), lens = .5 * Math.hypot(d(P.fov, i) / P.fov[i], d(P.sx, i), d(P.sh, i)), fade = Math.hypot(.55 * d(white, i), .6 * d(cloth, i), white[i] > .85 ? 0 : .3 * d(tod, i), u < 3.72 ? .25 * d(door, i) : 0, .12 * d(fest, i)); return Math.hypot(Math.hypot(go, turn, lens) * (1 - .5 * white[i]) * (1 - .52 * ss(0, .6, -.12 - P.y[i])), Math.min(fade, 9), .1); }); // in cloud and under water there is less to see moving
  const Z = new Float64Array(n), even = rate.map((x, i) => { let sum = 0, all = 0; for (let j = Math.max(0, i - 5); j <= Math.min(END, i + 5); j++) { const q = Math.exp(-.5 * ((j - i) / 2) ** 2); sum += rate[j] * q; all += q; } return sum / all; }); for (let i = 1; i < n; i++) Z[i] = Z[i - 1] + (even[i] + even[i - 1]) / 2 * DU;
  const at = PAGES.map((_, i) => Z[i * 200]), rest = PAGES.map((_, i) => Z[i * 200 + 50]), speed = at.map((z, i) => { const L = i < 10 ? at[i + 1] - z : .4; return L / (1.35 + .72 * L); });
  const toWay = s => { const q = clamp(s, 0, 10.3) / DU, i = Math.min(END - 1, Math.floor(q)); return Z[i] + (Z[i + 1] - Z[i]) * (q - i); }, toPlace = w => { if (w <= 0) return 0; if (w >= Z[END]) return 10.3; let a = 0, b = END; while (b - a > 1) { const m = (a + b) >> 1; if (Z[m] <= w) a = m; else b = m; } return (a + (w - Z[a]) / (Z[b] - Z[a])) * DU; };
  return made = { A, P, at, rest, speed, toWay, toPlace };
}
function stateAt(s, A) {
  const { P } = road(A), q = clamp(s, 0, 10.3) / DU, i = Math.min(END - 1, Math.floor(q)), f = i === SPLIT - 1 ? (s < 3.7205 ? 0 : 1) : q - i, g = k => P[k][i] + (P[k][i + 1] - P[k][i]) * f, v = k => lin(T[k], s);
  const st = { s, p: [g('x'), g('y'), g('z')], yaw: g('yaw'), pit: g('pit'), fov: g('fov'), match: v('match'), shift: g('sh'), sx: g('sx') }; for (const k of ['tod', 'white', 'door', 'curtain', 'room', 'chop', 'fest', 'rise', 'glow', 'ex', 'roll', 'veil', 'bloom', 'hour']) st[k] = v(k); if (s < .6) st.rays = .30; st.room = st.room > .5 ? 1 : 0; st.flock = s < .9 ? [st.p[0] - 74, v('flockY'), st.p[2] + 34] : [2, v('flockY'), -4]; st.whiteC = s < 3 ? [.985, .955, .925] : s < 5 ? [1, .87, .66] : [.16, .18, .29]; return st;
}
// turn a state into what the stage wants, with a little hand movement added
function toCam(st, ox = 0, oy = 0) { const k = 1 - st.match, y = st.yaw + ox * k, q = clamp(st.pit + oy * k, -1.5, 1.5); return { ...st, pos: st.p, at: [st.p[0] + Math.cos(y) * Math.cos(q), st.p[1] + Math.sin(q), st.p[2] + Math.sin(y) * Math.cos(q)] }; }
const nice = { ss, clamp, lin };

return{PAGES,duskLens,road,stateAt,toCam,nice};})();
const $air=(()=>{// The sound of the place, made on the spot: wind up high, water and birds by the pool, crickets after dark,
// and a slow santoor over a tanpura, in raag Yaman. Everything goes dull under water. Off until asked for.
let c = null, out = null, on = false, L = {}, nextBird = 0, nextChirp = 0, st0 = null, mus = null, lid = null, note = null, drone = null, nextLine = 0, nextDrone = 0, dk = 0, li = 0;
const D4 = 293.66, YAMAN = { S: 0, R: 2, G: 4, M: 6, P: 7, D: 9, N: 11 }, LINES = ['N, R G - G R S', 'G M P - M G R G', 'N, R G M D - P', "M D N S' - N D P", 'P M G - R G R S', 'D, N, S - R N, S', "G M D N - S' N D", 'P G R - N, R S'];
// sounds are worked out as plain numbers, so it can happen before the first click and in small pieces
const own = {}; function strike(sec, parts, det) { const sr = 24000, n = Math.floor(sr * sec), out = [new Float32Array(n), new Float32Array(n)], jobs = []; for (let ch = 0; ch < 2; ch++) { const d = out[ch]; for (const [r, a, dec] of parts) jobs.push(() => { const w = 2 * Math.PI * D4 * r * (1 + det[ch]) / sr, k = Math.exp(-1 / (dec * sr)), m = Math.min(n, Math.floor(dec * sr * 6)), C = 2 * Math.cos(w); let e = a, y1 = Math.sin(-w), y2 = Math.sin(-2 * w); for (let i = 0; i < m; i++) { const y = C * y1 - y2; y2 = y1; y1 = y; d[i] += y * e; e *= k; } }); jobs.push(() => { for (let i = 0; i < 40; i++) d[i] *= i / 40; const f = Math.floor(n * .2); for (let i = 0; i < f; i++) d[n - 1 - i] *= i / f; }); } return { sr, out, jobs }; }
const wrap = q => { q.jobs.forEach(j => j()); q.jobs.length = 0; const b = c.createBuffer(q.out.length, q.out[0].length, q.sr); q.out.forEach((d, i) => b.copyToChannel(d, i)); return b; };
const MAKE = { note: () => strike(2.6, [[1, .5, .75], [2.003, .34, .5], [3.01, .22, .34], [4.03, .13, .22], [5.06, .08, .15], [6.1, .05, .1], [8.2, .035, .06]], [.0009, -.0011]), drone: () => strike(4.2, [[1, .34, 1.7], [2, .26, 1.5], [3, .20, 1.3], [4, .15, 1.1], [5, .12, .9], [6, .09, .8], [7, .07, .7], [8, .05, .6], [9, .04, .5]], [.0006, -.0007]), low: () => noise(7, true), high: () => noise(5, false), wind: () => noise(1.8, true), hall: () => { const n = 24000 * 2.6, out = [new Float32Array(n), new Float32Array(n)]; return { sr: 24000, out, jobs: out.map(d => () => { for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2 * .5; }) }; } };
const get = k => own[k] || (own[k] = MAKE[k]());
function hit(buf, semi, at, v, to) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.playbackRate.value = 2 ** (semi / 12); g.gain.value = v; s.connect(g); g.connect(to); s.start(at); } const rnd = (a, b) => a + Math.random() * (b - a);
function noise(sec, brown) { const sr = brown ? 12000 : 24000, d = new Float32Array(sr * sec); return { sr, out: [d], jobs: [() => { let v = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { v = (v + .06 * w) / 1.06; d[i] = v * 3.0; } else d[i] = w; } const f = Math.floor(sr * .4); for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[d.length - f + i] * (1 - k); } }] }; }
function layer(buf, type, freq, q, lfo) { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.loopEnd = buf.duration - .4; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out); s.start(); if (lfo) { const o = c.createOscillator(), a = c.createGain(); o.frequency.value = lfo[0]; a.gain.value = lfo[1]; o.connect(a); a.connect(f.frequency); o.start(); } return g.gain; }
function init() { c = new (window.AudioContext || window.webkitAudioContext)(); out = c.createGain(); out.gain.value = 0; const k = c.createDynamicsCompressor(); k.threshold.value = -18; k.ratio.value = 4; lid = c.createBiquadFilter(); lid.type = 'lowpass'; lid.frequency.value = 18000; lid.Q.value = .4; mus = c.createGain(); mus.gain.value = .9; mus.connect(lid); lid.connect(out); out.connect(k); k.connect(c.destination); const b = wrap(get('low')), w = wrap(get('high')); setTimeout(() => { note = wrap(get('note')); }, 60); setTimeout(() => { drone = wrap(get('drone')); }, 160); setTimeout(() => { const v = c.createConvolver(), w = c.createGain(), q = get('hall'), ir = c.createBuffer(2, Math.floor(c.sampleRate * 2.6), c.sampleRate); q.jobs.forEach(j => j()); q.jobs.length = 0; for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch), a = q.out[ch], k = a.length / d.length; for (let i = 0; i < d.length; i++) d[i] = a[Math.floor(i * k)]; } v.buffer = ir; w.gain.value = .30; mus.connect(v); v.connect(w); w.connect(lid); }, 260); L = { wind: layer(b, 'bandpass', 420, .6, [.09, 210]), lap: layer(b, 'lowpass', 720, .5, [.33, 260]), hush: layer(w, 'bandpass', 5200, .5, [.12, 1400]), deep: layer(b, 'lowpass', 190, .9, [.2, 60]) }; }
const tone = (type, f0, f1, at, len, v) => { const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.02, len * .2)); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .05); };
let gust = null, told = -1; const Air = {
  // opening the sound device can take a moment; when the hand comes near the button the browser is asked to get it ready
  wake() { if (!c) navigator.mediaDevices?.enumerateDevices?.().catch(() => {}); },
  // works out the sounds bit by bit while the page rests
  prepare() { const list = Object.keys(MAKE); const step = () => { const k = list.find(k => !own[k] || own[k].jobs.length); if (!k) return; const q = get(k); if (q.jobs.length) q.jobs.shift()(); if (window.requestIdleCallback) requestIdleCallback(step, { timeout: 900 }); else setTimeout(step, 60); }; step(); },
  toggle() { on = !on; if (on) { if (!c) init(); c.resume(); } if (out) out.gain.setTargetAtTime(on ? .85 : 0, c.currentTime, .35); if (on && st0) this.mood(st0, 0); return on; },
  sleep(h) { if (c && on) h ? c.suspend() : c.resume(); },
  mood(st, page) { st0 = st; if (!on || !c || (c.currentTime >= told && c.currentTime < told + .09)) return; told = c.currentTime; const y = st.p[1], t = c.currentTime; lid.frequency.setTargetAtTime(y < -.12 ? 420 : 18000, t, .12); if (note && drone) { if (nextDrone < t + .3) { if (nextDrone < t) nextDrone = t + .1; hit(drone, [-17, -12, -12, -24][dk++ % 4], nextDrone, .085, mus); nextDrone += 1.32; } if (nextLine < t) { const L1 = LINES[(li += 1 + Math.floor(Math.random() * 3)) % LINES.length].split(' '); let a = t + .25; for (const n of L1) { if (n === '-') { a += .5; continue; } const o = n.includes(',') ? -12 : n.includes("'") ? 12 : 0, w = YAMAN[n[0]] + o; hit(note, w, a, rnd(.13, .19), mus); if (Math.random() < .28) { hit(note, w, a + .115, .06, mus); hit(note, w, a + .215, .05, mus); } a += rnd(.40, .56); } nextLine = a + rnd(2.2, 4.6); } } const up = Math.min(1, Math.max(0, (y - 12) / 90)), under = y < -.12 ? 1 : 0, night = Math.min(1, Math.max(0, st.tod - 1)), near = Math.max(0, 1 - y / 14), inside = st.room ? 1 : 0, set = (k, v) => L[k].setTargetAtTime(v, t, .4); set('wind', (.05 + .36 * up) * (1 - under)); set('lap', under ? .10 : near * .20 * (1 - inside * .75)); set('hush', (.010 + .012 * near) * (1 - night * .5) * (1 - under) * (1 - inside * .6)); set('deep', under ? .40 : 0);
    if (!under && !inside && t > nextBird && y < 40 && night < .5) { nextBird = t + rnd(.9, 3.6); const f = rnd(2300, 3900), n = 1 + Math.floor(rnd(1, 4)); for (let i = 0; i < n; i++) tone('sine', f * rnd(.95, 1.12), f * rnd(1.1, 1.45), i * rnd(.10, .16), rnd(.06, .12), .030 * (1 - y / 60)); }
    if (!under && t > nextChirp && y < 60 && night > .6) { nextChirp = t + rnd(.5, 1.1); const f = rnd(4100, 4500); for (let i = 0; i < 4; i++) tone('sine', f, f * .99, i * .055, .038, .016 * (1 - y / 80)); } },
  plip(k = 1) { if (!on || !c) return; tone('sine', 420 * rnd(.9, 1.2), 1250, 0, .09, .16 * k); tone('sine', 900, 1700, .06, .07, .06 * k); },
  whoosh(k = 1) { if (!on || !c) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = gust || (gust = wrap(get('wind'))); f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(1300, t + .7); f.frequency.exponentialRampToValueAtTime(240, t + 1.7); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.42 * k, t + .55); g.gain.linearRampToValueAtTime(0, t + 1.75); s.connect(f); f.connect(g); g.connect(out); s.start(); },
};

return{Air};})();
const $main=(()=>{// Turns scrolling into flying, and keeps the words, the clock and the buttons in step with the camera.
const { Stage }=$world_stage;
const { PAGES, road, stateAt, toCam, duskLens, nice }=$world_flight;
const { POOL }=$world_layout;
const { Air }=$air;
const H = document.documentElement, $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], { clamp, ss } = nice, mix = (a, b, t) => a + (b - a) * t, wait = ms => new Promise(r => setTimeout(r, ms));
const Q = new URLSearchParams(location.search), coarse = matchMedia('(pointer:coarse)').matches, small = () => innerWidth < 760, LS = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const pages = PAGES.map(id => $('#' + id)), cards = pages.map(p => $('.card', p)), dots = $$('.day a'), N = PAGES.length; let stage = null, live = false;
// ------------------------------------------------------------------ scrolling <-> place in the flight
// A small scroll only leans the camera forward. Past HOLD pixels the whole flight to the next page plays, at one even pace however
// rough the hand on the wheel is. way = how far the picture has moved so far (see flight.js), s = the place on the route.
const HOLD = 84, FLY = 150; let tops = [], tall = 1, R = null;
function measure() { R = road(stage.aspect); pages.forEach((p, i) => { p.style.height = `calc(${i === N - 1 ? 100 : FLY}lvh + ${HOLD}px)`; }); tops = pages.map(p => p.offsetTop); tall = pages[0].offsetHeight - HOLD; }
const pageAtY = y => { let i = N - 1; while (i > 0 && y < tops[i] - .5) i--; return i; }, legOf = w => { let i = N - 1; while (i > 0 && w < R.at[i] - 1e-6) i--; return i; };
const lean = (i, d) => mix(R.at[i], R.rest[i], clamp(d / HOLD)), toWay = y => { const i = pageAtY(y), d = Math.max(0, y - tops[i]); return d <= HOLD || i === N - 1 ? lean(i, d) : mix(R.rest[i], R.at[i + 1], clamp((d - HOLD) / tall)); };
const toY = w => { const i = legOf(w), z = R.rest[i]; return tops[i] + (w <= z || i === N - 1 ? HOLD * clamp((w - R.at[i]) / (z - R.at[i])) : HOLD + tall * (w - z) / (R.at[i + 1] - z)); };
const count = w => { const i = Math.min(N - 2, legOf(w)); return i + (w - R.at[i]) / (R.at[i + 1] - R.at[i]); }, homeOf = w => { const i = legOf(w); return w <= R.rest[i] + 1e-6 ? i : -1; };
let way = 0, vel = 0, push = 0, goal = 0, rate = 1, s = 0, dir = 1, turn = 0, lastUser = -9, lastY = 0, mineY = -9, touching = false, jump = null, fog = 0, page = -1;
const now = () => performance.now() / 1000, put = y => { y = Math.round(y); if (Math.abs(y - lastY) >= 1) { lastY = mineY = y; scrollTo(0, y); } };
// the camera answers at once, flies at an even speed and comes to rest softly. It can change its mind at any moment without a jerk.
const BRISK = 8.5, BRAKE = 2.4, SOFT = .8, AHEAD = .14;
function steer(dt) {
  if (goal === way && !vel) return; const x = count(way), j = clamp(goal < way ? Math.ceil(x - 1e-6) - 1 : Math.floor(x + 1e-6), 0, N - 1), far = Math.abs(count(goal) - x), photo = s > 5.99 && s < 6.27 && !jump ? 1 - ss(.10, .55, photoK) : 1, top = R.speed[j] * rate * (1 + .6 * Math.max(0, far - 1)) * photo / (1 + 1.1 * Math.abs(look.orbit));
  for (let n = Math.max(1, Math.ceil(dt / .005)), h = dt / n; n--;) { const d = goal - way - AHEAD * vel, v = Math.sign(d) * Math.min(top, Math.sqrt(2 * BRAKE * Math.abs(d) + SOFT * SOFT) - SOFT); push += ((v - vel) * BRISK * BRISK - 2 * BRISK * push) * h; vel += push * h; way += vel * h; }
  way = clamp(way, 0, R.rest[N - 1]); if (Math.abs(goal - way) < .0008 && Math.abs(vel) < .002) { way = goal; vel = push = 0; }
}
// far pages are reached through a cloud: the camera sets off, the cloud closes, and it glides out of it at the other end.
// The cloud takes the light of the place it leads to while it closes, so night never turns into day in one blink.
const mist = tod => (tod > 1.5 ? [.13, .15, .25] : [.985, .955, .925]); let light = 0;
function leap(i, hand = false) { if (!jump) { goal = clamp(way + (R.at[i] > way ? .8 : -.8), 0, R.at[N - 1]); rate = 1; Air.whoosh(1); } jump = { to: i, hand, n: jump ? jump.n : 0, from: jump ? jump.from : mist(light), into: mist(stateAt(i, stage.aspect).tod) }; }
function land(i) { const z = R.at[i]; jump = null; way = i ? z - .34 : z; vel = i ? .62 : 0; push = 0; goal = z; rate = 1; s = R.toPlace(way); look.tx = look.ty = look.vo = look.orbit = 0; photoK = settled = 0; lastUser = -9; }
function fly(i, o = {}) { i = clamp(i, 0, N - 1); if (!live) { pages[i].scrollIntoView({ behavior: 'auto', block: 'start' }); return; } lastUser = -9; if (jump || (!o.slow && Math.abs(i - count(way)) > 1.6)) { leap(i); return; } goal = R.at[i]; rate = o.rate || 1; }
// the hand has scrolled to y: lean a little, or fly to the page on that side. One swipe of a finger is never more than one page (began = the page it started on).
let began = -1;
function aim(y) { const i = pageAtY(y), d = y - tops[i]; let inside = d <= HOLD || i === N - 1, to = inside ? i : dir > 0 ? i + 1 : i; if (jump && !jump.hand) return; if (began >= 0 && Math.abs(to - began) > 1) { to = began + Math.sign(to - began); inside = false; } if (jump || Math.abs(to - count(way)) > 2.3) { leap(to, true); return; } rate = 1; goal = inside ? lean(i, d) : R.at[to]; }
addEventListener('scroll', () => { const y = scrollY, d = y - lastY; if (Math.abs(y - mineY) < 1.5) return; mineY = -9; lastY = y; turn = d * turn > 0 ? turn + d : d; if (Math.abs(turn) > 5) dir = turn > 0 ? 1 : -1; lastUser = now(); if (live) aim(y); }, { passive: true });
addEventListener('wheel', () => { lastUser = now(); began = -1; }, { passive: true }); addEventListener('touchstart', () => { touching = true; if (live) began = legOf(goal); }, { passive: true }); for (const e of ['touchend', 'touchcancel']) addEventListener(e, () => { touching = false; lastUser = now(); }, { passive: true });
addEventListener('keydown', e => { if (!live || H.classList.contains('open') || e.target.closest('input,select,textarea') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, b = e.target.closest('button,a'); if (k === ' ' && b) return; const d = k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey) ? 1 : k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey) ? -1 : 0; if (d) { e.preventDefault(); if (jump || Math.abs(count(goal) - count(way)) > (e.repeat ? .1 : .7)) return; fly(legOf(goal) + d, { slow: true }); } if (k === 'Home') { e.preventDefault(); fly(0); } if (k === 'End') { e.preventDefault(); fly(N - 1); } });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"],[data-fly]'); if (!a) return; const id = a.dataset.fly || a.getAttribute('href').slice(1), i = PAGES.indexOf(id); if (i < 0) return; e.preventDefault(); closeAll(); if (a.dataset.pick) choose(a.dataset.pick); fly(i); history.replaceState(null, '', i ? '#' + id : location.pathname + location.search); });
// ------------------------------------------------------------------ looking around with the pointer
const look = { x: 0, y: 0, tx: 0, ty: 0, orbit: 0, vo: 0, px: 0, py: 0, mx: 0, my: 0, down: false, moved: 0, home: 0 }, surf = $('#surface');
surf.addEventListener('pointerdown', e => { look.down = true; look.moved = 0; look.px = e.clientX; look.py = e.clientY; H.classList.add('grab'); });
addEventListener('pointermove', e => { look.mx = e.clientX / innerWidth - .5; look.my = e.clientY / innerHeight - .5; if (look.down) { const dx = e.clientX - look.px, dy = e.clientY - look.py; look.px = e.clientX; look.py = e.clientY; look.moved += Math.abs(dx) + Math.abs(dy); if (orbiting()) look.vo += dx * .0011; else { look.tx = clamp(look.tx - dx * .0022, -.75, .75); if (!coarse) look.ty = clamp(look.ty + dy * .0016, -.28, .32); } if (look.moved > 40) H.classList.add('dragged'); } else if (!coarse && live && e.target === surf) trail(e); }, { passive: true });
for (const e of ['pointerup', 'pointercancel']) addEventListener(e, x => { if (look.down && look.moved < 8 && e === 'pointerup' && live) drop(x, 1); look.down = false; H.classList.remove('grab'); });
const orbiting = () => (s > .9 && s < 1.4) || (s > 7.9 && s < 9.4), pivot = () => { const k = ss(8.35, 8.95, s); return [mix(-4, -20, k), 0, mix(-4, -8, k)]; };
// touch the water: the ray from the eye through the pointer, down to the pool
function water(e) { if (!stage || s < .8 || s > 8.6 || (s > 3.65 && s < 4.7)) return null; const c = stage.cam, x = e.clientX / stage.cw * 2 - 1, y = 1 - e.clientY / stage.ch * 2, v = stage.eye.clone().set(x, y, .5).unproject(c).sub(c.position); if (v.y >= -.001) return null; const k = (POOL.y - c.position.y) / v.y; if (k < 0) return null; const wx = c.position.x + v.x * k, wz = c.position.z + v.z * k, C = Math.cos(POOL.tilt), S = Math.sin(POOL.tilt); return ((wx * C + wz * S) / POOL.a) ** 2 + ((-wx * S + wz * C) / POOL.b) ** 2 < 1 ? [wx, wz, c.position.y] : null; }
let lastTrail = 0; function drop(e, k) { const p = water(e); if (!p) return; stage.splash(p[0], p[1], k * clamp(p[2] / 14, 1, 2.4)); Air.plip(k); H.classList.add('wet'); } function trail(e) { const t = now(); if (t - lastTrail < .11 || photoK > 0) return; const p = water(e); if (p && p[2] < 9) { lastTrail = t; stage.splash(p[0], p[1], .16); } }
// ------------------------------------------------------------------ light switch on the page seen from above
let want = null, wantK = 0; $$('.light button').forEach(b => b.addEventListener('click', () => { want = +b.dataset.t; $$('.light button').forEach(x => x.setAttribute('aria-pressed', x === b)); })); let todNow = 0;
// ------------------------------------------------------------------ places named in the picture
const spots = $$('.spot').map(e => ({ e, p: e.dataset.at.split(',').map(Number), pg: +e.dataset.pg, ok: false, till: 0 }));
// ------------------------------------------------------------------ every frame
const clock = $('.clock b'), high = $('.clock i'), run = $('.day b'), NEAR = .24; let photoK = 0, settled = 0, hid = false, lastLabel = '', lastK = -1, tick = -1, since = 0, laid = -1;
const hour = h => { h = (h + 24) % 24; const m = Math.floor(h * 60 / 5) * 5, a = Math.floor(m / 60), k = a % 12 || 12; return `${k}:${String(m % 60).padStart(2, '0')} ${a < 12 ? 'AM' : 'PM'}`; };
function frame(t, dt) {
  if (jump) { fog = Math.min(1, fog + dt / .52); if (fog >= 1 && ++jump.n > 2) land(jump.to); } else if (fog > 0) fog = Math.max(0, fog - dt / .95);
  const jk = ss(0, 1, fog); steer(dt); s = R.toPlace(way); if (live && !touching && t - lastUser > .3) put(toY(way));
  const W = stage.cw, Hh = stage.ch, st = stateAt(s, stage.aspect), home = jump ? -1 : homeOf(goal), on = home >= 0 && fog < .5 && way > R.at[home] - NEAR && way < R.rest[home] + NEAR ? home : -1;
  if (on !== page) { if (page >= 0) pages[page].classList.remove('on'); if (on >= 0) { pages[on].inert = false; pages[on].classList.remove('near'); pages[on].classList.add('on'); H.dataset.page = PAGES[on]; dots.forEach((d, i) => { if (i === on) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); }); if (on !== 1) want = null; since = t; } else Air.whoosh(.6); page = on; H.classList.toggle('flying', on < 0); }
  if (page >= 0 && laid !== page && !vel && t - since > 1.6) lay(page);
  // the real dusk photo blooms out of the water once the camera is still
  if (home === 6 && page === 6 && Math.abs(vel) < .02) settled += dt; else settled = 0; if (live) photoK = clamp(photoK + (home === 6 && s > 5.97 && s < 6.27 ? (settled > .9 || photoK > .98 || (settled > 0 && photoK > 0) ? dt / 3 : 0) : -dt / .5)); pages[6].classList.toggle('real', photoK > .62);
  wantK += ((want !== null && page === 1 ? 1 : 0) - wantK) * Math.min(1, dt * 2.6); if (want !== null) todNow += (want - todNow) * Math.min(1, dt * 1.7); else if (wantK < .01) todNow = st.tod; if (wantK > .003) { st.tod = mix(st.tod, todNow, wantK); st.fest = Math.max(st.fest, 0); }
  // hand movement
  const flying = page < 0, back = Math.min(1, dt * (flying ? 3 : .0)); look.tx -= look.tx * back; look.ty -= look.ty * back; look.x += (look.tx - look.x) * Math.min(1, dt * 7); look.y += (look.ty - look.y) * Math.min(1, dt * 7); look.vo *= Math.exp(-dt * 3.2); look.orbit += look.vo * dt * 60 * .35; if (flying && Math.abs(look.orbit) > Math.PI) look.orbit -= Math.sign(look.orbit) * 2 * Math.PI; look.home += ((flying || !orbiting() ? 1 : 0) - look.home) * Math.min(1, dt * 3.5); look.orbit -= look.orbit * Math.min(1, dt * 1.9 * look.home); // a turned resort turns back the short way, softly
  const calm = 1 - st.match, sway = coarse ? 0 : .6, cam = toCam(st, look.x + look.mx * .05 * sway + Math.sin(t * .23) * .006, look.y - look.my * .032 * sway + Math.sin(t * .31 + 1) * .004); if (Math.abs(look.orbit) > 1e-4) { const c = pivot(), a = -look.orbit, C = Math.cos(a), S = Math.sin(a), R = q => { const x = q[0] - c[0], z = q[2] - c[2]; return [c[0] + x * C - z * S, q[1], c[2] + x * S + z * C]; }; cam.pos = R(cam.pos); cam.at = R(cam.at); }
  if (calm > 0) { cam.pos = cam.pos.slice(); cam.pos[1] += Math.sin(t * .47) * .012 * calm * Math.min(3, 1 + cam.pos[1] * .05); } cam.photo = photoK; cam.white = Math.max(cam.white, jk); light = st.tod; if (jk > .01) cam.whiteC = jump ? jump.from.map((x, k) => mix(x, jump.into[k], ss(.45, .97, fog))) : mist(st.tod);
  showing(t); stage.render(cam, t); Air.mood(st, page);
  // names in the picture: they stay on their place while they fade, too
  for (const q of spots) { const vis = q.pg === page; if (!vis && q.ok) { q.e.classList.remove('seen'); q.ok = false; q.till = t + .55; } if (vis || t < q.till) { const [x, y, f] = stage.spot(q.p), wide = innerWidth > 760; if (vis) { const ok = f && x > (wide ? (q.pg === 9 ? .42 : .40) : .04) && x < .95 && y > (wide ? .13 : .185) && y < (wide ? .93 : .60); if (q.ok !== ok) { q.e.classList.toggle('seen', ok); q.ok = ok; } } if (f) q.e.style.transform = `translate3d(${(x * W).toFixed(1)}px,${(y * Hh).toFixed(1)}px,0)`; } }
  if (t - tick > .12 || t < tick) { tick = t; const label = hour(want !== null && wantK > .5 ? [10, 17.6, 19.5][want] : st.hour), m = Math.max(0, Math.round(st.p[1])) + ' m', k = s / (N - 1); if (label + m !== lastLabel) { lastLabel = label + m; clock.textContent = label; high.textContent = m; } if (Math.abs(k - lastK) > .001) { lastK = k; run.style.transform = `scaleY(${clamp(k).toFixed(4)})`; } }
}
// ------------------------------------------------------------------ an even beat
// Pictures are drawn on an even beat of the screen (every beat, every second one, ...). The chip is only asked for as many pixels as
// it can draw with time to spare: a little fewer while the camera moves, all of them once it rests.
const beat = { ms: 16.7, list: [], at: 0, drawn: 0, every: 0, k: 1, over: 0, easy: 0, late: 0, wait: 0, cap: 1, until: 0, hold: 12500 }, base = () => (stage.weak ? Math.max(1, Math.round(15.4 / beat.ms)) : 1);
function loop(ms) {
  requestAnimationFrame(loop); const d = ms - beat.at; beat.at = ms; if (d > 2 && d < 60) { beat.list.push(d); if (beat.list.length > 36) { beat.list.sort((a, b) => a - b); beat.ms = clamp(beat.list[7], 4, 34); beat.list.length = 0; } }
  if (!live || hid || H.classList.contains('open')) { beat.drawn = ms; return; } if (beat.every < base()) beat.every = base();
  const gap = ms - beat.drawn; if (gap < (beat.every - .5) * beat.ms) return; beat.drawn = ms; stage.k = tune(gap, ms); try { frame(ms / 1000, Math.min(.05, gap / 1000)); } catch (e) { console.error(e); live = false; still(); }
}
// load = the share of its time the chip needs for this page; crowd = pictures come late anyway, so something else is using the chip
function tune(gap, ms) {
  if (Q.has('fixed') || gap > 200) return beat.k; const step = beat.every * beat.ms, busy = !!jump || Math.abs(vel) > .03 || fog > 0; beat.late += ((gap > step * 1.4 ? 1 : 0) - beat.late) * .05;
  const load = stage.gpu ? stage.gpu / step : .6, crowd = beat.late > .16, top = Math.min(busy && stage.weak ? .8 : 1, ms < beat.until ? beat.cap : 1), hi = busy ? .80 : .90, lo = busy ? .62 : .74;
  if (step < 12 && (load > .8 || crowd)) { if (++beat.over > 12) slower(ms); return beat.k; } // a fast screen first gives up every second beat, and only then sharpness
  const least = load > hi ? .5 : .7; if ((load > hi || crowd) && beat.k > least) { beat.k = Math.max(least, beat.k - .02); beat.easy = 0; if (crowd) { if (ms > beat.until) beat.hold = Math.min(240000, beat.hold * 2); beat.cap = beat.k; beat.until = ms + beat.hold; } } else if (load < lo && !crowd && beat.k < top && ++beat.easy > (busy ? 40 : 4)) beat.k = Math.min(top, beat.k + .012);
  if (beat.k > top) beat.k = Math.max(top, beat.k - .03);
  // still too slow with few pixels: a slower beat, but an even one. It is tried faster again after a while.
  beat.over = (load > .95 && beat.k <= .51) || (beat.late > .2 && beat.k <= .72) ? beat.over + 1 : 0; if (beat.over > 16 && step < 30) slower(ms); else if (beat.every > base() && ms > beat.wait && beat.late < .04 && load * beat.every / (beat.every - 1) < .7) { beat.every--; beat.wait = ms + 20000; } return beat.k;
}
function slower(ms) { beat.every++; beat.over = beat.late = 0; beat.wait = ms + 20000; }
document.addEventListener('visibilitychange', () => { hid = document.hidden; Air.sleep(hid); });
// ------------------------------------------------------------------ while you look at one page, the pages next to it are laid out
// unseen: their photos are fetched, their words are drawn. Then a flight only has to move things, not make them.
const fetchPics = i => Promise.all(pages[i] ? $$('img[data-src]', pages[i]).map(m => { m.src = m.dataset.src; m.removeAttribute('data-src'); return m.decode ? m.decode().catch(() => {}) : 0; }) : []);
async function lay(i) { laid = i; for (const k of [i + 1, i - 1]) if (pages[k]) { await fetchPics(k); await new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 300 }) : setTimeout(r, 40))); if (laid !== i || page !== i) { laid = -1; return; } pages[k].inert = true; pages[k].classList.add('near'); } pages.forEach((p, k) => { if (Math.abs(k - i) > 1 && p.classList.contains('near')) { p.classList.remove('near'); p.inert = false; } }); }
// Behind the loading screen every page is shown for a moment, half faded, between two pixels, and whole, so the browser has learned to draw
// all of it before the first flight. The first round runs while the 3D loads; a short second one, with real (but very short) fades, when
// nothing else is going on.
const beats = async (n, ms = 0) => { const t = performance.now() + ms; while (n-- > 0 || performance.now() < t) await new Promise(r => { const t = setTimeout(r, 150); requestAnimationFrame(() => { clearTimeout(t); r(); }); }); };
async function rehearse(size, n) {
  const last = size > 1, names = $$('.spot'); H.classList.add('live', 'warm'); H.classList.toggle('quick', last); if (!last) await fetchPics(2); else names.forEach(e => e.classList.add('seen'));
  for (let i = 0; i < N; i += size) { const g = pages.slice(i, i + size); for (const c of ['half', 'part', 'flat', 'whole']) { g.forEach(p => { p.classList.remove('half', 'part', 'flat', 'whole'); p.classList.add('on', c); }); await beats(n, last && (c === 'whole' || c === 'flat') ? 90 : 0); } g.forEach(p => p.classList.remove('on', 'whole')); }
  names.forEach(e => e.classList.remove('seen'));
  if (last) { const album = $('#photos'); album.hidden = false; H.classList.add('open'); album.style.clipPath = 'ellipse(40% 40% at 50% 40%)'; await beats(n); album.style.clipPath = ''; await beats(n); H.classList.remove('open'); album.hidden = true; }
  H.classList.remove('warm', 'quick'); await beats(1);
}
const fit = () => { const f = duskLens(stage.aspect).fit; stage.post.U.fit.value.set(...f); };
// ------------------------------------------------------------------ enquiry
const form = $('#ask'); function choose(k) { const f = form?.elements.plan; if (f) { f.value = k; tell(); } }
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), nicer = v => v ? new Date(v + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
function tell() { const f = form.elements, a = f.in.value, b = f.out.value; if (a) { const n = new Date(a + 'T00:00'); n.setDate(n.getDate() + 1); f.out.min = iso(n); if (b && b <= a) f.out.value = iso(n); } const nights = f.in.value && f.out.value ? Math.round((new Date(f.out.value) - new Date(f.in.value)) / 864e5) : 0; const msg = [`Hello Mannat Resort, I would like to ask about: ${f.plan.options[f.plan.selectedIndex].text}.`, f.in.value ? `Check-in: ${nicer(f.in.value)}, 2 PM` : '', f.out.value ? `Check-out: ${nicer(f.out.value)}, 12 PM${nights ? ` (${nights} night${nights > 1 ? 's' : ''})` : ''}` : '', `Guests: ${f.guests.value}`, `Cottages: ${f.rooms.value}`, f.name.value.trim() ? `Name: ${f.name.value.trim()}` : ''].filter(Boolean).join('\n'); $('#nights').textContent = nights ? `${nights} night${nights > 1 ? 's' : ''}` : ''; $('#mail').href = `mailto:Sales@mannatgroup.in?subject=${encodeURIComponent('Stay at Mannat Resort, Paota')}&body=${encodeURIComponent(msg)}`; return msg; }
if (form) { const d = new Date(); form.elements.in.min = iso(d); form.addEventListener('input', tell); form.addEventListener('change', tell); form.addEventListener('submit', e => e.preventDefault()); $('#copy').addEventListener('click', async e => { const b = e.currentTarget; let ok = false; try { await navigator.clipboard.writeText(tell()); ok = true; } catch { const t = document.createElement('textarea'); t.value = tell(); document.body.append(t); t.select(); ok = document.execCommand?.('copy'); t.remove(); } b.dataset.old ??= b.textContent; b.textContent = ok ? 'Copied' : 'Could not copy'; setTimeout(() => { b.textContent = b.dataset.old; }, 1800); }); $$('.step button').forEach(b => b.addEventListener('click', () => { const i = b.parentElement.querySelector('input'); i.value = clamp((+i.value || 1) + +b.dataset.d, +i.min, +i.max); tell(); })); tell(); }
// ------------------------------------------------------------------ menu, photo page, sound
let opener = null; function closeAll() { H.classList.remove('nav'); $('.menu')?.setAttribute('aria-expanded', 'false'); if (H.classList.contains('open')) shut(); }
$('.menu').addEventListener('click', e => { const o = H.classList.toggle('nav'); e.currentTarget.setAttribute('aria-expanded', o); });
const album = $('#photos'); function open(e) { opener = document.activeElement; H.classList.remove('nav'); const r = e?.currentTarget?.getBoundingClientRect?.(); album.style.setProperty('--ax', clamp(r ? r.left + r.width / 2 : innerWidth / 2, 0, innerWidth) + 'px'); album.style.setProperty('--ay', clamp(r ? r.bottom : innerHeight / 2, 0, innerHeight) + 'px'); album.hidden = false; void album.offsetWidth; H.classList.add('open'); album.scrollTop = 0; $$('img[data-src]', album).forEach(m => { m.src = m.dataset.src; m.removeAttribute('data-src'); }); Air.whoosh(.5); setTimeout(() => $('.shut', album).focus({ preventScroll: true }), 60); }
function shut() { H.classList.remove('open', 'zooming'); setTimeout(() => { if (!H.classList.contains('open')) album.hidden = true; }, 900); opener?.focus?.({ preventScroll: true }); }
$$('[data-open="photos"]').forEach(b => b.addEventListener('click', open)); $('.shut', album).addEventListener('click', shut); $$('.sort button').forEach(b => b.addEventListener('click', () => { $$('.sort button').forEach(x => x.setAttribute('aria-pressed', x === b)); const k = b.dataset.g; $$('.grid button', album).forEach(f => { f.hidden = !(k === 'All' || f.dataset.g === k); }); }));
const box = $('.zoom'), items = () => $$('.grid button:not([hidden])', album); let cur = 0; function zoom(i) { const L = items(); cur = (i + L.length) % L.length; const b = L[cur], m = $('img', box); m.classList.remove('ok'); m.onload = () => m.classList.add('ok'); m.src = b.dataset.big; m.alt = $('img', b).alt; $('p', box).textContent = $('img', b).alt; $('span', box).textContent = `${cur + 1} / ${L.length}`; box.hidden = false; H.classList.add('zooming'); }
$$('.grid button', album).forEach(b => b.addEventListener('click', () => { zoom(items().indexOf(b)); $('.next', box).focus(); })); $('.next', box).addEventListener('click', () => zoom(cur + 1)); $('.prev', box).addEventListener('click', () => zoom(cur - 1)); const unzoom = () => { box.hidden = true; H.classList.remove('zooming'); items()[cur]?.focus(); }; $('.x', box).addEventListener('click', unzoom); box.addEventListener('click', e => { if (e.target === box) unzoom(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!box.hidden) unzoom(); else if (H.classList.contains('open')) shut(); else closeAll(); } if (!box.hidden) { if (e.key === 'ArrowRight') zoom(cur + 1); if (e.key === 'ArrowLeft') zoom(cur - 1); } if (e.key === 'Tab' && H.classList.contains('open')) { const F = $$(box.hidden ? 'button:not([hidden]),a' : '.zoom button', box.hidden ? album : document).filter(x => x.offsetParent !== null), a = document.activeElement; if (e.shiftKey && (a === F[0] || !F.includes(a))) { e.preventDefault(); F[F.length - 1].focus(); } else if (!e.shiftKey && (a === F[F.length - 1] || !F.includes(a))) { e.preventDefault(); F[0].focus(); } } });
let sx = 0; box.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true }); box.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 44) zoom(cur + (d < 0 ? 1 : -1)); });
const snd = $('.snd'); for (const b of [snd, $('.play')]) for (const e of ['pointerenter', 'focus']) b.addEventListener(e, () => Air.wake(), { once: true }); snd.addEventListener('click', () => { const o = Air.toggle(); snd.setAttribute('aria-pressed', o); $('span', snd).textContent = o ? 'Sound on' : 'Sound'; });
// ------------------------------------------------------------------ play: the whole flight by itself, for a big screen
const playB = $('.play'), STAY = [3.4, 9.6, 4.6, 4.4, 6.2, 5.6, 8.6, 6.4, 5.6, 5.8, 0]; let show = null;
function play(on) { if (on === !!show) return; show = on ? { page: -1, t: 0, k: 0 } : null; playB.setAttribute('aria-pressed', on); $('span', playB).textContent = on ? 'Pause' : 'Play'; H.classList.toggle('playing', on); if (on) { lastUser = -9; if (page === N - 1) fly(0); if (snd.getAttribute('aria-pressed') !== 'true') snd.click(); } }
playB.addEventListener('click', () => play(!show)); for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, x => { if (show && !x.target.closest?.('.play,.snd')) play(false); }, { passive: true }); surf.addEventListener('pointerdown', () => play(false)); document.addEventListener('click', e => { if (show && e.target.closest('a[href^="#"],[data-fly],[data-open]')) play(false); });
function showing(t) { if (!show || page < 0 || jump || Math.abs(goal - way) > .02) return; if (show.page !== page) { show.page = page; show.t = t; show.k = 0; } const a = t - show.t; if (page === 1) { const k = [[2.0, 1], [4.8, 2], [7.4, 0]][show.k]; if (k && a > k[0]) { show.k++; $(`.light [data-t="${k[1]}"]`).click(); } } if (page === 2 && a > 1.2 + show.k * .9 && show.k < 3) { show.k++; stage.splash(3 + Math.random() * 4, -1.6 + Math.random() * 3, 1); Air.plip(1); } if (page === N - 1) { play(false); return; } if (a > STAY[page]) fly(page + 1, { slow: true, rate: .74 }); }
// ------------------------------------------------------------------ start
function still() { H.classList.remove('live', 'motion', 'warm', 'open'); H.classList.add('still', 'ready'); pages.forEach(p => { p.style.height = ''; p.classList.add('on'); p.classList.remove('near'); p.inert = false; }); $('#photos').hidden = true; $$('img[data-src]').forEach(m => { if (!m.closest('#photos')) { m.loading = 'lazy'; m.src = m.dataset.src; m.removeAttribute('data-src'); setTimeout(() => { m.loading = 'eager'; }, 900); } }); }
async function start() {
  if (!H.classList.contains('motion')) { still(); return; } const bar = $('.load i'), pct = $('.load b'), fill = $('.load .up'), i = Math.max(0, PAGES.indexOf(location.hash.slice(1))), shown = rehearse(1, 2).catch(e => console.warn(e));
  try {
    stage = window.stage = new Stage($('#gl'), { base: 'assets/', low: Q.has('low') || (coarse && Math.min(innerWidth, innerHeight) < 900), max: coarse ? 1.5 : 1.6, weak: Q.has('weak') ? true : Q.has('strong') ? false : null }); if (!stage.r.getContext()) throw new Error('no webgl');
    let most = 0; const tick = k => { most = Math.max(most, k); bar.style.transform = `scaleX(${most})`; fill.style.transform = `translateY(${(100 - most * 100).toFixed(1)}%)`; fill.firstElementChild.style.transform = `translateY(${(most * 100 - 100).toFixed(1)}%)`; pct.textContent = Math.round(252 * most) + ' m'; }; await stage.load(tick); measure(); fit();
    // every moment of the route is drawn once, tiny, behind the loading screen
    const A = stage.aspect, all = []; for (let k = 0; k <= 1025; k++) all.push({ ...toCam(stateAt(k / 100, A)), draw: k % 33 === 0 }); all.push({ ...toCam(stateAt(6, A)), photo: .5, draw: true }); await stage.warm(all, tick);
  } catch (e) { console.warn('3D is not available here, showing the photo version', e); await shown; H.classList.remove('can3d'); still(); return; }
  await shown; await rehearse(6, 3).catch(e => console.warn(e)); $('#gl').addEventListener('webglcontextlost', e => { e.preventDefault(); if (live) { live = false; still(); } }); history.scrollRestoration = 'manual'; H.classList.add('live'); measure(); lastY = scrollY; way = goal = R.at[i]; s = R.toPlace(way); put(toY(way)); live = true;
  addEventListener('resize', () => { const c = $('#gl'); if (!live || (c.clientWidth === stage.cw && c.clientHeight === stage.ch)) return; const a = s, b = R.toPlace(goal); stage.resize(); fit(); measure(); way = R.toWay(a); goal = R.toWay(b); lastY = scrollY; put(toY(way)); });
  frame(performance.now() / 1000, .016); requestAnimationFrame(loop); await Promise.race([lay(i), wait(700)]); await wait(60); H.classList.add('ready'); setTimeout(() => Air.prepare(), 1800);
}
window.site = {
  step(t, dt, v, ph) { live = false; H.classList.add('live'); jump = null; fog = 0; way = goal = R.toWay(v); vel = push = 0; photoK = ph; settled = 0; frame(t, dt); },
  pose(v, ph = 0, t = 40) { live = false; jump = null; fog = 0; way = goal = R.toWay(v); vel = push = 0; put(toY(way)); photoK = ph; settled = 0; for (let i = 0; i < 2; i++) frame(t + i * .016, .0001); return s; },
  fly, get s() { return s; }, set s(v) { jump = null; fog = 0; way = goal = R.toWay(v); vel = push = 0; put(toY(way)); lastUser = -9; }, frame, stop() { live = false; }, go() { live = true; }, get stage() { return stage; }, set photo(v) { photoK = v; settled = v ? 9 : 0; }, get page() { return page; }, get way() { return way; }, get road() { return R; }, get vel() { return vel; }, get beat() { return { every: beat.every, ms: beat.ms, k: beat.k, late: beat.late, gpu: stage.gpu }; }, get busy() { return !!(jump || Math.abs(goal - way) > .01 || Math.abs(vel) > .02); } };
start();

return{frame};})();