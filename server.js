// OP-Bericht-Assistent – Grundversion (Block 3)
// Start: node --env-file=.env server.js
const http = require('node:http');
const fs = require('node:fs/promises');
const fsSync = require('node:fs');
const path = require('node:path');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function send(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type });
  res.end(body);
}

// Liest den Diktattext (ersten Codeblock unter "## Diktattext") aus der Beispieldatei
async function beispieldiktat() {
  const md = await fs.readFile(path.join(ROOT, 'daten', 'diktat_01_skript.md'), 'utf-8');
  const abschnitt = md.split('## Diktattext')[1] || '';
  const treffer = abschnitt.match(/```[^\n]*\n([\s\S]*?)```/);
  if (!treffer) throw new Error('Kein Diktattext gefunden');
  return treffer[1].trim();
}

// --- Block 4: KI strukturiert den Bericht ---

// Die 6 Pflichtangaben wortgetreu aus spec.md (Abschnitt 4); Blutsperre kommt aus MEDICO
const PFLICHTANGABEN = [
  'Aufklärung über Therapiealternativen',
  'Fraktur intraoperativ beschrieben',
  'Wichtige Strukturen dargestellt und geschont (z. B. Nerv)',
  'Bildwandler: Stellung und Implantatlage beschrieben',
  'Antibiotikum',
  'Konkrete Nachbehandlung statt „nach Schema“',
];

// Feste Form der KI-Antwort: ein Feld je Abschnitt (Reihenfolge wie UKB-Vorlage) plus Listen
const ABSCHNITT_FELDER = ['indikation', 'diagnose', 'therapie', 'operationsverlauf', 'weiteres_procedere', 'histologie'];
// Angaben, die bei Muster-Bericht abgefragt werden können
const RUECKFRAGEN = ['Seite', 'Implantat', 'Klassifikation', 'Diagnose', 'Typ', 'Details', 'Vorfraktur', 'Zementierung', 'Unfalldatum', 'Segment Fraktur', 'Segment Stabilisierung', 'Segment Kyphoplastie'];

// Zuordnung: Vorlage-Name → Nachbehandlungsschema-Datei (ambulant mode)
const NACHBEHANDLUNG_MAPPING = {
  'distale Radiusfraktur':       'distaler_radius.md',
  'proximale Humerusfraktur':    'proximale_humerusfraktur.md',
  'distaler Humerus':            'humerusschaft.md',
  'Arthrolyse Ellenbogen':       'ellenbogen_einfach.md',
  'Schenkelhalsfraktur/Duokopf': 'huefte.md',
  'Hüft-TEP':                    'huefte.md',
  'Tibiakopffraktur':            'tibiakopf_einfach.md',
  'OSG-Fraktur komplex':         'osg_komplex.md',
  'OSG-Fraktur Weber B':         'osg_weber_b_einfach.md',
};
const NACHBEHANDLUNG_PFAD = path.join(ROOT, 'vorlagen', 'nachbehandlung');

// Zuordnung: Vorlage-Name → Dateiname in vorlagen/
const VORLAGE_MAPPING = {
  'distale Radiusfraktur':          'distale_radiusfraktur.md',
  'proximale Humerusfraktur':       'proximale_humerusfraktur.md',
  'distaler Humerus':               'distaler_humerus.md',
  'Arthrolyse Ellenbogen':          'ellenbogen_arthrolyse.md',
  'Schenkelhalsfraktur/Duokopf':    'schenkelhalsfraktur_duokopf.md',
  'Hüft-TEP':                       'hueft_tep.md',
  'Knie-TEP':                       'knie_tep.md',
  'Tibiakopffraktur':               'tibiakopf_fraktur.md',
  'OSG-Fraktur komplex':            'osg_fraktur_komplex.md',
  'OSG Fixateur':                   'osg_fixateur.md',
  'OSG-Fraktur Weber B':            'osg_fraktur_weber_b.md',
  'Wirbelsäule dorsal':             'wirbelsaeule_dorsal.md',
};

