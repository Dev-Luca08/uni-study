/* Uni Study — goniometrische cirkel: tekeningen, tabellen, uitleg en oefenmodi (made by Luca Cicarelli)
   Alle getallen komen uit gonio-data.js (window.Gonio). Hier staat alleen hoe ze getoond en geoefend worden. */
(function () {
  'use strict';
  var G = window.Gonio, M = G.M;
  var EMBED = /[?&]embed=1/.test(location.search);
  if (EMBED) document.body.classList.add('embed');
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[rnd(a.length)]; }
  function toast(t) { var el = document.createElement('div'); el.className = 'g-toast'; el.setAttribute('role', 'status'); el.textContent = t; document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2600); }
  var LS = 'us-gonio-v1';
  function store(k, v) { try { var o = JSON.parse(localStorage.getItem(LS) || '{}'); if (v === undefined) return o[k]; o[k] = v; localStorage.setItem(LS, JSON.stringify(o)); } catch (e) { return undefined; } }

  var qa = /[?&]a=(\d{1,3})/.exec(location.search);
  var state = { deg: qa ? Math.min(360, parseInt(qa[1], 10)) : 135, mode: store('mode') || 'root', zoom: 1, fill: false, filled: {}, hide: store('hide') || {}, stepsOpen: true };

  // HTML helpers (echte breuken en wortels)
  var rootH = G.rootH, simpleH = G.simpleH, radH = G.radH, tanH = G.tanH;
  function rs(v) { return rootH(v) + (v.k === 0 || v.k === 1 || v.k === 4 ? ' = ' + simpleH(v) : ''); }
  function gm(h, c) { return '<span class="gm' + (c ? ' ' + c : '') + '">' + h + '</span>'; }
  function radT(r) { return G.radT(r); }

  /* =====================================================================
     1. kleine wiskunde-zetter voor SVG: breuken en wortels als echte lijnen
     ===================================================================== */
  var CW = { ' ': .25, '\u00a0': .25, '\u2002': .5, '\u2003': .8, '(': .333, ')': .333, ',': .25, '.': .25, '−': .564, '-': .333, '+': .564, '=': .564, '°': .46, 'π': .55, 'α': .56, 'φ': .58, '/': .278, '½': .75, '?': .444, '·': .25 };
  function cw(ch) { if (CW[ch] != null) return CW[ch]; if (/[0-9]/.test(ch)) return .5; if (/[A-Z]/.test(ch)) return .66; return .47; }
  function tw(s, fs) { var w = 0; for (var i = 0; i < s.length; i++) w += cw(s.charAt(i)); return w * fs; }
  function T(s, c) { return { k: 't', s: String(s), c: c || '' }; }
  function F(n, d, c) { return { k: 'f', n: n, d: d, c: c || '' }; }
  function S(a, c) { return { k: 'r', a: a, c: c || '' }; }
  function Gp(a, c) { return { k: 'g', a: a.filter(Boolean), c: c || '' }; }
  function wd(ns, fs) { var w = 0; ns.forEach(function (n) { if (n) w += nw(n, fs); }); return w; }
  function nw(n, fs) { return n.k === 't' ? tw(n.s, fs) : n.k === 'f' ? Math.max(wd(n.n, fs), wd(n.d, fs)) + .34 * fs : n.k === 'r' ? .66 * fs + wd(n.a, fs) + .06 * fs : wd(n.a, fs); }
  function ext(ns, fs) {
    var up = 0, dn = 0;
    ns.forEach(function (n) {
      if (!n) return; var e;
      if (n.k === 't') e = { up: .7 * fs, dn: .22 * fs };
      else if (n.k === 'g') e = ext(n.a, fs);
      else if (n.k === 'r') e = { up: .92 * fs, dn: .12 * fs };
      else { var a = ext(n.n, fs), b = ext(n.d, fs); e = { up: .54 * fs + a.up, dn: .68 * fs + b.dn }; }
      up = Math.max(up, e.up); dn = Math.max(dn, e.dn);
    });
    return { up: up, dn: dn };
  }
  function f1(v) { return Math.round(v * 10) / 10; }
  function rd(ns, x, b, fs) { var o = ''; ns.forEach(function (n) { if (!n) return; o += rn(n, x, b, fs); x += nw(n, fs); }); return o; }
  function rn(n, x, b, fs) {
    var cls = n.c ? ' class="' + n.c + '"' : '';
    if (n.k === 't') return '<text x="' + f1(x) + '" y="' + f1(b) + '" font-size="' + fs + '"' + cls + '>' + esc(n.s.replace(/ /g, '\u00a0')) + '</text>';
    if (n.k === 'g') return '<g' + cls + '>' + rd(n.a, x, b, fs) + '</g>';
    if (n.k === 'f') {
      var w = nw(n, fs), wn = wd(n.n, fs), wdn = wd(n.d, fs), bar = b - .3 * fs;
      return '<g' + cls + '><line x1="' + f1(x + .06 * fs) + '" y1="' + f1(bar) + '" x2="' + f1(x + w - .06 * fs) + '" y2="' + f1(bar) + '" stroke="currentColor" stroke-width="' + f1(.07 * fs) + '"/>' +
        rd(n.n, x + (w - wn) / 2, bar - .24 * fs, fs) + rd(n.d, x + (w - wdn) / 2, bar + .98 * fs, fs) + '</g>';
    }
    var top = b - .86 * fs, wa = wd(n.a, fs);
    var p = 'M' + f1(x + .04 * fs) + ',' + f1(b - .34 * fs) + ' L' + f1(x + .17 * fs) + ',' + f1(b - .43 * fs) + ' L' + f1(x + .33 * fs) + ',' + f1(b + .08 * fs) + ' L' + f1(x + .6 * fs) + ',' + f1(top) + ' L' + f1(x + .66 * fs + wa + .04 * fs) + ',' + f1(top);
    return '<g' + cls + '><path d="' + p + '" fill="none" stroke="currentColor" stroke-width="' + f1(.065 * fs) + '" stroke-linejoin="round" stroke-linecap="round"/>' + rd(n.a, x + .66 * fs, b, fs) + '</g>';
  }
  // waarden als knopen
  function vRoot(v, c) { return Gp([v.s < 0 ? T('−') : null, F([S([T(v.k)])], [T('2')])], c); }
  function vSimple(v, c) { var m = [T('0'), F([T('1')], [T('2')]), F([S([T('2')])], [T('2')]), F([S([T('3')])], [T('2')]), T('1')][v.k]; return Gp([v.k && v.s < 0 ? T('−') : null, m], c); }
  function vRad(r, c) { var p = r[0], q = r[1]; if (p === 0) return Gp([T('0')], c); if (q === 1) return Gp([T((p === 1 ? '' : p) + 'π')], c); return Gp([F([T((p === 1 ? '' : p) + 'π')], [T(q)])], c); }
  function place(ns, cx, cy, fs) { var w = wd(ns, fs), e = ext(ns, fs); return rd(ns, cx - w / 2, cy - (e.up + e.dn) / 2 + e.up, fs); }

  function arcPath(cx, cy, r, a0, a1) {
    if (a1 - a0 >= 359.999) return 'M' + (cx + r) + ',' + cy + ' A' + r + ',' + r + ' 0 1 0 ' + (cx - r) + ',' + cy + ' A' + r + ',' + r + ' 0 1 0 ' + (cx + r) + ',' + cy;
    var t0 = a0 * Math.PI / 180, t1 = a1 * Math.PI / 180;
    return 'M' + f1(cx + r * Math.cos(t0)) + ',' + f1(cy - r * Math.sin(t0)) + ' A' + r + ',' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 0 ' + f1(cx + r * Math.cos(t1)) + ',' + f1(cy - r * Math.sin(t1));
  }
  function sectorPath(cx, cy, r, a0, a1) { return 'M' + cx + ',' + cy + ' L' + arcPath(cx, cy, r, a0, a1).slice(1) + ' Z'; }
  function refRange(q, d) { return q === 1 ? [0, d] : q === 2 ? [d, 180] : q === 3 ? [180, d] : q === 4 ? [d, 360] : null; }
  function info(deg) { return G.isStandard(deg) ? G.byDeg(deg) : null; }
  function vals(deg) { var a = info(deg); if (a) return { x: a.x, y: a.y, q: a.q, ref: a.ref, tanDef: !!a.tan, tan: a.tan ? G.tanN(a.tan) : null }; var p = G.approx(deg); return { x: p.cos, y: p.sin, q: p.q, ref: p.ref, tanDef: p.tan !== null, tan: p.tan }; }

  /* =====================================================================
     2. de grote cirkel
     ===================================================================== */
  var W = 1000, C = 500, R = 320;
  function PX(x) { return C + R * x; }
  function PY(y) { return C - R * y; }
  function blockPos(a) {
    var d = a.deg;
    if (d === 0) return [C + 428, C - 54];
    if (d === 90) return [C + 94, C - 416];
    if (d === 180) return [C - 428, C - 54];
    if (d === 270) return [C + 94, C + 416];
    var rr = a.ref === 45 ? 398 : 458, t = d * Math.PI / 180;
    return [C + rr * Math.cos(t), C - rr * Math.sin(t)];
  }
  function blockSVG(a) {
    var fs = 18, pos = blockPos(a), cx = pos[0], cy = pos[1];
    if (state.fill && !state.filled[a.deg]) {
      return '<g class="qmark"><rect x="' + f1(cx - 30) + '" y="' + f1(cy - 22) + '" width="60" height="44" rx="12"/><text x="' + cx + '" y="' + f1(cy + 10) + '" font-size="28" text-anchor="middle">?</text></g>';
    }
    var l1 = a.deg === 0 ? [Gp([T('0° = 360°')], 'l-deg'), T('\u2003'), Gp([T('0 = 2π')], 'l-rad')] : [Gp([T(a.deg + '°')], 'l-deg'), T('\u2003'), vRad(a.rad, 'l-rad')];
    var l2 = [Gp([T('('), vRoot(a.cos, 'v-cos'), T(',\u00a0'), vRoot(a.sin, 'v-sin'), T(')')], 'l-coord')];
    var w1 = wd(l1, fs), w2 = wd(l2, fs), e1 = ext(l1, fs), e2 = ext(l2, fs), gap = 5, pad = 6;
    var h = e1.up + e1.dn + gap + e2.up + e2.dn, w = Math.max(w1, w2) + 16, top = cy - h / 2;
    var b1 = top + e1.up, b2 = b1 + e1.dn + gap + e2.up;
    return '<rect class="lblock-bg" x="' + f1(cx - w / 2) + '" y="' + f1(top - pad) + '" width="' + f1(w) + '" height="' + f1(h + 2 * pad) + '" rx="10"/>' + rd(l1, cx - w1 / 2, b1, fs) + rd(l2, cx - w2 / 2, b2, fs);
  }
  function axisLabels() {
    var out = '', fs = 20;
    [-4, -3, -2, -1, 0, 1, 2, 3, 4].forEach(function (sk) {
      var k = Math.abs(sk), s = sk < 0 ? -1 : sk > 0 ? 1 : 0, v = { s: s, k: k }, pos = s * Math.sqrt(k) / 2;
      var simp = k === 0 ? '0' : k === 1 ? (s < 0 ? '−½' : '½') : k === 4 ? (s < 0 ? '−1' : '1') : null, deep = k === 2 || k === 4;
      var root = vRoot(v), wr = nw(root, fs), e = ext([root], fs);
      // x-as (cosinus): onder de as, verspringend op twee hoogtes
      var nx = [root, simp ? T(' = ' + simp, 'simp') : null], wx = wd(nx, fs), x0 = PX(pos) - wr / 2, top = C + (deep ? 64 : 14), bx = top + e.up;
      out += '<g class="axl v-cos" data-ax="x" data-sk="' + sk + '"><rect class="lbg" x="' + f1(x0 - 4) + '" y="' + f1(top - 3) + '" width="' + f1(wx + 8) + '" height="' + f1(e.up + e.dn + 6) + '" rx="6"/>' + rd(nx, x0, bx, fs) + '</g>';
      // y-as (sinus): links van de as, verspringend in twee kolommen
      var ny = [simp ? T(simp + ' = ', 'simp') : null, root], wy = wd(ny, fs), right = C - (k === 0 ? 46 : deep ? 124 : 14), yc = k === 0 ? C + 64 + (e.up + e.dn) / 2 : PY(pos);
      var ty = yc - (e.up + e.dn) / 2;
      out += '<g class="axl v-sin" data-ax="y" data-sk="' + sk + '"><rect class="lbg" x="' + f1(right - wy - 4) + '" y="' + f1(ty - 3) + '" width="' + f1(wy + 8) + '" height="' + f1(e.up + e.dn + 6) + '" rx="6"/>' + rd(ny, right - wy, ty + e.up, fs) + '</g>';
    });
    return out;
  }
  function corners() {
    var out = '', fs = 17;
    var spots = [null, [985, 34, 'end'], [15, 34, 'start'], [15, 906, 'start'], [985, 906, 'end']];
    var words = ['', 'Alles +', 'Alleen sin +', 'Alleen tan +', 'Alleen cos +'];
    for (var q = 1; q <= 4; q++) {
      var s = G.QSIGNS[q], p = spots[q], sg = function (n, v) { return '<tspan>' + n + ' </tspan><tspan class="' + (v > 0 ? 'pos' : 'neg') + '">' + (v > 0 ? '+' : '−') + '</tspan>'; };
      out += '<g class="corner" aria-hidden="true"><text x="' + p[0] + '" y="' + p[1] + '" text-anchor="' + p[2] + '" font-size="30" class="rn">' + G.ROMAN[q] + '</text>' +
        '<text x="' + p[0] + '" y="' + (p[1] + 26) + '" text-anchor="' + p[2] + '" font-size="' + fs + '" font-weight="700">' + words[q] + '</text>' +
        '<text x="' + p[0] + '" y="' + (p[1] + 50) + '" text-anchor="' + p[2] + '" font-size="' + fs + '">' + sg('sin', s.sin) + '<tspan>  </tspan>' + sg('cos', s.cos) + '<tspan>  </tspan>' + sg('tan', s.tan) + '</text></g>';
    }
    return out;
  }
  function buildMain() {
    var o = '<svg class="gc" id="g-svg" viewBox="0 0 ' + W + ' ' + W + '" role="group" aria-label="Goniometrische cirkel met straal 1. Elk standaardpunt is een knop.">';
    o += '<title>Goniometrische cirkel</title><defs><marker id="g-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>';
    for (var q = 1; q <= 4; q++) o += '<path class="qz" data-q="' + q + '" d="' + sectorPath(C, C, R, (q - 1) * 90, q * 90) + '"/>';
    var help = {};
    G.ANGLES.forEach(function (a) {
      if (a.deg === 360) return;
      o += '<line class="spoke" x1="' + C + '" y1="' + C + '" x2="' + f1(PX(a.x)) + '" y2="' + f1(PY(a.y)) + '"/>';
      if (a.q) { o += '<line class="help" x1="' + f1(PX(a.x)) + '" y1="' + f1(PY(a.y)) + '" x2="' + f1(PX(a.x)) + '" y2="' + C + '"/><line class="help" x1="' + f1(PX(a.x)) + '" y1="' + f1(PY(a.y)) + '" x2="' + C + '" y2="' + f1(PY(a.y)) + '"/>'; }
    });
    o += '<g style="color:var(--ink)"><line class="ax" x1="40" y1="' + C + '" x2="960" y2="' + C + '" marker-end="url(#g-arr)"/><line class="ax" x1="' + C + '" y1="960" x2="' + C + '" y2="40" marker-end="url(#g-arr)"/></g>';
    o += '<text x="958" y="' + (C + 34) + '" font-size="24" text-anchor="end" font-style="italic">x <tspan class="v-cos" font-size="17" font-style="normal">(cos)</tspan></text>';
    o += '<text x="' + (C - 18) + '" y="58" font-size="24" text-anchor="end" font-style="italic">y <tspan class="v-sin" font-size="17" font-style="normal">(sin)</tspan></text>';
    o += '<text x="' + (C - 30) + '" y="' + (C - 12) + '" font-size="22" font-style="italic">O</text>';
    o += '<circle class="circ" cx="' + C + '" cy="' + C + '" r="' + R + '"/>';
    [1, 2, 3, 4].forEach(function (k) { [-1, 1].forEach(function (s) { var p = s * Math.sqrt(k) / 2; o += '<line class="tick" x1="' + f1(PX(p)) + '" y1="' + (C - 8) + '" x2="' + f1(PX(p)) + '" y2="' + (C + 8) + '"/><line class="tick" x1="' + (C - 8) + '" y1="' + f1(PY(p)) + '" x2="' + (C + 8) + '" y2="' + f1(PY(p)) + '"/>'; }); });
    o += '<text x="' + (C + 150) + '" y="' + (C - 130) + '" font-size="16" class="c-mut" transform="rotate(-38 ' + (C + 150) + ' ' + (C - 130) + ')">straal = 1</text>';
    o += axisLabels();
    o += '<g class="sel" id="g-sel" pointer-events="none"></g>';
    G.ANGLES.forEach(function (a) {
      if (a.deg === 360) return;
      var lab = a.deg === 0 ? '0 en 360 graden, 0 en 2 pi' : a.deg + ' graden, ' + radT(a.rad).replace('π', ' pi');
      lab += ', punt (' + G.rootT(a.cos) + ', ' + G.rootT(a.sin) + ')';
      o += '<g class="pt" data-deg="' + a.deg + '" tabindex="0" role="button" aria-label="' + esc(lab) + '"><circle class="hit" cx="' + f1(PX(a.x)) + '" cy="' + f1(PY(a.y)) + '" r="24"/>' + blockSVG(a) + '<circle class="dot" cx="' + f1(PX(a.x)) + '" cy="' + f1(PY(a.y)) + '" r="9"/></g>';
    });
    o += corners() + '</svg>';
    $('#g-svgwrap').innerHTML = o;
    applyHide();
  }
  function drawSel() {
    var g = $('#g-sel'); if (!g) return;
    var d = state.deg, v = vals(d), a = info(d), x = PX(v.x), y = PY(v.y), o = '';
    var nd = G.norm(d);
    if (v.q) { var rr = refRange(v.q, nd); o += '<path class="rarc" d="' + sectorPath(C, C, 104, rr[0], rr[1]) + '"/>'; var mid = (rr[0] + rr[1]) / 2 * Math.PI / 180; o += '<text class="t-ref" x="' + f1(C + 150 * Math.cos(mid)) + '" y="' + f1(C - 150 * Math.sin(mid) + 7) + '" font-size="21" text-anchor="middle">' + v.ref + '°</text>'; }
    if (d > 0) { o += '<path class="arc" d="' + arcPath(C, C, 58, 0, d === 360 ? 359.999 : d) + '" marker-end="url(#g-arr)" style="color:var(--ink)"/>'; var ha = (d === 360 ? 180 : d / 2) * Math.PI / 180; o += '<text x="' + f1(C + 78 * Math.cos(ha) - 6) + '" y="' + f1(C - 78 * Math.sin(ha) + 8) + '" font-size="24" font-style="italic">α</text>'; }
    // tangens: raaklijn x = 1
    if (v.tanDef) {
      var tc = Math.max(-1.42, Math.min(1.42, v.tan)), ty = PY(tc);
      o += '<line class="dtan" x1="' + C + '" y1="' + C + '" x2="' + PX(1) + '" y2="' + f1(ty) + '"/><line class="ptan" x1="' + PX(1) + '" y1="' + C + '" x2="' + PX(1) + '" y2="' + f1(ty) + '"/>';
      var tyl = null; [0.5, 0.3, 0.72, 0.88, 0.15].some(function (fr) { var yy = C + fr * (ty - C); if ([C - 160, C, C + 160].every(function (py) { return Math.abs(yy - py) > 30; })) { tyl = yy; return true; } return false; });
      if (Math.abs(v.tan) > 0.02) o += '<text class="t-tan" x="' + (PX(1) - 12) + '" y="' + f1(tyl == null ? ty - 16 : tyl + 7) + '" font-size="21" text-anchor="end">tan α' + (Math.abs(v.tan) > 1.42 ? ' ↕' : '') + '</text>';
    } else o += '<text class="t-tan" x="' + (PX(1) + 14) + '" y="' + (C - 200) + '" font-size="18">tan α bestaat niet</text>';
    o += '<line class="dsin" x1="' + f1(x) + '" y1="' + f1(y) + '" x2="' + f1(x) + '" y2="' + C + '"/><line class="dcos" x1="' + f1(x) + '" y1="' + f1(y) + '" x2="' + C + '" y2="' + f1(y) + '"/>';
    o += '<line class="pcos" x1="' + C + '" y1="' + C + '" x2="' + f1(x) + '" y2="' + C + '"/><line class="psin" x1="' + C + '" y1="' + C + '" x2="' + C + '" y2="' + f1(y) + '"/>';
    o += '<line class="rad" x1="' + C + '" y1="' + C + '" x2="' + f1(x) + '" y2="' + f1(y) + '"/>';
    if (Math.abs(x - C) > 50) o += '<text class="t-cos" x="' + f1(0.72 * x + 0.28 * C) + '" y="' + (C - 14) + '" font-size="21" text-anchor="middle">cos α</text>';
    if (Math.abs(y - C) > 50) o += '<text class="t-sin" x="' + (C + 12) + '" y="' + f1((y + C) / 2 + 7) + '" font-size="21">sin α</text>';
    o += '<circle class="pdot" cx="' + f1(x) + '" cy="' + f1(y) + '" r="11"/>';
    g.innerHTML = o;
    $$('#g-svg .qz').forEach(function (z) { z.classList.toggle('on', +z.dataset.q === v.q); });
    $$('#g-svg .pt').forEach(function (p) { p.classList.toggle('on', a && +p.dataset.deg === (a.deg === 360 ? 0 : a.deg)); p.classList.toggle('ok', !!state.filled[+p.dataset.deg]); });
    $$('#g-svg .axl').forEach(function (l) { var sk = +l.dataset.sk, w = l.dataset.ax === 'x' ? a && a.cos : a && a.sin; l.classList.toggle('hl', !!w && w.s * w.k === sk && (sk !== 0 || w.k === 0)); });
  }

  /* info panel */
  function infoHTML() {
    var d = state.deg, a = info(d);
    if (!a) {
      var p = G.approx(d), dec = function (x) { return G.fmtDec(x); };
      return '<div class="ang gm iv-deg">α = ' + d + '° <span class="c-mut iv-rad">≈ ' + G.fmtDec(d * Math.PI / 180, 3).replace('≈ ', '') + ' rad</span></div>' +
        '<p class="small"><b>Geen standaardhoek.</b> Hier zijn de waarden benaderd. Kies een standaardhoek voor exacte waarden.</p>' +
        '<div class="gm iv-coord">P ≈ (<span class="c-cos">' + dec(p.cos).replace('≈ ', '') + '</span>, <span class="c-sin">' + dec(p.sin).replace('≈ ', '') + '</span>)</div>' +
        '<div class="vals"><div class="vrow cos"><b>cos α</b><span class="gm iv-cos">' + dec(p.cos) + '</span></div><div class="vrow sin"><b>sin α</b><span class="gm iv-sin">' + dec(p.sin) + '</span></div><div class="vrow tan"><b>tan α</b><span class="gm iv-tan">' + (p.tan === null ? '<span class="gm-ng">niet gedefinieerd</span>' : dec(p.tan)) + '</span></div></div>' +
        '<div class="meta"><span class="g-pill iv-q">' + (p.q ? 'Kwadrant ' + G.ROMAN[p.q] : 'Op een as') + '</span>' + (p.q ? '<span class="g-pill ref">Referentiehoek ' + p.ref + '°</span>' : '') + '</div>' +
        (p.q ? '<p class="small">Werkwijze blijft dezelfde: kwadrant ' + G.ROMAN[p.q] + ', referentiehoek ' + G.REF_DEG[p.q].replace('α', d + '°') + ' = ' + p.ref + '°. Die staat niet in de worteltabel, dus heb je een rekentoestel nodig.</p>' : '');
    }
    var st = G.steps(a.deg);
    return '<div class="ang gm"><span class="iv-deg">α = ' + a.deg + '°</span> <span class="iv-rad">= ' + radH(a.rad) + '</span></div>' +
      '<div class="gm iv-coord" style="font-size:1.15rem">P = (cos α, sin α) = (<span class="c-cos">' + rootH(a.cos) + '</span>, <span class="c-sin">' + rootH(a.sin) + '</span>)</div>' +
      '<div class="vals"><div class="vrow cos"><b>cos α</b><span class="gm iv-cos">' + rs(a.cos) + '</span></div><div class="vrow sin"><b>sin α</b><span class="gm iv-sin">' + rs(a.sin) + '</span></div><div class="vrow tan"><b>tan α</b><span class="gm iv-tan">' + tanH(a.tan) + '</span></div></div>' +
      '<div class="meta"><span class="g-pill iv-q">' + (a.q ? 'Kwadrant ' + G.ROMAN[a.q] : 'Op ' + G.AXNAME[a.axis]) + '</span><span class="g-pill ref">Referentiehoek ' + a.ref + '°</span></div>' +
      '<details class="g-det" id="g-info-steps"' + (state.stepsOpen ? ' open' : '') + '><summary>Stapsgewijze uitleg</summary><ol class="g-steps">' + st.map(function (s) { return '<li><b>' + s.t + '</b>' + s.h + '</li>'; }).join('') + '</ol></details>';
  }

  function setDeg(d, opt) {
    d = Math.max(0, Math.min(360, Math.round(d)));
    state.deg = d;
    var r = $('#g-range'); if (r && +r.value !== d) r.value = d;
    var out = $('#g-range-out'); if (out) out.textContent = d + '°';
    $$('#g-angles button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.deg === d ? 'true' : 'false'); });
    drawSel();
    var inf = $('#g-info'); if (inf) inf.innerHTML = infoHTML();
    var a = info(d);
    $$('#g-fulltable tr.trw').forEach(function (tr) { tr.classList.toggle('hl', a && +tr.dataset.deg === a.deg); });
    $$('#g-roottable [data-ref], #g-simpletable [data-ref]').forEach(function (c) { c.classList.toggle('hlc', a && +c.dataset.ref === a.ref); });
    var qsv = $('#g-quadsvg'); if (qsv) qsv.innerHTML = quadSVG(vals(d).q);
    drawRef();
    if (opt && opt.scroll) $('#cirkel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function angleButtons() {
    var h = '';
    G.ANGLES.forEach(function (a, i) {
      if (i && a.deg % 90 === 0 && a.deg !== 360) h += '<span class="qsep" aria-hidden="true"></span>';
      h += '<button type="button" data-deg="' + a.deg + '" aria-pressed="false" aria-label="' + a.deg + ' graden">' + a.deg + '°<small>' + radT(a.rad) + '</small></button>';
    });
    $('#g-angles').innerHTML = h;
  }

  /* memory training */
  var HIDE = [['deg', 'Graden'], ['rad', 'Radialen'], ['sin', 'Sinus'], ['cos', 'Cosinus'], ['tan', 'Tangens'], ['coord', 'Coördinaten'], ['roots', 'Vierkantswortels op de assen'], ['signs', 'Kwadranttekens']];
  function hideBoxes() { $('#g-hide').innerHTML = HIDE.map(function (h) { return '<label><input type="checkbox" data-hide="' + h[0] + '"' + (state.hide[h[0]] ? ' checked' : '') + '> ' + h[1] + ' verbergen</label>'; }).join(''); }
  function applyHide() { var sec = $('#cirkel'); HIDE.forEach(function (h) { sec.classList.toggle('hide-' + h[0], !!state.hide[h[0]]); }); store('hide', state.hide); }
  function fillScore() { var n = Object.keys(state.filled).length; $('#g-fill-score').textContent = state.fill ? n + ' van 16 punten ingevuld' : ''; }

  function openFill(deg) {
    var a = G.byDeg(deg), dlg = $('#g-dlg');
    dlg.innerHTML = '<form method="dialog" class="stack" id="g-fillform"><h3 style="margin:0">Vul dit punt in</h3><p class="small muted">Gebruik het worteltrucje. Gelijkwaardige vormen zijn juist (√1/2 = 1/2).</p>' +
      '<div class="g-form" style="grid-template-columns:1fr 1fr">' + fld('deg', 'Graden') + fld('rad', 'Radialen') + fld('cos', 'x = cos α', 'c-cos') + fld('sin', 'y = sin α', 'c-sin') + '</div>' +
      '<div class="g-btns"><button class="btn primary" value="check" type="submit">Controleer</button><button class="btn" type="button" data-act="fill-show">Toon oplossing</button><button class="btn ghost" type="button" data-act="fill-close">Sluiten</button></div><p class="g-fb" id="g-fillfb" aria-live="polite"></p></form>';
    function fld(k, l, c) { return '<label class="g-field" data-f="' + k + '"><span class="' + (c || '') + '">' + l + '</span><input autocomplete="off" spellcheck="false" inputmode="text"><span class="g-fb"></span></label>'; }
    var form = $('#g-fillform');
    form.onsubmit = function (e) {
      e.preventDefault();
      var r = { deg: G.checkDeg(val('deg'), deg), rad: G.checkRad(val('rad'), a.rad), cos: G.checkSC(val('cos'), a.cos), sin: G.checkSC(val('sin'), a.sin) }, all = true;
      Object.keys(r).forEach(function (k) { mark(form.querySelector('[data-f="' + k + '"]'), r[k]); if (!r[k].ok) all = false; });
      if (all) { state.filled[deg] = true; dlg.close(); buildMain(); drawSel(); fillScore(); toast('Juist! ' + deg + '° staat nu op de cirkel ✓'); if (Object.keys(state.filled).length === 16) toast('Volledige cirkel zelf gereconstrueerd 🎉'); }
      else $('#g-fillfb').textContent = 'Nog niet alles juist. Kijk naar de rode velden.';
    };
    form.querySelector('[data-act="fill-show"]').onclick = function () { $('#g-fillfb').innerHTML = gm(a.deg + '° = ' + radH(a.rad) + ' &ensp; (' + rootH(a.cos) + ', ' + rootH(a.sin) + ')'); };
    form.querySelector('[data-act="fill-close"]').onclick = function () { dlg.close(); };
    function val(k) { return form.querySelector('[data-f="' + k + '"] input').value; }
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    form.querySelector('input').focus();
  }
  function mark(field, r) { if (!field) return; field.classList.toggle('ok', !!r.ok); field.classList.toggle('bad', !r.ok && !r.empty); var fb = field.querySelector('.g-fb'); if (fb) { fb.className = 'g-fb ' + (r.ok ? 'ok' : 'bad'); fb.textContent = r.ok ? '✓ juist' : (r.msg || ''); } }

  /* =====================================================================
     3. tabellen en het trucje
     ===================================================================== */
  function rootTable(simple) {
    var B = G.ANGLES.slice(0, 5);
    var cell = function (h, a, c) { return '<td data-ref="' + a.deg + '"' + (c ? ' class="' + c + '"' : '') + '>' + gm(h) + '</td>'; };
    return '<div class="g-tablewrap"><table class="gt big"><caption class="sr">' + (simple ? 'Vereenvoudigde waarden' : 'Het vierkantsworteltrucje') + '</caption><thead><tr><th scope="row">Graden</th>' + B.map(function (a) { return '<th scope="col" data-ref="' + a.deg + '">' + a.deg + '°</th>'; }).join('') + '</tr></thead><tbody>' +
      '<tr><th scope="row">Radialen</th>' + B.map(function (a) { return cell(radH(a.rad), a); }).join('') + '</tr>' +
      '<tr class="trow-sin"><th scope="row">Sinus</th>' + B.map(function (a) { return cell(simple ? simpleH(a.sin) : rootH(a.sin), a); }).join('') + '</tr>' +
      '<tr class="trow-cos"><th scope="row">Cosinus</th>' + B.map(function (a) { return cell(simple ? simpleH(a.cos) : rootH(a.cos), a); }).join('') + '</tr>' +
      '<tr class="trow-tan"><th scope="row">Tangens</th>' + B.map(function (a) { return cell(a.tan ? tanH(a.tan) : 'Niet gedefinieerd', a); }).join('') + '</tr></tbody></table></div>';
  }
  function chains() {
    var B = G.ANGLES.slice(0, 5);
    function chain(cls, lab, list, arrow, txt) {
      return '<div class="g-chain ' + cls + '"><span class="lab">' + lab + '</span>' + list.map(function (a, i) {
        var v = cls === 'sin' ? a.sin : a.cos;
        return (i ? '<span class="arr" aria-hidden="true">→<small>' + arrow + '</small></span>' : '') + '<span class="step"><span class="gm g-huge">' + rootH(v, true) + '</span><small>' + a.deg + '°</small></span>';
      }).join('') + '</div><p>' + txt + '</p>';
    }
    return chain('sin', 'Sinus ↗<br><small>oplopend</small>', B, '+1', '<b class="c-sin">Bij sinus</b> begin je bij 0 onder de vierkantswortel. Het getal onder de wortel stijgt telkens met 1: 0, 1, 2, 3, 4. <b>De noemer blijft altijd 2.</b>') +
      chain('cos', 'Cosinus ↘<br><small>aflopend</small>', B, '−1', '<b class="c-cos">Bij cosinus</b> doe je precies het omgekeerde: je begint bij 4 onder de wortel en telt telkens één af: 4, 3, 2, 1, 0. <b>De noemer blijft opnieuw altijd 2.</b>');
  }
  function tanList() {
    var f = M.frac, sq = M.sqrt, r = function (k) { return f(sq(k), '2'); };
    var L = [
      // every line takes the same steps: the 2's cancel → √a/√b → work out the roots
      ['0', 'tan 0° = ' + f(r(0), r(4)) + ' = ' + f(sq(0), sq(4)) + ' = ' + f('0', '2') + ' = 0'],
      ['30', 'tan 30° = ' + f(r(1), r(3)) + ' = ' + f(sq(1), sq(3)) + ' = ' + f('1', sq(3)) + ' = ' + f(sq(3), '3')],
      ['45', 'tan 45° = ' + f(r(2), r(2)) + ' = ' + f(sq(2), sq(2)) + ' = 1'],
      ['60', 'tan 60° = ' + f(r(3), r(1)) + ' = ' + f(sq(3), sq(1)) + ' = ' + f(sq(3), '1') + ' = ' + sq(3)],
      ['90', 'tan 90° = ' + f(r(4), r(0)) + ' = ' + f(sq(4), sq(0)) + ' = ' + f('2', '0')]
    ];
    return L.map(function (l) { return '<div data-ref="' + l[0] + '">' + gm(l[1]) + (l[0] === '90' ? '<p class="g-undef"><b>Niet gedefinieerd</b>: delen door nul is onmogelijk.</p>' : '') + '</div>'; }).join('') +
      '<p class="small muted">Bij 30° vermenigvuldig je teller en noemer met √3: ' + gm(f('1', sq(3)) + ' = ' + f('1·' + sq(3), sq(3) + '·' + sq(3)) + ' = ' + f(sq(3), '3')) + '.</p>';
  }
  function fullTable() {
    var mode = state.mode, rows = '';
    var head = function (q) { var s = G.QSIGNS[q], sg = function (n, v) { return n + ' <span class="' + (v > 0 ? 'c-pos' : 'c-neg') + '">' + (v > 0 ? '+' : '−') + '</span>'; }; return '<tr class="qhead"><th colspan="5" scope="colgroup">Kwadrant ' + G.ROMAN[q] + ' · ' + G.QRANGE[q] + '<span class="qsign">' + sg('sin', s.sin) + ' · ' + sg('cos', s.cos) + ' · ' + sg('tan', s.tan) + '</span></th></tr>'; };
    G.ANGLES.forEach(function (a) {
      if (a.q && a.deg % 90 > 0 && (a.deg - 30) % 90 === 0) rows += head(a.q);
      rows += '<tr class="trw" data-deg="' + a.deg + '" tabindex="0" title="Toon ' + a.deg + '° op de cirkel"><th scope="row">' + a.deg + '°' + (a.q ? '' : ' <small class="c-mut">(as)</small>') + '</th><td>' + gm(radH(a.rad)) + '</td><td class="c-sin">' + gm(G.valH(a.sin, mode)) + '</td><td class="c-cos">' + gm(G.valH(a.cos, mode)) + '</td><td class="c-tan">' + gm(G.tanModeH(a.tan, mode)) + '</td></tr>';
    });
    $('#g-fulltable').innerHTML = '<caption class="sr">Sinus, cosinus en tangens van alle standaardhoeken</caption><thead><tr><th scope="col">Graden</th><th scope="col">Radialen</th><th scope="col" class="c-sin">Sinus</th><th scope="col" class="c-cos">Cosinus</th><th scope="col" class="c-tan">Tangens</th></tr></thead><tbody>' + rows + '</tbody>';
    $$('#g-mode button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.mode === mode ? 'true' : 'false'); });
  }
  function quadTable() {
    var sg = function (v) { return '<span class="' + (v > 0 ? 'c-pos' : 'c-neg') + '">' + (v > 0 ? '+ positief' : '− negatief') + '</span>'; };
    var names = ['', 'I – Rechtsboven', 'II – Linksboven', 'III – Linksonder', 'IV – Rechtsonder'];
    var h = '<thead><tr><th scope="col">Kwadrant</th><th scope="col">Hoeken</th><th scope="col" class="c-sin">Sinus</th><th scope="col" class="c-cos">Cosinus</th><th scope="col" class="c-tan">Tangens</th></tr></thead><tbody>';
    for (var q = 1; q <= 4; q++) { var s = G.QSIGNS[q]; h += '<tr><th scope="row">' + names[q] + '</th><td>' + gm(G.QRANGE[q]) + '</td><td>' + sg(s.sin) + '</td><td>' + sg(s.cos) + '</td><td>' + sg(s.tan) + '</td></tr>'; }
    $('#g-quadtable').innerHTML = '<caption class="sr">Tekens per kwadrant</caption>' + h + '</tbody>';
  }
  function quadSVG(active) {
    var c = 210, r = 180, o = '<svg class="gq" viewBox="0 0 420 420" role="img" aria-label="Tekens per kwadrant: I alles positief, II alleen sinus positief, III alleen tangens positief, IV alleen cosinus positief">';
    var words = ['', 'Alles +', 'Alleen sin +', 'Alleen tan +', 'Alleen cos +'], letters = ['', 'A', 'S', 'T', 'C'];
    for (var q = 1; q <= 4; q++) {
      var s = G.QSIGNS[q], mid = ((q - 1) * 90 + 45) * Math.PI / 180, cx = c + 98 * Math.cos(mid), cy = c - 98 * Math.sin(mid);
      o += '<path class="zone z' + q + (active === q ? ' on' : '') + '" d="' + sectorPath(c, c, r, (q - 1) * 90, q * 90) + '"/>';
      o += '<text x="' + f1(cx) + '" y="' + f1(cy - 34) + '" text-anchor="middle" font-size="24" class="rn">' + G.ROMAN[q] + ' · ' + letters[q] + '</text>';
      o += '<text x="' + f1(cx) + '" y="' + f1(cy - 10) + '" text-anchor="middle" font-size="14" font-weight="700">' + words[q] + '</text>';
      ['sin', 'cos', 'tan'].forEach(function (n, i) { var v = s[n]; o += '<text x="' + f1(cx) + '" y="' + f1(cy + 12 + i * 19) + '" text-anchor="middle" font-size="15">' + n + ' <tspan class="' + (v > 0 ? 'pos' : 'neg') + '">' + (v > 0 ? '+' : '−') + '</tspan></text>'; });
    }
    o += '<line class="ax" x1="15" y1="' + c + '" x2="405" y2="' + c + '"/><line class="ax" x1="' + c + '" y1="15" x2="' + c + '" y2="405"/>';
    o += '<text x="404" y="' + (c - 8) + '" text-anchor="end" font-size="13">x = cos</text><text x="' + (c + 6) + '" y="24" font-size="13">y = sin</text>';
    return o + '</svg>';
  }
  function refTable() {
    var h = '<thead><tr><th scope="col">Kwadrant</th><th scope="col">Referentiehoek (graden)</th><th scope="col">Referentiehoek (radialen)</th></tr></thead><tbody>';
    for (var q = 1; q <= 4; q++) h += '<tr><th scope="row">' + G.ROMAN[q] + '</th><td class="c-ref">' + gm(G.REF_DEG[q]) + '</td><td class="c-ref">' + gm(G.REF_RAD[q]) + '</td></tr>';
    $('#g-reftable').innerHTML = '<caption class="sr">Referentiehoek per kwadrant</caption>' + h + '</tbody>';
  }

  /* kleine cirkel (referentiehoek, voorbeeld, oefenmodus B) */
  function mini(deg, o) {
    o = o || {}; var c = 210, r = 150, v = deg == null ? null : vals(deg), a = deg == null ? null : info(deg), s = '';
    s += '<svg class="gc g-mini" viewBox="0 0 420 420" role="img" aria-label="' + esc(o.label || 'Kleine goniometrische cirkel') + '">';
    if (v && v.q) s += '<path d="' + sectorPath(c, c, r, (v.q - 1) * 90, v.q * 90) + '" style="fill:color-mix(in srgb,var(--accent) 10%,transparent)"/>';
    s += '<line class="ax" x1="20" y1="' + c + '" x2="400" y2="' + c + '"/><line class="ax" x1="' + c + '" y1="400" x2="' + c + '" y2="20"/><circle class="circ" cx="' + c + '" cy="' + c + '" r="' + r + '"/>';
    if (o.ticks !== false) [1, 2, 3, 4].forEach(function (k) { [-1, 1].forEach(function (sg) { var p = sg * Math.sqrt(k) / 2 * r; s += '<line class="tick" x1="' + f1(c + p) + '" y1="' + (c - 6) + '" x2="' + f1(c + p) + '" y2="' + (c + 6) + '"/><line class="tick" x1="' + (c - 6) + '" y1="' + f1(c - p) + '" x2="' + (c + 6) + '" y2="' + f1(c - p) + '"/>'; }); });
    if (o.labels) { s += '<text x="398" y="' + (c + 24) + '" font-size="18" text-anchor="end" font-style="italic">x</text><text x="' + (c - 12) + '" y="30" font-size="18" text-anchor="end" font-style="italic">y</text>'; }
    if (v) {
      var x = c + r * v.x, y = c - r * v.y, nd = G.norm(deg);
      s += '<g class="sel">';
      if (o.ref && v.q) { var rr = refRange(v.q, nd), mid = (rr[0] + rr[1]) / 2 * Math.PI / 180; s += '<path class="rarc" d="' + sectorPath(c, c, 70, rr[0], rr[1]) + '"/><text class="t-ref" x="' + f1(c + 96 * Math.cos(mid)) + '" y="' + f1(c - 96 * Math.sin(mid) + 6) + '" font-size="18" text-anchor="middle">' + v.ref + '°</text>'; }
      if (o.alpha !== false && deg > 0) s += '<path class="arc" d="' + arcPath(c, c, 34, 0, deg === 360 ? 359.999 : deg) + '"/><text x="' + f1(c + 46 * Math.cos(deg / 2 * Math.PI / 180) - 5) + '" y="' + f1(c - 46 * Math.sin(deg / 2 * Math.PI / 180) + 6) + '" font-size="18" font-style="italic">α</text>';
      if (o.proj) s += '<line class="dsin" x1="' + f1(x) + '" y1="' + f1(y) + '" x2="' + f1(x) + '" y2="' + c + '"/><line class="dcos" x1="' + f1(x) + '" y1="' + f1(y) + '" x2="' + c + '" y2="' + f1(y) + '"/><line class="pcos" x1="' + c + '" y1="' + c + '" x2="' + f1(x) + '" y2="' + c + '"/><line class="psin" x1="' + c + '" y1="' + c + '" x2="' + c + '" y2="' + f1(y) + '"/>';
      s += '<line class="rad" x1="' + c + '" y1="' + c + '" x2="' + f1(x) + '" y2="' + f1(y) + '"/><circle class="pdot" cx="' + f1(x) + '" cy="' + f1(y) + '" r="9"/></g>';
      if (o.coords && a) { var ns = [T('('), vRoot(a.cos, 'v-cos'), T(',\u00a0'), vRoot(a.sin, 'v-sin'), T(')')], w = wd(ns, 16), lx = Math.max(w / 2 + 6, Math.min(414 - w / 2, x + (v.x >= 0 ? 1 : -1) * (w / 2 + 6))), ly = y + (v.y >= 0 ? -30 : 34); s += '<rect class="lbg" x="' + f1(lx - w / 2 - 4) + '" y="' + f1(ly - 22) + '" width="' + f1(w + 8) + '" height="44" rx="8"/>' + place(ns, lx, ly, 16); }
    }
    return s + '</svg>';
  }
  function drawRef() {
    var box = $('#g-refsvg'); if (!box) return;
    var d = state.deg, v = vals(d);
    box.innerHTML = mini(d, { ref: true, labels: true, label: 'Referentiehoek van ' + d + ' graden' });
    var t = $('#g-reftxt');
    if (!v.q) t.innerHTML = 'α = ' + d + '° ligt op een as: lees de waarde rechtstreeks af (referentiehoek ' + v.ref + '°).';
    else t.innerHTML = 'α = ' + d + '° ligt in kwadrant ' + G.ROMAN[v.q] + '<br><span class="c-ref">referentiehoek = ' + G.REF_DEG[v.q].replace('α', d + '°') + ' = ' + v.ref + '°</span>';
  }

  /* voorbeeld 135° */
  function example135() {
    var st = G.steps(135), a = G.byDeg(135);
    $('#g-ex135').innerHTML = st.map(function (s, i) { return '<li><details class="g-det"' + (i === 0 ? ' open' : '') + '><summary>Stap ' + (i + 1) + ': ' + s.t + '</summary>' + s.h + '</details></li>'; }).join('');
    $('#g-ex135svg').innerHTML = mini(135, { ref: true, proj: true, coords: true, labels: true, label: 'Punt bij 135 graden' });
    $('#g-ex135ans').innerHTML = '<div class="g-final gm">sin 135° = ' + rootH(a.sin) + '&emsp;cos 135° = ' + rootH(a.cos) + '&emsp;tan 135° = ' + tanH(a.tan) + '</div>';
  }

  /* =====================================================================
     4. poolcoördinaten
     ===================================================================== */
  var pol = { r: 4, deg: 135 }; // index in R_CHOICES: √2
  function sqf(n) { var o = 1, i = n; for (var f = 2; f * f <= i; f++) while (i % (f * f) === 0) { i /= f * f; o *= f; } return [o, i]; }
  // r · (s√k/2) met tussenstap, zoals op papier
  function prodSteps(r, v, letter, fn) {
    var a = r.n, b = r.r, rH = G.qH(r), res = G.qMul(r, G.qFromV(v)), lhs = letter + ' = r · ' + fn + ' φ = ' + rH + ' · ';
    var vh = v.s < 0 ? '(' + simpleH(v) + ')' : simpleH(v);
    if (v.k === 0) return [lhs + '0', letter + ' = 0'];
    if (v.k === 4) return [lhs + vh, letter + ' = ' + G.qH(res)];
    var e = sqf(b * v.k), coef = a * e[0], num = e[1] === 1 ? String(coef) : (coef === 1 ? '' : coef) + M.sqrt(e[1]), raw = (v.s < 0 ? '−' : '') + M.frac(num, '2');
    var out = [lhs + vh];
    if (raw !== G.qH(res)) out.push(letter + ' = ' + raw);
    out.push(letter + ' = ' + G.qH(res));
    return out;
  }
  function polCalc() {
    var r = G.R_CHOICES[pol.r], c = G.toCartesian(r, pol.deg), a = c.a;
    var xs = prodSteps(r, a.cos, 'x', 'cos'), ys = prodSteps(r, a.sin, 'y', 'sin');
    $('#g-polcalc').innerHTML = '<ol class="g-steps">' +
      '<li><b>Haal sinus en cosinus uit de cirkel</b>' + gm('cos ' + radH(a.rad) + ' = <span class="c-cos">' + rs(a.cos) + '</span>') + '<br>' + gm('sin ' + radH(a.rad) + ' = <span class="c-sin">' + rs(a.sin) + '</span>') + '</li>' +
      '<li><b>Bereken x</b><span class="c-cos">' + xs.map(function (l) { return gm(l); }).join('<br>') + '</span></li>' +
      '<li><b>Bereken y</b><span class="c-sin">' + ys.map(function (l) { return gm(l); }).join('<br>') + '</span></li></ol>' +
      '<div><span class="g-final gm">(x, y) = (' + G.qH(c.x) + ', ' + G.qH(c.y) + ')</span></div>';
    $('#g-polsvg').innerHTML = polSVG(r, a, c);
  }
  function polSVG(r, a, c) {
    var rn = G.qNum(r), lim = Math.max(2, Math.ceil(rn)), S0 = 440, cc = 220, u = 175 / lim, xn = G.qNum(c.x), yn = G.qNum(c.y), x = cc + u * xn, y = cc - u * yn, s = '';
    s += '<svg class="gc g-mini" viewBox="0 0 ' + S0 + ' ' + S0 + '" role="img" aria-label="Punt met r = ' + esc(G.qT(r)) + ' en hoek ' + a.deg + ' graden">';
    for (var i = -lim; i <= lim; i++) { if (!i) continue; s += '<line class="spoke" x1="' + f1(cc + i * u) + '" y1="15" x2="' + f1(cc + i * u) + '" y2="425"/><line class="spoke" x1="15" y1="' + f1(cc - i * u) + '" x2="425" y2="' + f1(cc - i * u) + '"/><text x="' + f1(cc + i * u) + '" y="' + (cc + 18) + '" font-size="12" text-anchor="middle" class="c-mut">' + (i < 0 ? '−' + -i : i) + '</text><text x="' + (cc - 8) + '" y="' + f1(cc - i * u + 4) + '" font-size="12" text-anchor="end" class="c-mut">' + (i < 0 ? '−' + -i : i) + '</text>'; }
    s += '<line class="ax" x1="10" y1="' + cc + '" x2="430" y2="' + cc + '"/><line class="ax" x1="' + cc + '" y1="430" x2="' + cc + '" y2="10"/>';
    s += '<circle cx="' + cc + '" cy="' + cc + '" r="' + f1(u * rn) + '" fill="none" stroke="var(--muted)" stroke-dasharray="4 6"/><circle cx="' + cc + '" cy="' + cc + '" r="' + f1(u) + '" fill="none" stroke="var(--line)"/>';
    s += '<g class="sel">';
    if (a.deg > 0) s += '<path class="arc" d="' + arcPath(cc, cc, 30, 0, a.deg === 360 ? 359.999 : a.deg) + '"/><text x="' + f1(cc + 44 * Math.cos(a.deg / 2 * Math.PI / 180) - 5) + '" y="' + f1(cc - 44 * Math.sin(a.deg / 2 * Math.PI / 180) + 6) + '" font-size="17" font-style="italic">φ</text>';
    s += '<line class="dsin" x1="' + f1(x) + '" y1="' + f1(y) + '" x2="' + f1(x) + '" y2="' + cc + '"/><line class="dcos" x1="' + f1(x) + '" y1="' + f1(y) + '" x2="' + cc + '" y2="' + f1(y) + '"/>';
    s += '<line class="pcos" x1="' + cc + '" y1="' + cc + '" x2="' + f1(x) + '" y2="' + cc + '"/><line class="psin" x1="' + cc + '" y1="' + cc + '" x2="' + cc + '" y2="' + f1(y) + '"/>';
    s += '<line class="rad" x1="' + cc + '" y1="' + cc + '" x2="' + f1(x) + '" y2="' + f1(y) + '"/><circle class="pdot" cx="' + f1(x) + '" cy="' + f1(y) + '" r="8"/>';
    var mx = (cc + x) / 2, my = (cc + y) / 2; s += '<text x="' + f1(mx + (yn >= 0 ? -10 : 10)) + '" y="' + f1(my - 8) + '" font-size="17" text-anchor="' + (xn * yn >= 0 ? 'end' : 'start') + '">r</text></g>';
    var lab = [T('('), Gp([T(G.qT(c.x))], 'v-cos'), T(',\u00a0'), Gp([T(G.qT(c.y))], 'v-sin'), T(')')], w = wd(lab, 17), lx = Math.max(w / 2 + 6, Math.min(434 - w / 2, x + (xn >= 0 ? 1 : -1) * (w / 2 + 10))), ly = y + (yn >= 0 ? -22 : 26);
    s += '<rect class="lbg" x="' + f1(lx - w / 2 - 4) + '" y="' + f1(ly - 16) + '" width="' + f1(w + 8) + '" height="30" rx="7"/>' + place(lab, lx, ly, 17);
    return s + '</svg>';
  }
  function polExample() {
    var f = M.frac, sq = M.sqrt;
    $('#g-polex').innerHTML = '<div class="g-res"><p class="gm g-big" style="font-size:1.3rem">Gegeven: r = ' + sq(2) + ',&ensp;φ = ' + f('3π', '4') + '. Bepaal de cartesische coördinaten.</p>' +
      '<ol class="g-steps">' +
      '<li><details class="g-det" open><summary>Stap 1: haal sinus en cosinus uit de goniometrische cirkel</summary>' + gm('cos ' + f('3π', '4') + ' = <span class="c-cos">−' + f(sq(2), '2') + '</span>') + '<br>' + gm('sin ' + f('3π', '4') + ' = <span class="c-sin">' + f(sq(2), '2') + '</span>') + '<br><span class="small muted">3π/4 = 135°: kwadrant II, referentiehoek 45°, cos negatief, sin positief.</span></details></li>' +
      '<li><details class="g-det"><summary>Stap 2: bereken x</summary>' + gm('x = ' + sq(2) + ' · (−' + f(sq(2), '2') + ')') + '<br>' + gm('x = −' + f('2', '2') + ' = −1') + '</details></li>' +
      '<li><details class="g-det"><summary>Stap 3: bereken y</summary>' + gm('y = ' + sq(2) + ' · ' + f(sq(2), '2')) + '<br>' + gm('y = ' + f('2', '2') + ' = 1') + '</details></li></ol>' +
      '<div class="row"><span class="g-final gm"><b>Eindantwoord:</b> (x, y) = (−1, 1)</span><button class="btn sm" type="button" data-act="pol-ex">Teken dit punt ↑</button><button class="btn sm" type="button" data-act="open-steps" data-target="g-polex">Alle stappen openklappen</button></div></div>';
  }
  function polTable() {
    var f = M.frac, sq = M.sqrt;
    var rows = [
      ['Gegeven', gm('(r, φ)'), gm('(x, y)')],
      ['Formules', gm('x = r · cos φ<br>y = r · sin φ'), gm('r = ' + sq('x² + y²') + '<br>tan φ = ' + f('y', 'x') + ' (x ≠ 0)')],
      ['Gebruik de cirkel voor', 'cos φ en sin φ (worteltrucje + teken van het kwadrant)', 'de hoek φ bij de gevonden referentiehoek'],
      ['Let op', 'Niets: de formules geven automatisch het juiste teken.', 'tan φ alleen bepaalt het kwadrant niet: kijk naar het teken van x en y. Op de assen apart; in (0, 0) is φ niet uniek.'],
      ['Voorbeeld', gm('(' + sq(2) + ', ' + f('3π', '4') + ') → (−1, 1)'), gm('(−1, 1) → (' + sq(2) + ', ' + f('3π', '4') + ')')]
    ];
    $('#g-poltable').innerHTML = '<caption class="sr">Vergelijking van beide omzettingsrichtingen</caption><thead><tr><th scope="col"></th><th scope="col">Pool → cartesisch</th><th scope="col">Cartesisch → pool</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td style="text-align:left">' + r[1] + '</td><td style="text-align:left">' + r[2] + '</td></tr>'; }).join('') + '</tbody>';
  }
  function ratH(p) { return p[1] === 1 ? String(p[0]) : M.frac(p[0], p[1]); }
  function polarSteps(x, y, xs, ys) { // x, y: Q (exact); xs, ys: tekst zoals ingegeven
    var p = G.toPolar(x, y), sx = G.qSq(x), sy = G.qSq(y), sum = G.ratAdd(sx, sy), out = [];
    var xp = x.n < 0 ? '(' + G.qH(x) + ')' : G.qH(x), yp = y.n < 0 ? '(' + G.qH(y) + ')' : G.qH(y);
    var rEnd = M.sqrt(ratH(sum)), rFin = G.qH(p.r);
    out.push({ t: 'Bereken r', h: gm('r = ' + M.sqrt(xp + '² + ' + yp + '²') + ' = ' + M.sqrt(ratH(sx) + ' + ' + ratH(sy)) + ' = ' + rEnd + (rEnd === rFin ? '' : ' = ' + rFin)) });
    if (p.an.origin) { out.push({ t: 'Hoek', h: 'Het punt is de oorsprong: r = 0 en de hoek is <b>niet uniek bepaald</b>.' }); return { steps: out, p: p }; }
    var xn = G.qNum(x), yn = G.qNum(y);
    if (p.an.axis) {
      out.push({ t: 'Op een as', h: (Math.abs(xn) < 1e-12 ? 'x = 0, dus tan φ = y/x bestaat niet. y ' + (yn > 0 ? '&gt; 0' : '&lt; 0') + ': het punt ligt op de ' + (yn > 0 ? 'positieve' : 'negatieve') + ' y-as.' : 'y = 0: het punt ligt op de ' + (xn > 0 ? 'positieve' : 'negatieve') + ' x-as.') });
      out.push({ t: 'Hoek', h: gm('φ = ' + p.a.deg + '° = ' + radH(p.a.rad)) });
      return { steps: out, p: p };
    }
    var q = xn > 0 ? (yn > 0 ? 1 : 4) : (yn > 0 ? 2 : 3), tq = G.recognize(yn / xn);
    out.push({ t: 'Kwadrant uit de tekens', h: 'x ' + (xn > 0 ? '&gt; 0' : '&lt; 0') + ' en y ' + (yn > 0 ? '&gt; 0' : '&lt; 0') + ': <b>kwadrant ' + G.ROMAN[q] + '</b>.' });
    out.push({ t: 'tan φ', h: gm('tan φ = ' + M.frac('y', 'x') + ' = ' + M.frac(G.qH(y), G.qH(x)) + ' = ' + (tq ? G.qH(tq) : G.fmtDec(yn / xn))) });
    if (p.a) out.push({ t: 'Referentiehoek en hoek', h: 'Uit de worteltabel: tan ' + p.a.ref + '° = ' + tanH(G.byDeg(p.a.ref).tan) + ', dus referentiehoek ' + p.a.ref + '°. In kwadrant ' + G.ROMAN[q] + ': ' + gm('φ = ' + G.REF_DEG[q].replace('α', 'ref').replace('180° − ref', '180° − ' + p.a.ref + '°').replace('ref − 180°', '180° + ' + p.a.ref + '°').replace('360° − ref', '360° − ' + p.a.ref + '°').replace(/^ref$/, p.a.ref + '°') + ' = ' + p.a.deg + '° = ' + radH(p.a.rad)) });
    else out.push({ t: 'Hoek', h: 'Geen standaardhoek: φ ≈ ' + G.fmtDec(p.an.deg, 2).replace('≈ ', '') + '° (rekentoestel, met het kwadrant ' + G.ROMAN[q] + ' in gedachten).' });
    return { steps: out, p: p };
  }
  function converter() {
    var xi = $('#g-cp-x').value, yi = $('#g-cp-y').value, px = G.parseExpr(xi), py = G.parseExpr(yi), out = $('#g-cpout');
    if (!px.ok || !py.ok || px.undef || py.undef) { out.innerHTML = '<p class="small">Vul voor x en y een getal in, bijvoorbeeld -1, √3 of 2√3.</p>'; return; }
    var qx = G.recognize(px.val), qy = G.recognize(py.val);
    if (!qx || !qy) {
      var rr = Math.hypot(px.val, py.val), an = G.angleOf(px.val, py.val);
      out.innerHTML = '<p>r = ' + G.fmtDec(rr) + (an.origin ? ', hoek niet uniek bepaald (oorsprong).' : ', φ ≈ ' + G.fmtDec(an.deg, 2).replace('≈ ', '') + '°') + '</p>'; return;
    }
    var res = polarSteps(qx, qy);
    out.innerHTML = '<ol class="g-steps">' + res.steps.map(function (s) { return '<li><b>' + s.t + '</b>' + s.h + '</li>'; }).join('') + '</ol>' +
      (res.p.an.origin ? '' : '<div><span class="g-final gm">(r, φ) = (' + G.qH(res.p.r) + ', ' + (res.p.a ? radH(res.p.a.rad) : G.fmtDec(res.p.an.deg * Math.PI / 180, 3) + ' rad') + ')</span></div>');
  }

  /* =====================================================================
     5. oefenmodi A–E
     ===================================================================== */
  var TABS = [['A', 'A · Worteltabel invullen'], ['B', 'B · Herken de hoek'], ['C', 'C · Bepaal de tekens'], ['D', 'D · Bereken een waarde'], ['E', 'E · Poolcoördinaten']];
  var tab = store('tab') || 'A';
  var score = { A: [0, 0], B: [0, 0], C: [0, 0], D: [0, 0], E: [0, 0] };
  function scoreTxt(k) { var s = score[k]; return s[1] ? s[0] + ' van ' + s[1] + ' juist' : ''; }
  function addScore(k, ok) { score[k][1]++; if (ok) score[k][0]++; var el = $('#g-score-' + k); if (el) el.textContent = scoreTxt(k); var t = store('tot') || {}; t[k] = t[k] || [0, 0]; t[k][1]++; if (ok) t[k][0]++; store('tot', t); }
  function tabs() {
    $('#g-tabs').innerHTML = TABS.map(function (t) { return '<button type="button" role="tab" id="g-tab-' + t[0] + '" aria-controls="g-pane-' + t[0] + '" aria-selected="' + (t[0] === tab) + '" tabindex="' + (t[0] === tab ? 0 : -1) + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('');
    $('#g-panes').innerHTML = TABS.map(function (t) { return '<div class="g-pane" role="tabpanel" id="g-pane-' + t[0] + '" aria-labelledby="g-tab-' + t[0] + '"' + (t[0] === tab ? '' : ' hidden') + '></div>'; }).join('');
    paneA(); newB(); newC(); newD(); newE();
  }
  function setTab(k) { tab = k; store('tab', k); $$('#g-tabs button').forEach(function (b) { var on = b.dataset.tab === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }); $$('#g-panes .g-pane').forEach(function (p) { p.hidden = p.id !== 'g-pane-' + k; }); }
  function field(k, label, cls, ph) { return '<label class="g-field" data-f="' + k + '"><span class="' + (cls || '') + '">' + label + '</span><input autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="' + (ph || '') + '"><span class="pv" aria-hidden="true"></span><span class="g-fb" aria-live="polite"></span></label>'; }
  // live voorbeeld van wat je typt, als echte breuk/wortel
  function preview(raw) {
    var s = String(raw || '').trim(); if (!s) return '';
    var p = G.parseExpr(s); if (!p.ok) return '…'; if (p.undef) return 'niet gedefinieerd';
    var t = s.replace(/sqrt/gi, '√').replace(/pi/gi, 'π').replace(/-/g, '−').replace(/\*/g, '·');
    t = esc(t).replace(/√\(([^()]+)\)/g, function (m, a) { return M.sqrt(a); }).replace(/√(\d+|π)/g, function (m, a) { return M.sqrt(a); });
    t = t.replace(/^(−?)(.+?)\/(.+)$/, function (m, sg, a, b) { return sg + M.frac(a.replace(/^\((.*)\)$/, '$1'), b.replace(/^\((.*)\)$/, '$1')); });
    return gm(t);
  }
  document.addEventListener('input', function (e) { var f = e.target.closest && e.target.closest('.g-field'); if (f && e.target.tagName === 'INPUT') { var pv = f.querySelector('.pv'); if (pv) pv.innerHTML = preview(e.target.value); f.classList.remove('ok', 'bad'); } });

  // A
  var HINTS_A = ['<b>Sinus:</b> de getallen onder de vierkantswortel lopen op van 0 tot 4.', '<b>Cosinus:</b> precies omgekeerd: van 4 naar 0.', '<b>Noemer:</b> bij sinus en cosinus is de noemer altijd 2.', '<b>Tangens:</b> sinus gedeeld door cosinus. De noemers 2 vallen weg.', '<b>Radialen:</b> 180° = π. Dus 30° = π/6, 45° = π/4, 60° = π/3, 90° = π/2.'];
  var hintA = 0;
  function paneA() {
    var B = G.ANGLES.slice(0, 5), rows = [['rad', 'Radialen'], ['sin', 'Sinus'], ['cos', 'Cosinus'], ['tan', 'Tangens']];
    $('#g-pane-A').innerHTML = '<p>Vul de worteltabel zelf in. Schrijf sinus en cosinus gerust als √k/2.</p><div class="g-tablewrap"><table class="gt fill"><caption class="sr">Lege worteltabel</caption><thead><tr><th scope="row">Graden</th>' + B.map(function (a) { return '<th scope="col">' + a.deg + '°</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr class="trow-' + r[0] + '"><th scope="row">' + r[1] + '</th>' + B.map(function (a) { return '<td data-a="' + a.deg + '" data-k="' + r[0] + '"><input class="g-in" aria-label="' + r[1] + ' van ' + a.deg + ' graden" autocomplete="off" spellcheck="false" autocapitalize="off"><div class="sol"></div></td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div><div class="g-btns"><button class="btn" type="button" data-act="A-hint">💡 Hint</button><button class="btn primary" type="button" data-act="A-check">Controleer</button><button class="btn" type="button" data-act="A-sol">Toon oplossing</button><button class="btn ghost" type="button" data-act="A-clear">Leeg maken</button><span class="g-score" id="g-score-A"></span></div><div id="g-A-hints" class="stack"></div>';
  }
  function checkCell(td) {
    var a = G.byDeg(+td.dataset.a), k = td.dataset.k, v = td.querySelector('input').value;
    return k === 'rad' ? G.checkRad(v, a.rad) : k === 'tan' ? G.checkTan(v, a.tan) : G.checkSC(v, a[k]);
  }
  function solCell(td) { var a = G.byDeg(+td.dataset.a), k = td.dataset.k; return k === 'rad' ? radH(a.rad) : k === 'tan' ? tanH(a.tan) : rs(a[k]); }
  function checkA(showAll) {
    var ok = 0, n = 0;
    $$('#g-pane-A td[data-k]').forEach(function (td) {
      var r = checkCell(td), sol = td.querySelector('.sol'); n++; if (r.ok) ok++;
      td.classList.toggle('ok', r.ok); td.classList.toggle('bad', !r.ok);
      sol.innerHTML = r.ok && !showAll ? '' : gm(solCell(td)); sol.title = r.msg || '';
    });
    if (!showAll) { addScore('A', ok === n); $('#g-score-A').textContent = ok + ' van ' + n + ' vakjes juist' + (ok === n ? ' 🎉' : ''); }
  }

  // B
  var cur = {};
  function newB() {
    var pool = G.ANGLES.filter(function (a) { return a.deg !== 360 && a.deg !== (cur.B && cur.B.deg); }), a = pick(pool); cur.B = a;
    $('#g-pane-B').innerHTML = '<div class="g-grid2"><div>' + mini(a.deg, { alpha: false, labels: true, label: 'Een punt op de cirkel. Welke hoek is dit?' }) + '</div><div class="stack"><p>Welk punt is dit? Vul alles in.</p><div class="g-form">' +
      field('deg', 'Hoek in graden', '', 'bv. 135') + field('rad', 'Hoek in radialen', '', 'bv. 3π/4') + field('sin', 'sin α', 'c-sin', 'bv. √2/2') + field('cos', 'cos α', 'c-cos', 'bv. -√2/2') + field('tan', 'tan α', 'c-tan', 'bv. -1 of ng') +
      '<label class="g-field" data-f="q"><span>Kwadrant</span><select><option value="">— kies —</option><option>I</option><option>II</option><option>III</option><option>IV</option><option value="as">op een as</option></select><span class="g-fb"></span></label></div>' +
      '<div class="g-btns"><button class="btn primary" type="button" data-act="B-check">Controleer</button><button class="btn" type="button" data-act="B-sol">Toon oplossing</button><button class="btn ghost" type="button" data-act="B-new">Nieuwe hoek →</button><span class="g-score" id="g-score-B">' + scoreTxt('B') + '</span></div><div id="g-B-sol"></div></div></div>';
  }
  function solSteps(deg) { return '<ol class="g-steps">' + G.steps(deg).map(function (s) { return '<li><b>' + s.t + '</b>' + s.h + '</li>'; }).join('') + '</ol>'; }
  function checkB() {
    var a = cur.B, p = $('#g-pane-B'), v = function (k) { var f = p.querySelector('[data-f="' + k + '"]'); return (f.querySelector('input') || f.querySelector('select')).value; };
    var r = { deg: G.checkDeg(v('deg'), a.deg), rad: G.checkRad(v('rad'), a.rad), sin: G.checkSC(v('sin'), a.sin), cos: G.checkSC(v('cos'), a.cos), tan: G.checkTan(v('tan'), a.tan), q: G.checkQuadrant(v('q'), a.q) }, all = true;
    Object.keys(r).forEach(function (k) { mark(p.querySelector('[data-f="' + k + '"]'), r[k]); if (!r[k].ok) all = false; });
    addScore('B', all);
    $('#g-B-sol').innerHTML = '<div class="g-sol">' + (all ? '<b class="c-pos">Alles juist! ✓</b>' : '<b>Uitleg</b>') + solSteps(a.deg) + '</div>';
  }

  // C
  function newC() {
    var useStd = Math.random() < .7, d;
    if (useStd) d = pick(G.ANGLES.filter(function (a) { return a.q; })).deg; else { do { d = 1 + rnd(359); } while (d % 90 === 0); }
    var a = info(d), showRad = a && Math.random() < .4;
    cur.C = { deg: d, q: G.quadrantOf(d), rad: showRad };
    var grp = function (n, c) { return '<div class="grp" data-s="' + n + '"><b class="' + c + '">' + n + ' α</b><div class="g-seg" role="group" aria-label="Teken van ' + n + '"><button type="button" data-sign="1" aria-pressed="false">+</button><button type="button" data-sign="-1" aria-pressed="false">−</button></div><span class="g-fb"></span></div>'; };
    $('#g-pane-C').innerHTML = '<p class="g-q">α = ' + (showRad ? radH(a.rad) : d + '°') + '</p><p>Is sinus, cosinus en tangens positief of negatief?</p><div class="g-signs">' + grp('sin', 'c-sin') + grp('cos', 'c-cos') + grp('tan', 'c-tan') + '</div>' +
      '<div class="g-btns"><button class="btn primary" type="button" data-act="C-check">Controleer</button><button class="btn ghost" type="button" data-act="C-new">Nieuwe hoek →</button><span class="g-score" id="g-score-C">' + scoreTxt('C') + '</span></div><div id="g-C-sol"></div>';
  }
  function checkC() {
    var c = cur.C, s = G.QSIGNS[c.q], all = true, p = $('#g-pane-C');
    ['sin', 'cos', 'tan'].forEach(function (n) {
      var g = p.querySelector('[data-s="' + n + '"]'), b = g.querySelector('[aria-pressed="true"]'), fb = g.querySelector('.g-fb');
      var ok = b && +b.dataset.sign === s[n]; if (!ok) all = false;
      fb.className = 'g-fb ' + (ok ? 'ok' : 'bad'); fb.textContent = ok ? '✓ juist' : b ? '✗ ' + n + ' is ' + (s[n] > 0 ? 'positief (+)' : 'negatief (−)') : 'Kies + of −';
    });
    addScore('C', all);
    var dq = c.deg, why = { sin: s.sin > 0 ? 'boven de x-as: y &gt; 0' : 'onder de x-as: y &lt; 0', cos: s.cos > 0 ? 'rechts van de y-as: x &gt; 0' : 'links van de y-as: x &lt; 0' };
    $('#g-C-sol').innerHTML = '<div class="g-sol"><div class="g-grid2" style="align-items:center"><div>' + quadSVG(c.q) + '</div><div class="stack"><p><b>' + (c.rad ? radH(G.byDeg(dq).rad) + ' = ' : '') + dq + '°</b> ligt in <b>kwadrant ' + G.ROMAN[c.q] + '</b> (' + G.QRANGE[c.q] + ').</p>' +
      '<p class="c-sin">sin = y: ' + why.sin + ' → ' + (s.sin > 0 ? '+' : '−') + '</p><p class="c-cos">cos = x: ' + why.cos + ' → ' + (s.cos > 0 ? '+' : '−') + '</p><p class="c-tan">tan = sin ÷ cos: ' + (s.sin > 0 ? '+' : '−') + ' ÷ ' + (s.cos > 0 ? '+' : '−') + ' → ' + (s.tan > 0 ? '+' : '−') + '</p><p class="small muted">Geheugentrucje: Alles – Sinus – Tangens – Cosinus.</p></div></div></div>';
  }

  // D
  var FIXED_D = [['sin', 135, 0], ['cos', 225, 0], ['tan', 330, 0], ['cos', 150, 1]];
  var dIdx = 0;
  function newD() {
    var t;
    if (dIdx < FIXED_D.length) t = FIXED_D[dIdx++];
    else { var a = pick(G.ANGLES.filter(function (x) { return x.deg !== 360; })); t = [pick(['sin', 'cos', 'tan']), a.deg, Math.random() < .45 ? 1 : 0]; }
    var a2 = G.byDeg(t[1]); cur.D = { f: t[0], a: a2, rad: !!t[2], shown: 0 };
    $('#g-pane-D').innerHTML = '<p>Bereken exact. Werkwijze: 1 kwadrant · 2 referentiehoek · 3 worteltrucje · 4 teken · 5 tangens indien nodig.</p><p class="g-q">' + t[0] + ' ' + (t[2] ? radH(a2.rad) : a2.deg + '°') + ' = ?</p>' +
      '<div class="g-form" style="max-width:360px">' + field('v', 'Jouw antwoord', 'c-' + t[0], 'bv. -√3/2') + '</div>' +
      '<div class="g-btns"><button class="btn primary" type="button" data-act="D-check">Controleer</button><button class="btn" type="button" data-act="D-step">💡 Volgende stap tonen</button><button class="btn" type="button" data-act="D-sol">Toon oplossing</button><button class="btn ghost" type="button" data-act="D-new">Volgende oefening →</button><span class="g-score" id="g-score-D">' + scoreTxt('D') + '</span></div><div id="g-D-sol"></div>';
  }
  function solD(n) {
    var d = cur.D, st = G.steps(d.a.deg), ans = d.f === 'tan' ? tanH(d.a.tan) : rs(d.a[d.f]);
    var pre = d.rad ? '<li><b>Hoek omzetten</b>' + gm(radH(d.a.rad) + ' = ' + radH(d.a.rad) + ' · ' + M.frac('180°', 'π') + ' = ' + d.a.deg + '°') + '</li>' : '';
    var list = st.slice(0, n == null ? 5 : n);
    $('#g-D-sol').innerHTML = '<div class="g-sol"><ol class="g-steps">' + pre + list.map(function (s) { return '<li><b>' + s.t + '</b>' + s.h + '</li>'; }).join('') + '</ol>' + (n == null || n >= 5 ? '<div><span class="g-final gm">' + d.f + ' ' + (d.rad ? radH(d.a.rad) : d.a.deg + '°') + ' = ' + ans + '</span></div>' : '') + '</div>';
  }
  function checkD() {
    var d = cur.D, f = $('#g-pane-D [data-f="v"]'), raw = f.querySelector('input').value;
    var r = d.f === 'tan' ? G.checkTan(raw, d.a.tan) : G.checkSC(raw, d.a[d.f]); mark(f, r); if (!r.empty) addScore('D', r.ok); solD();
  }

  // E
  function newE() {
    var dir = Math.random() < .5 ? 'pc' : 'cp', r = pick(G.R_CHOICES), a = pick(G.ANGLES.filter(function (x) { return x.deg !== 360; })), c = G.toCartesian(r, a.deg);
    cur.E = { dir: dir, r: r, a: a, c: c };
    var q = dir === 'pc' ? 'Gegeven de poolcoördinaten ' + gm('(r, φ) = (' + G.qH(r) + ', ' + radH(a.rad) + ')') + '. Bepaal de cartesische coördinaten (x, y).'
      : 'Gegeven het punt ' + gm('(x, y) = (' + G.qH(c.x) + ', ' + G.qH(c.y) + ')') + '. Bepaal de poolcoördinaten met r &gt; 0 en 0 ≤ φ &lt; 2π.';
    var fields = dir === 'pc' ? field('x', 'x =', 'c-cos', 'bv. -1') + field('y', 'y =', 'c-sin', 'bv. √3') : field('r', 'r =', '', 'bv. √2') + field('phi', 'φ = (radialen)', '', 'bv. 3π/4');
    $('#g-pane-E').innerHTML = '<p class="g-q" style="font-size:1.25rem">' + q + '</p><div class="g-form" style="max-width:520px">' + fields + '</div>' +
      '<div class="g-btns"><button class="btn primary" type="button" data-act="E-check">Controleer</button><button class="btn" type="button" data-act="E-sol">Toon oplossing</button><button class="btn ghost" type="button" data-act="E-new">Nieuwe oefening →</button><span class="g-score" id="g-score-E">' + scoreTxt('E') + '</span></div><div id="g-E-sol"></div>';
  }
  function solE() {
    var e = cur.E, h;
    if (e.dir === 'pc') {
      var xs = prodSteps(e.r, e.a.cos, 'x', 'cos'), ys = prodSteps(e.r, e.a.sin, 'y', 'sin');
      h = '<ol class="g-steps"><li><b>Uit de cirkel</b>' + gm('cos ' + radH(e.a.rad) + ' = ' + rs(e.a.cos) + '&emsp;sin ' + radH(e.a.rad) + ' = ' + rs(e.a.sin)) + '</li><li><b>x = r · cos φ</b>' + xs.map(gm).join('<br>') + '</li><li><b>y = r · sin φ</b>' + ys.map(gm).join('<br>') + '</li></ol><span class="g-final gm">(x, y) = (' + G.qH(e.c.x) + ', ' + G.qH(e.c.y) + ')</span>';
    } else {
      var res = polarSteps(e.c.x, e.c.y);
      h = '<ol class="g-steps">' + res.steps.map(function (s) { return '<li><b>' + s.t + '</b>' + s.h + '</li>'; }).join('') + '</ol><span class="g-final gm">(r, φ) = (' + G.qH(res.p.r) + ', ' + radH(res.p.a.rad) + ')</span>';
    }
    $('#g-E-sol').innerHTML = '<div class="g-sol">' + h + '</div>';
  }
  function checkE() {
    var e = cur.E, p = $('#g-pane-E'), v = function (k) { return p.querySelector('[data-f="' + k + '"] input').value; }, all = true, rr = {};
    if (e.dir === 'pc') { rr.x = G.checkValue(v('x'), G.qNum(e.c.x), e.c.x.r === 1); rr.y = G.checkValue(v('y'), G.qNum(e.c.y), e.c.y.r === 1); }
    else {
      rr.r = G.checkValue(v('r'), G.qNum(e.r), e.r.r === 1);
      var ph = G.parseExpr(v('phi')), want = G.radN(e.a.rad);
      if (ph.empty) rr.phi = { ok: false, empty: true, msg: 'Nog niet ingevuld.' };
      else if (!ph.ok || ph.undef) rr.phi = { ok: false, msg: 'Schrijf φ met π, bv. 3π/4.' };
      else { var dd = ((ph.val - want) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI), ok = dd < 1e-9 || 2 * Math.PI - dd < 1e-9; rr.phi = ok ? (ph.dec ? { ok: false, msg: 'Gebruik π, geen kommagetal.' } : { ok: true }) : (Math.abs(ph.val - e.a.deg) < 1e-6 ? { ok: false, msg: 'Dat zijn graden; hier radialen.' } : { ok: false, msg: 'Niet juist. Kijk naar het teken van x en y.' }); }
    }
    Object.keys(rr).forEach(function (k) { mark(p.querySelector('[data-f="' + k + '"]'), rr[k]); if (!rr[k].ok) all = false; });
    addScore('E', all); solE();
  }

  /* =====================================================================
     6. examenfiche
     ===================================================================== */
  function fiche() {
    var f = M.frac, sq = M.sqrt;
    var rows = [
      ['Standaardhoeken', '0°, 30°, 45°, 60°, 90°'],
      ['Radialen', gm('0, ' + f('π', '6') + ', ' + f('π', '4') + ', ' + f('π', '3') + ', ' + f('π', '2'))],
      ['Sinus', '<span class="c-sin">Wortels oplopend: 0, 1, 2, 3, 4</span>'],
      ['Cosinus', '<span class="c-cos">Wortels aflopend: 4, 3, 2, 1, 0</span>'],
      ['Noemer bij het worteltrucje', 'Altijd 2'],
      ['Tangens', '<span class="c-tan">Sinus gedeeld door cosinus</span>'],
      ['Kwadranten', '<b>Alles – Sinus – Tangens – Cosinus</b>'],
      ['Referentiehoek', gm('I: α&ensp; II: 180° − α&ensp; III: α − 180°&ensp; IV: 360° − α')],
      ['Werkwijze', 'kwadrant → referentiehoek → worteltabel (positief) → teken → tangens'],
      ['Pool naar cartesisch', gm('x = r cos φ,&ensp;y = r sin φ')],
      ['Cartesisch naar pool', gm('r = ' + sq('x² + y²')) + ', hoek bepalen met correct kwadrant']
    ];
    $('#g-fichetable').innerHTML = '<caption class="sr">Wat moet ik onthouden</caption><thead><tr><th scope="col" style="text-align:left">Onderdeel</th><th scope="col" style="text-align:left">Wat moet ik onthouden?</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody>';
    var B = G.ANGLES.slice(0, 5);
    $('#g-fichetrick').innerHTML = '<div class="g-tablewrap"><table class="gt big"><thead><tr><th scope="row">α</th>' + B.map(function (a) { return '<th scope="col">' + a.deg + '° = ' + gm(radH(a.rad)) + '</th>'; }).join('') + '</tr></thead><tbody><tr class="trow-sin"><th scope="row">sin ↗</th>' + B.map(function (a) { return '<td>' + gm(rootH(a.sin, true)) + '</td>'; }).join('') + '</tr><tr class="trow-cos"><th scope="row">cos ↘</th>' + B.map(function (a) { return '<td>' + gm(rootH(a.cos, true)) + '</td>'; }).join('') + '</tr><tr class="trow-tan"><th scope="row">tan</th>' + B.map(function (a) { return '<td>' + gm(a.tan ? tanH(a.tan) : 'n.g.') + '</td>'; }).join('') + '</tr></tbody></table></div>';
    // Pythagoras-tekening bij 60°
    var c = 40, r = 190, a = G.byDeg(60), x = c + r * a.x, y = 230 - r * a.y, base = 230;
    var lab = function (ns, cx, cy) { return place(ns, cx, cy, 17); };
    $('#g-pythsvg').innerHTML = '<svg class="gc g-mini" viewBox="0 0 260 260" role="img" aria-label="Rechthoekige driehoek in de eenheidscirkel: cos alfa, sin alfa en straal 1"><path d="' + arcPath(c, base, r, 0, 90) + '" fill="none" stroke="var(--muted)" stroke-width="2"/><line class="ax" x1="' + c + '" y1="' + base + '" x2="250" y2="' + base + '"/><line class="ax" x1="' + c + '" y1="' + base + '" x2="' + c + '" y2="20"/>' +
      '<g class="sel"><line class="pcos" x1="' + c + '" y1="' + base + '" x2="' + f1(x) + '" y2="' + base + '"/><line class="psin" x1="' + f1(x) + '" y1="' + base + '" x2="' + f1(x) + '" y2="' + f1(y) + '"/><line class="rad" x1="' + c + '" y1="' + base + '" x2="' + f1(x) + '" y2="' + f1(y) + '"/><path d="M' + f1(x - 12) + ',' + base + ' v-12 h12" fill="none" stroke="var(--ink)" stroke-width="1.5"/><circle class="pdot" cx="' + f1(x) + '" cy="' + f1(y) + '" r="7"/></g>' +
      '<text x="' + f1((c + x) / 2) + '" y="' + (base + 24) + '" font-size="17" text-anchor="middle" class="v-cos" style="fill:var(--g-cos)">cos α</text><text x="' + f1(x + 8) + '" y="' + f1((base + y) / 2) + '" font-size="17" class="v-sin" style="fill:var(--g-sin)">sin α</text><text x="' + f1((c + x) / 2 - 16) + '" y="' + f1((base + y) / 2 - 4) + '" font-size="18" text-anchor="end">1</text></svg>';
    $('#g-pythcheck').innerHTML = gm('(' + f(sq('k'), '2') + ')² + (' + f(sq('4 − k'), '2') + ')² = ' + f('k', '4') + ' + ' + f('4 − k', '4') + ' = ' + f('4', '4') + ' = 1');
    void lab;
  }

  /* =====================================================================
     7. opbouw en gebeurtenissen
     ===================================================================== */
  function build() {
    angleButtons(); buildMain(); hideBoxes(); applyHide();
    $('#g-roottable').innerHTML = rootTable(false); $('#g-simpletable').innerHTML = rootTable(true);
    $('#g-chains').innerHTML = chains(); $('#g-tanlist').innerHTML = tanList();
    $('#g-eqs').innerHTML = [0, 1, 2, 3, 4].map(function (k) { var v = { s: 1, k: k }; return rootH(v) + ' = ' + simpleH(v); }).join(',&ensp;');
    quadTable(); fullTable(); refTable(); example135();
    $('#g-refbtns').innerHTML = [30, 135, 210, 300, 150].map(function (d) { return '<button class="btn sm" type="button" data-ref-go="' + d + '">' + d + '°</button>'; }).join('');
    $('#g-pol-r').innerHTML = G.R_CHOICES.map(function (r, i) { return '<option value="' + i + '"' + (i === pol.r ? ' selected' : '') + '>' + G.qT(r) + '</option>'; }).join('');
    $('#g-pol-a').innerHTML = G.ANGLES.map(function (a) { return '<option value="' + a.deg + '"' + (a.deg === pol.deg ? ' selected' : '') + '>' + radT(a.rad) + ' (' + a.deg + '°)</option>'; }).join('');
    polCalc(); polExample(); polTable(); converter(); tabs(); fiche();
    setDeg(state.deg);
    if (location.hash.length > 1) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { t.scrollIntoView({ block: 'start' }); if (t.tagName === 'DETAILS') t.open = true; }, 60); }
  }

  function fsToggle() {
    var st = $('#g-stage');
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (st.classList.contains('fs-on')) { st.classList.remove('fs-on'); document.body.style.overflow = ''; return; }
    if (st.requestFullscreen && !/iPhone|iPad|iPod/.test(navigator.userAgent)) st.requestFullscreen().catch(function () { st.classList.add('fs-on'); });
    else { st.classList.add('fs-on'); document.body.style.overflow = 'hidden'; }
  }
  function setZoom(z) { state.zoom = Math.max(1, Math.min(2.6, z)); $$('.g-svgwrap').forEach(function (w) { w.style.setProperty('--zoom', state.zoom); }); }
  function back() { try { if (window.parent && window.parent !== window) window.parent.postMessage({ type: 'gonio-close' }, location.origin); else history.back(); } catch (e) { history.back(); } }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var pt = t.closest('#g-svg .pt');
    if (pt) { var d = +pt.dataset.deg; if (state.fill && !state.filled[d]) openFill(d); else setDeg(d); return; }
    var b = t.closest('[data-deg]'); if (b && b.closest('#g-angles')) { setDeg(+b.dataset.deg); return; }
    var row = t.closest('#g-fulltable tr.trw'); if (row) { setDeg(+row.dataset.deg, { scroll: true }); return; }
    var rg = t.closest('[data-ref-go]'); if (rg) { setDeg(+rg.dataset.refGo); return; }
    var go = t.closest('[data-go]'); if (go) { setDeg(+go.dataset.go, { scroll: true }); return; }
    var md = t.closest('#g-mode [data-mode]'); if (md) { state.mode = md.dataset.mode; store('mode', state.mode); fullTable(); setDeg(state.deg); return; }
    var tb = t.closest('#g-tabs [data-tab]'); if (tb) { setTab(tb.dataset.tab); return; }
    var sb = t.closest('[data-sign]'); if (sb) { $$('button', sb.parentNode).forEach(function (x) { x.setAttribute('aria-pressed', x === sb ? 'true' : 'false'); }); return; }
    var nav = t.closest('.g-nav a'); if (nav) { e.preventDefault(); var sec = document.getElementById(nav.getAttribute('href').slice(1)); if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    var act = t.closest('[data-act]'); if (!act) return;
    var a = act.dataset.act;
    if (a === 'back') back();
    else if (a === 'zoom-in') setZoom(state.zoom + .3);
    else if (a === 'zoom-out') setZoom(state.zoom - .3);
    else if (a === 'fullscreen') fsToggle();
    else if (a === 'show-all') { state.hide = {}; hideBoxes(); applyHide(); }
    else if (a === 'hide-all') { HIDE.forEach(function (h) { state.hide[h[0]] = true; }); hideBoxes(); applyHide(); }
    else if (a === 'fill-mode') { state.fill = !state.fill; act.setAttribute('aria-pressed', state.fill); act.textContent = state.fill ? '✏️ Invulmodus stoppen' : '✏️ Invulmodus: vul de lege labels zelf in'; if (!state.fill) state.filled = {}; buildMain(); drawSel(); fillScore(); if (state.fill) toast('Klik een vraagteken op de cirkel om het in te vullen'); }
    else if (a === 'print') { document.body.classList.add('print-fiche'); window.print(); setTimeout(function () { document.body.classList.remove('print-fiche'); }, 500); }
    else if (a === 'open-steps') { $$('details', document.getElementById(act.dataset.target)).forEach(function (d) { d.open = true; }); }
    else if (a === 'pol-ex') { pol.r = 4; pol.deg = 135; $('#g-pol-r').value = 4; $('#g-pol-a').value = 135; polCalc(); $('#g-polsvg').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    else if (a === 'A-hint') { if (hintA < HINTS_A.length) { $('#g-A-hints').insertAdjacentHTML('beforeend', '<p class="g-note">' + HINTS_A[hintA++] + '</p>'); } else toast('Alle hints staan er al.'); }
    else if (a === 'A-check') checkA(false);
    else if (a === 'A-sol') checkA(true);
    else if (a === 'A-clear') { hintA = 0; paneA(); }
    else if (a === 'B-check') checkB();
    else if (a === 'B-sol') $('#g-B-sol').innerHTML = '<div class="g-sol"><b>Oplossing: ' + cur.B.deg + '° = ' + gm(radH(cur.B.rad)) + (cur.B.q ? ', kwadrant ' + G.ROMAN[cur.B.q] : ', op een as') + '</b>' + solSteps(cur.B.deg) + '</div>';
    else if (a === 'B-new') newB();
    else if (a === 'C-check') checkC();
    else if (a === 'C-new') newC();
    else if (a === 'D-check') checkD();
    else if (a === 'D-step') { cur.D.shown = Math.min(5, cur.D.shown + 1); solD(cur.D.shown); }
    else if (a === 'D-sol') solD();
    else if (a === 'D-new') newD();
    else if (a === 'E-check') checkE();
    else if (a === 'E-sol') solE();
    else if (a === 'E-new') newE();
  });
  document.addEventListener('keydown', function (e) {
    var pt = e.target.closest && e.target.closest('#g-svg .pt, #g-fulltable tr.trw');
    if (pt && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pt.click(); return; }
    if (e.key === 'Enter' && e.target.closest && e.target.closest('#g-panes input')) { var pane = e.target.closest('.g-pane'), btn = pane && pane.querySelector('[data-act$="-check"]'); if (btn) { e.preventDefault(); btn.click(); } return; }
    var tb = e.target.closest && e.target.closest('#g-tabs [role=tab]');
    if (tb && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { var ks = TABS.map(function (x) { return x[0]; }), i = ks.indexOf(tb.dataset.tab), n = ks[(i + (e.key === 'ArrowRight' ? 1 : ks.length - 1)) % ks.length]; setTab(n); $('#g-tab-' + n).focus(); return; }
    if (e.key === 'Escape') {
      var st = $('#g-stage'); if (st && st.classList.contains('fs-on')) { fsToggle(); return; }
      if (EMBED && !document.fullscreenElement && !($('#g-dlg') && $('#g-dlg').open)) back();
    }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.hide) { state.hide[t.dataset.hide] = t.checked; applyHide(); return; }
    if (t.id === 'g-pol-r' || t.id === 'g-pol-a') { pol.r = +$('#g-pol-r').value; pol.deg = +$('#g-pol-a').value; polCalc(); }
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'g-range') setDeg(+e.target.value);
    else if (e.target.id === 'g-cp-x' || e.target.id === 'g-cp-y') converter();
  });
  document.addEventListener('toggle', function (e) { if (e.target.id === 'g-info-steps') state.stepsOpen = e.target.open; }, true);
  // klik of sleep op de cirkel: willekeurige hoek, met kleine magneet naar standaardhoeken
  var dragging = false;
  function fromPointer(e) {
    var svg = $('#g-svg'); if (!svg || !svg.getScreenCTM) return;
    var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var p = pt.matrixTransform(svg.getScreenCTM().inverse());
    var dx = p.x - C, dy = C - p.y; if (Math.hypot(dx, dy) < 30 || Math.hypot(dx, dy) > R + 60) return false;
    var d = Math.round(Math.atan2(dy, dx) * 180 / Math.PI); if (d < 0) d += 360;
    for (var i = 0; i < G.STANDARD.length; i++) if (Math.abs(G.STANDARD[i] - d) <= 2) { d = G.STANDARD[i] === 360 ? 0 : G.STANDARD[i]; break; }
    setDeg(d); return true;
  }
  document.addEventListener('pointerdown', function (e) { if (!e.target.closest || !e.target.closest('#g-svg') || e.target.closest('.pt') || state.fill) return; if (fromPointer(e) && e.pointerType === 'mouse') dragging = true; });
  document.addEventListener('pointermove', function (e) { if (dragging) fromPointer(e); });
  document.addEventListener('pointerup', function () { dragging = false; });
  // actief onderdeel in de navigatie
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) $$('.g-nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + x.target.id); }); }); }, { rootMargin: '-30% 0px -60% 0px' });
    setTimeout(function () { $$('.g-sec').forEach(function (s) { io.observe(s); }); }, 100);
  }
  window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.type === 'gonio-go') { if (e.data.deg != null) setDeg(+e.data.deg); if (e.data.hash) { var t = document.getElementById(e.data.hash); if (t) t.scrollIntoView({ block: 'start' }); } } });
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !EMBED) navigator.serviceWorker.register('sw.js').catch(function () {});

  build();
  window.GonioUI = { setDeg: setDeg, state: state };
})();
