# OP-Bericht-Assistent · Dokumentation

**Stand:** 28.11.2026 · AKKI Hackathon 2026 · Klinik für Unfallchirurgie und Orthopädie, BG Klinikum Unfallkrankenhaus Berlin (UKB)

> **Prototyp – nur Testdaten. Kein Ersatz für ärztliche Beurteilung.**
> Kein Medizinprodukt. Alle Muster-Berichte, Regeln und Nachbehandlungsschemata sind Entwürfe und müssen vom Medizin-Team freigegeben werden.

Diese Datei beschreibt den fertigen Stand für die Übergabe: was die App kann, wie man sie startet und bedient, wie sie innen funktioniert, wo die medizinischen Inhalte stehen und was noch offen ist. Die Projektidee steht in `README.md`. Den Verlauf der Arbeit beschreibt `UEBERGABE.md`.

---

## Inhalt
1. [Was die App kann](#1-was-die-app-kann)
2. [Schnellstart](#2-schnellstart)
3. [Bedienung Schritt für Schritt](#3-bedienung-schritt-für-schritt)
4. [So funktioniert es innen](#4-so-funktioniert-es-innen)
5. [Muster-Berichte, AO-Regionen und Nachbehandlung](#5-muster-berichte-ao-regionen-und-nachbehandlung)
6. [Medizinische Regeln und wo sie stehen](#6-medizinische-regeln-und-wo-sie-stehen)
7. [Dateien im Projekt](#7-dateien-im-projekt)
8. [Einstellungen (.env)](#8-einstellungen-env)
9. [Datenschutz und Sicherheit](#9-datenschutz-und-sicherheit)
10. [Was nicht auf GitHub gehört](#10-was-nicht-auf-github-gehört)
11. [Grenzen und offene Punkte](#11-grenzen-und-offene-punkte)
12. [Checkliste vor dem Hochladen](#12-checkliste-vor-dem-hochladen)
13. [Verlauf der Entwicklung](#13-verlauf-der-entwicklung)

---

## 1. Was die App kann

Aus einem gesprochenen oder getippten OP-Diktat entsteht ein strukturierter OP-Bericht im Layout der UKB-Vorlage.

| Funktion | Kurz erklärt |
|---|---|
| **Diktat per Sprache** | Spracherkennung im Browser (Deutsch), auch bei längeren Diktaten und Pausen. Der Text bleibt sichtbar und kann korrigiert werden |
| **Bericht im UKB-Format** | 6 Abschnitte in fester Reihenfolge: Indikation, Diagnose, Therapie, Operationsverlauf, Weiteres Procedere, Histologie. Briefkopf mit Logo und Klinikdirektor |
| **Passende Vorlage** | Die KI erkennt aus dem Diktat, welcher der 12 Muster-Berichte passt (z. B. distale Radiusfraktur, Hüft-TEP). Das Diktat ändert die Vorlage an den passenden Stellen. Passt keiner, entsteht der Bericht nur aus dem Diktat |
| **Hinweise in Farben** | Rot = muss ergänzt werden (Rückfragen, fehlende Pflichtangaben), Orange = unklar oder widersprüchlich, Blau = wäre schön (optionale Ergänzungen) |
| **Rückfragen** | Fehlen z. B. Seite, Implantat oder Klassifikation, fragt die App gezielt nach. Die Antworten werden in den Bericht übernommen |
| **AO-Klassifikation zum Anklicken** | Ist die Klassifikation unvollständig, zeigt die App die Abbildungen aus dem AO/OTA-Kompendium 2018 für die passende Körperregion. Ein Klick trägt den Code ein |
| **Schnelle Aktualisierung** | Nach einer Ergänzung des Diktats werden nur die geänderten Abschnitte neu geschrieben und kurz grün markiert |
| **Vollständigkeits-Anzeige** | Balken: wie viele der 6 Pflichtangaben erfüllt sind |
| **Drucken / PDF** | Druckansicht im Layout der UKB-Vorlage mit Kopf- und Fußzeile und Seitenzahlen |
| **Ambulant-Modus** | Erstellt zusätzlich einen Arztbrief, eine Stationsübergabe und zeigt das passende Nachbehandlungsschema |
| **Als Vorlage speichern** | Freigegebene Berichte dienen als Stil-Beispiel für künftige Berichte (lernt den Schreibstil) |

---

## 2. Schnellstart

**Voraussetzungen**
- Node.js ab Version 20 (keine weiteren Pakete nötig, kein Build-Schritt)
- Ein API-Schlüssel für die Anthropic-API
- Für die Spracherkennung: Chrome, Edge oder Safari

**Schritte**
1. Projekt herunterladen (GitHub: **Code → Download ZIP**) und entpacken.
2. Die Datei `.env.example` kopieren und die Kopie `.env` nennen. Darin eintragen:
   ```
   ANTHROPIC_API_KEY=<euer Schlüssel>
   ANTHROPIC_MODEL=claude-sonnet-4-6
   ```
3. Im Projektordner ein Terminal öffnen und starten:
   ```bash
   node --env-file=.env server.js
   ```
4. Im Browser öffnen: http://localhost:3000
5. Optional: die AO-Abbildungen erzeugen (siehe [Abschnitt 10](#10-was-nicht-auf-github-gehört)). Ohne sie funktioniert alles, nur das AO-Fenster bleibt ohne Bild.

**Tipp:** Wird Port 3000 schon benutzt, mit anderem Port starten: `PORT=3001 node --env-file=.env server.js`

**Nach Änderungen** an `server.js` den Server mit Strg+C stoppen und neu starten. Änderungen an `prompt/system.md` und an den Vorlagen gelten sofort, weil sie bei jeder Anfrage frisch gelesen werden.

---

## 3. Bedienung Schritt für Schritt

1. **Diktieren:** Auf „🎙 Diktat starten“ klicken und sprechen, oder Text ins Feld tippen. Zum Ausprobieren: „Beispieldiktat laden“.
2. **Bericht erstellen:** Auf „Bericht erstellen“ klicken. Der erste Bericht dauert etwa 15–50 Sekunden. Die Dauer wird angezeigt.
3. **Hinweise lesen** (Kasten unter dem Diktat):
   - 🔴 **Rückfragen**: direkt im Kasten beantworten, dann „Antworten übernehmen“. Die Antworten werden als „Nachtrag …“ ans Diktat angehängt und der Bericht wird aktualisiert.
   - 🔴 **Fehlende Pflichtangaben**: im Diktat ergänzen.
   - 🟠 **Unklare Stellen**: Widersprüche oder unverständliche Stellen prüfen.
   - 🔵 **Weitere Ergänzungen (optional)**: Vorschläge, kein Muss.
4. **Klassifikation per Bild:** Bei der Rückfrage „Klassifikation“ auf „🦴 Aus AO-Abbildung wählen“ klicken. Das Fenster zeigt die Region der erkannten Vorlage. Eine bereits diktierte Gruppe (z. B. „B1“) ist orange umrandet. Ein Klick auf die passende Abbildung trägt den Code ein, z. B. „AO 11B1.2“.
5. **Weiterdiktieren:** Danach auf „Bericht aktualisieren“ klicken. Nur geänderte Abschnitte werden neu geschrieben, das dauert etwa 10–20 Sekunden. „Komplett neu erstellen“ baut den ganzen Bericht neu auf, auch die Wahl der Vorlage.
6. **Prüfen und korrigieren:** Text mit gelbem „[nicht diktiert]“ fehlt noch. Jeder Abschnitt hat einen Kopier-Knopf.
7. **Drucken / PDF:** „🖨 Drucken / als PDF“ öffnet die Druckansicht. Im Druckdialog „Als PDF sichern“ wählen. Sind noch Rückfragen offen, warnt die App vorher.
8. **Optional:**
   - „🏥 Ambulant“ für Arztbrief, Übergabe und Nachbehandlungsschema (Reiter über dem Bericht).
   - „💾 Als Vorlage speichern“, um den Bericht als Stil-Beispiel zu speichern.

---

## 4. So funktioniert es innen

```mermaid
flowchart LR
  A[Diktat im Browser] -->|POST /api/bericht| B[server.js]
  B --> C{Erster Bericht?}
  C -->|ja| D[KI-Schritt 1: Vorlage wählen]
  C -->|nein, Aktualisierung| E[Vorlage vom letzten Bericht übernehmen]
  D --> F[KI-Schritt 2: Bericht schreiben<br/>System-Prompt + passende Vorlage]
  E --> G[KI: nur geänderte Abschnitte]
  F --> H[Bericht + Hinweise als JSON]
  G --> H
  H --> I[Browser zeigt Bericht, Hinweise, Rückfragen, AO-Bild]
```

**Technik in einfachen Worten**
- **Nur zwei Programmdateien:** `server.js` (kleiner Node-Server ohne Zusatzpakete) und `public/index.html` (Seite mit HTML, CSS und JavaScript). Dazu die Druckansicht `public/druck.html`.
- **KI-Schritt 1, Vorlage wählen:** Der Server schickt das Diktat mit einer Liste der 12 Vorlagen und je einer Kurzbeschreibung an die KI (Liste `VORLAGE_BESCHREIBUNG` in `server.js`). Die KI antwortet mit genau einem Vorlagen-Namen oder „keine“. Sie wählt nur, wenn Körperregion, Verletzung und Eingriff passen. Ein Radiusköpfchen oder eine Unterarmschaftfraktur bekommt also nicht die Radius-Vorlage.
- **KI-Schritt 2, Bericht schreiben:** Der Server liest `prompt/system.md` und die gewählte Vorlage aus `vorlagen/`. Die KI antwortet in einem festen JSON-Format: ein Feld je Abschnitt plus Listen für Rückfragen, fehlende Pflichtangaben, Ergänzungen, unklare Stellen und angewendete Korrekturen.
- **Aktualisierung:** Der Browser schickt den bisherigen Bericht und das bisherige Diktat mit. Die KI liefert nur die geänderten Abschnitte, der Server setzt sie ein. Die Vorlage bleibt dieselbe, das spart den ersten Schritt.
- **Zwischenspeicher:** Der lange System-Prompt wird bei der KI zwischengespeichert (Prompt-Caching). Ab der zweiten Anfrage geht es dadurch schneller.
- **Denk-Stufe:** Standard ist „high“ (gründlich). Mit „medium“ war es schneller, aber ungenauer bei den Pflichtangaben. Deshalb hat das Team „gründlich“ gewählt.
- **Ambulant-Modus:** Hier wird immer der ganze Bericht neu erstellt, zusammen mit Arztbrief und Stationsübergabe. Das Nachbehandlungsschema liest der Server aus `vorlagen/nachbehandlung/`.
- **AO-Fenster:** Die Zuordnung Vorlage → AO-Region und die Klickflächen stehen in `index.html` (`AO_REGIONEN`, `AO_RADIUS`, `AO_SEITEN`). Die Flächen wurden automatisch aus dem Kompendium-PDF ausgelesen.

**Schnittstellen des Servers**

| Weg | Wofür |
|---|---|
| `GET /` und Dateien aus `public/` | Seite, Druckansicht, Logo, AO-Bilder |
| `GET /api/beispieldiktat` | Liest das Beispieldiktat aus `daten/diktat_01_skript.md` |
| `POST /api/bericht` | Erstellt oder aktualisiert den Bericht. Daten: `{ transkript, vorher?, ambulant? }` |
| `POST /api/bericht/speichern` | Speichert Operationsverlauf und Weiteres Procedere als Stil-Beispiel in `daten/arzt_stile/berichte.jsonl` |

---

## 5. Muster-Berichte, AO-Regionen und Nachbehandlung

Alle Muster-Berichte sind **Entwürfe** und vom Medizin-Team freizugeben.

| Vorlage (Name in der App) | Datei in `vorlagen/` | AO-Bild im Fenster | Nachbehandlungsschema (Ambulant) |
|---|---|---|---|
| distale Radiusfraktur | `distale_radiusfraktur.md` | 2R3 (Typ A, B, C) | `distaler_radius.md` |
| proximale Humerusfraktur | `proximale_humerusfraktur.md` | 11 | `proximale_humerusfraktur.md` |
| distaler Humerus | `distaler_humerus.md` | 13 | `humerusschaft.md` ⚠️ prüfen |
| Arthrolyse Ellenbogen | `ellenbogen_arthrolyse.md` | – (keine Fraktur) | `ellenbogen_einfach.md` |
| Schenkelhalsfraktur/Duokopf | `schenkelhalsfraktur_duokopf.md` | 31B | `huefte.md` |
| Hüft-TEP | `hueft_tep.md` | – | `huefte.md` |
| Knie-TEP | `knie_tep.md` | – | – |
| Tibiakopffraktur | `tibiakopf_fraktur.md` | 41 | `tibiakopf_einfach.md` |
| OSG-Fraktur komplex | `osg_fraktur_komplex.md` | 44 | `osg_komplex.md` |
| OSG Fixateur | `osg_fixateur.md` | 44 | – |
| OSG-Fraktur Weber B | `osg_fraktur_weber_b.md` | 44 | `osg_weber_b_einfach.md` |
| Wirbelsäule dorsal | `wirbelsaeule_dorsal.md` | – (nicht im AO/OTA-Kompendium) | – |

**AO-Seiten aus dem Kompendium 2018** (J Orthop Trauma 32(1) Suppl.):

| Region | Seiten im PDF | Reiter im Fenster |
|---|---|---|
| 2R3 distaler Radius | 32, 34, 35 | Typ A · Typ B · Typ C |
| 11 proximaler Humerus | 15–17 | A1·A2·A3 · B1·C1 · C3 |
| 13 distaler Humerus | 21–23 | A1·A2·A3 · B1·B2·B3 · C1·C2·C3 |
| 31B Schenkelhals | 38 | B1·B2·B3 |
| 41 proximale Tibia | 53–55 | A1·A2·A3 · B1·B2·B3 · C1·C2·C3 |
| 44 Sprunggelenk, malleolär | 68–72 | A1 · A2·A3 · B1·B2 · B3·C1 · C2·C3 |

**Weitere Vorlage hinzufügen**
1. Neue Datei in `vorlagen/` anlegen, im Aufbau wie die vorhandenen: Platzhalter-Tabelle, Abschnitte mit Überschriften `## Indikation` usw. Platzhalter, die abgefragt werden sollen, mit **(Rückfrage)** kennzeichnen.
2. In `server.js` eintragen:
   - in `VORLAGE_MAPPING` (Name → Datei),
   - in `VORLAGE_BESCHREIBUNG` (ein Satz, wann sie passt),
   - optional in `NACHBEHANDLUNG_MAPPING`,
   - neue Rückfrage-Namen in `RUECKFRAGEN`.
3. In `prompt/system.md` die Liste „Verfügbare Muster-Berichte“ ergänzen.
4. Optional in `public/index.html` bei `AO_REGIONEN` die AO-Region zuordnen.
5. Server neu starten und mit einem erfundenen Diktat testen.

---

## 6. Medizinische Regeln und wo sie stehen

**Grundsatz (aus `CLAUDE.md`):** Medizinische Inhalte (Systemprompt, Pflichtangaben, Regeln, Vorlagen) werden nur auf ausdrückliche Anweisung des Teams geändert.

| Was | Wo |
|---|---|
| Aufbau des Berichts, Regeln, Pflichtangaben (maßgeblich) | `spec.md` |
| System-Prompt für die KI | `prompt/system.md`. Abschnitte 1–4 wortgetreu aus `spec.md`, Abschnitt 5 seit 28.11.2026 für alle Vorlagen erweitert |
| Pflichtangaben als feste Liste | `server.js`, `PFLICHTANGABEN` (wortgleich mit spec.md) |
| Erlaubte Rückfragen | `server.js`, `RUECKFRAGEN` |
| Muster-Berichte | `vorlagen/*.md` |
| Nachbehandlungsschemata | `vorlagen/nachbehandlung/*.md` |
| Pflichtbestandteile laut Fachbuch (Hintergrund) | `daten/op_bericht_bestandteile.md` |

**Entscheidungen des Teams (mit Datum)**
- **Kopf-Felder** (Patient, Team, OP-Saal, Narkose, Daten, Blutsperre) kommen aus MEDICO. Sie werden nicht diktiert und nie als fehlend gemeldet. Im Prototyp steht dort „[aus MEDICO]“.
- **Briefkopf:** Logo und Klinikdirektor (Univ.-Prof. Dr. med. Georg Osterhoff, Telefon und Fax) stehen auf jedem Bericht.
- **Nur was diktiert wurde.** Fehlendes → „[nicht diktiert]“. „Korrektur: …“ ersetzt die vorherige Angabe.
- **6 Pflichtangaben** (27.11.2026):
  1. Aufklärung über Therapiealternativen
  2. Fraktur intraoperativ beschrieben
  3. Wichtige Strukturen dargestellt und geschont
  4. Bildwandler: Stellung und Implantatlage
  5. Antibiotikum
  6. Konkrete Nachbehandlung statt „nach Schema“

  Die Blutsperre ist keine Pflichtangabe, sie kommt aus MEDICO.
- **Muster-Berichte** (27.11., erweitert 28.11.2026):
  - Die Vorlage ist die Grundlage, das Diktat ändert sie an den passenden Stellen und gewinnt bei Widersprüchen.
  - Vorlagentext ohne Diktat bleibt unmarkiert stehen.
  - Platzhalter ohne Diktat werden entfernt, mit **(Rückfrage)** markierte werden abgefragt.
- **Klassifikation** (27.11., erweitert 28.11.2026):
  - Sie zählt nur, wenn die AO/OTA-Klassifikation 2018 bis zur Untergruppe vollständig ist, z. B. 2R3C2.1, 11B1.2, 44B3.2. Gibt es keine Untergruppe, genügt die Gruppe.
  - Unvollständig („C2“) oder nur eine andere Einteilung (Garden, Neer, Schatzker, Weber) → Rückfrage.
  - Andere Einteilungen bleiben zusätzlich im Bericht.
- **Nur distale Radiusfraktur:**
  - Ohne diktierten Zugang gilt der modifizierte Henry-Zugang.
  - Wird eine Schiene diktiert, entfällt die funktionell lastfreie Nachbehandlung.
- **Geschlecht:** Geht es aus dem Diktat hervor („Patientin“), wird der ganze Bericht in der weiblichen Form geschrieben.
- **Pflichtangaben** beziehen sich auf den fertigen Bericht, also Vorlage und Diktat zusammen.

---

## 7. Dateien im Projekt

| Datei / Ordner | Inhalt | Auf GitHub? |
|---|---|---|
| `server.js` | Server, KI-Anfragen, Vorlagenwahl, Zusammenführen der Änderungen | ✅ ja |
| `public/index.html` | Die App-Seite (Diktat, Hinweise, Bericht, AO-Fenster) | ✅ ja |
| `public/druck.html` | Druckansicht im Layout der UKB-Vorlage | ✅ ja |
| `public/druck/logo-klein.svg`, `fuss.svg` | Kopf- und Fußzeile für den Druck | ✅ ja (Logo-Rechte klären) |
| `public/logo.png`, `logo.jpg` | UKB-Logo | ✅ ja (Logo-Rechte klären) |
| `public/ao/*.png` | AO-Abbildungen aus dem Kompendium | ❌ nein (Urheberrecht) |
| `prompt/system.md` | System-Prompt | ✅ ja |
| `spec.md` | Fachliche Vorgaben (maßgeblich) | ✅ ja |
| `vorlagen/*.md`, `vorlagen/nachbehandlung/*.md` | Muster-Berichte und Nachbehandlungsschemata (Entwürfe) | ✅ ja |
| `vorlagen/*.pdf`, `*.docx` | Original-Vorlagen des Teams | ❌ nein |
| `daten/diktat_01_skript.md`, `daten/grascco/`, `daten/op_bericht_bestandteile.md`, `daten/QUELLEN.md` | Testdaten und Hintergrund | ✅ ja |
| `daten/arzt_stile/berichte.jsonl` | Gespeicherte Stil-Beispiele (entsteht beim Speichern) | ❌ nein |
| `werkzeuge/ao_seite_rendern.swift` | Hilfsprogramm (macOS) zum Erzeugen der AO-Bilder | ✅ ja |
| `.env` | API-Schlüssel | ❌ niemals |
| `.env.example` | Muster für `.env` ohne Schlüssel | ✅ ja |
| `README.md`, `DOKUMENTATION.md`, `UEBERGABE.md`, `SPICKZETTEL.md`, `GITHUB_ANLEITUNG.md` | Dokumentation | ✅ ja |
| `CLAUDE.md`, `AGENTS.md` | Regeln für Coding-Agenten | ✅ ja |
| `_sicherung/` | Lokale Sicherungen vor größeren Änderungen | ❌ nein |

---

## 8. Einstellungen (.env)

| Eintrag | Pflicht | Bedeutung |
|---|---|---|
| `ANTHROPIC_API_KEY` | ja | API-Schlüssel. Wird nur im Server verwendet |
| `ANTHROPIC_MODEL` | ja | Modellname, derzeit `claude-sonnet-4-6` |
| `ANTHROPIC_EFFORT_VOLL` | nein | Denk-Stufe beim ersten Bericht: `high` (Standard) oder `medium` (schneller, ungenauer) |
| `ANTHROPIC_EFFORT_UPDATE` | nein | Denk-Stufe bei Aktualisierungen, Standard `high` |
| `PORT` | nein | Port des Servers, Standard 3000 |

Der Schritt „Vorlage wählen“ nutzt immer die Denk-Stufe `low`, weil er nur eine einfache Auswahl trifft.

---

## 9. Datenschutz und Sicherheit

- **Nur Testdaten:** keine echten Patientendaten, keine Namen echter Personen diktieren.
- **Schlüssel:** steht nur in `.env` und wird nur im Server verwendet, nie im Browser und nie im Log. `.env` steht in `.gitignore`.
- **Keine Inhalte im Log:** Der Server schreibt bei Fehlern nur den Statuscode ins Terminal, nie Diktat oder Bericht.
- **Nicht gespeichert:** Diktate und Berichte bleiben nur im geöffneten Browser-Fenster. Ausnahme: „💾 Als Vorlage speichern“ schreibt bewusst Operationsverlauf und Weiteres Procedere in `daten/arzt_stile/berichte.jsonl`. Diese Datei darf nur synthetische Berichte enthalten und gehört nicht auf GitHub.
- **Spracherkennung:** Je nach Browser geht der Ton an einen Dienst im Netz (Google bei Chrome, Apple bei Safari). Für den echten Einsatz wäre eine lokale Erkennung nötig, z. B. Whisper (siehe `daten/QUELLEN.md`).
- **KI-Dienst:** Diktattexte gehen an die Anthropic-API. Für echte Daten wären Datenschutzprüfung und Vertrag nötig.

---

## 10. Was nicht auf GitHub gehört

| Was | Warum |
|---|---|
| `.env` | Enthält den API-Schlüssel |
| AO/OTA-Kompendium (PDF) und `public/ao/*.png` | Urheberrecht © AO Foundation / OTA |
| Word-Vorlagen (`*.docx`), PDFs in `vorlagen/` und das Fachbuch | Urheberrecht bzw. interne Vorlagen |
| `daten/arzt_stile/berichte.jsonl` | Gespeicherte Berichte |
| `_sicherung/`, `.claude/`, `.DS_Store` | Lokale Dateien |

**AO-Bilder nach dem Herunterladen selbst erzeugen** (macOS, wer das Kompendium besitzt):
- Die Klickflächen stehen in `index.html`, nur die Bilder fehlen.
- Jede Seite wird 904 px breit gerendert (Skala 1,5 bei der Ausgabe „AOOTA_Classification_2018_Compendium 4.pdf“, Seitenbreite 602,7 pt) und unten auf die Höhe `h` aus `AO_SEITEN` zugeschnitten.

```bash
swift werkzeuge/ao_seite_rendern.swift "AOOTA_Classification_2018_Compendium.pdf" 15 1023 public/ao/11_s15.png
```

| Datei | Seite | Höhe | | Datei | Seite | Höhe |
|---|---|---|---|---|---|---|
| `11_s15.png` | 15 | 1023 | | `41_s53.png` | 53 | 1029 |
| `11_s16.png` | 16 | 895 | | `41_s54.png` | 54 | 1085 |
| `11_s17.png` | 17 | 434 | | `41_s55.png` | 55 | 985 |
| `13_s21.png` | 21 | 985 | | `44_s68.png` | 68 | 1074 |
| `13_s22.png` | 22 | 1074 | | `44_s69.png` | 69 | 687 |
| `13_s23.png` | 23 | 1044 | | `44_s70.png` | 70 | 806 |
| `31B_s38.png` | 38 | 993 | | `44_s71.png` | 71 | 985 |
| | | | | `44_s72.png` | 72 | 747 |

Die drei Radius-Bilder (`2R3A.png`, `2R3B.png`, `2R3C.png`, Seiten 32, 34, 35) sind ganze Seiten. Das Seitenverhältnis muss stimmen, die Größe ist egal (getestet mit 850 × 1100 und 904 × 1201).

---

## 11. Grenzen und offene Punkte

**Medizinisch freizugeben**
- Alle Muster-Berichte in `vorlagen/`, alle Nachbehandlungsschemata und `spec.md` (Status: Entwurf).
- Die Kurzbeschreibungen der Vorlagen in `server.js` (`VORLAGE_BESCHREIBUNG`). Sie steuern, welche Vorlage die KI wählt.
- **Schenkelhals:** Die Vorlage nennt „z. B. Garden IV“ als Beispiel für die Klassifikation. Deshalb gilt „Garden IV“ dort noch als vollständige Klassifikation, und die App fragt nicht nach dem AO-Code. Das widerspricht der Regel vom 28.11.2026. Zum Lösen das Beispiel in der Vorlage durch einen AO-Code ersetzen, z. B. „AO 31B1.3, Garden IV“.
- **Distaler Humerus:** Im Ambulant-Modus wird das Schema „Humerusschaft“ verwendet. Bitte prüfen, ob „ellenbogengelenknahe Fraktur“ besser passt.
- Ein Nachbehandlungsschema fehlt für Knie-TEP, OSG Fixateur und Wirbelsäule.

**Technisch**
- Die Vorlagenwahl ist bei 6 erfundenen Testdiktaten richtig gewesen (u. a. Unterarmschaft und Radiusköpfchen → „keine“). Breitere Tests mit mehr Diktaten fehlen noch.
- Die Vorlage wird nur beim ersten Bericht gewählt. Wechselt das Diktat später die Region, „Komplett neu erstellen“ klicken.
- Die AO-Regionen fehlen für Frakturen ohne Vorlage (z. B. Unterarmschaft, Calcaneus, Clavicula).
- Die Spracherkennung läuft nur in manchen Browsern, nicht in Firefox.
- Stil-Datenbank: eine gemeinsame Datei für alle. Pro Ärztin oder Arzt getrennt erst mit Anmeldung (z. B. über MEDICO).
- Kein Live-Modus während der OP (Schritt 2 laut README).
- Keine Anbindung an MEDICO. Kopf-Felder sind Platzhalter.

**Rechtlich**
- Nutzungsrechte für UKB-Logo und Fußzeile in einem öffentlichen Repository klären.

---

## 12. Checkliste vor dem Hochladen

- [x] **`.gitignore` geprüft (28.11.2026):** Kerndateien werden hochgeladen, `daten/arzt_stile/` ist ausgeschlossen.
- [ ] Prüfen, dass `.env`, `*.pdf`, `*.docx`, `public/ao/` und `_sicherung/` in `.gitignore` stehen.
- [ ] App einmal starten und mit dem Beispieldiktat testen.
- [ ] Nach dem Hochladen auf GitHub nachsehen: Es darf keine `.env`, keine PDF und keine AO-Bilder geben.
- [ ] Hinweis „Prototyp – nur Testdaten. Kein Ersatz für ärztliche Beurteilung.“ ist in der App sichtbar.

Anleitung zum Hochladen ohne Git-Kenntnisse: `GITHUB_ANLEITUNG.md`.

---

## 13. Verlauf der Entwicklung

| Datum | Was |
|---|---|
| 27.11.2026 | Grundgerüst (Server, Seite), Node-Installation, `spec.md` und Pflichtangaben |
| 27.11.2026 | KI erstellt den Bericht im UKB-Format, Briefkopf mit Logo und Klinikdirektor |
| 27.11.2026 | Diktat per Spracherkennung, Schutz vor verlorenem Text bei Pausen |
| 27.11.2026 | Muster-Bericht distale Radiusfraktur aus zwei Team-Berichten. Rückfragen zu Seite, Implantat, Klassifikation. Henry-Zugang als Standard, Schiene ersetzt die funktionelle Nachbehandlung |
| 27.11.2026 | Blutsperre aus MEDICO. Hinweise farbig (muss / unklar / optional) in eigenem Kasten. Schnelle Aktualisierung nur geänderter Abschnitte |
| 27.11.2026 | AO-Abbildung zum Anklicken (distaler Radius). Druckansicht im Layout der UKB-Vorlage. Erstes Hochladen auf GitHub |
| 28.11.2026 | Team: 11 weitere Muster-Berichte, Nachbehandlungsschemata, Ambulant-Modus, Stil-Datenbank, Geschlechterregel, neues Logo, Vollständigkeits-Anzeige |
| 28.11.2026 | Vorlagenwahl durch die KI statt Wortliste. AO-Fenster für 6 Regionen (2R3, 11, 13, 31B, 41, 44). Klassifikations-Regel für alle Regionen. Diese Dokumentation |