// Kurzbeschreibung je Vorlage: damit wählt die KI vor dem Bericht die passende Vorlage aus
const VORLAGE_BESCHREIBUNG = {
  'distale Radiusfraktur':       'Fraktur des handgelenknahen Radius (Speiche), Versorgung z. B. mit palmarer Platte',
  'proximale Humerusfraktur':    'Fraktur des schulternahen Oberarms (Humeruskopf), Versorgung z. B. mit Platte',
  'distaler Humerus':            'Fraktur des ellenbogennahen Oberarms, Versorgung z. B. mit Doppelplatte, ggf. Olekranonosteotomie',
  'Arthrolyse Ellenbogen':       'Offene Arthrolyse bei Ellenbogensteife (keine Frakturversorgung)',
  'Schenkelhalsfraktur/Duokopf': 'Mediale Schenkelhalsfraktur, Versorgung mit Duokopf-/Hemiprothese',
  'Hüft-TEP':                    'Hüft-Totalendoprothese, z. B. bei Coxarthrose oder Femurkopfnekrose',
  'Knie-TEP':                    'Knie-Totalendoprothese, z. B. bei Gonarthrose',
  'Tibiakopffraktur':            'Fraktur des Schienbeinkopfs (Tibiaplateau), offene Reposition und Osteosynthese',
  'OSG-Fraktur komplex':         'Bi- oder trimalleoläre Sprunggelenksfraktur, Osteosynthese lateral und medial',
  'OSG Fixateur':                'Sprunggelenksübergreifender Fixateur externe',
  'OSG-Fraktur Weber B':         'Außenknöchelfraktur Typ Weber B, Osteosynthese der Fibula',
  'Wirbelsäule dorsal':          'Dorsale Stabilisierung der Wirbelsäule, ggf. mit Kyphoplastie',
};

// Erster, kurzer KI-Schritt: welche Vorlage passt zum Diktat? Gibt Namen oder 'keine' zurück
async function vorlageWaehlen(transkript, schluessel, modell) {
  const liste = Object.entries(VORLAGE_BESCHREIBUNG).map(([name, text]) => `- ${name}: ${text}`).join('\n');
  const system = [
    'Du erhältst das Transkript eines OP-Diktats. Wähle den passenden Muster-Bericht aus der Liste.',
    'Wähle einen Muster-Bericht nur, wenn Körperregion, Verletzung bzw. Erkrankung und Eingriff zum Diktat passen.',
    'Passt keiner (z. B. andere Region, anderer Knochen oder anderer Eingriff), antworte mit „keine“.',
    '',
    'Muster-Berichte:',
    liste,
  ].join('\n');
  const daten = await kiAnfrage({
    model: modell,
    max_tokens: 2000,
    system,
    messages: [{ role: 'user', content: `Transkript des Diktats:\n\n${transkript}` }],
    output_config: {
      effort: 'low',
      format: {
        type: 'json_schema',
        schema: {
          type: 'object',
          properties: { vorlage: { type: 'string', enum: ['keine', ...Object.keys(VORLAGE_MAPPING)] } },
          required: ['vorlage'],
          additionalProperties: false,
        },
      },
    },
    fallbacks: 'default',
  }, schluessel, 60_000);
  return daten.vorlage;
}

// Schickt eine Anfrage an die KI und gibt die JSON-Antwort zurück (Fehler als verständliche Meldung)
async function kiAnfrage(body, schluessel, zeitlimit) {
  let antwort;
  try {
    antwort = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': schluessel,
        'anthropic-version': '2026-10-21',
        'anthropic-beta': 'server-side-fallback-2026-07-01',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(zeitlimit),
    });
  } catch (err) {
    if (err.name === 'TimeoutError') throw new Hinweis('Die KI hat zu lange gebraucht. Bitte noch einmal versuchen.');
    throw new Hinweis('Die KI ist nicht erreichbar. Besteht eine Internetverbindung?');
  }

  if (!antwort.ok) {
    console.error('KI-Fehler: Status', antwort.status); // nur Status, keine Inhalte
    if (antwort.status === 401) throw new Hinweis('Der API-Schlüssel wurde abgelehnt. Bitte in .env prüfen.');
    if (antwort.status === 404) throw new Hinweis('Das Modell in .env ist unbekannt. Bitte ANTHROPIC_MODEL prüfen.');
    if (antwort.status === 429) throw new Hinweis('Zu viele Anfragen. Bitte kurz warten und erneut versuchen.');
    throw new Hinweis(`Die KI hat einen Fehler gemeldet (Status ${antwort.status}).`);
  }

  const daten = await antwort.json();
  if (daten.stop_reason === 'refusal') throw new Hinweis('Die KI hat die Anfrage abgelehnt.');
  if (daten.stop_reason === 'max_tokens') throw new Hinweis('Die Antwort der KI war zu lang und wurde abgeschnitten.');
  const text = (daten.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
  try {
    return JSON.parse(text);
  } catch {
    throw new Hinweis('Die Antwort der KI war nicht lesbar. Bitte noch einmal versuchen.');
  }
}

