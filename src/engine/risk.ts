/**
 * Field risk: what the dangerous ones can do to you. Nothing here is combat.
 * You never strike a cryptid; some of them can make a night go badly.
 *
 *   shy      -- bolts, and that's the whole cost
 *   trick    -- tricksters steal one thing; it turns up again a few days later
 *   danger   -- at full Startle they charge: you're knocked out, a neighbour
 *               finds you, and you wake somewhere safe, a little poorer, with
 *               some of your pack spilled where you fell
 *   wendigo / indrid / mothman -- the legends have their own rules
 *
 * Town and the cabin yard are always safe. The Field Risk setting (Gentle /
 * Standard / Wild) scales all of it; Gentle keeps the old polite retreat.
 */
import { isBarrens } from '../data/barrens';
import { isTidewater } from '../data/tidewater';
import type { Game } from './game';
import type { CryptidDef } from '../data/cryptids';
import type { MapId } from '../data/mapgen';
import { CRYPTID_BY_ID } from '../data/cryptids';
import { ITEMS } from '../data/items';
import { O } from '../data/tiles';
import { BED_SPAWN } from '../data/maps';
import { rollWeather, WEATHER_LABEL } from '../data/weather';
import { Dialog } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { settings } from './settings';

export type Danger = 'shy' | 'trick' | 'danger' | 'wendigo' | 'indrid' | 'mothman';

const TRICK = new Set(['albatwitch', 'pukwudgie', 'wampus_cat', 'hodag', 'hopkinsville_goblin']);
const DANGER = new Set(['snarly_yow', 'dwayyo', 'ozark_howler', 'bray_road', 'sheepsquatch', 'jersey_devil', 'skunk_ape', 'awful', 'pigman']);

export function dangerOf(id: string): Danger {
  if (id === 'wendigo' || id === 'indrid_cold' || id === 'mothman') return id === 'indrid_cold' ? 'indrid' : id;
  if (DANGER.has(id)) return 'danger';
  if (TRICK.has(id)) return 'trick';
  return 'shy';
}

/** The ones whose clues show red eyes, and that hush the woods around them. */
export function isDangerous(id: string): boolean {
  const d = dangerOf(id);
  return d === 'danger' || d === 'wendigo';
}

/** Home ground: nothing out there follows you here. */
export function safeMap(game: Game, id: MapId = game.cur.id): boolean {
  const def = game.getMap(id).def;
  // The High Barrens too: you're a guest up there, and the knockout rescue runs are a Holler thing.
  return id === 'CABIN_YARD' || id === 'PINE_HOLLOW_TOWN' || !def.wild || def.indoor || isBarrens(id) || isTidewater(id) || id.startsWith('GHOST_');
}

export function riskOn(): boolean { return settings().risk !== 'gentle'; }

/* ------------------------------------------------------------------ */
/* Save state                                                          */
/* ------------------------------------------------------------------ */

export interface Spill { map: MapId; x: number; y: number; items: Array<[string, number]>; day: number }
export interface Stolen { id: string; n: number; back: number; by: string }

/** Spillable: what's loose in a pack (bait, forage, crops, food). Tools, gear, keepsakes, specimens and materials stay put. */
const LOOSE = new Set(['bait', 'forage', 'crop', 'food']);

/* ------------------------------------------------------------------ */
/* Who finds you                                                        */
/* ------------------------------------------------------------------ */

interface Rescue { npc: string; lines: string[] }

