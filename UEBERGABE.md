# Übergabe an Claude Code · Stand 27.11.2026, 15:30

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

## Nächste Schritte
1. Node installieren, Schlüssel in `.env` eintragen, Seite prüfen (Knopf „Beispieldiktat laden“).
2. `spec.md` von zwei Personen gegenlesen lassen (Spickzettel Block 2).
3. **Block 4:** Knopf „Bericht erstellen“ → `POST /api/bericht` → Anthropic Messages API. System-Prompt bei jeder Anfrage frisch aus `prompt/system.md`, darin Abschnitte, Regeln und die 7 Pflichtangaben **wortgetreu** aus `spec.md`. Antwort als JSON: ein Feld je Abschnitt + `unklare_stellen` + `korrekturen_angewendet` + Hinweise auf fehlende Pflichtangaben. Schlüssel und Modell nur aus `.env`.
4. Danach Blöcke 5–8 laut `SPICKZETTEL.md`.
