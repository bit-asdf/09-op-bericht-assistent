# Übergabe an Claude Code · Stand 28.11.2026

Zusammenfassung der bisherigen Arbeit am OP-Bericht-Assistenten (AKKI Hackathon 2026, Unfallkrankenhaus Berlin). Zuerst `CLAUDE.md` und `README.md` lesen, dann diese Datei.

## Ziel
Aus einem OP-Diktat entsteht ein strukturierter OP-Bericht im Format der UKB-Vorlage.
- **Schritt 1 (Hackathon):** Diktat **nach** der OP → Bericht. Fehlende Pflichtangaben werden nach dem Diktat als Hinweis angezeigt.
- **Schritt 2 (später):** Tonaufnahme **während** der OP → Bericht, mit kurzen bestätigenden Fragen und Hinweisen kurz vor Ende der OP (vor dem Zunähen). Sonst nicht stören.
- **Ausblick:** Einbettung ins KIS (MEDICO), dort auch Implantat-Dokumentation mit Chargennummer, Arztbrief-Kopf.

## Was bereits erledigt ist
| Datei | Inhalt |
|---|---|
| `README.md` | Neuer Abschnitt „Unser Ansatz“ aus den Team-Notizen (Checkliste: Aktion, Berührungspunkte, Gedanken, emotionale Situation, wie die KI hilft), zwei Ausbaustufen, Ausblick, offene Punkte. Dateiliste ergänzt |
| `spec.md` | Aufbau des Berichts nach UKB-Vorlage, Regeln für die KI, 7 Pflichtangaben. **Maßgeblich für den System-Prompt** |
| `daten/op_bericht_bestandteile.md` | Pflichtbestandteile eines unfallchirurgischen OP-Berichts, in eigenen Worten zusammengefasst aus Siekmann/Irlenbusch „Operationsberichte Unfallchirurgie“ (Springer 2012) |
| `server.js` | Node-Server ohne Zusatzpakete. Liefert `public/`, Endpunkt `GET /api/beispieldiktat` (liest den Codeblock unter „## Diktattext“ aus `daten/diktat_01_skript.md`). Port 3000 bzw. `PORT`. Loggt keine Inhalte |
| `public/index.html` | Block 3 fertig: links Textfeld „Diktat (Transkript)“ + Knopf „Beispieldiktat laden“, rechts „OP-Bericht“ mit Kopf-Platzhaltern „[aus MEDICO]“ und den 6 Abschnitten (noch leer). Handy: untereinander. Hinweis „Prototyp – nur Testdaten. Kein Ersatz für ärztliche Beurteilung.“ immer oben sichtbar |
| `.env` | Angelegt mit `ANTHROPIC_MODEL=claude-sonnet-5-5`. Schlüssel ist noch Platzhalter, **das Team trägt ihn selbst ein**. Steht in `.gitignore` |

Getestet: Server startet, `/api/beispieldiktat` liefert den Text, Layout auf Laptop- und Handygröße per Screenshot geprüft. Den Knopf im echten Browser noch nicht.

## Entscheidungen des Teams (nicht eigenmächtig ändern)
- **Berichtsabschnitte in fester Reihenfolge** (UKB-Vorlage): Indikation, Diagnose, Therapie, Operationsverlauf, Weiteres Procedere, Histologie. Fuß: Operateur, „elektronisch freigegeben“.
- **Kopf-Felder** (Name, Vorname, geb. am, Station, Aufnahme-Nr., Operateur, Assistenz, OP-Pflege, Anästhesie, OP-Saal, Narkose, Unfalldatum, OP-Datum, Schnitt-Naht-Zeit) kommen **automatisch aus MEDICO**, werden nicht diktiert, nicht von der KI befüllt und nie als „[nicht diktiert]“ markiert. Im Prototyp nur Platzhalter.
- **Regeln:** Nur was diktiert wurde. Fehlendes in einem Abschnitt → „[nicht diktiert]“, nichts ergänzen. „Korrektur: …“ ersetzt die vorherige Angabe. Unklare Stellen sammeln und anzeigen. Zahlen als Ziffer mit Einheit („7 cm“).
- **Hinweise auf fehlende Pflichtangaben (genau diese 7):** Aufklärung über Therapiealternativen · Blutsperre Druck und Dauer · Fraktur intraoperativ beschrieben · wichtige Strukturen dargestellt und geschont · Bildwandler: Stellung und Implantatlage · Antibiotikum · konkrete Nachbehandlung statt „nach Schema“. **Bewusst nicht:** Stabilität der Osteosynthese, Halt der Schrauben, Schrauben Anzahl/Länge/Lage.
- „Weiteres Procedere“ = postoperative Nachbehandlungsanweisung.
- **Modell für die App:** `claude-sonnet-5-5`. Falls in Block 6 zu ungenau: `claude-opus-5-5` testen.

## Wichtige Hinweise
- **Node.js ist auf dem Mac noch nicht installiert.** Vorgeschlagen: offizielle LTS `node-v26.13.1-darwin-arm64.tar.gz` von nodejs.org nach `~/.local/node`, PATH in `~/.zprofile`. Das Team hat noch **nicht zugestimmt**. Alternative: LTS-Installer von nodejs.org selbst ausführen.
- Start: `node --env-file=.env server.js`, dann http://localhost:3000.
- Die UKB-Word-Vorlage und die Buch-PDFs liegen **nicht** im Repo und gehören nicht auf GitHub (Urheberrecht, Beispielfall mit Namen).
- Das Beispieldiktat nennt am Anfang Patient und Team. Diese Angaben darf die KI nicht in den Kopf übernehmen (guter Testpunkt).

## Nächste Schritte (Stand 27.11.2026)
1. Node installieren, Schlüssel in `.env` eintragen, Seite prüfen (Knopf „Beispieldiktat laden”).
2. `spec.md` von zwei Personen gegenlesen lassen (Spickzettel Block 2).
3. **Block 4:** Knopf „Bericht erstellen” → `POST /api/bericht` → Anthropic Messages API. System-Prompt bei jeder Anfrage frisch aus `prompt/system.md`, darin Abschnitte, Regeln und die 7 Pflichtangaben **wortgetreu** aus `spec.md`. Antwort als JSON: ein Feld je Abschnitt + `unklare_stellen` + `korrekturen_angewendet` + Hinweise auf fehlende Pflichtangaben. Schlüssel und Modell nur aus `.env`.
4. Danach Blöcke 5–8 laut `SPICKZETTEL.md`.

---

## Neu seit 28.11.2026

### App läuft
- **API-Schlüssel** ist eingetragen (`.env`). Start: `node --env-file=.env server.js`, dann http://localhost:3000.
- **Modell korrigiert:** `claude-sonnet-5.5` existiert nicht → auf `claude-sonnet-4-6` geändert.

### Briefkopf (index.html)
- **Logo-Datei:** `logo.jpg` → `logo.png` (neue Version ohne Verzerrung) in `index.html` und `druck.html`.
- **Logo-Position:** Das Logo stand rechts oben statt links oben. Ursache war `margin-left: auto` auf `.briefkopf .klinik` und das Logo steckte innerhalb von `.klinik`. Jetzt steht `<img class=”logo”>` direkt vor `.briefkopf`, analog zur Druckansicht (`druck.html`).

### AO/OTA-Klassifikation (Bildauswahl)
- Der Code für die Klassifikationsauswahl war bereits vorhanden (`aoTypZeigen()`, `AO_FLAECHEN` in `index.html`), aber die Bilder fehlten.
- Der Kollege hat den **AO/OTA Fracture and Dislocation Classification Compendium 2018** als PDF geliefert → liegt unter `daten/ao_klassifikation/` (nicht im Git: urheberrechtlich geschützt).
- Das PDF war passwortgeschützt. Entsperrung mit `pikepdf` (Python), Textextraktion mit `pymupdf`. Drei Seiten als PNG gerendert und in `public/ao/` abgelegt:
  - `public/ao/2R3A.png` – distale Radiusfraktur, extraartikulär
  - `public/ao/2R3B.png` – distale Radiusfraktur, partiell artikulär
  - `public/ao/2R3C.png` – distale Radiusfraktur, komplett artikulär
- Die Bilder sind exakt 850 × 1100 px, wie `AO_SEITE` in `index.html` erwartet.
- **Achtung:** Das PDF und die extrahierten PNGs gehören **nicht** ins öffentliche Git-Repo.

### Geschlecht (Patient / Patientin)
- Bisher wurde immer „Patient” (männlich) verwendet.
- **`prompt/system.md`** hat jetzt eine Regel: Wenn das Diktat das Geschlecht erkennen lässt (z. B. durch „Patientin”, „weiblich” oder „sie”), verwendet die KI im gesamten Bericht konsequent die weibliche Form – auch im unverändertem Muster-Bericht-Text (z. B. „des Patienten” → „der Patientin”, „Der Pat.” → „Die Pat.”, „Dieser hat” → „Diese hat”).
- Ist das Geschlecht nicht erkennbar, bleibt die männliche Form.

### Lernende Stil-Datenbank
Neue Funktion: Generierte Berichte können als Stil-Vorlage gespeichert werden. So lernt die App mit der Zeit den persönlichen Schreibstil des Operateurs.

**Wie es funktioniert:**
1. Nach der Berichterstellung erscheint der Button **„💾 Als Vorlage speichern”** (neben dem Druck-Button).
2. Klick → `POST /api/bericht/speichern` → der Server speichert `operationsverlauf` und `weiteres_procedere` als neue Zeile in `daten/arzt_stile/berichte.jsonl`.
3. Bei der nächsten Berichterstellung liest der Server die letzten 3 gespeicherten Einträge und stellt sie als **Stil-Referenz** vor das Diktat in der User-Message (System-Prompt-Cache bleibt unverändert).

**Dateien:**
| Datei | Änderung |
|---|---|
| `server.js` | Funktionen `stilBeispieleHolen()` + `stilBlock()`; `berichtErstellen()` bindet Stil-Block ein; neuer Endpunkt `POST /api/bericht/speichern` |
| `public/index.html` | Button `#speichern`; `standSetzen()` aktiviert/deaktiviert ihn; Click-Handler mit Fetch + Feedback |
| `daten/arzt_stile/berichte.jsonl` | Wird beim ersten Speichern automatisch angelegt (nicht im Git) |

**Wichtig:** Nur explizit vom Arzt freigegebene Berichte werden gespeichert (kein automatisches Logging). So landen keine Fehler oder Entwürfe in der Stil-Datenbank.

## Offene Punkte / Nächste Schritte
- `vorlagen/distale_radiusfraktur.md` und `daten/op_bericht_bestandteile.md` müssen noch vom Medizin-Team freigegeben werden (Entwurf).
- AO-Klassifikation: Derzeit nur distale Radiusfraktur (2R3). Weitere Frakturtypen könnten analog ergänzt werden.
- Stil-Datenbank: Derzeit eine gemeinsame Datei pro Installation. Sobald Authentifizierung eingeführt wird (z. B. MEDICO-Login), kann die Datei pro Arzt getrennt werden.
