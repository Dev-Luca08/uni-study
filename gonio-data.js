/* Uni Study — goniometrie: één gedeelde bron voor alle standaardhoeken (made by Luca Cicarelli)
   De grote cirkel, de tabellen, de uitleg, de oefenmodi en de knoppen bij oefeningen halen hun waarden hier.
   Alles is exact: sinus en cosinus van een standaardhoek zijn altijd teken · √k / 2 met k = 0, 1, 2, 3 of 4.
   Er wordt nergens met kommagetallen beslist of een waarde (of een tangens) bestaat. */
(function (root) {
  'use strict';

  // ---------- 1. het vierkantsworteltrucje: vijf hoeken, sin = √k/2, cos = √(4−k)/2 ----------
  var BASE = [
    { deg: 0, k: 0 },
    { deg: 30, k: 1 },
    { deg: 45, k: 2 },
    { deg: 60, k: 3 },
    { deg: 90, k: 4 }
  ];
  // tangens van de vijf basishoeken als c·√r / d (null = niet gedefinieerd)
  var TAN_BASE = { 0: { c: 0, r: 1, d: 1 }, 30: { c: 1, r: 3, d: 3 }, 45: { c: 1, r: 1, d: 1 }, 60: { c: 1, r: 3, d: 1 }, 90: null };
  var STANDARD = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function norm(d) { return ((d % 360) + 360) % 360; }
  // radialen als p·π/q, met gehele getallen
  function radOf(deg) { if (deg === 0) return [0, 1]; var g = gcd(deg, 180); return [deg / g, 180 / g]; }
  // 0 = op een as, anders 1..4
  function quadrantOf(deg) { var d = norm(deg); if (d % 90 === 0) return 0; return d < 90 ? 1 : d < 180 ? 2 : d < 270 ? 3 : 4; }
  function axisOf(deg) { var d = norm(deg); return d === 0 ? '+x' : d === 90 ? '+y' : d === 180 ? '−x' : d === 270 ? '−y' : null; }
  function refOf(deg) {
    var d = norm(deg), q = quadrantOf(deg);
    if (q === 0) return d % 180 === 0 ? 0 : 90;
    return q === 1 ? d : q === 2 ? 180 - d : q === 3 ? d - 180 : 360 - d;
  }
  // tekens: expliciet per gebied, zonder kommagetallen
  function sinSign(deg) { var d = norm(deg); return d === 0 || d === 180 ? 0 : d < 180 ? 1 : -1; }
  function cosSign(deg) { var d = norm(deg); return d === 90 || d === 270 ? 0 : (d < 90 || d > 270) ? 1 : -1; }
  function baseOf(ref) { for (var i = 0; i < BASE.length; i++) if (BASE[i].deg === ref) return BASE[i]; return null; }

  function exact(deg) {
    if (STANDARD.indexOf(deg) < 0 && STANDARD.indexOf(norm(deg)) < 0) return null;
    var ref = refOf(deg), b = baseOf(ref), ks = b.k, kc = 4 - b.k, ss = sinSign(deg), cs = cosSign(deg);
    var tan;
    if (norm(deg) === 90 || norm(deg) === 270) tan = null; // expliciet: cos = √0/2 = 0, delen door nul
    else { var tb = TAN_BASE[ref]; tan = { s: tb.c === 0 ? 0 : ss * cs, c: tb.c, r: tb.r, d: tb.d }; }
    return {
      deg: deg, rad: radOf(deg), q: quadrantOf(deg), axis: axisOf(deg), ref: ref, refRad: radOf(ref),
      sin: { s: ss, k: ks }, cos: { s: cs, k: kc }, tan: tan,
      x: cs * Math.sqrt(kc) / 2, y: ss * Math.sqrt(ks) / 2 // alleen om te tekenen
    };
  }
  var ANGLES = STANDARD.map(exact);
  function byDeg(deg) { for (var i = 0; i < ANGLES.length; i++) if (ANGLES[i].deg === deg) return ANGLES[i]; return null; }
  function isStandard(deg) { return STANDARD.indexOf(deg) >= 0; }

  // ---------- 2. notatie (HTML: echte breuken en wortels; tekst: voor schermlezers en titels) ----------
  var MIN = '−';
  var M = {
    frac: function (a, b, cls) { return '<span class="gm-frac' + (cls ? ' ' + cls : '') + '"><span class="gm-n">' + a + '</span><span class="gm-d">' + b + '</span></span>'; },
    sqrt: function (x, cls) { return '<span class="gm-sqrt' + (cls ? ' ' + cls : '') + '"><span class="gm-rs">√</span><span class="gm-ra">' + x + '</span></span>'; },
    box: function (x) { return '<span class="gm-box">' + x + '</span>'; },
    math: function (h, cls) { return '<span class="gm' + (cls ? ' ' + cls : '') + '">' + h + '</span>'; }
  };
  function sgn(s) { return s < 0 ? MIN : ''; }
  // √k/2 zoals in het trucje: nooit vereenvoudigd
  function rootH(v, boxed) { return sgn(v.s) + M.frac(M.sqrt(boxed ? M.box(v.k) : v.k), '2'); }
  function simpleH(v) {
    var m = [ '0', M.frac('1', '2'), M.frac(M.sqrt(2), '2'), M.frac(M.sqrt(3), '2'), '1' ][v.k];
    return (v.k ? sgn(v.s) : '') + m;
  }
  function rsH(v) { return rootH(v) + (v.k === 0 || v.k === 1 || v.k === 4 ? ' = ' + simpleH(v) : ''); }
  function simpleT(v) { return (v.k && v.s < 0 ? MIN : '') + ['0', '1/2', '√2/2', '√3/2', '1'][v.k]; }
  function rootT(v) { return (v.s < 0 ? MIN : '') + '√' + v.k + '/2'; }
  function decN(v) { return v.s * Math.sqrt(v.k) / 2; }
  function fmtDec(x, n) {
    if (Math.abs(x) < 1e-12) return '0';
    var r = Math.round(x * 1e9) / 1e9, exactly = Math.abs(r - Math.round(r * 100) / 100) < 1e-12;
    var s = exactly ? String(Math.round(r * 100) / 100) : x.toFixed(n == null ? 4 : n);
    return (exactly ? '' : '≈ ') + s.replace('-', MIN).replace('.', ',');
  }
  function decH(v) { return fmtDec(decN(v)); }
  function tanH(t) {
    if (!t) return '<span class="gm-ng">niet gedefinieerd</span>';
    if (t.c === 0) return '0';
    var num = t.r === 1 ? String(t.c) : (t.c !== 1 ? t.c : '') + M.sqrt(t.r);
    return sgn(t.s) + (t.d === 1 ? num : M.frac(num, String(t.d)));
  }
  function tanT(t) { if (!t) return 'niet gedefinieerd'; if (t.c === 0) return '0'; var num = t.r === 1 ? String(t.c) : (t.c !== 1 ? t.c : '') + '√' + t.r; return (t.s < 0 ? MIN : '') + num + (t.d === 1 ? '' : '/' + t.d); }
  function tanN(t) { return t ? t.s * t.c * Math.sqrt(t.r) / t.d : NaN; }
  function tanDecH(t) { return t ? fmtDec(tanN(t)) : '<span class="gm-ng">niet gedefinieerd</span>'; }
  function radH(r) { var p = r[0], q = r[1]; if (p === 0) return '0'; if (q === 1) return (p === 1 ? '' : p) + 'π'; return M.frac((p === 1 ? '' : p) + 'π', String(q)); }
  function radT(r) { var p = r[0], q = r[1]; if (p === 0) return '0'; if (q === 1) return (p === 1 ? '' : p) + 'π'; return (p === 1 ? '' : p) + 'π/' + q; }
  function radN(r) { return r[0] * Math.PI / r[1]; }
  // de waarde in de gekozen weergave: 'root' (wortelnotatie), 'simple' (vereenvoudigd exact), 'dec' (decimaal)
  function valH(v, mode) { return mode === 'dec' ? decH(v) : mode === 'simple' ? simpleH(v) : rootH(v); }
  function tanModeH(t, mode) { return mode === 'dec' ? tanDecH(t) : tanH(t); }
  var ROMAN = ['', 'I', 'II', 'III', 'IV'];
  var QNAME = ['op een as', 'I – rechtsboven', 'II – linksboven', 'III – linksonder', 'IV – rechtsonder'];
  var AXNAME = { '+x': 'de positieve x-as', '+y': 'de positieve y-as', '−x': 'de negatieve x-as', '−y': 'de negatieve y-as' };
  var QSIGNS = [null, { sin: 1, cos: 1, tan: 1 }, { sin: 1, cos: -1, tan: -1 }, { sin: -1, cos: -1, tan: 1 }, { sin: -1, cos: 1, tan: -1 }];
  var QRANGE = ['', '0° < α < 90°', '90° < α < 180°', '180° < α < 270°', '270° < α < 360°'];
  var REF_DEG = ['', 'α', '180° − α', 'α − 180°', '360° − α'];
  var REF_RAD = ['', 'α', 'π − α', 'α − π', '2π − α'];

  // ---------- 3. de vaste oplossingsmethode in stappen ----------
  function signWord(s) { return s > 0 ? 'positief (+)' : s < 0 ? 'negatief (−)' : 'nul'; }
  function refStepH(a) {
    var d = a.deg;
    if (a.q === 0) return d % 180 === 0
      ? d + '° ligt op de x-as. Neem uit de worteltabel de hoek 0°.'
      : d + '° ligt op de y-as. Neem uit de worteltabel de hoek 90°.';
    var rd = a.rad, rr = a.refRad;
    var degS = a.q === 1 ? 'α = ' + d + '°' : a.q === 2 ? '180° − ' + d + '° = ' + a.ref + '°' : a.q === 3 ? d + '° − 180° = ' + a.ref + '°' : '360° − ' + d + '° = ' + a.ref + '°';
    var radS = a.q === 1 ? radH(rd) : a.q === 2 ? 'π − ' + radH(rd) + ' = ' + radH(rr) : a.q === 3 ? radH(rd) + ' − π = ' + radH(rr) : '2π − ' + radH(rd) + ' = ' + radH(rr);
    return 'Referentiehoek ' + M.math(degS) + ' (in radialen: ' + M.math(radS) + ').';
  }
  function tanStepH(a) {
    var lhs = 'tan ' + a.deg + '° = ' + M.frac('sin ' + a.deg + '°', 'cos ' + a.deg + '°') + ' = ' + M.frac(rootH(a.sin), rootH(a.cos));
    if (!a.tan) return M.math(lhs + ' = ' + M.frac(simpleH(a.sin), '0')) + ': delen door nul kan niet, dus <b>niet gedefinieerd</b>.';
    return M.math(lhs + ' = ' + tanH(a.tan));
  }
  function steps(deg) {
    var a = byDeg(deg); if (!a) return null;
    var b = a.ref, base = byDeg(b), qs = a.q ? QSIGNS[a.q] : null;
    return [
      { t: 'Kwadrant bepalen', h: a.q ? M.math(a.deg + '°') + ' ligt tussen ' + [0, 0, 90, 180, 270][a.q] + '° en ' + [0, 90, 180, 270, 360][a.q] + '°: <b>kwadrant ' + ROMAN[a.q] + '</b>.' : M.math(a.deg + '°') + ' ligt op ' + AXNAME[a.axis] + ': geen kwadrant, het punt ligt op een as.' },
      { t: 'Referentiehoek bepalen', h: refStepH(a) },
      { t: 'Worteltrucje', h: 'Uit de worteltabel (altijd positief): ' + M.math('sin ' + b + '° = ' + rootH(base.sin, true) + '&ensp;en&ensp;cos ' + b + '° = ' + rootH(base.cos, true)) + '.' },
      { t: 'Tekens toepassen', h: (qs ? 'In kwadrant ' + ROMAN[a.q] + ' is sinus ' + signWord(qs.sin) + ' en cosinus ' + signWord(qs.cos) + '.' : 'Op ' + AXNAME[a.axis] + ': x = cos, y = sin, lees het teken af op de as.') +
        '<br>' + M.math('sin ' + a.deg + '° = ' + rsH(a.sin)) + '<br>' + M.math('cos ' + a.deg + '° = ' + rsH(a.cos)) },
      { t: 'Tangens berekenen', h: tanStepH(a) }
    ];
  }
  // niet-standaardhoek (schuifregelaar): benaderd, met dezelfde vijf stappen
  function approx(deg) {
    var r = deg * Math.PI / 180, q = quadrantOf(deg), d = norm(deg);
    var ref = q === 0 ? (d % 180 === 0 ? 0 : 90) : q === 1 ? d : q === 2 ? 180 - d : q === 3 ? d - 180 : 360 - d;
    var s = Math.sin(r), c = Math.cos(r);
    if (d === 0 || d === 180) s = 0; if (d === 90 || d === 270) c = 0;
    return { deg: deg, q: q, ref: ref, sin: s, cos: c, tan: (d === 90 || d === 270) ? null : s / c, x: c, y: s };
  }

  // ---------- 4. antwoorden nakijken: gelijkwaardige schrijfwijzen tellen als juist ----------
  var UNDEF = /^(niet ?gedefinieerd|ongedefinieerd|n\.? ?g\.?|nd|n\.d\.|bestaat niet|onbestaand|geen|\/|-|—|∞|oneindig|undefined|onbepaald|kan niet|deling door 0|deling door nul)$/;
  function prep(s) {
    return String(s == null ? '' : s).toLowerCase().trim()
      .replace(/[−–—]/g, '-').replace(/[·×⋅]/g, '*').replace(/÷/g, '/')
      .replace(/(\d),(\d)/g, '$1.$2').replace(/\bpi\b|pi/g, 'π').replace(/wortel|sqrt|vkw/g, '√')
      .replace(/½/g, '(1/2)').replace(/\s+/g, '');
  }
  function parseExpr(raw) {
    var s = prep(raw);
    if (!s) return { ok: false, empty: true };
    if (UNDEF.test(String(raw).toLowerCase().trim().replace(/[−–]/g, '-'))) return { ok: true, undef: true };
    var i = 0, dec = /\d\.\d|^\.\d|\D\.\d/.test(s);
    function peek() { return s.charAt(i); }
    function atomStart(c) { return /[\d.π√(]/.test(c); }
    function expr() { var v = term(); while (peek() === '+' || peek() === '-') { var o = s.charAt(i++), w = term(); v = o === '+' ? v + w : v - w; } return v; }
    function term() {
      var v = unary();
      for (;;) {
        var c = peek();
        if (c === '*' || c === '/') { i++; var w = unary(); v = c === '*' ? v * w : v / w; }
        else if (atomStart(c)) v = v * power();
        else return v;
      }
    }
    function unary() { var c = peek(); if (c === '-') { i++; return -unary(); } if (c === '+') { i++; return unary(); } return power(); }
    function power() { var v = atom(); if (peek() === '^') { i++; var e = unary(); v = Math.pow(v, e); } return v; }
    function atom() {
      var c = peek();
      if (c === '(') { i++; var v = expr(); if (peek() !== ')') throw 0; i++; return v; }
      if (c === 'π') { i++; return Math.PI; }
      if (c === '√') { i++; var a = peek() === '(' ? atom() : atom(); if (a < 0) throw 0; return Math.sqrt(a); }
      var m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; return parseFloat(m[0]);
    }
    try { var v = expr(); if (i !== s.length || !isFinite(v)) return { ok: false }; return { ok: true, val: v, dec: dec }; } catch (e) { return { ok: false }; }
  }
  // expected: getal, of null voor "niet gedefinieerd"; rational: true als een kommagetal exact mag (0, ½, 1 …)
  function checkValue(raw, expected, rational) {
    var p = parseExpr(raw);
    if (p.empty) return { ok: false, empty: true, msg: 'Nog niet ingevuld.' };
    if (!p.ok) return { ok: false, msg: 'Dit kan ik niet lezen. Schrijf bijvoorbeeld √3/2, -1/2, 1/√3 of niet gedefinieerd.' };
    if (expected === null) return p.undef ? { ok: true } : { ok: false, msg: 'Kijk naar de noemer: cos = 0, dus delen door nul.' };
    if (p.undef) return { ok: false, msg: 'Deze waarde bestaat wel.' };
    var close = Math.abs(p.val - expected) < 1e-9;
    if (close && p.dec && !rational) return { ok: false, approx: true, msg: 'Dat is een benadering. Geef de exacte waarde met wortels.' };
    if (!close && p.dec && Math.abs(p.val - expected) < 2e-3) return { ok: false, approx: true, msg: 'Bijna, maar dat is een afgeronde waarde. Geef de exacte waarde.' };
    if (!close && Math.abs(p.val + expected) < 1e-9 && expected !== 0) return { ok: false, msg: 'De grootte klopt, het teken niet. Kijk naar het kwadrant.' };
    return close ? { ok: true } : { ok: false, msg: 'Niet juist.' };
  }
  function checkSC(raw, v) { return checkValue(raw, decN(v), v.k === 0 || v.k === 1 || v.k === 4); }
  function checkTan(raw, t) { return checkValue(raw, t ? tanN(t) : null, !t || t.r === 1); }
  function checkDeg(raw, deg) {
    var s = String(raw || '').replace(/°|graden|graad|deg/gi, '').trim();
    if (!s) return { ok: false, empty: true, msg: 'Nog niet ingevuld.' };
    var p = parseExpr(s); if (!p.ok || p.undef) return { ok: false, msg: 'Geef een getal in graden, bijvoorbeeld 135.' };
    if (/π/.test(prep(s))) return { ok: false, msg: 'Dit zijn radialen. Hier vraag ik graden.' };
    var a = norm(Math.round(p.val * 1e6) / 1e6), b = norm(deg);
    return Math.abs(a - b) < 1e-6 ? { ok: true } : { ok: false, msg: 'Niet juist.' };
  }
  function checkRad(raw, rad) {
    var p = parseExpr(raw);
    if (p.empty) return { ok: false, empty: true, msg: 'Nog niet ingevuld.' };
    if (!p.ok || p.undef) return { ok: false, msg: 'Schrijf radialen met π, bijvoorbeeld 3π/4 of 3pi/4.' };
    var want = radN(rad), tau = 2 * Math.PI;
    var ok = Math.abs(p.val - want) < 1e-9 || (rad[0] === 0 && Math.abs(p.val - tau) < 1e-9) || (rad[0] === 2 && rad[1] === 1 && Math.abs(p.val) < 1e-9);
    if (ok) return p.dec ? { ok: false, approx: true, msg: 'Gebruik π, geen kommagetal.' } : { ok: true };
    if (Math.abs(p.val - want * 180 / Math.PI) < 1e-6) return { ok: false, msg: 'Dat zijn graden. Reken om: graden · π/180.' };
    return { ok: false, msg: 'Niet juist.' };
  }
  function checkQuadrant(raw, q) {
    var s = String(raw || '').trim().toLowerCase();
    var map = { i: 1, '1': 1, ii: 2, '2': 2, iii: 3, '3': 3, iv: 4, '4': 4, as: 0, 'op een as': 0, geen: 0, '0': 0 };
    s = s.replace(/^kwadrant\s*/, '');
    if (!(s in map)) return { ok: false, empty: !s, msg: s ? 'Kies I, II, III, IV of op een as.' : 'Nog niet ingevuld.' };
    return map[s] === q ? { ok: true } : { ok: false, msg: 'Niet juist.' };
  }

  // ---------- 5. exact rekenen voor poolcoördinaten: q = n/d · √r ----------
  function sqf(r) { var out = 1, inn = r; for (var f = 2; f * f <= inn; f++) while (inn % (f * f) === 0) { inn /= f * f; out *= f; } return [out, inn]; }
  function Q(n, d, r) {
    d = d == null ? 1 : d; r = r == null ? 1 : r;
    if (n === 0 || r === 0) return { n: 0, d: 1, r: 1 };
    var e = sqf(r); n *= e[0]; r = e[1];
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d); return { n: n / g, d: d / g, r: r };
  }
  function qMul(a, b) { return Q(a.n * b.n, a.d * b.d, a.r * b.r); }
  function qFromV(v) { return [Q(0), Q(v.s, 2, 1), Q(v.s, 2, 2), Q(v.s, 2, 3), Q(v.s, 1, 1)][v.k]; }
  function qNum(a) { return a.n * Math.sqrt(a.r) / a.d; }
  function qSq(a) { var n = a.n * a.n * a.r, d = a.d * a.d, g = gcd(n, d); return [n / g, d / g]; } // rationaal
  function ratAdd(a, b) { var n = a[0] * b[1] + b[0] * a[1], d = a[1] * b[1], g = gcd(n, d); return [n / g, d / g]; }
  function qSqrtRat(p) { return Q(1, p[1], p[0] * p[1]); }
  function qH(a) {
    if (a.n === 0) return '0';
    var c = Math.abs(a.n), num = a.r === 1 ? String(c) : (c !== 1 ? c : '') + M.sqrt(a.r);
    return sgn(a.n) + (a.d === 1 ? num : M.frac(num, String(a.d)));
  }
  function qT(a) { if (a.n === 0) return '0'; var c = Math.abs(a.n), num = a.r === 1 ? String(c) : (c !== 1 ? c : '') + '√' + a.r; return (a.n < 0 ? MIN : '') + num + (a.d === 1 ? '' : '/' + a.d); }
  var R_CHOICES = [Q(1), Q(2), Q(3), Q(4), Q(1, 1, 2), Q(1, 1, 3), Q(2, 1, 2), Q(2, 1, 3)];
  function toCartesian(r, deg) { var a = byDeg(deg); return { a: a, x: qMul(r, qFromV(a.cos)), y: qMul(r, qFromV(a.sin)) }; }
  // hoek uit (x, y): atan2 enkel om de standaardhoek te herkennen, daarna exact; oorsprong en assen apart
  function angleOf(x, y) {
    if (Math.abs(x) < 1e-12 && Math.abs(y) < 1e-12) return { origin: true };
    if (Math.abs(y) < 1e-12) return { deg: x > 0 ? 0 : 180, axis: true };
    if (Math.abs(x) < 1e-12) return { deg: y > 0 ? 90 : 270, axis: true };
    var d = Math.atan2(y, x) * 180 / Math.PI; if (d < 0) d += 360;
    for (var i = 0; i < STANDARD.length; i++) if (Math.abs(STANDARD[i] - d) < 1e-7) return { deg: STANDARD[i] };
    return { deg: d, approx: true };
  }
  function toPolar(x, y) { // x, y als Q
    var r = qSqrtRat(ratAdd(qSq(x), qSq(y))), an = angleOf(qNum(x), qNum(y));
    return { r: r, an: an, a: an.deg != null && !an.approx ? byDeg(an.deg) : null };
  }
  // een getal (bv. r) exact herkennen als √(p/q) met kleine noemer; anders null
  function recognize(v) {
    if (!isFinite(v)) return null; var s = v < 0 ? -1 : 1, sq = v * v;
    for (var d = 1; d <= 48; d++) { var n = Math.round(sq * d); if (n <= 100000 && Math.abs(n / d - sq) < 1e-9) { var q = qSqrtRat([n, d]); q.n *= s; return q; } }
    return null;
  }

  var API = {
    BASE: BASE, STANDARD: STANDARD, ANGLES: ANGLES, ROMAN: ROMAN, QNAME: QNAME, AXNAME: AXNAME, QSIGNS: QSIGNS, QRANGE: QRANGE, REF_DEG: REF_DEG, REF_RAD: REF_RAD,
    byDeg: byDeg, isStandard: isStandard, exact: exact, approx: approx, quadrantOf: quadrantOf, refOf: refOf, radOf: radOf, norm: norm, sinSign: sinSign, cosSign: cosSign,
    M: M, rootH: rootH, simpleH: simpleH, rootT: rootT, simpleT: simpleT, decH: decH, decN: decN, fmtDec: fmtDec, valH: valH,
    tanH: tanH, tanT: tanT, tanN: tanN, tanDecH: tanDecH, tanModeH: tanModeH, radH: radH, radT: radT, radN: radN,
    steps: steps, parseExpr: parseExpr, checkValue: checkValue, checkSC: checkSC, checkTan: checkTan, checkDeg: checkDeg, checkRad: checkRad, checkQuadrant: checkQuadrant,
    Q: Q, qMul: qMul, qFromV: qFromV, qNum: qNum, qSq: qSq, qH: qH, qT: qT, R_CHOICES: R_CHOICES, toCartesian: toCartesian, toPolar: toPolar, angleOf: angleOf, recognize: recognize, qSqrtRat: qSqrtRat, ratAdd: ratAdd
  };
  root.Gonio = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
