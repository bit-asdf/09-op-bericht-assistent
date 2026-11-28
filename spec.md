# spec.md · Aufbau des OP-Berichts

**Status:** Entwurf. Regeln (Abschnitt 3), Pflichtangaben (Abschnitt 4) und Muster-Bericht-Regeln (Abschnitt 5) am 27.11.2026 vom Team festgelegt. Gesamter Aufbau noch von zwei Personen gegenzulesen (Spickzettel Block 2).

**Grundlage:**
- Aufbau: OP-Bericht-Vorlage des BG Klinikums Unfallkrankenhaus Berlin (Klinik für Unfallchirurgie und Orthopädie). Übernommen wurden nur die Felder und Abschnitte, keine Inhalte aus dem Beispielbericht.
- Inhalte je Abschnitt: `daten/op_bericht_bestandteile.md` (Buch „Operationsberichte Unfallchirurgie“)

## 1. Kopf

Alle Kopf-Felder kommen automatisch aus dem KIS (MEDICO) und werden **nicht diktiert**. Die KI füllt sie nicht aus. Im Prototyp stehen dort nur erfundene Platzhalter, **nie echte Daten**.

| Feld | Woher |
|---|---|
| Name, Vorname, geb. am, Station, Aufnahme-Nr. | MEDICO |
| Operateur, Assistenz, OP-Schwester/-Pfleger, Anästhesie | MEDICO |
| OP-Saal, Narkose (z. B. Intubation, Zugänge, Katheter) | MEDICO |
| Unfalldatum, OP-Datum, Schnitt-Naht-Zeit | MEDICO |
| Blutsperre (Druck, Dauer) | MEDICO (Team, 27.11.2026) |
| Datum (Erstellung) | automatisch |

## 2. Abschnitte in fester Reihenfolge

| Nr. | Abschnitt (wie UKB-Vorlage) | Was laut Buch hineingehört (Vorschlag, prüfen) |
|---|---|---|
| 1 | **Indikation** | Unfallhergang, Lokalbefund, Vorerkrankungen/Voroperationen, relevante Medikamente und Allergien, Aufklärung erfolgt, besprochene Alternativen, Einwilligung |
| 2 | **Diagnose** | Beschreibend: Weichteilzustand, Knochensituation, Seite, Klassifikation |
| 3 | **Therapie** | Kurzbezeichnung des Eingriffs: Reposition offen/geschlossen, Implantate mit Art, Größe und Hersteller, Drainage, Probenentnahme |
| 4 | **Operationsverlauf** | Lagerung, Team-Time-out, Antibiose, Blutsperre (Druck, Dauer), Zugang, Befund am Situs, Schritte, Schutz wichtiger Strukturen, Reposition und Implantatlage im Bildwandler, Stabilität, Besonderheiten/Komplikationen, Verschluss, Verband |
| 5 | **Weiteres Procedere** | Belastung und Bewegungsgrenzen, Ruhigstellung, Röntgenkontrollen, Thromboseprophylaxe und Schmerztherapie, ausstehende Befunde, weitere Maßnahmen |
| 6 | **Histologie** | Ob und was eingeschickt wurde |

**Fuß:** Operateur, Hinweis „elektronisch freigegeben“.

## 3. Regeln für die KI
- Es kommt nur in den Bericht, was diktiert wurde.
- Fehlt etwas in einem Abschnitt, steht dort „[nicht diktiert]“. Nichts wird ergänzt oder geraten.
- Korrekturen im Diktat („Korrektur: …“) ersetzen die vorherige Angabe.
- Unklare Stellen werden gesammelt und nach dem Bericht angezeigt.
- Kopf-Felder werden nicht aus dem Diktat befüllt und nie als „[nicht diktiert]“ markiert.
- Zahlen mit Ziffern und Einheit schreiben, z. B. „7 cm“.

## 4. Hinweise auf fehlende Pflichtangaben
Festgelegt vom Team am 27.11.2026. Fehlt einer dieser Punkte im Diktat, zeigt die App einen Hinweis:
1. Aufklärung über Therapiealternativen
2. Fraktur intraoperativ beschrieben
3. Wichtige Strukturen dargestellt und geschont (z. B. Nerv)
4. Bildwandler: Stellung und Implantatlage beschrieben
5. Antibiotikum
6. Konkrete Nachbehandlung statt „nach Schema“

Die Blutsperre (Druck und Dauer) ist kein Pflichthinweis mehr. Sie wird aus MEDICO übernommen (Abschnitt 1, Team, 27.11.2026).


## 5. Muster-Bericht bei distaler Radiusfraktur
Festgelegt vom Team am 27.11.2026. Der Muster-Bericht steht in `vorlagen/distale_radiusfraktur.md` (Entwurf aus zwei Berichten des Teams, vom Medizin-Team freizugeben).

Betrifft das Diktat eine distale Radiusfraktur, gilt abweichend von Abschnitt 3:
- Der Muster-Bericht ist die Grundlage des Berichts. Das Diktat ändert den Muster-Bericht an den entsprechenden Stellen.
- Text aus dem Muster-Bericht, zu dem im Diktat nichts gesagt wird, bleibt unverändert und unmarkiert im Bericht.
- Widerspricht das Diktat dem Muster-Bericht, gilt das Diktat.
- Platzhalter im Muster-Bericht werden mit den diktierten Angaben gefüllt. Sagt das Diktat nichts dazu, wird der Platzhalter entfernt.
- Seite, Implantat und Klassifikation werden abgefragt, wenn sie nicht diktiert sind. Bis zur Antwort steht an der Stelle „[nicht diktiert]“.
- Klassifikation: Sie gilt nur als diktiert, wenn sie vollständig ist, also nach AO/OTA 2018 bis zur Untergruppe (z. B. 2R3C2.1; bei 2R3A1 gibt es keine Untergruppe). Wird sie unvollständig diktiert (z. B. nur „B3“ oder „C2“), wird sie abgefragt. Zur Antwort zeigt die App die Abbildung aus dem AO/OTA-Kompendium 2018 zum Anklicken (Team, 27.11.2026).
- Erweiterung (Team, 28.11.2026): Diese Klassifikations-Regel gilt für alle Muster-Berichte mit Platzhalter {Klassifikation} (z. B. 11B1.2, 13C3.1, 31B2.3, 41B3.1, 44B3.2). Nur eine andere Einteilung (z. B. Garden, Neer, Schatzker, Weber) reicht nicht, sie bleibt aber zusätzlich im Bericht. Die App zeigt die AO-Abbildung der jeweiligen Region.
- Operationszugang: Wird kein Zugang diktiert, wird der modifizierte Henry-Zugang vorausgesetzt.
- Wird eine Schiene diktiert, wird die funktionell lastfreie Nachbehandlung aus dem Muster-Bericht entfernt.
- Die Hinweise auf fehlende Pflichtangaben (Abschnitt 4) beziehen sich auf den fertigen Bericht, also auf Diktat und Muster-Bericht zusammen.

Betrifft das Diktat keine distale Radiusfraktur, gelten die Abschnitte 2 bis 4 unverändert.
