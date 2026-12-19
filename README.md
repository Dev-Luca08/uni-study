# Uni Study

Studieplanner en flashcards in één app. Made by Luca Cicarelli.

- **Planning** (`planner.html`): vakken, hoofdstukken, examendata, slimme dagplanning, samenvattingen, herhalingen, timers, statistieken en thema's.
- **Goniometrie** (`goniometrie.html`): de cirkel, het worteltrucje en oefenmodi. Bij oefeningen met sin, cos, tan, π of poolcoördinaten opent een knop dit erboven, zonder je oefening te verlaten.
- **Flashcards** (`index.html`): sets uit Excel, Word, PDF of CSV, met slim herhalen, vrienden en delen.

Beide delen gebruiken hetzelfde account (Supabase) en hetzelfde thema (`theme.js`).
Geüploade samenvattingen en PowerPoints worden alleen op het toestel gelezen om pagina's te tellen; ze worden nergens opgeslagen.

## Bestanden

| Bestand | Inhoud |
|---|---|
| `planner-core.js` | data, synchronisatie, koppeling met flashcards, pagina's tellen |
| `planner-plan.js` | het planningsalgoritme |
| `planner-ui.js` | schermen Vandaag, Kalender, Vakken |
| `planner-extra.js` | timer, statistieken, personalisatie, instellingen |
| `sw.js` | offline werken |
| `goniometrie.html`, `gonio.js`, `gonio.css` | goniometrische cirkel met vierkantsworteltrucje, kwadranten, referentiehoek, poolcoördinaten, oefenmodi A–E en examenfiche |
| `wiskunde/wis-fc-gonio-h1.json`, `goniocirkel.png`, `goniokwadrant.png` | 22 flashcards H1 Goniometrie, gemaakt met `node tests/build-gonio-cards.js`; in de planner als hoofdstuk "H1 goniometrie" |
| `gonio-data.js` | één gedeelde bron voor alle standaardhoeken en hun exacte waarden (ook het nakijken van antwoorden) |

Database: tabellen `planner_data` (eigen planning) en `planner_days` (minuten per dag, zichtbaar voor vrienden).
