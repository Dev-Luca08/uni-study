const G = require('../gonio-data.js');
let fail = 0, n = 0;
function ok(c, m) { n++; if (!c) { fail++; console.log('FAIL', m); } }
const near = (a, b) => Math.abs(a - b) < 1e-12;
// expected table from the assignment (section 7), simplified text
const T = {0:['0','1','0'],30:['1/2','√3/2','√3/3'],45:['√2/2','√2/2','1'],60:['√3/2','1/2','√3'],90:['1','0','niet gedefinieerd'],
120:['√3/2','−1/2','−√3'],135:['√2/2','−√2/2','−1'],150:['1/2','−√3/2','−√3/3'],180:['0','−1','0'],210:['−1/2','−√3/2','√3/3'],
225:['−√2/2','−√2/2','1'],240:['−√3/2','−1/2','√3'],270:['−1','0','niet gedefinieerd'],300:['−√3/2','1/2','−√3'],315:['−√2/2','√2/2','−1'],
330:['−1/2','√3/2','−√3/3'],360:['0','1','0']};
const RAD = {0:'0',30:'π/6',45:'π/4',60:'π/3',90:'π/2',120:'2π/3',135:'3π/4',150:'5π/6',180:'π',210:'7π/6',225:'5π/4',240:'4π/3',270:'3π/2',300:'5π/3',315:'7π/4',330:'11π/6',360:'2π'};
const ROOT = {0:['√4/2','√0/2'],30:['√3/2','√1/2'],45:['√2/2','√2/2'],60:['√1/2','√3/2'],90:['√0/2','√4/2'],120:['−√1/2','√3/2'],135:['−√2/2','√2/2'],150:['−√3/2','√1/2'],180:['−√4/2','√0/2'],210:['−√3/2','−√1/2'],225:['−√2/2','−√2/2'],240:['−√1/2','−√3/2'],270:['√0/2','−√4/2'],300:['√1/2','−√3/2'],315:['√2/2','−√2/2'],330:['√3/2','−√1/2'],360:['√4/2','√0/2']};
const REF = {0:0,30:30,45:45,60:60,90:90,120:60,135:45,150:30,180:0,210:30,225:45,240:60,270:90,300:60,315:45,330:30,360:0};
const QD = {30:1,45:1,60:1,120:2,135:2,150:2,210:3,225:3,240:3,300:4,315:4,330:4};
for (const a of G.ANGLES) {
  const d = a.deg, r = d * Math.PI / 180;
  ok(near(a.x, Math.cos(r)), d + ' x=cos'); ok(near(a.y, Math.sin(r)), d + ' y=sin');
  ok(near(a.x * a.x + a.y * a.y, 1), d + ' x²+y²=1');
  ok(G.simpleT(a.sin) === T[d][0], d + ' sin ' + G.simpleT(a.sin)); ok(G.simpleT(a.cos) === T[d][1], d + ' cos ' + G.simpleT(a.cos));
  ok(G.tanT(a.tan) === T[d][2], d + ' tan ' + G.tanT(a.tan));
  ok(G.radT(a.rad) === RAD[d], d + ' rad ' + G.radT(a.rad)); ok(near(G.radN(a.rad), r), d + ' rad num');
  ok(G.rootT(a.cos).replace('−√0','√0') === ROOT[d][0] && G.rootT(a.sin) === ROOT[d][1], d + ' root ' + G.rootT(a.cos) + ',' + G.rootT(a.sin));
  ok(a.ref === REF[d], d + ' ref'); ok(a.q === (QD[d] || 0), d + ' quadrant');
  ok((a.sin.s === 0) === (a.sin.k === 0) && (a.cos.s === 0) === (a.cos.k === 0), d + ' sign 0 iff k 0');
  if (a.tan) { ok(near(G.tanN(a.tan), a.y / a.x), d + ' tan = sin/cos'); ok(near(G.tanN(a.tan), Math.tan(r)) || Math.abs(Math.tan(r)) < 1e-12, d + ' tan num'); }
  else ok(d === 90 || d === 270, d + ' tan undefined only at 90/270');
  // quadrant signs
  if (a.q) { const s = G.QSIGNS[a.q]; ok(s.sin === a.sin.s && s.cos === a.cos.s && (!a.tan || s.tan === a.tan.s), d + ' quadrant signs'); }
  ok(G.steps(d).length === 5, d + ' steps');
  // checker accepts equivalent forms
  ok(G.checkSC(G.rootT(a.sin).replace('−','-'), a.sin).ok, d + ' check root sin');
  ok(G.checkSC(G.simpleT(a.cos), a.cos).ok, d + ' check simple cos');
  ok(G.checkTan(G.tanT(a.tan), a.tan).ok, d + ' check tan ' + G.tanT(a.tan));
  ok(G.checkRad(G.radT(a.rad), a.rad).ok, d + ' check rad'); ok(G.checkDeg(d + '°', d).ok, d + ' check deg');
}
// specific equivalences from §13
const s30 = G.byDeg(30), t30 = s30.tan, s0 = G.byDeg(0);
for (const x of ['√1/2', '1/2', '0.5', '0,5', '½', 'sqrt(1)/2', '2/4']) ok(G.checkSC(x, s30.sin).ok, '30 sin ' + x);
for (const x of ['√4/2', '1', 'sqrt4/2', '2/2']) ok(G.checkSC(x, s0.cos).ok, '0 cos ' + x);
for (const x of ['1/√3', '√3/3', 'sqrt(3)/3', '1/sqrt3', '√(1/3)', '(√1/2)/(√3/2)']) ok(G.checkTan(x, t30).ok, 'tan30 ' + x);
ok(!G.checkTan('0.577', t30).ok && G.checkTan('0.5773502692', t30).approx, 'tan30 decimal rejected');
ok(!G.checkSC('√2/2', G.byDeg(135).cos).ok, 'sign error caught');
for (const x of ['niet gedefinieerd', 'ng', 'n.g.', 'bestaat niet']) ok(G.checkTan(x, G.byDeg(90).tan).ok, 'undef ' + x);
ok(!G.checkTan('0', G.byDeg(90).tan).ok, 'tan90 not 0');
for (const x of ['3π/4', '3pi/4', '3/4π', '0.75π', '(3/4)*pi']) ok(G.checkRad(x, G.byDeg(135).rad).ok === (x !== '0.75π'), 'rad ' + x);
ok(G.checkRad('2π', G.byDeg(0).rad).ok && G.checkRad('0', G.byDeg(360).rad).ok, '0 ≡ 2π');
ok(G.checkRad('135', G.byDeg(135).rad).msg.indexOf('graden') >= 0, 'degrees in rad field');
ok(G.checkQuadrant('II', 2).ok && G.checkQuadrant('kwadrant 3', 3).ok && G.checkQuadrant('as', 0).ok, 'quadrant');
// polar: example r=√2, φ=3π/4 → (−1, 1)
const c = G.toCartesian(G.Q(1, 1, 2), 135); ok(G.qT(c.x) === '−1' && G.qT(c.y) === '1', 'polar example ' + G.qT(c.x) + ',' + G.qT(c.y));
// all r × all angles: exact matches numeric, and round-trip
for (const r of G.R_CHOICES) for (const a of G.ANGLES) {
  const cc = G.toCartesian(r, a.deg), rn = G.qNum(r), ar = a.deg * Math.PI / 180;
  ok(Math.abs(G.qNum(cc.x) - rn * Math.cos(ar)) < 1e-9 && Math.abs(G.qNum(cc.y) - rn * Math.sin(ar)) < 1e-9, 'cart ' + G.qT(r) + ' ' + a.deg);
  const p = G.toPolar(cc.x, cc.y); ok(G.qT(p.r) === G.qT(r), 'round r ' + G.qT(r) + ' ' + a.deg + ' got ' + G.qT(p.r));
  ok(p.a && G.norm(p.a.deg) === G.norm(a.deg), 'round angle ' + a.deg);
}
ok(G.toPolar(G.Q(0), G.Q(0)).an.origin, 'origin');
ok(G.toPolar(G.Q(0), G.Q(-2)).an.deg === 270, 'neg y axis');
ok(G.toPolar(G.Q(-1), G.Q(-1)).a.deg === 225 && G.qT(G.toPolar(G.Q(-1), G.Q(-1)).r) === '√2', '(-1,-1)');
ok(G.qT(G.recognize(Math.sqrt(2))) === '√2' && G.qT(G.recognize(Math.sqrt(3)/2)) === '√3/2', 'recognize');
console.log(fail ? fail + ' of ' + n + ' FAILED' : 'all ' + n + ' checks passed');
process.exit(fail ? 1 : 0);
