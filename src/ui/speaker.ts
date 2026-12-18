/**
 * Who's talking in a line of dialogue: their portrait and their voice.
 *
 * A page that starts "NORA:", "Artie:", "Arthur "Artie" Finch:", "You:" or a
 * heart-scene header ("<3 <3   IDA: ...") gets that speaker's face beside the
 * text and their own typing blip. Narration keeps the plain blip and no portrait.
 */
import { eventLook } from '../engine/calendar';
import { choirLook, npcSprite } from '../engine/resonance';
import type { Game } from '../engine/game';
import { NPCS_BY_ID } from '../data/npcs';
import type { NpcId } from '../data/npcs';
import { personFrame, playerFrame } from '../graphics/playerSprite';
import { cryptidFrame } from '../graphics/cryptidSprites';
import { MISC } from '../graphics/sprites';
import type { Canv } from '../graphics/canvas';
import { nameOrRanger } from '../data/appearance';
import type { Wave } from '../audio/sfx';

export type SpeakerId = NpcId | 'player' | 'indrid' | 'black_shuck';

/** Words in a speaker label -> who it is (first match wins, so "Nora Vance" is Nora). */
const ALIASES: Record<string, SpeakerId> = {
  agnes: 'agnes', barney: 'barnaby', barnaby: 'barnaby', mabel: 'mabel', gideon: 'gideon', clara: 'clara', okafor: 'clara',
  pippa: 'pippa', sam: 'sam', toby: 'toby', ruth: 'ruth', elias: 'vance', pruitt: 'inspector',
  nora: 'agnes', artie: 'barnaby', arthur: 'barnaby', ida: 'mabel', caleb: 'gideon', amara: 'clara',
  wren: 'pippa', tessa: 'marsh', leo: 'sam', milo: 'toby', esther: 'ruth', harlan: 'vance', lloyd: 'inspector',
  ezri: 'ezri', pike: 'pike', indrid: 'indrid', shuck: 'black_shuck', you: 'player',
  omi: 'liesl', liesl: 'liesl', matthias: 'matthias', opa: 'walter', walter: 'walter',
  reverend: 'garrett', garrett: 'garrett', amos: 'garrett',
  buster: 'buster',
  carver: 'carver', del: 'carver', voss: 'voss', rowan: 'rowan', reid: 'rowan', marsh: 'marsh', dana: 'marsh', maeve: 'maeve', callahan: 'maeve',
  ada: 'ada', redfern: 'ada',
};

/** A face for the line: "[happy] NORA: ...", "NORA: [stern] ..." or "NORA: \"[sad] ...\"". Untagged pages are unchanged. */
export type Expression = 'happy' | 'stern' | 'surprised' | 'sad' | 'smirk';
const EXPR = /\[(happy|stern|surprised|sad|smirk)\]\s*/;

/** The page's expression tag, if any (the first one in its opening words). */
export function expressionOf(page: string): Expression | null {
  const m = EXPR.exec(page);
  return m && m.index <= 48 ? (m[1] as Expression) : null;
}

/** The page with its expression tag taken out (wherever it sits near the start). */
export function stripExpression(page: string): string {
  const m = EXPR.exec(page);
  return m && m.index <= 48 ? page.slice(0, m.index) + page.slice(m.index + m[0].length) : page;
}

