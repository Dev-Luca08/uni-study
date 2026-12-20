/* Uni Study: herbruikbare grafiek-component (made by Luca Cicarelli).
   Gebruik in een oefening, stap of flashcard:  [[plot]]{ ...JSON... }[[/plot]]
   Spec (alles behalve fns is optioneel):
   {
     "x": [-5, 6], "y": [-4, 4],            bereik van de assen
     "xstep": 1, "ystep": 1, "xpi": false,   schaalverdeling (xpi: labels in veelvouden van π/2)
     "fns": [                                functies y = f(x)
       { "f": "sqrt(x-1)", "tex": "f(x)=\\sqrt{x-1}", "base": true },   base: lichtgrijs, stippellijn
       { "f": "sqrt(-x-1)", "tex": "y=\\sqrt{-x-1}", "color": 0 }       color: index in het palet of #kleur
     ],
     "curves": [ { "xt": "t^2", "yt": "t", "t": [-3, 3], "tex": "x=y^2" } ],   parameterkrommen
     "lines": [ { "x": -3, "tex": "x=-3" }, { "y": 2 }, { "f": "x", "tex": "y=x" } ],  asymptoten, bissectrice (stippel)
     "region": { "test": "16-y^2-(x-3)^2 >= 0", "tex": "..." },    gebied kleuren (domein van f(x, y))
     "pts": [ { "x": 1, "y": 0, "label": "(1, 0)", "color": 0, "open": false, "pos": "ne" } ],
     "arrows": [ { "from": [1, 0], "to": [-1, 0], "color": 0, "label": "spiegelen" } ]
   }
   Functies worden zelf geparsed (geen eval): + − * / ^, sqrt, cbrt, abs, sin, cos, tan, asin, acos, atan,
   exp, ln, log (grondtal 10), log2, pi, e. 2x en 2sqrt(x) mogen (impliciete vermenigvuldiging).
   Buiten het domein (NaN, ±∞) wordt de kromme onderbroken: het domein wordt dus altijd gerespecteerd. */