function rescuerFor(game: Game, map: MapId, night: boolean): Rescue {
  const handcar = game.progress.flags.has('handcar') || game.progress.done('telegraph');
  switch (map) {
    case 'OLD_GROWTH_AND_SAWMILL':
      return { npc: 'gideon', lines: ['GIDEON: "Easy. Easy. You\'re at your own cabin. I found you face-down by the sawmill road with your lantern still lit."', 'GIDEON: "Whatever it was, it didn\'t want you dead. It wanted you gone. Next time, you go."'] };
    case 'CRANBERRY_BOG_AND_SPRINGS':
      return { npc: 'ruth', lines: ['RUTH: "There you are. Sit up slow. Earl used to come home from that bog looking just like you, smelling worse."', 'RUTH: "I put the kettle on. Drink the whole cup before you argue with me."'] };
    case 'RADIO_RIDGE_AND_CROSSROADS':
      return { npc: 'clara', lines: ['CLARA: "You were on my scanner. Well. Something was. A big low hum on 66.1, and then you, flat on the switchback."', 'CLARA: "I drove you down with the dome light on the whole way. You kept asking me to turn it off. I didn\'t."'] };
    default:
      return night && handcar
        ? { npc: 'barnaby', lines: ['BARNEY: "Saw your lantern go down off the handcar and thought, well, that\'s not a firefly."', 'BARNEY: "Buster found you. Buster finds everybody. You owe him a biscuit and you owe me nothing."'] }
        : { npc: 'barnaby', lines: ['BARNEY: "Buster went off baying and wouldn\'t quit till I followed. There you were, in the ferns."', 'BARNEY: "I\'ve been walking that trail fifty years. You learn when to turn around. You\'ll learn too."'] };
  }
}

/* ------------------------------------------------------------------ */
/* The knockout                                                        */
/* ------------------------------------------------------------------ */

/** Spill about half of each loose stack where you fell; returns what went. */
function spill(game: Game, x: number, y: number): Array<[string, number]> {
  const inv = game.inv, out: Array<[string, number]> = [];
  for (let i = 0; i < inv.slots.length; i++) {
    const s = inv.slots[i];
    if (!s || !LOOSE.has(ITEMS[s.id]?.kind ?? '')) continue;
    const n = Math.ceil(s.n / 2);
    inv.removeAt(i, n);
    const had = out.find((o) => o[0] === s.id);
    if (had) had[1] += n; else out.push([s.id, n]);
  }
  if (!out.length) return out;
  const p = game.progress, m = game.cur;
  // One pack lies out there at a time: an older one is folded into this one.
  if (p.spill) {
    for (const [id, n] of p.spill.items) { const had = out.find((o) => o[0] === id); if (had) had[1] += n; else out.push([id, n]); }
    const old = game.getMap(p.spill.map), oi = old.idx(p.spill.x, p.spill.y);
    if (old.obj(p.spill.x, p.spill.y) === O.SPILLED_PACK) old.removeObject(oi);
  }
  // Nearest open tile to where you went down.
  let spot: [number, number] = [x, y];
  search: for (let r = 0; r <= 3; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const tx = x + dx, ty = y + dy;
    if (m.inBounds(tx, ty) && m.obj(tx, ty) === O.NONE && !m.blocked(tx, ty) && !m.portalAt(tx, ty)) { spot = [tx, ty]; break search; }
  }
  m.placeObject(m.idx(spot[0], spot[1]), O.SPILLED_PACK);
  p.spill = { map: m.id, x: spot[0], y: spot[1], items: out, day: game.clock.day };
  return out;
}

/** Pick your spilled things back up (A on the pack). */
export function takeSpill(game: Game, x: number, y: number): boolean {
  const p = game.progress, s = p.spill;
  if (!s || s.map !== game.cur.id || s.x !== x || s.y !== y) return false;
  const kept: Array<[string, number]> = [];
  for (const [id, n] of s.items) { const left = game.inv.add(id, n); if (left) kept.push([id, left]); }
  if (kept.length) { s.items = kept; sfx.error(); game.toast('Your bag is full. Some of it is still lying in the pack.'); return true; }
  game.cur.removeObject(game.cur.idx(x, y));
  p.spill = null;
  sfx.harvest();
  game.toast('You gather up your spilled things. A few of them have been nibbled.');
  return true;
}

/**
 * At full Startle, a dangerous cryptid charges. Called once the encounter has
 * closed (via afterOverlays).
 */
