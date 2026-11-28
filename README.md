# 09 · OP-Bericht-Assistent

> Prototyp für den AKKI Hackathon 2026. Nur simulierte Diktate, kein Medizinprodukt, kein Ersatz für den ärztlich geprüften OP-Bericht.

**Bereich:** OP

**Idee:** Eine sprachgesteuerte KI erstellt während oder direkt nach der OP aus Zuruf oder Diktat einen strukturierten OP-Bericht.

## Warum
OP-Berichte werden meist erst im Nachhinein aus dem Gedächtnis diktiert. Ein Live-Assistent kann Zeit sparen und die Vollständigkeit verbessern.

## Unser Ansatz (Team-Notizen zur Checkliste)

**Für wen:** Chirurginnen und Chirurgen. Berührungspunkt im OP: ein Gerät mit Mikrofon (Terminal?), Eingabe per Sprache.

### Aktion: OP-Bericht-Assistenz in zwei Momenten
| | Während der OP | Nach der OP |
|---|---|---|
| Wie | Kurze Zurufe, wie ein Notizblock | Freies, unstrukturiertes Diktat |
| Ergebnis | Stichpunkte für den Bericht (Notizblock) | OP-Bericht im UKB-Format |
| Wichtig | Wenig reden. Private Gespräche im OP gehören nicht in den Bericht (Datenschutz) | |

### Gedanken der Chirurgin / des Chirurgen
- Inhaltlich: Welcher Zugang? Antibiose? Steril? Komplexität? Probleme? Postoperative Nachbehandlung (Belastung, Mobilisation)? Ablauf
- Emotionale Situation: Stress und Zeitdruck, volle Konzentration. Nichts wiederholen müssen, Genauigkeit ist wichtig
- Unterschiedlich je nach Person, Art und Länge der OP, Assistenz und Stimmung

### Wie die KI hilft
1. Infos aus dem Gesprochenen ziehen und strukturiert in die Vorlage eintragen, wenn möglich live
2. „Beistand“ / Double-Check: auf fehlende Pflichtangaben hinweisen. Grundlage: `daten/op_bericht_bestandteile.md` (vom Medizin-Team freizugeben)
3. Unklarheiten abgleichen: in Schritt 1 nach dem Diktat, in Schritt 2 als kurze bestätigende Fragen kurz vor Ende der OP (vor dem Zunähen), sonst nicht stören

### Zwei Ausbaustufen
| | Schritt 1 (Hackathon) | Schritt 2 (danach) |
|---|---|---|
| Eingabe | Diktat nach der OP | Tonaufnahme während der OP |
| Ergebnis | Strukturierter OP-Bericht | OP-Bericht aus der Aufnahme |
| Rückfragen | Fehlende Angaben werden nach dem Diktat angezeigt | Bestätigende Fragen und Hinweise kurz vor Ende der OP |

### Ausblick
- Einbettung in das Krankenhaus-Informationssystem (KIS, MEDICO)
- Dort auch Dokumentation der Implantate mit Chargennummer
- Arztbrief-Kopf übernehmen

### Offene Punkte
- Live-Modus (Schritt 2): Hört die App dauerhaft zu oder startet sie mit einem Schlüsselwort (wie „Hey Google“)? Alternative: dauerhaft an und per Wort „aus“ stumm schalten
- Datenschutz beim dauerhaften Zuhören (Privates darf nicht im Bericht landen)
- Zugang im OP (Schritt 2): Gerät mit Mikrofon oder etwas, das im OP ohnehin schon offen ist
- Absturz oder Neustart: Zwischenstände laufend speichern, damit nichts verloren geht

## Was am Ende stehen soll
- Audio-Aufnahme oder Upload eines simulierten OP-Diktats (nach der OP)
- Transkription und Strukturierung im OP-Bericht-Format (UKB-Vorlage)
- Hinweise auf fehlende Pflichtangaben
- Editierbare Ausgabe des OP-Berichts

**Erfolgskriterium:** Aus einem simulierten Diktat entsteht ein vollständiger, strukturierter OP-Bericht.

## Dokumentation
**Vollständige Beschreibung des fertigen Prototyps:** [`DOKUMENTATION.md`](DOKUMENTATION.md). Dort stehen Start, Bedienung, Technik, Vorlagen, medizinische Regeln, Datenschutz und offene Punkte.

Kurzstart: `.env.example` als `.env` kopieren, Schlüssel und Modell eintragen, dann `node --env-file=.env server.js` und http://localhost:3000 öffnen.

## So startet ihr
1. Oben auf **Code → Download ZIP** klicken und entpacken.
2. Im entpackten Ordner ein Terminal öffnen und `claude` eingeben.
3. `SPICKZETTEL.md` öffnen und mit Block 1 beginnen.
4. Zwischenstände hochladen: siehe `GITHUB_ANLEITUNG.md`.

## Was in diesem Repo liegt
| Datei | Wofür |
|---|---|
| `SPICKZETTEL.md` | Umsetzungsplan für 8 Stunden, Block für Block |
| `CLAUDE.md`, `AGENTS.md` | Dieselben Regeln für den Coding-Agenten (Claude Code liest die erste, Codex die zweite Datei) |
| `GITHUB_ANLEITUNG.md` | Eure Arbeit auf GitHub bringen, ohne Git-Kenntnisse |
| `daten/QUELLEN.md` | Wege zur Spracherkennung und Hinweise zu den Testdaten |
| `DOKUMENTATION.md` | **Gesamtdokumentation für die Übergabe** |
| `UEBERGABE.md` | Stand der Arbeit und Entscheidungen, Übergabe an Claude Code |
| `spec.md` | Aufbau des OP-Berichts nach UKB-Vorlage (Entwurf, vom Medizin-Team freizugeben) |
| `server.js`, `public/index.html`, `public/druck.html` | Die App: Server und KI-Anfragen, Seite, Druckansicht |
| `prompt/system.md` | System-Prompt für die KI |
| `vorlagen/*.md` | 12 Muster-Berichte, z. B. distale Radiusfraktur, Hüft-TEP, OSG (Entwürfe, vom Medizin-Team freizugeben). Die KI wählt den passenden, das Diktat ändert ihn an den passenden Stellen |
| `vorlagen/nachbehandlung/*.md` | Nachbehandlungsschemata für den Ambulant-Modus (Entwürfe) |
| `werkzeuge/ao_seite_rendern.swift` | Hilfsprogramm zum Erzeugen der AO-Abbildungen (die Bilder selbst sind wegen Urheberrecht nicht im Repo) |
| `daten/op_bericht_bestandteile.md` | Pflichtbestandteile eines unfallchirurgischen OP-Berichts, zusammengefasst aus dem Buch „Operationsberichte Unfallchirurgie“ |
| `daten/diktat_01_skript.md` | Ein frei erfundenes Diktat zum Vorlesen, mit Prüffragen |
| `daten/grascco/` | 62 synthetische deutsche Arztbriefe als Fundus für Fachbegriffe und Stil |

## Stolpersteine
- Nur simulierte Diktate verwenden, keine Namen echter Personen
- Fachbegriffe werden von der Spracherkennung oft falsch geschrieben: Das Transkript bleibt sichtbar und korrigierbar
- Der Bericht enthält nur, was diktiert wurde. Lücken werden markiert, nicht gefüllt

## Für Erfahrene
- Live-Modus: Zurufe während der OP mit Zeitstempel sammeln und am Ende zum Bericht ordnen
- Spracherkennung lokal auf dem Laptop statt über einen Dienst im Netz
- Kodiervorschläge (OPS) als getrennte, klar gekennzeichnete Zusatzausgabe
