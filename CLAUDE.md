# Uni Study: werkafspraken voor AI-agents

Statische site (GitHub Pages: https://dev-luca08.github.io/uni-study/) zonder build-stap. Zie `README.md` voor de bestanden.

## Waar de wiskunde-inhoud staat

- `wiskunde/*.json`: ingebouwde pakketten (H9). `wiskunde/manifest.json` somt ze op.
  - Pas je één pakket aan, verhoog dan **zijn eigen** `"ver"` in het manifest. Het globale `"version"` verhogen sorteert ook de hoofdstukken van elke gebruiker opnieuw. Doe dat alleen als het de bedoeling is.
  - Verhoog `VERSION` in `sw.js` bij elke wijziging aan een JS-bestand, zodat de service worker de nieuwe versie ophaalt.
- `study-packs.js` toont oefeningen (`q`, `steps[]`, `ans`) via `mathify()`.
- Supabase `study_packs`: pakketten die gebruikers zelf importeerden, zoals de "Oefenbundel Wiskunde TEW" met WC1–WC7. De kolom `data` is gzip+base64. Pas daar niets aan zonder eerst een back-up te maken, en werk alleen per record-ID.

## Goniometrie (`goniometrie.html`)

- Alle waarden komen uit `gonio-data.js` (`window.Gonio`): sin = teken·√k/2, cos = teken·√(4−k)/2, k = 0…4. Voeg nergens een eigen tabel met waarden toe; lees ze daar.
- In de leerweergave blijft de wortelnotatie √0/2 … √4/2 staan. Vereenvoudigd (½, 1, 0) staat er alleen naast.
- Tangens bij 90° en 270° is expliciet `null` (niet gedefinieerd), nooit via kommagetallen.
- Kleuren: cosinus blauw, sinus rood, tangens groen, referentiehoek paars.
- Uitgewerkte gonio-oplossingen volgen: hoek → kwadrant → referentiehoek → worteltabel (positief) → teken → berekening.
- `study-packs.js` toont bij een oefening met sin/cos/tan + π, °, √ of poolcoördinaten de knoppen "Bekijk goniometrische cirkel" en "Vierkantsworteltrucje" (overlay met iframe, `?embed=1`).
- Test: `node tests/gonio-math.test.js` (alle 17 hoeken: x = cos, y = sin, x² + y² = 1, tan = sin/cos).

## Notatie in de oefeningen (zie `mathify()` in `study-packs.js`)

- `(a b ; c d)` wordt een matrix, `|a b ; c d|` een determinant met strepen. Cellen scheid je met een spatie, rijen met ` ; `.
- `<span class="lx">…</span>` houdt een lange formule op één regel. Op een smalle gsm scrolt die regel horizontaal.
- Vermijd `"; "` in gewone tekst: dat wordt een nieuwe regel. `⇒` en `⇔` beginnen ook een nieuwe regel.
- `√2/2` wordt een breuk met √2 in de teller; `√3`, `√x` krijgen een streep. Zet geen punt direct na een breuk (`π/4.`): die belandt in de noemer.

## Standaard: determinanten met de Laplace-ontwikkeling

Elke uitgewerkte oefening met een determinant van **3×3 of groter** gebruikt Laplace, in deze volgorde, elk als aparte stap:

1. **De volledige ontwikkeling op één regel**, in een `lx`-span, met:
   - de originele matrixelementen;
   - (−1)<sup>i+j</sup> met concrete exponenten, zoals `(−1)<sup>1+2</sup>`;
   - de volledige minoren als `|… ; …|`;
   - alleen plustekens tussen de termen.

   Bijvoorbeeld:
   `det A = x·(−1)<sup>1+1</sup>·|2 x ; 1 x + 1| + x·(−1)<sup>1+2</sup>·|1 x ; x x + 1| + 2·(−1)<sup>1+3</sup>·|1 2 ; x 1|`
2. Machten van −1 vereenvoudigen.
3. Elke minor uitrekenen met ad − bc.
4. Invullen, haakjes uitwerken en gelijksoortige termen groeperen.
5. Vereenvoudigen en, indien gevraagd, oplossen (bijvoorbeeld met Horner). Daarna het eindantwoord.

Regels:
- Ontwikkel standaard volgens de **eerste rij**. Neem alleen een andere rij of kolom als die veel eenvoudiger is, en zeg welke je neemt.
- **Geen Sarrus** en geen positieve/negatieve diagonalen als standaardmethode. Geen cofactoren vooraf uitrekenen, geen stappen overslaan en geen sprongen als "na vereenvoudiging".
- Gerande Hessiaan: H̃ = −M, en voor 3×3 geldt det H̃ = −det M. Reken det M uit met Laplace. Gebruik de kortere formule niet als vervanging voor de berekening.
- **Uitzonderingen**:
  - 2×2 blijft ad − bc;
  - een oefening die zelf uitdrukkelijk een andere methode vraagt;
  - zuivere matrixbewerkingen;
  - vragen die alleen over eigenschappen gaan.
- **Leerstof blijft zoals in de cursus.** Theorie-, formule- en flashcardkaarten die de regel van Sarrus uit de cursus geven (bijvoorbeeld "Determinant 3×3 (Sarrus)", het bewijs van Eig 9.4) pas je niet aan. De voorbeelden in `MATEX` volgen dit ook: alleen een kaart die over Sarrus gaat, krijgt een Sarrus-voorbeeld.
- Controleer elke uitkomst met een andere methode, zoals Gauss-eliminatie of de oplossing terug invullen.