export function knockout(game: Game, def: CryptidDef, cause: 'charge' | 'stalker' = 'charge'): void {
  const p = game.progress, map = game.cur.id;
  const wild = settings().risk === 'wild';
  const night = game.clock.minutes >= 20 * 60 || game.clock.minutes < 4 * 60;
  const rescue = rescuerFor(game, map, night);
  const spilled = spill(game, game.player.tx, game.player.ty);
  const cap = Math.floor(game.gold * 0.25);
  const lost = Math.min(cap, Math.floor(game.gold * (wild ? 0.12 + Math.random() * 0.08 : 0.05 + Math.random() * 0.07)));
  game.gold -= lost;
  p.days[`rescued_${rescue.npc}`] = game.clock.day;
  sfx.thunder(); game.shake(0.9);
  const opener = cause === 'stalker'
    ? `The footsteps stop. For one long second there is nothing. Then something heavy hits you from behind, and the ${def.name}'s breath is hot on your neck, and the lantern goes spinning into the ferns.`
    : `The ${def.name} comes through the brush all at once. You don't remember hitting the ground.`;
  const lossLines = [
    spilled.length ? `Your pack split when you fell. ${spilled.map(([id, n]) => `${n} ${ITEMS[id].name}`).join(', ')} ${spilled.length > 1 ? 'are' : 'is'} still lying out there, where you went down.` : '',
    lost > 0 ? `${lost}g is gone from your pockets. Maybe it's in the ferns. Maybe something took it.` : '',
    '(You are SHAKEN: cryptids startle faster today. A warm meal, a seat in the chapel, or a night\'s sleep settles it.)',
  ].filter(Boolean);
  game.transition(() => {
    game.overlays.length = 0;
    if (night) {
      game.wakeAfterKnockout();
    } else {
      game.enterMap(BED_SPAWN.map, BED_SPAWN.x, BED_SPAWN.y, BED_SPAWN.dir);
      game.clock.minutes = Math.min(game.clock.minutes + 180, 23 * 60);
    }
    game.stamina = Math.min(game.stamina, Math.floor(game.maxStamina * 0.35));
    p.days.shaken = game.clock.day;
    game.openOverlay(new Dialog([opener, ...rescue.lines, ...lossLines]));
  });
}

/** The Wendigo doesn't hit you. You just lose the walk home. */
function wendigoNight(game: Game): void {
  const p = game.progress;
  game.transition(() => {
    game.overlays.length = 0;
    game.wakeAfterKnockout();
    p.days.shaken = game.clock.day;
    p.days.frost_porch = game.clock.day;
    game.openOverlay(new Dialog([
      'You wake in your own bed with your boots still on. You do not remember the walk home.',
      'There is frost on the porch boards this morning: long, narrow prints, coming up the steps to the door. They stop at the threshold. They do not go back down.',
      '(You are SHAKEN today.)',
    ]));
  });
}

/** Indrid Cold takes an hour from you, and puts you somewhere else on the ridge. */
function indridHour(game: Game): void {
  const m = game.cur;
  game.transition(() => {
    game.overlays.length = 0;
    for (let k = 0; k < 80; k++) {
      const x = 4 + Math.floor(Math.random() * (m.w - 8)), y = 4 + Math.floor(Math.random() * (m.h - 8));
      if (!m.blocked(x, y) && !m.portalAt(x, y) && Math.abs(x - game.player.tx) + Math.abs(y - game.player.ty) > 20) { game.enterMap(m.id, x, y, 'down'); break; }
    }
    game.clock.minutes = Math.min(game.clock.minutes + 60, 25 * 60);
    sfx.radioStatic();
    game.openOverlay(new Dialog([
      'A pleasant voice, very close: "No harm meant." Then the static.',
      'Your watch says it is an hour later than it was. You are standing somewhere else on the ridge, and your feet are not tired at all.',
    ]));
  });
}

/** The Mothman's warning: a cold certainty about tomorrow. */
function mothmanOmen(game: Game): void {
  const nd = game.clock.day + 1;
  const w = rollWeather(nd, Math.floor((nd - 1) / 28) % 4);
  game.progress.days.omen = game.clock.day;
  game.openOverlay(new Dialog([
    'The red eyes hold yours for a moment longer than they should. Then it is gone, and you are left with something you did not have before: a cold, certain knowledge of tomorrow.',
    `Tomorrow: ${WEATHER_LABEL[w.morning]}${w.evening !== w.morning ? `, and ${WEATHER_LABEL[w.evening]} by evening` : ''}. You are sure of it the way you are sure of your own name.`,
  ]));
}

