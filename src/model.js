// Gate geometry, answer keys, expression reader, version generator and scoring. No DOM here, so node can test it.
export const RHO = 9800; // weight density of water, N per cubic meter
export const AX = {
  surf: { name: 'Water surface', dir: 'down', long: 'x = 0 at the water surface, x increases downward' },
  top: { name: 'Top of the gate', dir: 'down', long: 'x = 0 at the top edge of the gate, x increases downward' },
  sill: { name: 'Bottom of the gate', dir: 'up', long: 'x = 0 at the bottom edge of the gate, x increases upward' },
};
// ---------- numbers and formulas as text
export const n2 = (v) => { const r = Math.round(v * 100) / 100; return (Object.is(r, -0) ? 0 : r).toString().replace('-', '\u2212'); };
export const lin = (c, m) => { // c + m x
  if (!m) return n2(c); const mx = (Math.abs(m) === 1 ? '' : n2(Math.abs(m))) + 'x';
  return c ? `${n2(c)} ${m < 0 ? '\u2212' : '+'} ${mx}` : (m < 0 ? '\u2212' : '') + mx;
};
export const MN = (f) => (f / 1e6).toFixed(2) + ' MN';
// ---------- geometry. z is distance below the top edge of the gate; d is the depth of that edge
export const slope = (g) => (g.wb - g.wt) / g.h;
export const wAt = (g, z) => g.wt + slope(g) * z;
export const zOf = (g, ax, x) => (ax === 'surf' ? x - g.d : ax === 'top' ? x : g.h - x);
export const xOf = (g, ax, z) => (ax === 'surf' ? z + g.d : ax === 'top' ? z : g.h - z);
export function key(g, ax) {
  const m = slope(g), S = { surf: [0, 1], top: [g.d, 1], sill: [g.d + g.h, -1] }[ax], W = { surf: [g.wt - m * g.d, m], top: [g.wt, m], sill: [g.wb, -m] }[ax];
  return { s: (x) => S[0] + S[1] * x, w: (x) => W[0] + W[1] * x, a: ax === 'surf' ? g.d : 0, b: ax === 'surf' ? g.d + g.h : g.h, sT: lin(...S), wT: lin(...W) };
}
export function integrate(f, a, b, n = 400) { // Simpson
  const h = (b - a) / n; let t = f(a) + f(b); for (let i = 1; i < n; i++) t += f(a + i * h) * (i % 2 ? 4 : 2); return (t * h) / 3;
}
export const force = (g) => RHO * integrate((z) => (g.d + z) * wAt(g, z), 0, g.h);
export const area = (g) => (g.h * (g.wt + g.wb)) / 2;
export const riseFactor = (g, r) => force({ ...g, d: g.d + r }) / force(g);
export const midRule = (g) => RHO * (g.d + g.h / 2) * area(g); // pressure at mid height times area
// ---------- expression reader: numbers, x, + - * / ^, brackets, implied multiplication
export function parse(src) {
  const s = String(src || '').toLowerCase().replace(/[\u2212\u2013\u2014]/g, '-').replace(/[\u00d7\u00b7]/g, '*').replace(/\u00f7/g, '/').replace(/[[{]/g, '(').replace(/[\]}]/g, ')').replace(/\s+/g, '');
  if (!s) return { err: 'empty' };
  let i = 0; const bad = (m) => { throw new Error(m); };
  const expr = () => { let l = term(); while (s[i] === '+' || s[i] === '-') { const o = s[i++], a = l, b = term(); l = o === '+' ? (x) => a(x) + b(x) : (x) => a(x) - b(x); } return l; };
  const term = () => { let l = unary(); for (;;) { const c = s[i]; if (c === '*' || c === '/') { i++; const a = l, b = unary(); l = c === '*' ? (x) => a(x) * b(x) : (x) => a(x) / b(x); } else if (c && /[0-9.x(]/.test(c)) { const a = l, b = pow(); l = (x) => a(x) * b(x); } else return l; } };
  const unary = () => { if (s[i] === '-') { i++; const a = unary(); return (x) => -a(x); } if (s[i] === '+') { i++; return unary(); } return pow(); };
  const pow = () => { const a = atom(); if (s[i] === '^') { i++; const b = unary(); return (x) => a(x) ** b(x); } return a; };
  const atom = () => {
    const c = s[i]; if (c === undefined) bad('It ends too soon.');
    if (c === '(') { i++; const e = expr(); if (s[i] !== ')') bad('A bracket is not closed.'); i++; return e; }
    if (c === 'x') { i++; return (x) => x; }
    const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) bad(`"${c}" is not something this page can read. Use numbers and x.`); i += m[0].length; const v = parseFloat(m[0]); return () => v;
  };
  try { const f = expr(); if (i < s.length) bad(s[i] === ')' ? 'There is an extra bracket.' : `"${s[i]}" is not something this page can read. Use numbers and x.`); return { f, usesX: s.includes('x') }; } catch (e) { return { err: e.message }; }
}
export const val = (src) => { const p = parse(src); if (p.err || p.usesX) return NaN; const v = p.f(0); return Number.isFinite(v) ? v : NaN; };
const near = (a, b) => Math.abs(a - b) < 0.01;
export const same = (f, g, a, b) => { for (let i = 0; i <= 8; i++) { const x = a + ((b - a) * i) / 8, u = f(x), v = g(x); if (!Number.isFinite(u) || !near(u, v)) return false; } return true; };
// ---------- reading a setup. Each slot gets ok, and a short diagnosis for the instructor
const other = (g, ax, test) => Object.keys(AX).find((k) => k !== ax && test(key(g, k)));
export function check(g, ax, ans) {
  const K = key(g, ax), o = {}; const S = parse(ans.s), W = parse(ans.w), a = val(ans.a), b = val(ans.b);
  const rev = (x) => wAt({ ...g, wt: g.wb, wb: g.wt }, zOf(g, ax, x));
  if (S.err) o.s = { ok: false, d: S.err === 'empty' ? 'Left blank' : 'Not readable' };
  else if (same(S.f, K.s, K.a, K.b)) o.s = { ok: true, d: 'Correct for the chosen axis' };
  else { const k = other(g, ax, (q) => same(S.f, q.s, q.a, q.b)); const zf = same(S.f, (x) => zOf(g, ax, x), K.a, K.b);
    o.s = { ok: false, d: zf ? 'Measures from the top of the gate, not from the water surface' : k ? `Correct only if x starts at the ${AX[k].name.toLowerCase()}` : !S.usesX ? 'Uses one depth for the whole gate' : 'Does not match the depth along the gate' }; }
  if (W.err) o.w = { ok: false, d: W.err === 'empty' ? 'Left blank' : 'Not readable' };
  else if (same(W.f, K.w, K.a, K.b)) o.w = { ok: true, d: 'Correct for the chosen axis' };
  else { const k = other(g, ax, (q) => same(W.f, q.w, q.a, q.b)), r = same(W.f, rev, K.a, K.b);
    o.w = { ok: false, frame: !!k, d: r ? 'Top and bottom widths are swapped' : k ? `Right line, but written for x starting at the ${AX[k].name.toLowerCase()}` : !W.usesX ? 'Uses one width for the whole gate' : 'Does not match the width along the gate' }; }
  const lim = near(a, K.a) && near(b, K.b);
  if (lim) o.l = { ok: true, d: 'Runs over the gate and nothing else' };
  else if (Number.isNaN(a) || Number.isNaN(b)) o.l = { ok: false, d: 'Blank or not a number' };
  else if (near(a, K.b) && near(b, K.a)) o.l = { ok: false, half: true, d: 'Right values in the wrong order, which gives a negative force' };
  else { const k = other(g, ax, (q) => near(a, q.a) && near(b, q.b)); o.l = { ok: false, d: k ? `Right only if x starts at the ${AX[k].name.toLowerCase()}` : 'Does not cover the gate exactly' }; }
  let F = NaN; if (!S.err && !W.err && !Number.isNaN(a) && !Number.isNaN(b)) F = RHO * integrate((x) => S.f(x) * W.f(x), a, b); o.F = Number.isFinite(F) ? F : NaN;
  o.all = o.s.ok && o.w.ok && o.l.ok; return o;
}
// ---------- Gate 2: another engineer's setup, sometimes wrong
export function sheet(g, ax, err) {
  const K = key(g, ax), R = { sT: K.sT, wT: K.wT, a: K.a, b: K.b, s: K.s, w: K.w };
  if (err === 's') { const c = ax === 'top' ? [0, 1] : [-g.d, 1]; R.sT = lin(...c); R.s = (x) => c[0] + x; }
  if (err === 'w') { const q = key({ ...g, wt: g.wb, wb: g.wt }, ax); R.wT = q.wT; R.w = q.w; }
  if (err === 'l') { R.a = ax === 'top' ? g.d : 0; R.b = ax === 'top' ? g.d + g.h : g.h; }
  R.F = RHO * integrate((x) => R.s(x) * R.w(x), R.a, R.b); R.ratio = R.F / force(g);
  R.effect = Math.abs(R.ratio - 1) < 1e-6 ? 'match' : R.ratio < 1 ? 'under' : 'over'; return R;
}
// ---------- versions. Every exam code rebuilds the same exam
export const partsChanged = (ax) => (ax === 'surf' ? { s: false, w: true, l: true } : { s: true, w: false, l: false });
const H = [4, 6, 8], D = [2, 3, 4, 5, 6], NW = [3, 4, 5, 6], M = [0.5, 1];
const gates = (dirs) => { const o = []; for (const h of H) for (const d of D) for (const n of NW) for (const m of M) for (const s of dirs) { const w = n + m * h; o.push(s > 0 ? { wt: n, wb: w, h, d } : { wt: w, wb: n, h, d }); } return o; };
export const okRise = (g, r) => { const f = riseFactor(g, r), top = (g.d + r) / g.d, bot = (g.d + g.h + r) / (g.d + g.h); return f >= 1.3 && f <= 2.6 && Math.abs(f - top) > 0.35 && Math.abs(f - bot) > 0.12 && g.d + g.h + r <= 18; };
export const POOL1 = gates([1, -1]).flatMap((g) => [2, 3, 4, 5, 6, 7, 8].filter((r) => okRise(g, r)).map((r) => ({ g, r })));
export const POOL2 = gates([1, -1]).flatMap((g) => ['surf', 'top'].flatMap((ax) => ['s', 'w', 'l', 'ok'].map((err) => ({ g, ax, err })))).filter(({ g, ax, err }) => { if (err === 'ok') return true; const R = sheet(g, ax, err); return R.w(R.a) > 0 && R.w(R.b) > 0 && R.s(R.a) >= 0 && Math.abs(R.ratio - 1) > 0.12; });
export const POOLC = gates([-1]).map((g) => ({ g, r: g.d }));
export function mulberry(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode = () => Array.from({ length: 5 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('');
export const cleanCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
export function version(code) {
  let h = 2166136261; for (const c of cleanCode(code)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const r = mulberry(h); r(); const p1 = POOL1[Math.floor(r() * POOL1.length)], err = ['s', 'w', 'l', 'ok'][Math.floor(r() * 4)], P = POOL2.filter((q) => q.err === err && !(q.g.h === p1.g.h && q.g.d === p1.g.d)), p2 = P[Math.floor(r() * P.length)];
  return { code: cleanCode(code), g: p1.g, r: p1.r, g2: p2.g, ax2: p2.ax, err: p2.err, seed: Math.floor(r() * 1e9) };
}
export const coachVersion = (i) => ({ ...POOLC[i % POOLC.length], coach: true });
// ---------- exam scoring. 16 points by the page, 4 by the instructor
export function score(v, A) {
  const L = [], add = (id, part, label, max, pts, resp, keyT, d) => L.push({ id, part, label, max, pts, resp, key: keyT, d });
  const ax = A.ax, K = ax ? key(v.g, ax) : null, c = ax ? check(v.g, ax, A) : null, na = 'No axis chosen', bl = 'Blank';
  add('s', 'A', 'Depth function s(x)', 2, c && c.s.ok ? 2 : 0, A.s || bl, K ? K.sT : na, c ? c.s.d : na);
  add('w', 'A', 'Width function w(x)', 3, c ? (c.w.ok ? 3 : c.w.frame ? 1 : 0) : 0, A.w || bl, K ? K.wT : na, c ? c.w.d : na);
  add('l', 'A', 'Limits', 2, c ? (c.l.ok ? 2 : c.l.half ? 1 : 0) : 0, `${A.a || bl} to ${A.b || bl}`, K ? `${n2(K.a)} to ${n2(K.b)}` : na, c ? c.l.d : na);
  add('y', 'A', 'Why horizontal strips', 1, A.why === 0 ? 1 : 0, A.whyT || bl, 'One depth across the whole strip', A.why === 0 ? 'Correct reason' : A.why == null ? bl : 'Reason does not hold');
  const f = riseFactor(v.g, v.r), e = A.factor == null ? 9 : Math.abs(A.factor - f), top = (v.g.d + v.r) / v.g.d;
  add('f', 'B', 'New force as a multiple of the old', 2, e <= 0.1001 ? 2 : e <= 0.2501 ? 1 : 0, A.factor == null ? bl : `${A.factor.toFixed(2)} times`, `${f.toFixed(2)} times`, e <= 0.1001 ? 'Within 0.10' : e <= 0.2501 ? 'Within 0.25' : A.factor == null ? bl : Math.abs(A.factor - top) <= 0.12 ? 'Scales force by the depth at the top of the gate' : 'Outside 0.25');
  const nm = { s: 'depth', w: 'width', l: 'limits' }, P = ax ? partsChanged(ax) : null, ch = A.parts || {}, list = (o) => Object.keys(nm).filter((k) => o[k]).map((k) => nm[k]).join(' and ') || 'none marked', miss = P ? Object.keys(nm).filter((k) => !!ch[k] !== P[k]).length : 3, any = Object.keys(nm).some((k) => ch[k]);
  add('p', 'B', 'What changes in the integral', 2, any && P ? (miss === 0 ? 2 : miss === 1 ? 1 : 0) : 0, list(ch), P ? list(P) : na, !any ? bl : miss === 0 ? 'Consistent with the chosen axis' : 'Not consistent with the chosen axis');
  const R = sheet(v.g2, v.ax2, v.err), K2 = key(v.g2, v.ax2), nm2 = { s: 'Depth', w: 'Width', l: 'Limits', ok: 'Nothing wrong' }, loc = A.err === v.err;
  add('e', 'C', 'Find the fault', v.err === 'ok' ? 3 : 2, loc ? (v.err === 'ok' ? 3 : 2) : 0, A.err ? nm2[A.err] : bl, nm2[v.err], loc ? 'Correct' : !A.err ? bl : v.err === 'ok' ? 'Changed a correct setup' : A.err === 'ok' ? 'Passed a faulty setup' : 'Named the wrong part');
  if (v.err !== 'ok') {
    let ok = false; const fx = A.fix || {}; if (loc) { if (v.err === 'l') ok = near(val(fx.a), K2.a) && near(val(fx.b), K2.b); else { const p = parse(fx.e); ok = !p.err && same(p.f, K2[v.err], K2.a, K2.b); } }
    add('r', 'C', 'Repair it', 1, ok ? 1 : 0, (A.err === 'l' ? (fx.a || fx.b ? `${fx.a || bl} to ${fx.b || bl}` : bl) : fx.e || bl), v.err === 'l' ? `${n2(K2.a)} to ${n2(K2.b)}` : K2[v.err + 'T'], ok ? 'Correct' : 'Not repaired');
  }
  const eT = { under: 'Too weak', over: 'Stronger than needed', match: 'Matches the load' };
  add('c', 'C', 'Consequence for the gate', 1, A.effect === R.effect ? 1 : 0, A.effect ? eT[A.effect] : bl, eT[R.effect], A.effect === R.effect ? 'Correct' : A.effect ? 'Incorrect' : bl);
  const lo = midRule(v.g) < force(v.g);
  return { lines: L, auto: L.reduce((t, l) => t + l.pts, 0), max: L.reduce((t, l) => t + l.max, 0), check: c, factor: f, sheet: R, mid: { F: midRule(v.g), F0: force(v.g), lo, pct: Math.abs(midRule(v.g) / force(v.g) - 1) * 100 } };
}
