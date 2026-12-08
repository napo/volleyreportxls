<!--
SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
SPDX-License-Identifier: CC-BY-4.0
-->

# volleyreportxls

dalla carta al report della gara della propria squadra di volley

Evoluzione web di VolleyReportXLS: si rileva la partita a penna su un modulo A4 stampato dall'app, si fotografa il foglio e si ottengono tabellino e statistiche. Tutto viene elaborato sul dispositivo (local first).

- Versione web: https://report.volleyserve.it · app per Windows, macOS, Linux e Android nelle [release](https://github.com/napo/volleyreportxls/releases/latest)
- Novità di ogni versione, in inglese: [CHANGELOG.md](CHANGELOG.md)

## Cosa fa

**Modulo di carta e foto**
- Modulo A4 da stampare, un pallino per ogni pallone toccato. Si può personalizzare al download: colonne "!" e "/" da togliere, ordine dei fondamentali, da 6 a 13 righe (sempre con i due liberi). Il codice QR ricorda le scelte.
- Si fotografano i fogli: l'app conta i pallini, legge set e punteggio e chiede di controllare solo ciò che non è sicuro (numeri di divisa, caselle incerte).
- Esempi: [modulo vuoto](docs/examples/modulo-rilevazione.pdf), [modulo compilato](docs/examples/modulo-compilato.pdf) con [ciò che l'app deve leggerne](docs/examples/modulo-compilato.json).

**Rilevazione sullo schermo**
- Griglia sul tablet (lo stesso foglio, un tocco per casella) o tastierino sullo smartphone (numero e fondamentale nell'ordine preferito, poi la valutazione).
- All'inizio della partita, e quando serve con "Foglio", si sceglie com'è fatto il foglio: colonne, ordine dei fondamentali, righe.
- Punti ed errori dell'avversario: sulla carta, con una striscia opzionale nel modulo letta dalle foto; sullo schermo, con il tasto "Avversario" del tastierino (opzione di "Foglio"). Il tabellino li ricava sempre per differenza dal punteggio.
- Tastierino con tasti disposti per zone, rotazione al cambio di servizio e chi batte già selezionato, cambi, legenda delle valutazioni e statistiche live del set.

**Report**
- Tabellino con le definizioni di DataVolley 4 (efficienze, V-P, votazione), anche per singolo set, esportabile in PDF A4.
- Per le partite rilevate sullo schermo: cambio palla e break point (attacco su ricezione, contrattacco, punti CP e BP).
- Grafici di squadra e per atleta, storico delle partite e degli atleti, condivisione con un link.

**Analisi video**
- I tocchi inseriti sullo schermo conservano ordine e orario: "Scarica dati in DVW" crea un file DataVolley (`.dvw`) da importare in [OpenVolleyScout](https://github.com/napo/openvolleyscout), dove si associa il video e si rivedono le azioni filtrate. Chi alza è dedotto dai tocchi e si conferma.

**Dati**
- Archivio sul dispositivo, esportazione in file `.vrp`, sincronizzazione facoltativa con Google Drive, Dropbox o OneDrive ([dettagli](docs/google-drive.md)).
- Italiano e inglese; opzioni di accessibilità (colori per daltonismo, testo più grande, alto contrasto).

## Sviluppo

Business logic in TypeScript con le definizioni di DataVolley 4, verificata contro il workbook di riferimento.

- Analisi del workbook, architettura, modulo cartaceo e roadmap: [docs/volleyreportxls-analysis.md](docs/volleyreportxls-analysis.md)
- Logica di dominio: [src/domain](src/domain), tabellino: [src/report](src/report), PDF: [src/pdf](src/pdf)
- Test di equivalenza con il workbook: [src/oracle](src/oracle)
- Note di ogni versione: [docs/releases](docs/releases)
- Versioni, rilasci e build: [docs/builds.md](docs/builds.md)

```sh
npm install
npm test            # test unitari + confronto con VolleyReportXLS.xlsx (fixture JSON)
npm run typecheck
npm run dev
npm run oracle:extract   # rigenera la fixture dall'XLSX (richiede python3 + openpyxl)
npm run sample:sheet     # modulo compilato a caso (PDF + JSON atteso) per provare il riconoscimento
npm run desktop:dev      # app desktop (Tauri)
uvx reuse lint           # titolare e licenza di ogni file (REUSE)
```

`VolleyReportXLS.xlsx` serve solo come riferimento e oracle di test: l'applicazione non lo legge mai.

## Licenza e riuso

Il codice è distribuito secondo i termini della GNU Affero General Public License v3.0 o successive ([LICENSE](LICENSE)); documentazione, immagini e il foglio `VolleyReportXLS.xlsx` secondo la [CC BY 4.0](LICENSES/CC-BY-4.0.txt). I font e l'icona PayPal hanno le licenze dei loro autori. Ogni file indica titolare e licenza con un'intestazione SPDX o in [REUSE.toml](REUSE.toml), secondo lo standard [REUSE](https://reuse.software); i testi completi sono in [LICENSES/](LICENSES/).

Chi riusa il codice, anche con un agente AI, trova in [AGENTS.md](AGENTS.md) le condizioni da rispettare: verificare la compatibilità delle licenze, conservare le note di copyright, informare sugli obblighi e segnalare le incompatibilità.