const LABEL = /^(?:(?:<3\s*)+(?:1\/2)?\s*)?([A-Za-z][A-Za-z ."'-]{0,30}?):\s/;

export function speakerOf(page: string): SpeakerId | null {
  const m = LABEL.exec(stripExpression(page));
  if (!m) return null;
  const words = m[1].toLowerCase().replace(/"/g, ' ').split(/[\s.]+/);
  // "TESSA MARSH" (or any bare TESSA) is the tower's representative; "WREN" is the kids' club.
  if (words.includes('marsh')) return 'marsh';
  for (const word of words) {
    const id = ALIASES[word];
    if (id) return id;
  }
  return null;
}

/** The line without its "NAME: " label (the portrait's name plate says who it is). Heart-scene titles keep theirs. */
export function stripLabel(page: string): string {
  page = stripExpression(page);
  if (page.startsWith('<3')) return page;
  const m = LABEL.exec(page);
  return m ? page.slice(m[0].length) : page;
}

/** Name shown on the plate over the portrait. */
export function speakerName(id: SpeakerId): string {
  if (id === 'player') return nameOrRanger().toUpperCase();
  if (id === 'indrid') return 'INDRID COLD';
  if (id === 'black_shuck') return 'BLACK SHUCK';
  if (id === 'vance') return 'HARLAN';
  if (id === 'barnaby') return 'ARTIE';
  if (id === 'clara') return 'DR. OKAFOR';
  if (id === 'inspector') return 'PRUITT';
  if (id === 'liesl') return 'OMI LIESL';
  if (id === 'walter') return 'OPA WALTER';
  if (id === 'buster') return 'BUSTER';
  if (id === 'marsh') return 'TESSA MARSH';
  if (id === 'maeve') return 'CAPT. MAEVE';
  return NPCS_BY_ID[id].name.split(' ')[0].replace(/"/g, '').toUpperCase();
}

/** Their full sprite, facing you (the portrait is cropped from it). */
export function speakerSprite(game: Game, id: SpeakerId, frame: number): Canv | null {
  if (id === 'player') return playerFrame(game.look, 'down', 0, 'walk');
  if (id === 'indrid') return cryptidFrame('indrid_cold', 'normal', frame);
  if (id === 'black_shuck') return cryptidFrame('black_shuck', 'normal', frame);
  if (id === 'buster') return frame ? MISC.busterR1 : MISC.busterR;
  const d = NPCS_BY_ID[id];
  if (!d || d.kind !== 'person') return null;
  // What they're wearing right now: an event costume (Belsnickel furs, Fasnacht masks, any event
  // `costumes`), else the Hollow Choir's clothes and marks. Matches render.ts: event costumes win
  // over Choir dress, so the portrait always shows the same outfit as the sprite on the map.
  const ev = eventLook(game, id, d.look);
  if (ev !== d.look) return personFrame(d.body, ev, 'down', 0, 'walk');
  return npcSprite(game, id, personFrame(d.body, choirLook(game, id, ev), 'down', 0, 'walk'), 'down');
}

/** Each voice: waveform, base pitch (Hz, kept well above ~98 Hz for phone speakers), and a little lilt. */
const VOICES: Partial<Record<SpeakerId, [Wave, number, number]>> = {
  agnes: ['triangle', 880, 0.06], barnaby: ['square', 330, 0.05], mabel: ['square', 660, 0.1], gideon: ['triangle', 220, 0.03],
  clara: ['square', 990, 0.08], pippa: ['square', 1480, 0.14], sam: ['triangle', 1320, 0.06], toby: ['square', 1100, 0.1],
  ruth: ['triangle', 620, 0.05], liesl: ['triangle', 740, 0.11], matthias: ['triangle', 380, 0.04], walter: ['square', 300, 0.09],
  garrett: ['triangle', 205, 0.03], maeve: ['triangle', 290, 0.08], buster: ['triangle', 175, 0.14],
  ada: ['triangle', 540, 0.05],
  // Visitors and the story's outsiders, spaced apart from the townsfolk and each other.
  vance: ['square', 250, 0.04], inspector: ['square', 470, 0.02], carver: ['sawtooth', 540, 0.13], voss: ['sine', 345, 0.01],
  marsh: ['square', 800, 0.04], rowan: ['triangle', 1180, 0.1], ezri: ['triangle', 430, 0.16], pike: ['square', 1620, 0.09],
  indrid: ['sine', 700, 0.0], black_shuck: ['sawtooth', 150, 0.03], player: ['triangle', 760, 0.07],
};

export function voiceOf(id: SpeakerId | null): [Wave, number, number] | null {
  return id ? VOICES[id] ?? null : null;
}