/** What a trickster takes when it bolts. */
function theft(game: Game, def: CryptidDef): void {
  const inv = game.inv;
  const idx = inv.slots.map((s, i) => [s, i] as const).filter(([s]) => s && LOOSE.has(ITEMS[s.id]?.kind ?? '')).map(([, i]) => i);
  if (!idx.length) return;
  const i = idx[Math.floor(Math.random() * idx.length)], s = inv.slots[i]!;
  noteStolen(game, s.id, 1, def.id);
  inv.removeAt(i, 1);
  game.toast(`The ${def.name} snatched your ${ITEMS[s.id].name} on the way out! (It may turn up again.)`);
}

/** Record a stolen thing so it can come home in a few days. Always recorded, even on Gentle: an item taken is an item owed back. */
export function noteStolen(game: Game, id: string, n: number, by: string): void {
  game.progress.stolen.push({ id, n, by, back: game.clock.day + 2 + Math.floor(Math.random() * 3) });
}

const RETURNS = [
  (n: string) => `Your ${n} is on the porch step this morning, set down neatly, as if returned by someone with manners.`,
  (n: string) => `Your ${n} is hanging from the mailbox flag by a twist of grass.`,
  (n: string) => `Something dug a little hole by the garden gate overnight. In it: your ${n}, and a single acorn, as interest.`,
  (n: string) => `Your ${n} turned up on the woodpile, a little chewed.`,
];

/** Overnight: stolen things that come home (to the Storage Crate). */
export function returnsOvernight(game: Game): string[] {
  const p = game.progress, day = game.clock.day, out: string[] = [];
  p.stolen = p.stolen.filter((s) => {
    if (s.back > day) return true;
    if (Math.random() < 0.15) return false; // some things are just gone
    game.storage.add(s.id, s.n);
    out.push(`${RETURNS[Math.floor(Math.random() * RETURNS.length)](ITEMS[s.id]?.name ?? s.id)} (Put in your Storage Crate.)`);
    return false;
  });
  return out;
}

/**
 * What a hard ending costs, after the encounter overlay has closed.
 * `startled`: Startle hit 100 (vs. backing away or running out of shots).
 */
export function afterEncounter(game: Game, def: CryptidDef, startled: boolean): void {
  if (!startled) return;
  const d = dangerOf(def.id);
  if (d === 'mothman') { game.afterOverlays(() => mothmanOmen(game)); return; }
  if (!riskOn() || safeMap(game)) return;
  if (d === 'trick') theft(game, def);
  else if (d === 'indrid') game.afterOverlays(() => indridHour(game));
  else if (d === 'wendigo') game.afterOverlays(() => wendigoNight(game));
  else if (d === 'danger') game.afterOverlays(() => knockout(game, def));
}

/** Does this ending knock you down (so the encounter says so instead of "you scramble back")? */
export function charges(game: Game, def: CryptidDef): boolean {
  const apex = game.look.outfit === 'wendigo_mantle' || game.look.hat === 'antler_crown';
  const d = dangerOf(def.id);
  return riskOn() && !safeMap(game) && !apex && (d === 'danger' || d === 'wendigo');
}

/** A dangerous cryptid that could be out here (for the night stalker). */
export function stalkerFor(game: Game): CryptidDef {
  const here = [...DANGER].map((id) => CRYPTID_BY_ID[id]).filter((c) => c && c.maps.includes(game.cur.id));
  return here[Math.floor(Math.random() * here.length)] ?? CRYPTID_BY_ID.snarly_yow;
}

/** Startle builds faster while you're shaken. */
export function shaken(game: Game): boolean { return game.progress.days.shaken === game.clock.day; }
export function steady(game: Game): void { delete game.progress.days.shaken; }
