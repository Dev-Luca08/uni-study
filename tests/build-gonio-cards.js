// Bouwt wiskunde/wis-fc-gonio-h1.json uit gonio-data.js (één bron voor alle waarden). Draai: node tests/build-gonio-cards.js
const fs = require('fs'), path = require('path'), G = require('../gonio-data.js');
const st = v => G.simpleT(v), rt = v => G.rootT(v), tt = t => G.tanT(t), rad = a => G.radT(a.rad);
const img = (f, alt) => '<p><img src="' + f + '" alt="' + alt + '" style="display:block;width:100%;max-width:560px;height:auto;margin:6px auto;background:#fff;border-radius:12px"></p>';
const rs = v => rt(v) + ([0, 1, 4].includes(v.k) ? ' = ' + st(v) : '');
const cards = [];
const add = (q, ans, extra, lab, pic) => cards.push({ nr: String(cards.length + 1), q: '<b>' + q + '</b>', steps: [], ans, extra: (pic || '') + (extra ? '<p class="pit"><b>' + (lab || 'Let op') + '</b> ' + extra + '</p>' : ''), fc: 1 });
add('De goniometrische cirkel: wat zijn x en y van een punt?', 'P = (cos α, sin α): x is de cosinus, y is de sinus. De straal is 1.', '', '', img('goniocirkel.png', 'De goniometrische cirkel met alle standaardhoeken en coördinaten'));
add('Het vierkantsworteltrucje: sinus van 0°, 30°, 45°, 60°, 90°', G.ANGLES.slice(0, 5).map(a => rt(a.sin)).join(' → ') + '<br>Onder de wortel oplopend 0, 1, 2, 3, 4. De noemer is altijd 2.', '', '', img('goniokwadrant.png', 'Eerste kwadrant met √0/2 tot √4/2 op beide assen'));
add('Het vierkantsworteltrucje: cosinus van 0°, 30°, 45°, 60°, 90°', G.ANGLES.slice(0, 5).map(a => rt(a.cos)).join(' → ') + '<br>Precies omgekeerd: aflopend 4, 3, 2, 1, 0. De noemer is altijd 2.');
G.ANGLES.slice(0, 5).forEach(a => add('sin ' + a.deg + '° en cos ' + a.deg + '° (' + rad(a) + ')', 'sin ' + a.deg + '° = ' + rs(a.sin) + '<br>cos ' + a.deg + '° = ' + rs(a.cos) + '<br>tan ' + a.deg + '° = ' + tt(a.tan)));
add('Tangens zonder vanbuiten te leren', 'tan α = sin α ÷ cos α. De noemers 2 vallen weg.<br>tan 30° = 1/√3 = √3/3 · tan 45° = 1 · tan 60° = √3', 'tan 90° = (√4/2) ÷ (√0/2) = 1 ÷ 0: niet gedefinieerd. Ook tan 270°.');
add('Graden naar radialen: 30°, 45°, 60°, 90°, 180°, 360°', '180° = π, dus 30° = π/6 · 45° = π/4 · 60° = π/3 · 90° = π/2 · 360° = 2π');
add('Welk teken in welk kwadrant?', 'Alles – Sinus – Tangens – Cosinus<br>I: alles + · II: alleen sin + · III: alleen tan + · IV: alleen cos +', 'cos = x (rechts +, links −) en sin = y (boven +, onder −). tan = sin ÷ cos: gelijke tekens +, verschillende −.');
add('Referentiehoek per kwadrant', 'I: α · II: 180° − α · III: α − 180° · IV: 360° − α<br>In radialen: α · π − α · α − π · 2π − α', 'Haal eerst de positieve waarden uit de worteltabel, pas daarna het teken van het kwadrant toe.');
add('De vaste werkwijze voor sin, cos, tan van een hoek', '1 kwadrant · 2 referentiehoek · 3 worteltabel (positief) · 4 teken · 5 tangens = sin ÷ cos');
[[135, 'sin'], [225, 'cos'], [330, 'tan'], [150, 'cos'], [240, 'sin'], [315, 'tan']].forEach(([d, f]) => {
  const a = G.byDeg(d), val = f === 'tan' ? tt(a.tan) : st(a[f]), base = G.byDeg(a.ref), sg = G.QSIGNS[a.q][f] > 0 ? '+' : '−';
  const bv = f === 'tan' ? tt(base.tan) : rs(base[f]);
  add(f + ' ' + (d === 150 ? rad(a) : d + '°'), f + ' ' + (d === 150 ? rad(a) : d + '°') + ' = ' + val, 'Kwadrant ' + G.ROMAN[a.q] + ', referentiehoek ' + a.ref + '°: ' + f + ' ' + a.ref + '° = ' + bv + ', teken ' + sg, 'Zo vind je het');
});
add('Poolcoördinaten (r, φ) naar cartesisch', 'x = r · cos φ en y = r · sin φ<br>Voorbeeld: (√2, 3π/4) geeft x = √2 · (−√2/2) = −1 en y = √2 · √2/2 = 1, dus (−1, 1)');
add('Cartesisch (x, y) naar poolcoördinaten', 'r = √(x² + y²) en tan φ = y ÷ x (als x ≠ 0)', 'tan φ alleen geeft het kwadrant niet: kijk naar het teken van x en y. (1, 1) is 45°, (−1, −1) is 225°. In (0, 0) is de hoek niet bepaald.');
add('Grondformule van de goniometrie', 'sin²α + cos²α = 1<br>Pythagoras in de eenheidscirkel: de zijden cos α en sin α, de schuine zijde 1.');
const out = { name: 'Flashcards H1 Goniometrie (worteltrucje)', kind: 'fc', label: 'goniometrie', course: 'Wiskunde', bid: 'wis-fc-gonio-h1', secs: [{ key: 'h1', title: 'Hoofdstuk 1 · Goniometrie', items: cards }] };
fs.writeFileSync(path.join(__dirname, '../wiskunde/wis-fc-gonio-h1.json'), JSON.stringify(out));
console.log(cards.length + ' kaarten');