// Hinweis-Listen: werden bei jeder Antwort vollständig für den aktuellen Stand geliefert
const LISTEN = {
  vorlage: { type: 'string', enum: ['keine', ...Object.keys(VORLAGE_MAPPING)] },
  rueckfragen: { type: 'array', items: { type: 'string', enum: RUECKFRAGEN } },
  fehlende_pflichtangaben: { type: 'array', items: { type: 'string', enum: PFLICHTANGABEN } },
  ergaenzungen: { type: 'array', items: { type: 'string' } },
  unklare_stellen: { type: 'array', items: { type: 'string' } },
  korrekturen_angewendet: { type: 'array', items: { type: 'string' } },
};

// Erster Bericht: alle Abschnitte vollständig
const SCHEMA_VOLL = {
  type: 'object',
  properties: { ...LISTEN, ...Object.fromEntries(ABSCHNITT_FELDER.map((f) => [f, { type: 'string' }])) },
  required: [...Object.keys(LISTEN), ...ABSCHNITT_FELDER],
  additionalProperties: false,
};

// Aktualisierung: nur geänderte Abschnitte (spart viel Zeit)
const SCHEMA_UPDATE = {
  type: 'object',
  properties: {
    ...LISTEN,
    aenderungen: {
      type: 'array',
      items: {
        type: 'object',
        properties: { abschnitt: { type: 'string', enum: ABSCHNITT_FELDER }, text: { type: 'string' } },
        required: ['abschnitt', 'text'],
        additionalProperties: false,
      },
    },
  },
  required: [...Object.keys(LISTEN), 'aenderungen'],
  additionalProperties: false,
};

// Ambulant-Schema: OP-Bericht + Arztbrief + Stationsübergabe in einem Aufruf
const SCHEMA_VOLL_AMBULANT = {
  type: 'object',
  properties: {
    ...SCHEMA_VOLL.properties,
    arztbrief: { type: 'string' },
    stationsuebergabe: { type: 'string' },
  },
  required: [...SCHEMA_VOLL.required, 'arztbrief', 'stationsuebergabe'],
  additionalProperties: false,
};

// Anweisung für die Aktualisierung (steht in der Anfrage, damit der feste System-Prompt zwischengespeichert bleibt)
function aktualisierungsAnfrage(transkript, vorher) {
  const bisherigerBericht = Object.fromEntries(ABSCHNITT_FELDER.map((f) => [f, String(vorher.bericht?.[f] ?? '')]));
  return [
    'Zu einem früheren Stand des Diktats gibt es bereits einen Bericht. Das Diktat wurde seitdem ergänzt oder geändert.',
    '',
    '<bisheriges_diktat>', String(vorher.transkript ?? ''), '</bisheriges_diktat>',
    '',
    '<aktuelles_diktat>', transkript, '</aktuelles_diktat>',
    '',
    '<bisheriger_bericht>', JSON.stringify(bisherigerBericht, null, 1), '</bisheriger_bericht>',
    '',
    'Passe den bisherigen Bericht an das aktuelle Diktat an, nach denselben Vorgaben wie beim ersten Bericht.',
    'Gib in `aenderungen` nur die Abschnitte zurück, die sich ändern, jeweils mit dem vollständigen neuen Text des Abschnitts. Unveränderte Abschnitte gibst du nicht zurück.',
    'Alle übrigen Felder gibst du vollständig für den aktuellen Stand zurück.',
  ].join('\n');
}

const STIL_PFAD = path.join(ROOT, 'daten', 'arzt_stile', 'berichte.jsonl');

// Liest die letzten N gespeicherten Berichte als Stil-Referenz
function stilBeispieleHolen(n = 3) {
  try {
    const zeilen = fsSync.readFileSync(STIL_PFAD, 'utf-8').trim().split('\n').filter(Boolean);
    return zeilen.slice(-n).map((z) => JSON.parse(z));
  } catch {
    return [];
  }
}

