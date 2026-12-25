# Uni Study: werkafspraken voor AI-agents

Statische site (GitHub Pages: https://dev-luca08.github.io/uni-study/) zonder build-stap. Zie `README.md` voor de bestanden.

## Waar de wiskunde-inhoud staat

- `wiskunde/*.json`: ingebouwde pakketten (H9). `wiskunde/manifest.json` somt ze op.
  - Pas je één pakket aan, verhoog dan **zijn eigen** `"ver"` in het manifest. Het globale `"version"` verhogen sorteert ook de hoofdstukken van elke gebruiker opnieuw. Doe dat alleen als het de bedoeling is.
  - Verhoog `VERSION` in `sw.js` bij elke wijziging aan een JS-bestand, zodat de service worker de nieuwe versie ophaalt.
- `study-packs.js` toont oefeningen (`q`, `steps[]`, `ans`) via `mathify()`.
- Supabase `study_packs`: pakketten die gebruikers zelf importeerden, zoals de "Oefenbundel Wiskunde TEW" met WC1–WC7. De kolom `data` is gzip+base64. Pas daar niets aan zonder eerst een back-up te maken, en werk alleen per record-ID.

## Notatie in de oefeningen (zie `mathify()` in `study-packs.js`)

- `(a b ; c d)` wordt een matrix, `|a b ; c d|` een determinant met strepen. Cellen scheid je met een spatie, rijen met ` ; `.
- `<span class="lx">…</span>` houdt een lange formule op één regel. Op een smalle gsm scrolt die regel horizontaal.
- Vermijd `"; "` in gewone tekst: dat wordt een nieuwe regel. `⇒` en `⇔` beginnen ook een nieuwe regel.
- **LaTeX**: `\(…\)` binnen een zin en `$$…$$` als eigen regel worden met KaTeX getoond (echte breukstrepen, `\sqrt[3]{…}`, `\boxed{…}`). Gebruik dit voor nieuwe of herschreven uitwerkingen. In JSON wordt elke `\` een `\\`.
- Gewone notatie wordt ook omgezet: `a^x`, `a^(…)` en `a^[…]` worden een exponent, `√(…)`, `∛(…)` en `∜(…)` krijgen een streep over de hele groep, en `100^x/4` wordt een breuk met `100^x` volledig in de teller.
- Zet eerst de **algemene regel** (bv. \(\log_a(x) = y \iff x = a^y\)) als aparte stap en pas ze daarna toe op de oefening.
- De klassen `mop` en `mfrac` zijn van KaTeX: de eigen versies heten `umop` en `ufrac`.

## Grafieken in oefeningen en flashcards (`plot.js`)

- Zet een grafiek rechtstreeks in een stap of antwoord: `[[plot]]{…JSON…}[[/plot]]`. De volledige spec staat bovenaan `plot.js` (functies, parameterkrommen, asymptoten, gebieden, punten, pijlen, legenda in LaTeX).
- De grafiek wordt getekend uit het functievoorschrift (eigen parser, geen eval). Buiten het domein wordt de kromme onderbroken; een beginpunt zoals bij √(x − 1) wordt exact gezocht.
- Vergelijk een transformatie altijd met de oorspronkelijke functie: `"base": true` (lichtgrijs, stippellijn). Getransformeerde functies krijgen een paletkleur (`"color": 0, 1, …`).
- Per stap: eerst de algemene regel, dan de toepassing, dan de grafiek. Bij "Toon antwoord" de volledige grafische oplossing (meerdere grafieken naast elkaar in `<div class="up-plots">…</div>`).
- Gebruik `"aspect": 1` voor cirkels en de eenheidscirkel (zelfde schaal op beide assen).
- De grafieken in de oefenbundel en flashcards zijn toegevoegd met een script dat buiten de repo staat. Pas je een pakket aan, bewaar dan de bestaande `[[plot]]`-blokken. `wis-fc-gonio-h1.json` wordt gebouwd door `tests/build-gonio-cards.js`: kaart 20 heeft nu een grafiek die je bij een nieuwe build opnieuw moet toevoegen.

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

## Goniometrie (`goniometrie.html`, `gonio.js`, `gonio.css`, `gonio-data.js`)

- Alle hoeken en exacte waarden komen uit `gonio-data.js`. Maak nergens een eigen tabel met waarden.
- Het vierkantsworteltrucje staat centraal: √0/2, √1/2, √2/2, √3/2, √4/2. Die notatie wordt nooit automatisch vereenvoudigd (de vereenvoudigde tabel staat er apart naast).
- Tangens bij 90° en 270° is uitdrukkelijk **niet gedefinieerd**. In de afleiding: tan 90° = (√4/2)/(√0/2) = √4/√0 = 2/0.
- Elke tangensafleiding neemt dezelfde stappen: de 2'en vallen weg → √a/√b → uitrekenen.
- Kleuren: cosinus blauw, sinus rood, tangens groen, referentiehoek paars.
- Vaste methode in uitwerkingen: hoek → kwadrant → referentiehoek → worteltabel → teken → berekening.
- Grid-kolommen op gsm altijd `minmax(0, 1fr)`, nooit `1fr`: anders maakt de cirkel de pagina breder dan het scherm.
- Draai `node tests/gonio-math.test.js` na elke wijziging: alle controles moeten slagen.
- Zet geen punt direct na een breuk in een oefentekst: die punt komt dan in de noemer.

## Uitgewerkte oefeningen: de vaste stijl (zoals WC4 reeks 4–7)

- Opgave in KaTeX: `"q": "\\(\\displaystyle \\lim_{x \\to 2} \\dfrac{…}{…}\\)"`.
- Elke stap begint met een vette titel (`<b>Invullen</b><br>` of `<b>a = 1: ontbinden en wegdelen</b>`), dan uitleg in gewoon Nederlands: wát je doet en vooral wáárom. Geen "Stap 1" in de tekst: de app nummert zelf.
- Elke berekening op een eigen regel met `$$…$$`. Geen lange ketens op één regel en geen `\qquad` met twee formules naast elkaar: dat is te breed op een gsm.
- Rekenregel apart in een kader: `<div class="up-rule"><b>Rekenregel</b> $$…$$</div>`.
- Extra uitleg die je kan openklappen: `<details class="up-why"><summary>Waarom? …</summary><div>…</div></details>`.
- Bij limieten: eerst invullen, dan het stappenplan (getal/getal → klaar, 0/getal → 0, getal/0 → links en rechts apart, 0/0 → ontbinden, toegevoegde of l'Hôpital, ∞/∞ → hoogste machten). Bij meerdere waarden van a: elke a een eigen stap. Het stappenplan staat als `<ol class="up-plan">` in een `up-rule`.
- Kortste juiste methode, maar zonder sprongen. Eindantwoord: `$$… = \\boxed{…}$$`, of `<b>Antwoord</b> …` als het tekst is.
- Na een wijziging: verhoog de `ver` van het pakket in `wiskunde/manifest.json` en controleer in een browser (desktop 1280 px en gsm 390 px) dat er geen `.katex-error` is, geen ruwe LaTeX zichtbaar is en geen formule breder is dan het scherm.

## Werkwijze

- Nooit rechtstreeks naar `main` pushen en nooit force-pushen: maak een branch, open een PR en merge die. GitHub Pages zet de site dan binnen ongeveer een minuut online.
- Antwoord de gebruiker in het Nederlands (informeel Vlaams is oké). Alles moet in Uni Study zelf komen, niet in losse bestanden of artifacts.