(function () {
  'use strict';
  var PAL = ['#E8590C', '#1C7ED6', '#2F9E44', '#C2255C', '#7048E8', '#0C8599'];
  var BASE = '#9AA0A6';

  /* ---------- expressies: tokenizer + recursieve parser die een JS-functie bouwt ---------- */
  var FN = { sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, exp: Math.exp, ln: Math.log, log: Math.log10, log2: Math.log2, sign: Math.sign };
  function compile(src) {
    var s = String(src).replace(/−/g, '-').replace(/·|×/g, '*').replace(/π/g, 'pi').replace(/\s+/g, ''), i = 0;
    var toks = [];
    while (i < s.length) {
      var c = s.charAt(i), m;
      if ((m = /^\d*\.?\d+(?:e[+-]?\d+)?/.exec(s.slice(i))) && /[\d.]/.test(c)) { toks.push({ t: 'n', v: parseFloat(m[0]) }); i += m[0].length; continue; }
      if ((m = /^[a-z][a-z0-9]*/i.exec(s.slice(i)))) {
        var w = m[0], k = 0;
        // split letters like "xy" into x*y, but keep known function names
        while (k < w.length) {
          var hit = null;
          for (var name in FN) if (w.substr(k, name.length) === name && (!hit || name.length > hit.length)) hit = name;
          if (!hit && w.substr(k, 2) === 'pi') hit = 'pi';
          if (hit) { toks.push(FN[hit] ? { t: 'f', v: hit } : { t: 'c', v: Math.PI }); k += hit.length; }
          else { var ch = w.charAt(k); toks.push(ch === 'e' ? { t: 'c', v: Math.E } : { t: 'v', v: ch }); k++; }
        }
        i += w.length; continue;
      }
      if ('+-*/^(),<>=!'.indexOf(c) >= 0) { if ((c === '<' || c === '>' || c === '!' || c === '=') && s.charAt(i + 1) === '=') { toks.push({ t: 'o', v: c + '=' }); i += 2; continue; } toks.push({ t: 'o', v: c }); i++; continue; }
      throw new Error('onbekend teken: ' + c);
    }
    var p = 0;
    function peek() { return toks[p]; }
    function isOp(v) { var k = toks[p]; return k && k.t === 'o' && k.v === v; }
    function startsAtom(k) { return k && (k.t === 'n' || k.t === 'v' || k.t === 'c' || k.t === 'f' || (k.t === 'o' && k.v === '(')); }
    function cmp() {
      var a = add();
      var k = peek();
      if (k && k.t === 'o' && /^(<|>|<=|>=|==|!=)$/.test(k.v)) {
        p++; var b = add(), op = k.v;
        return function (e) { var x = a(e), y = b(e); return op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y + 1e-12 : op === '>=' ? x >= y - 1e-12 : op === '==' ? Math.abs(x - y) < 1e-9 : x !== y; };
      }
      return a;
    }
    function add() {
      var a = mul();
      while (isOp('+') || isOp('-')) { var o = toks[p++].v, b = mul(), l = a; a = o === '+' ? (function (l, b) { return function (e) { return l(e) + b(e); }; })(l, b) : (function (l, b) { return function (e) { return l(e) - b(e); }; })(l, b); }
      return a;
    }
    function mul() {
      var a = unary();
      for (;;) {
        if (isOp('*') || isOp('/')) { var o = toks[p++].v, b = unary(), l = a; a = o === '*' ? (function (l, b) { return function (e) { return l(e) * b(e); }; })(l, b) : (function (l, b) { return function (e) { return l(e) / b(e); }; })(l, b); }
        else if (startsAtom(peek())) { var b2 = unary(), l2 = a; a = (function (l, b) { return function (e) { return l(e) * b(e); }; })(l2, b2); } // 2x, 2sqrt(x), (x+1)(x-1)
        else return a;
      }
    }
    function unary() { if (isOp('-')) { p++; var a = unary(); return function (e) { return -a(e); }; } if (isOp('+')) { p++; return unary(); } return pow(); }
    function pow() {
      var a = atom();
      if (isOp('^')) { p++; var b = unary(); return function (e) { var x = a(e), y = b(e); if (x < 0 && Math.abs(y - Math.round(y)) > 1e-12) { var q = Math.round(1 / y); if (Math.abs(1 / y - q) < 1e-9 && q % 2) return -Math.pow(-x, y); return NaN; } return Math.pow(x, y); }; }
      return a;
    }
    function atom() {
      var k = toks[p++];
      if (!k) throw new Error('onvolledige formule');
      if (k.t === 'n' || k.t === 'c') { var v = k.v; return function () { return v; }; }
      if (k.t === 'v') { var n = k.v; return function (e) { return e[n]; }; }
      if (k.t === 'f') {
        var f = FN[k.v];
        if (isOp('(')) { p++; var a = cmp(); if (!isOp(')')) throw new Error(') ontbreekt'); p++; return function (e) { return f(a(e)); }; }
        var b = pow(); return function (e) { return f(b(e)); }; // sin x
      }
      if (k.t === 'o' && k.v === '(') { var a2 = cmp(); if (!isOp(')')) throw new Error(') ontbreekt'); p++; return a2; }
      throw new Error('onverwacht: ' + k.v);
    }
    var fn = cmp();
    if (p < toks.length) throw new Error('rest: ' + toks.slice(p).map(function (k) { return k.v; }).join(''));
    return fn;
  }

  /* ---------- tekenen ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function niceStep(span) { var raw = span / 6, m = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / m; return (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * m; }
  function fmt(v) { var r = Math.round(v * 1000) / 1000; return (r < 0 ? '−' : '') + String(Math.abs(r)).replace('.', ','); }
  function piLabel(k) { // k = veelvoud van π/2
    if (k === 0) return '0'; var s = k < 0 ? '−' : '', a = Math.abs(k);
    if (a % 2 === 0) { var n = a / 2; return s + (n === 1 ? '' : n) + 'π'; }
    return s + (a === 1 ? '' : a) + 'π/2';
  }
  var uid = 0;
  function svg(spec) {
    var X = spec.x || [-6, 6], Y = spec.y || [-4, 4];
    var W = 520, P = 30, H = spec.aspect === 1 ? Math.round(2 * P + (W - 2 * P) * (Y[1] - Y[0]) / (X[1] - X[0])) : Math.round(Math.max(240, Math.min(440, W * (Y[1] - Y[0]) / (X[1] - X[0]) * (spec.aspect || 1)))); // aspect 1: same scale on both axes, so a circle is round
    var sx = function (x) { return P + (x - X[0]) / (X[1] - X[0]) * (W - 2 * P); }, sy = function (y) { return H - P - (y - Y[0]) / (Y[1] - Y[0]) * (H - 2 * P); };
    var id = 'up' + (++uid), o = [], col = function (c, i) { return typeof c === 'string' ? c : PAL[(c == null ? i : c) % PAL.length]; };
    o.push('<defs><clipPath id="' + id + 'c"><rect x="' + P + '" y="' + P + '" width="' + (W - 2 * P) + '" height="' + (H - 2 * P) + '"/></clipPath>' +
      '<marker id="' + id + 'ax" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker>');
    PAL.concat([BASE]).forEach(function (c, i) { o.push('<marker id="' + id + 'm' + i + '" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="' + c + '"/></marker>'); });
    o.push('</defs>');
    // raster + schaalverdeling
    var xs = spec.xpi ? Math.PI / 2 : (spec.xstep || niceStep(X[1] - X[0])), ys = spec.ystep || niceStep(Y[1] - Y[0]), g = [], lab = [];
    for (var k = Math.ceil(X[0] / xs); k * xs <= X[1] + 1e-9; k++) {
      var xv = k * xs, px = sx(xv); g.push('M' + px.toFixed(1) + ' ' + P + 'V' + (H - P));
      if (Math.abs(xv) > 1e-9) lab.push('<text x="' + px.toFixed(1) + '" y="' + Math.min(H - P + 14, Math.max(P + 12, sy(0) + 14)).toFixed(1) + '" text-anchor="middle">' + (spec.xpi ? piLabel(k) : fmt(xv)) + '</text>');
    }
    for (var j = Math.ceil(Y[0] / ys); j * ys <= Y[1] + 1e-9; j++) {
      var yv = j * ys, py = sy(yv); g.push('M' + P + ' ' + py.toFixed(1) + 'H' + (W - P));
      if (Math.abs(yv) > 1e-9) lab.push('<text x="' + Math.max(P - 4, Math.min(W - P - 4, sx(0) - 5)).toFixed(1) + '" y="' + (py + 4).toFixed(1) + '" text-anchor="end">' + fmt(yv) + '</text>');
    }
    o.push('<path class="pg" d="' + g.join('') + '"/>');
    // gebied (domein van f(x, y))
    if (spec.region) {
      try {
        var rt = compile(spec.region.test), N = 90, cw = (W - 2 * P) / N, ch = (H - 2 * P) / N, cells = [];
        for (var a = 0; a < N; a++) for (var b = 0; b < N; b++) {
          var x0 = X[0] + (a + .5) / N * (X[1] - X[0]), y0 = Y[1] - (b + .5) / N * (Y[1] - Y[0]);
          if (rt({ x: x0, y: y0, a: x0, b: y0 })) cells.push('M' + (P + a * cw).toFixed(1) + ' ' + (P + b * ch).toFixed(1) + 'h' + (cw + .3).toFixed(1) + 'v' + (ch + .3).toFixed(1) + 'h-' + (cw + .3).toFixed(1) + 'z');
        }
        o.push('<path d="' + cells.join('') + '" fill="' + col(spec.region.color, 1) + '" fill-opacity=".22" clip-path="url(#' + id + 'c)"/>');
      } catch (e) { /* ongeldige test: geen gebied */ }
    }
    // assen met pijlen en oorsprong
    var ox = Math.max(P, Math.min(W - P, sx(0))), oy = Math.max(P, Math.min(H - P, sy(0)));
    o.push('<path class="pa" d="M' + (P - 6) + ' ' + oy.toFixed(1) + 'H' + (W - P + 10) + '" marker-end="url(#' + id + 'ax)"/><path class="pa" d="M' + ox.toFixed(1) + ' ' + (H - P + 6) + 'V' + (P - 10) + '" marker-end="url(#' + id + 'ax)"/>');
    o.push('<g class="pl">' + lab.join('') + '<text x="' + (W - P + 6) + '" y="' + (oy - 8).toFixed(1) + '" font-style="italic">' + esc(spec.xname || 'x') + '</text><text x="' + (ox + 8).toFixed(1) + '" y="' + (P - 2) + '" font-style="italic">' + esc(spec.yname || 'y') + '</text>' +
      (X[0] < 0 && X[1] > 0 && Y[0] < 0 && Y[1] > 0 ? '<text x="' + (ox - 5).toFixed(1) + '" y="' + (oy + 14).toFixed(1) + '" text-anchor="end">O</text>' : '') + '</g>');
    var legend = [];
    // hulplijnen: asymptoten, y = x, ...
    (spec.lines || []).forEach(function (l, i) {
      var c = l.color != null ? col(l.color, i) : 'currentColor', d;
      if (l.x != null) d = 'M' + sx(l.x).toFixed(1) + ' ' + P + 'V' + (H - P);
      else if (l.y != null) d = 'M' + P + ' ' + sy(l.y).toFixed(1) + 'H' + (W - P);
      else if (l.f) d = path(compile(l.f));
      if (d) o.push('<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="1.4" stroke-dasharray="6 5" opacity=".75" clip-path="url(#' + id + 'c)"/>');
      if (l.tex) legend.push({ c: c, tex: l.tex, dash: '6 5' });
    });
    function path(f, a0, a1) {
      var n = 700, d = '', pen = false, lastY = null, lo = a0 != null ? a0 : X[0], hi = a1 != null ? a1 : X[1], span = Y[1] - Y[0];
      for (var q = 0; q <= n; q++) {
        var x = lo + (hi - lo) * q / n, y; try { y = f({ x: x }); } catch (e) { y = NaN; }
        if (!isFinite(y) || Math.abs(y) > 1e6 || (lastY != null && Math.abs(y - lastY) > span * 1.5)) { pen = false; lastY = isFinite(y) ? y : null; continue; }
        // domeingrens: zoek het echte beginpunt (bv. √(x − 1) begint precies in x = 1)
        if (!pen && q > 0) { var xa = lo + (hi - lo) * (q - 1) / n, xb = x; var ya; try { ya = f({ x: xa }); } catch (e) { ya = NaN; } if (!isFinite(ya)) { for (var it = 0; it < 40; it++) { var mid = (xa + xb) / 2, ym; try { ym = f({ x: mid }); } catch (e) { ym = NaN; } if (isFinite(ym)) xb = mid; else xa = mid; } var yb = f({ x: xb }); if (isFinite(yb)) { d += 'M' + sx(xb).toFixed(2) + ' ' + sy(yb).toFixed(2); pen = true; } } }
        d += (pen ? 'L' : 'M') + sx(x).toFixed(2) + ' ' + sy(y).toFixed(2); pen = true; lastY = y;
      }
      return d;
    }
    (spec.fns || []).forEach(function (fs, i) {
      var c = fs.base ? BASE : col(fs.color, i - ((spec.fns[0] || {}).base ? 1 : 0)), d;
      try { d = path(compile(fs.f), fs.from, fs.to); } catch (e) { return; }
      o.push('<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (fs.base ? 2 : 2.8) + '"' + (fs.base ? ' stroke-dasharray="5 5"' : '') + ' stroke-linecap="round" stroke-linejoin="round" clip-path="url(#' + id + 'c)"/>');
      if (fs.tex) legend.push({ c: c, tex: fs.tex, dash: fs.base ? '5 5' : '' });
    });
    (spec.curves || []).forEach(function (cv, i) {
      var c = cv.base ? BASE : col(cv.color, i + (spec.fns || []).length), fx, fy, d = '', T = cv.t || [-5, 5], pen = false;
      try { fx = compile(cv.xt); fy = compile(cv.yt); } catch (e) { return; }
      for (var q = 0; q <= 700; q++) { var t = T[0] + (T[1] - T[0]) * q / 700, x = fx({ t: t }), y = fy({ t: t }); if (!isFinite(x) || !isFinite(y)) { pen = false; continue; } d += (pen ? 'L' : 'M') + sx(x).toFixed(2) + ' ' + sy(y).toFixed(2); pen = true; }
      o.push('<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (cv.base ? 2 : 2.8) + '"' + (cv.base ? ' stroke-dasharray="5 5"' : '') + ' stroke-linecap="round" clip-path="url(#' + id + 'c)"/>');
      if (cv.tex) legend.push({ c: c, tex: cv.tex, dash: cv.base ? '5 5' : '' });
    });
    if (spec.region && spec.region.tex) legend.push({ c: col(spec.region.color, 1), tex: spec.region.tex, box: true });
    (spec.arrows || []).forEach(function (ar, i) {
      var c = ar.color == null ? BASE : col(ar.color, i), mi = ar.color == null ? PAL.length : (typeof ar.color === 'number' ? ar.color % PAL.length : 0);
      var x1 = sx(ar.from[0]), y1 = sy(ar.from[1]), x2 = sx(ar.to[0]), y2 = sy(ar.to[1]), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, sh = 7;
      o.push('<path d="M' + (x1 + dx / L * sh).toFixed(1) + ' ' + (y1 + dy / L * sh).toFixed(1) + 'L' + (x2 - dx / L * sh).toFixed(1) + ' ' + (y2 - dy / L * sh).toFixed(1) + '" stroke="' + (typeof ar.color === 'string' ? ar.color : c) + '" stroke-width="2" fill="none" marker-end="url(#' + id + 'm' + mi + ')"/>');
      var vert = Math.abs(dy) > Math.abs(dx), lx = x1 + dx * (vert ? .3 : .5), ly = y1 + dy * (vert ? .3 : .5);
      if (ar.label) o.push('<text class="pt" x="' + (lx + (vert ? 8 : 0)).toFixed(1) + '" y="' + (ly + (vert ? 4 : -7)).toFixed(1) + '" fill="' + c + '"' + (vert ? '' : ' text-anchor="middle"') + '>' + esc(ar.label) + '</text>');
    });
    (spec.pts || []).forEach(function (pt, i) {
      var c = pt.color == null ? 'currentColor' : pt.color === 'base' ? BASE : col(pt.color, i), x = sx(pt.x), y = sy(pt.y), pos = pt.pos || 'ne';
      if (pt.y === 0 && /s/.test(pos)) pos = pos.replace('s', 'n'); // under the x-axis sit the tick labels: put the label above
      o.push('<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.2" fill="' + (pt.open ? 'var(--surface,#fff)' : c) + '" stroke="' + c + '" stroke-width="2"/>');
      if (pt.label) {
        var tx = x + (/w/.test(pos) ? -8 : /e/.test(pos) ? 8 : 0), ty = y + (/s/.test(pos) ? 16 : /n/.test(pos) ? -8 : 4), an = /w/.test(pos) ? 'end' : /e/.test(pos) ? 'start' : 'middle';
        o.push('<text class="pt" x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="' + an + '" fill="' + c + '">' + esc(pt.label) + '</text>');
      }
    });
    var lg = legend.length ? '<div class="uplot-lg">' + legend.map(function (l) {
      var sw = l.box ? '<i style="background:' + l.c + ';opacity:.35;height:12px;border:0"></i>' : '<i style="border-top:3px ' + (l.dash ? 'dashed' : 'solid') + ' ' + l.c + '"></i>';
      return '<span>' + sw + '<span class="tex" data-tex="' + esc(l.tex) + '">' + esc(l.tex) + '</span></span>';
    }).join('') + '</div>' : '';
    return '<figure class="uplot"' + (spec.title ? ' aria-label="' + esc(spec.title) + '"' : '') + '><svg viewBox="0 0 ' + W + ' ' + H + '" role="img"' + (spec.title ? ' aria-label="' + esc(spec.title) + '"' : '') + '>' + o.join('') + '</svg>' + lg + (spec.caption ? '<figcaption>' + esc(spec.caption) + '</figcaption>' : '') + '</figure>';
  }

  // [[plot]]{…}[[/plot]] in een stuk HTML vervangen door de grafiek
  var RE = /\[\[plot\]\]([\s\S]*?)\[\[\/plot\]\]/g;
  function extract(html, keep) { return String(html || '').replace(RE, function (all, j) { var spec; try { spec = JSON.parse(j.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')); } catch (e) { return ''; } return keep(svg(spec)); }); }

  var css = document.createElement('style');
  css.textContent = '.uplot{margin:10px 0 4px;padding:10px 10px 8px;border:1px solid var(--line,#d2d9e2);border-radius:14px;background:var(--surface,#fff);color:var(--ink,#16202b);max-width:560px}' +
    '.uplot svg{display:block;width:100%;height:auto;font:12px/1 system-ui,-apple-system,"Segoe UI",sans-serif;overflow:visible}' +
    '.uplot .pg{stroke:currentColor;stroke-opacity:.12;stroke-width:1;fill:none}.uplot .pa{stroke:currentColor;stroke-width:1.4;fill:none}' +
    '.uplot .pl text{fill:currentColor;fill-opacity:.72;font-size:11px}.uplot .pt{font-size:12.5px;font-weight:700;paint-order:stroke;stroke:var(--surface,#fff);stroke-width:4px;stroke-linejoin:round}' +
    '.uplot-lg{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:6px;font-size:.95em}.uplot-lg>span{display:inline-flex;align-items:center;gap:6px}.uplot-lg i{display:inline-block;width:26px;height:0}' +
    '.uplot figcaption{margin-top:4px;font-size:.85em;color:var(--muted,#586473)}' +
    '.up-plots{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr))}.up-plots .uplot{margin:0}';
  document.head.appendChild(css);

  window.UniPlot = { svg: svg, compile: compile, extract: extract, RE: RE };
})();