// Baut den Stil-Block für die User-Message (wird vor das Diktat gestellt)
function stilBlock(beispiele) {
  if (!beispiele.length) return '';
  const teile = ['[Stil-Referenz: So wurden frühere OP-Berichte formuliert – übernimm Formulierungen und Stil, soweit passend]\n'];
  beispiele.forEach((b, i) => {
    if (b.operationsverlauf) teile.push(`Beispiel ${i + 1} (Operationsverlauf):\n${b.operationsverlauf}`);
    if (b.weiteres_procedere) teile.push(`Beispiel ${i + 1} (Weiteres Procedere):\n${b.weiteres_procedere}`);
  });
  return teile.join('\n\n') + '\n\n';
}

class Hinweis extends Error {} // Fehler mit verständlicher Meldung für die Oberfläche

async function anfrageLesen(req, maxBytes = 200_000) {
  let groesse = 0;
  const teile = [];
  for await (const teil of req) {
    groesse += teil.length;
    if (groesse > maxBytes) throw new Hinweis('Das Diktat ist zu lang.');
    teile.push(teil);
  }
  return JSON.parse(Buffer.concat(teile).toString('utf-8'));
}

async function berichtErstellen(transkript, vorher, ambulant = false) {
  // Im Ambulant-Modus immer vollständigen Aufruf, kein inkrementelles Update
  const update = !ambulant && Boolean(vorher?.bericht && typeof vorher.transkript === 'string');
  const schluessel = process.env.ANTHROPIC_API_KEY || '';
  const modell = process.env.ANTHROPIC_MODEL || '';
  if (!schluessel || schluessel.startsWith('hier-')) {
    throw new Hinweis('Es ist noch kein API-Schlüssel eingetragen. Bitte in der Datei .env eintragen und den Server neu starten.');
  }
  if (!modell || modell.startsWith('hier-')) {
    throw new Hinweis('Es ist noch kein Modell eingetragen. Bitte ANTHROPIC_MODEL in der Datei .env setzen.');
  }

  // System-Prompt laden; passendes Muster-Bericht dynamisch aus Diktat ermitteln
  const prompt = await fs.readFile(path.join(ROOT, 'prompt', 'system.md'), 'utf-8');
  // Bei Aktualisierung bleibt die bisherige Vorlage (spart Zeit); sonst wählt die KI sie zuerst aus
  const bisherige = vorher?.bericht?.vorlage;
  const gewaehlteVorlage = update && (bisherige === 'keine' || VORLAGE_MAPPING[bisherige])
    ? bisherige
    : await vorlageWaehlen(transkript, schluessel, modell);
  const vorlageDatei = VORLAGE_MAPPING[gewaehlteVorlage] || null;
  let system = prompt;
  if (vorlageDatei) {
    const muster = await fs.readFile(path.join(ROOT, 'vorlagen', vorlageDatei), 'utf-8');
    system = `${prompt}\n\n---\n\n${muster}`;
  }

  const ergebnis = await kiAnfrage({
    model: modell,
    max_tokens: 16000,
    // Fester System-Prompt + Muster-Bericht werden zwischengespeichert (schneller ab der 2. Anfrage)
    system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
    messages: [{
      role: 'user',
      content: update
        ? aktualisierungsAnfrage(transkript, vorher)
        : `${stilBlock(stilBeispieleHolen())}Transkript des Diktats:\n\n${transkript}${ambulant ? '\n\nErstelle zusätzlich:\n1. Einen Arztbrief im Feld `arztbrief` für den weiterbehandelnden Kollegen. Inhalt: Diagnose, durchgeführter Eingriff mit Implantat, postoperativer Verlauf (kurz), Nachbehandlungsanweisung, ggf. Wiedervorstellungstermin. Professionell, 150–250 Wörter.\n2. Eine Stationsübergabe im Feld `stationsuebergabe` für das Pflegepersonal. Inhalt als strukturierte Stichpunktliste: Eingriff und Besonderheiten, Mobilisation und Belastung, Wundversorgung, Schmerztherapie (wenn diktiert), Hilfsmittel, nächste Kontrollen. Klar, kurz, praxisorientiert.\nKeine erfundenen Angaben – fehlt etwas, schreibe es nicht hin.' : ''}`,
    }],
    output_config: {
      // Denk-Stufe: 'high' = gründlich (Standard), 'medium' = deutlich schneller, prüft aber ungenauer
      effort: (update ? process.env.ANTHROPIC_EFFORT_UPDATE : process.env.ANTHROPIC_EFFORT_VOLL) || 'high',
      format: { type: 'json_schema', schema: ambulant ? SCHEMA_VOLL_AMBULANT : (update ? SCHEMA_UPDATE : SCHEMA_VOLL) },
    },
    fallbacks: 'default',
  }, schluessel, 180_000);
  // Die Vorlage steht fest (erster Schritt); so passen Bericht, Hinweise und AO-Bild immer zusammen
  ergebnis.vorlage = vorlageDatei ? gewaehlteVorlage : 'keine';

  // Nachbehandlungsschema aus Datei laden (ambulant)
  let nachbehandlung = null;
  if (ambulant) {
    const nbDatei = NACHBEHANDLUNG_MAPPING[ergebnis.vorlage] || null;
    if (nbDatei) {
      try { nachbehandlung = await fs.readFile(path.join(NACHBEHANDLUNG_PFAD, nbDatei), 'utf-8'); } catch { /* kein Schema */ }
    }
  }

  if (!update) return { ...ergebnis, geaendert: ABSCHNITT_FELDER, ...(ambulant && { nachbehandlung }) };

  // Geänderte Abschnitte in den bisherigen Bericht einsetzen
  const { aenderungen, ...listen } = ergebnis;
  const bericht = { ...listen };
  for (const f of ABSCHNITT_FELDER) bericht[f] = String(vorher.bericht[f] ?? '');
  const geaendert = [];
  for (const { abschnitt, text } of aenderungen) {
    bericht[abschnitt] = text;
    geaendert.push(abschnitt);
  }
  return { ...bericht, geaendert };
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');

    if (req.method === 'GET' && url.pathname === '/api/beispieldiktat') {
      const text = await beispieldiktat();
      return send(res, 200, JSON.stringify({ text }), TYPES['.json']);
    }

    if (req.method === 'POST' && url.pathname === '/api/bericht') {
      try {
        const { transkript, vorher, ambulant } = await anfrageLesen(req, 400_000);
        if (typeof transkript !== 'string' || !transkript.trim()) throw new Hinweis('Das Diktat ist leer.');
        const bericht = await berichtErstellen(transkript.trim(), vorher, Boolean(ambulant));
        return send(res, 200, JSON.stringify(bericht), TYPES['.json']);
      } catch (err) {
        if (err instanceof Hinweis) return send(res, 400, JSON.stringify({ fehler: err.message }), TYPES['.json']);
        if (err instanceof SyntaxError) return send(res, 400, JSON.stringify({ fehler: 'Ungültige Anfrage.' }), TYPES['.json']);
        throw err;
      }
    }

    if (req.method === 'POST' && url.pathname === '/api/bericht/speichern') {
      try {
        const { bericht } = await anfrageLesen(req, 100_000);
        if (!bericht || typeof bericht.operationsverlauf !== 'string') throw new Hinweis('Ungültiger Bericht.');
        const eintrag = {
          timestamp: new Date().toISOString(),
          vorlage: bericht.vorlage || 'keine',
          operationsverlauf: bericht.operationsverlauf,
          weiteres_procedere: bericht.weiteres_procedere || '',
        };
        await fs.mkdir(path.dirname(STIL_PFAD), { recursive: true });
        await fs.appendFile(STIL_PFAD, JSON.stringify(eintrag) + '\n', 'utf-8');
        return send(res, 200, JSON.stringify({ ok: true }), TYPES['.json']);
      } catch (err) {
        if (err instanceof Hinweis) return send(res, 400, JSON.stringify({ fehler: err.message }), TYPES['.json']);
        throw err;
      }
    }

    if (req.method !== 'GET') return send(res, 405, 'Nicht erlaubt');

    // Statische Dateien aus public/
    const datei = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname);
    const ziel = path.normalize(path.join(PUBLIC, datei));
    if (!ziel.startsWith(PUBLIC)) return send(res, 403, 'Verboten');
    const inhalt = await fs.readFile(ziel);
    return send(res, 200, inhalt, TYPES[path.extname(ziel)] || 'application/octet-stream');
  } catch (err) {
    if (err.code === 'ENOENT') return send(res, 404, 'Nicht gefunden');
    console.error('Serverfehler:', err.message); // keine Inhalte loggen
    return send(res, 500, 'Interner Fehler');
  }
});

server.listen(PORT, () => {
  console.log(`OP-Bericht-Assistent läuft: http://localhost:${PORT}`);
});
