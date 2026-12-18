/**
 * Valley Resonance: the three paths ("Keep the Quiet" / "The Hollow Choir" /
 * "Strip the Ridge"), the tracker and its guardrail, the four Cryptid Altars and
 * their boons, the Hollow Choir's conversions, the path moves and gear, and the two
 * new endings. Data lives in src/data/resonance.ts; art in graphics/choirSprites.ts.
 *
 * Nothing in the core game depends on this: donations, restorations, shops, the
 * campaign, Harlan, the Rail Pass, the Deep Seam and every festival work on every path.
 *
 * Score model: one needle, 0-100, pointing from Keep the Quiet toward `resonancePath`.
 * Small acts move it (capped at LOCK_AT - 1). Only a pivotal act (a Tier 2 conversion,
 * signing the exclusivity ledger) crosses LOCK_AT, behind the guardrail confirmation,
 * and locks the path. Before the lock it can be walked back: quiet logs and kindness
 * pull it down, and each path has an explicit Step Back.
 */
import type { Game } from './game';
import type { ConductKind } from './story';
import type { Stop } from '../data/npcs';
import type { Look } from '../graphics/playerSprite';
import type { Canv } from '../graphics/canvas';
import type { Dir } from '../util';
import {
  ALTARS, ALTAR_BY_ID, AltarDef, BOON_DESC, BOON_NAME, BoonId, CHOIR, CHOIR_BY_ID, CHOIR_SIZE, CONVERT_LINES,
  ChoirMember, ELIAS_NEEDS, FESTIVAL_RES, GUARDRAIL_TEXT, LOCK_AT, PATH_GEAR, PATH_NAME, RES_BARKS, ResPath,
  ResonanceSave, SHIFT_BANNER, TIER2_OFFERINGS, TIER3_NEEDS, TRACKER_ACT,
} from '../data/resonance';
import { ITEMS } from '../data/items';
import { FISH_BY_ID } from '../data/fish';
import { O, T } from '../data/tiles';
import { isFriend, POINTS_PER_HEART } from '../data/friends';
import { friendState } from './friends';
import { goldCount } from './album';
import { Dialog } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { hex, P } from '../graphics/palette';
import { drawTextCentered, textWidth } from '../graphics/font';
import { RS, choirMarked, LOUNGERS } from '../graphics/choirSprites';
import { cryptidFrame } from '../graphics/cryptidSprites';

/* ---------------- State ---------------- */

export function res(game: Game): ResonanceSave { return game.progress.resonance; }

/** Which way the valley leans right now (a faint drift still counts as the quiet). */
export function pathOf(game: Game): ResPath {
  const r = res(game);
  if (r.resonanceLocked) return r.resonancePath;
  return r.resonanceScore >= 10 ? r.resonancePath : 'preservation';
}
export const lockedTo = (game: Game, p: ResPath): boolean => res(game).resonanceLocked && res(game).resonancePath === p;
/** The Choir's work is open: not locked to Strip the Ridge. */
const choirOpen = (game: Game): boolean => !lockedTo(game, 'exploitation');

/** The Journal shows the tracker from Act III, or as soon as anything has moved it. */
export function trackerVisible(game: Game): boolean {
  const r = res(game);
  return game.progress.act >= TRACKER_ACT || r.resonanceScore > 0 || r.resonanceLocked || r.choirFounded || game.progress.flags.has('choir_seed');
}

export function converted(game: Game, id: string): boolean { return res(game).convertedNpcs.includes(id); }
/** Townsfolk converted (Harlan isn't counted toward his own gate). */
export function townConverts(game: Game): number { return res(game).convertedNpcs.filter((id) => id !== 'vance').length; }
export function conversionPct(game: Game): number { return Math.round((res(game).convertedNpcs.length / CHOIR_SIZE) * 100); }

/* ---------------- The needle ---------------- */

const banner = { text: '', t: 0, path: 'preservation' as ResPath };

function flash(game: Game, p: ResPath): void {
  const lines = SHIFT_BANNER[p];
  banner.text = lines[(game.clock.day + res(game).resonanceScore) % lines.length];
  banner.t = 3.2;
  banner.path = p;
}

/**
 * Move the needle (never past the guardrail: that takes `guardrail`).
 * Preservation pulls it back toward 0; the opposite path pulls it down before it can flip.
 */
export function shift(game: Game, toward: ResPath, amount: number, quiet = false): void {
  if (amount <= 0) return;
  const r = res(game);
  const before = r.resonanceScore, path = r.resonancePath;
  if (toward === 'preservation') {
    if (r.resonanceLocked || r.resonanceScore <= 0) return;
    r.resonanceScore = Math.max(0, r.resonanceScore - amount);
    if (r.resonanceScore === 0) r.resonancePath = 'preservation';
  } else if (r.resonanceLocked) {
    if (r.resonancePath !== toward) return;
    r.resonanceScore = Math.min(100, r.resonanceScore + amount);
  } else if (r.resonancePath !== toward && r.resonanceScore > 0) {
    const left = r.resonanceScore - amount;
    if (left >= 0) r.resonanceScore = left;
    else { r.resonancePath = toward; r.resonanceScore = Math.min(LOCK_AT - 1, -left); }
    if (r.resonanceScore === 0) r.resonancePath = 'preservation';
  } else {
    r.resonancePath = toward;
    r.resonanceScore = Math.min(LOCK_AT - 1, r.resonanceScore + amount);
  }
  if (!quiet && (r.resonanceScore !== before || r.resonancePath !== path)) flash(game, r.resonanceScore < before && path !== 'preservation' && r.resonancePath === path ? 'preservation' : toward);
}

/**
 * The guardrail: a pivotal act asks before it locks the path. `commit` runs only if you cross.
 * Already locked on this path: it just runs. Locked on the other: refused.
 */
export function guardrail(game: Game, p: 'worship' | 'exploitation', commit: () => void): void {
  const r = res(game);
  if (r.resonanceLocked) {
    if (r.resonancePath === p) { commit(); return; }
    sfx.error(); game.notice(`The valley has already chosen ${PATH_NAME[r.resonancePath]}.`); return;
  }
  sfx.alert();
  game.openOverlay(new Dialog([...GUARDRAIL_TEXT[p]], [
    { label: 'Cross the line', fn: () => {
      r.resonancePath = p; r.resonanceLocked = true; r.resonanceScore = Math.max(r.resonanceScore, LOCK_AT);
      flash(game, p); sfx.thunder(); game.shake(0.6);
      game.progress.days.res_locked = game.clock.day;
      commit();
      lockRewards(game);
    } },
    { label: 'Not yet', fn: () => { sfx.cancel(); game.toast('You step back from the line. Nothing has changed.'); } },
  ]));
}

function lockRewards(game: Game): void {
  const r = res(game);
  if (r.resonancePath === 'worship') giveOnce(game, 'lantern_hood', 'hat');
  if (r.resonancePath === 'exploitation') giveOnce(game, 'signal_booster', 'item');
}

function giveOnce(game: Game, id: string, kind: 'hat' | 'outfit' | 'item'): boolean {
  const f = `resgear_${id}`;
  if (game.progress.flags.has(f)) return false;
  game.progress.flags.add(f);
  if (kind === 'item') { const left = game.inv.add(id, 1); if (left) game.storage.add(id, left); }
  else game.wardrobe.add(id);
  game.toast(`${kind === 'item' ? ITEMS[id].name : PATH_GEAR.find((g) => g.id === id)?.name ?? id} ${kind === 'item' ? 'added to your bag' : 'added to your wardrobe'}.`);
  return true;
}

/** How the encounter's outcome and your conduct nudge the needle (story.ts `conduct`). */
export function resonanceConduct(game: Game, kind: ConductKind, n: number): void {
  const harm: Partial<Record<ConductKind, number>> = { scared: 1, forced: 1, rifle: 1, exposed: 3, sold: 12 };
  const care: Partial<Record<ConductKind, number>> = { refused: 2, freed: 1, healed: 1 };
  if (harm[kind]) shift(game, 'exploitation', harm[kind]! * n, kind === 'scared' || kind === 'forced');
  else if (care[kind]) shift(game, 'preservation', care[kind]! * n);
}

/** Drawn over the HUD: a short, cryptic line when the needle moves. */
let lastT = 0;
export function drawResonanceBanner(game: Game, g: CanvasRenderingContext2D): void {
  const dt = Math.min(0.1, Math.max(0, game.time - lastT));
  lastT = game.time;
  if (banner.t <= 0) return;
  banner.t = Math.max(0, banner.t - dt);
  if (game.mode !== 'play') return;
  const a = Math.min(1, banner.t / 0.6, (3.2 - banner.t) / 0.4);
  const w = textWidth(banner.text) + 14, x = Math.round((game.w - w) / 2), y = 24;
  const col = banner.path === 'worship' ? P.VIOLET : banner.path === 'exploitation' ? P.AMBER : P.FERN;
  g.globalAlpha = 0.78 * a; g.fillStyle = hex(P.VOID); g.fillRect(x, y, w, 11);
  g.globalAlpha = a; g.fillStyle = hex(col); g.fillRect(x, y, w, 1); g.fillRect(x, y + 10, w, 1);
  drawTextCentered(g, banner.text, game.w / 2, y + 2, col);
  g.globalAlpha = 1;
}

/* ---------------- The altars ---------------- */

function altarOn(mapId: string): AltarDef | undefined { return ALTARS.find((a) => a.map === mapId); }
export function altarAwake(game: Game, id: string): boolean { return res(game).altarsAwake.includes(id); }
/** Keep the Quiet capstone: the Wayside Altar has been dedicated to the quiet. */
export function quietDedicated(game: Game): boolean { return game.progress.flags.has('quiet_dedicated'); }

function canDedicateQuiet(game: Game, a: AltarDef): boolean {
  return a.id === 'town' && !quietDedicated(game) && !altarAwake(game, 'town') && pathOf(game) === 'preservation'
    && game.progress.act >= 3 && (game.progress.conduct.gentle ?? 0) >= 15;
}

function altarOpen(game: Game, a: AltarDef, x: number, y: number): boolean {
  const m = game.getMap(a.map);
  if (!m.inBounds(x, y) || m.portalAt(x, y) || m.obj(x, y) !== O.NONE || m.blocked(x, y, false)) return false;
  const gr = m.ground(x, y);
  return gr !== T.PATH && gr !== T.BRIDGE && gr !== T.BOARDWALK && gr !== T.RAIL && gr !== T.PLATFORM && gr !== T.STEPS;
}

function altarAt(game: Game, a: AltarDef): [number, number] | null {
  const m = game.getMap(a.map);
  for (let r = 0; r <= 5; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const x = a.at[0] + dx, y = a.at[1] + dy;
    if (m.inBounds(x, y) && m.obj(x, y) === O.ALTAR) return [x, y];
  }
  return null;
}

/** Put the four altars in the world (once each; idempotent, run on load, new game and overnight). */
export function applyAltars(game: Game): void {
  for (const a of ALTARS) {
    if (altarAt(game, a)) continue;
    const m = game.getMap(a.map);
    search: for (let r = 0; r <= 5; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = a.at[0] + dx, y = a.at[1] + dy;
      if (!altarOpen(game, a, x, y)) continue;
      m.placeObject(m.idx(x, y), O.ALTAR);
      break search;
    }
  }
}

/** The altar's sprite (render.ts): dormant, or awake with a 2-frame glow. */
export function altarSprite(game: Game, mapId: string, time: number): Canv | null {
  const a = altarOn(mapId);
  if (!a) return null;
  const s = RS[`altar_${a.id}`];
  if (!s) return null;
  if (a.id === 'town' && quietDedicated(game)) return RS.altar_town_quiet?.[0] ?? s[0];
  return altarAwake(game, a.id) ? s[1 + (Math.floor(time * 1.5) % 2)] : s[0];
}

export function boonActive(game: Game, b: BoonId): boolean { return res(game).altarBoons[b] === game.clock.day; }

/** Fog and storm boons bend this evening's weather (re-applied after the day's roll). */
export function boonWeather(game: Game): void {
  if (boonActive(game, 'storm')) game.dayWeather = { ...game.dayWeather, evening: 'STORM' };
  else if (boonActive(game, 'fog')) game.dayWeather = { ...game.dayWeather, evening: 'FOG' };
}

export function altarPrompt(game: Game, tx: number, ty: number): string | null {
  return game.cur.obj(tx, ty) === O.ALTAR && altarOn(game.cur.id) ? 'ALTAR' : null;
}

/** What in the bag this altar would take (item ids). */
function offerable(game: Game, a: AltarDef): string[] {
  const out: string[] = [];
  for (const s of game.inv.slots) {
    if (!s || out.includes(s.id)) continue;
    if (a.takes === 'fish') { const f = FISH_BY_ID[s.id]; if (f && (f.rare || f.size === 'large' || f.size === 'lunker')) out.push(s.id); }
    else if (Array.isArray(a.takes) && (a.takes as readonly string[]).includes(s.id)) out.push(s.id);
  }
  return out;
}

function grantBoon(game: Game, a: AltarDef): void {
  const r = res(game);
  r.altarBoons[a.boon] = game.clock.day;
  r.altarBoons[`off_${a.id}`] = game.clock.day;
  boonWeather(game);
  sfx.trustChime();
  game.toast(`${BOON_NAME[a.boon]}: ${BOON_DESC[a.boon]}`);
}

function wake(game: Game, a: AltarDef): void {
  const r = res(game);
  if (r.altarsAwake.includes(a.id)) return;
  r.altarsAwake.push(a.id);
  shift(game, 'worship', 6);
}

/** Keep the Quiet capstone: dedicate the Wayside Altar, receive The Quiet Stone. */
function dedicateQuiet(game: Game, a: AltarDef): void {
  game.progress.flags.add('quiet_dedicated');
  const left = game.inv.add('quiet_stone', 1);
  if (left) game.storage.add('quiet_stone', left);
  sfx.fanfare();
  game.openOverlay(new Dialog([
    `You kneel on the clover and lay your hand flat on the moth scratched into the ${a.name}. You do not ask for anything. You promise to keep the quiet: to watch, to mend, to leave the ridge its dark.`,
    'The wax in the moth\'s wings warms under your palm. The clover around the stone settles, every leaf at once, like a held breath let out. Somewhere behind the Historical Society, a wind chime you never noticed goes still.',
    '(KEEP THE QUIET: the Wayside Altar is dedicated. You got The Quiet Stone: encounters start 5 Startle calmer while you keep the quiet.)',
  ]));
}

/** A on an altar: read it, wake it with an offering, take today's boon, or (Crossroads) douse it. */
export function altarInteract(game: Game, tx: number, ty: number): boolean {
  if (game.cur.obj(tx, ty) !== O.ALTAR) return false;
  const a = altarOn(game.cur.id);
  if (!a) return false;
  const r = res(game);
  const awake = altarAwake(game, a.id);
  if (!choirOpen(game)) { game.openOverlay(new Dialog([a.dormant, 'Nothing stirs. Since the ledger was signed, the stone is only stone.'])); return true; }
  if (canDedicateQuiet(game, a)) {
    game.openOverlay(new Dialog([
      a.dormant,
      'The clover around it is very still. You have kept the quiet long enough to promise something to it: not an offering, not a waking. A dedication.',
    ], [
      { label: 'Dedicate the altar to the quiet', fn: () => dedicateQuiet(game, a) },
      { label: 'Not yet', fn: () => undefined },
    ]));
    return true;
  }
  if (a.id === 'town' && quietDedicated(game)) {
    game.openOverlay(new Dialog([
      'The Wayside Altar, dedicated to the quiet. The moth in the fieldstone is traced in green moss now, and a strip of white cloth lies across the top. The clover around it is very still.',
      'It asks for nothing. You have already promised.',
    ]));
    return true;
  }
  // Step Back: creek water on the Crossroads stone (before the path locks).
  const held = game.selected;
  if (a.id === 'crossroads' && awake && held?.id === 'watering_can') {
    if (r.resonanceLocked) { game.notice('The water hisses off the stone and is gone. It is far past dousing now.'); return true; }
    if (game.water <= 0) { game.notice('Your watering can is empty. Fill it at the creek.'); return true; }
    game.openOverlay(new Dialog(['You hold the watering can over the warm stone. Creek water would put the tube out, and everything the Choir has started would go quiet with it.'], [
      { label: 'Douse the altar', fn: () => stepBackWorship(game) },
      { label: 'Leave it', fn: () => undefined },
    ]));
    return true;
  }
  const seeded = game.progress.flags.has('choir_seed');
  if (!awake && !seeded) {
    game.openOverlay(new Dialog([a.dormant, game.progress.act >= TRACKER_ACT
      ? 'It feels like it is waiting for something. Folks say the Crossroads plays an old tune at midnight, if you bring the radio.'
      : 'Old stone, older stories. Nora would know.']));
    return true;
  }
  if (a.takes === 'print') {
    if (!goldCount(game)) { game.openOverlay(new Dialog([awake ? a.awake : a.dormant, 'The four grooves look like they want a picture laid in them: a Gold print of something that trusted you.'])); return true; }
    if (r.altarBoons[`off_${a.id}`] === game.clock.day) { game.openOverlay(new Dialog([a.awake, 'You laid a print in the grooves today already. The stone is still warm from it.'])); return true; }
    game.openOverlay(new Dialog([awake ? a.awake : a.dormant, `Lay a Gold print in the grooves? (${a.takesText}) Grants ${BOON_NAME[a.boon]} for today.`], [
      { label: 'Lay a print', fn: () => { wake(game, a); grantBoon(game, a); shift(game, 'worship', 2); game.openOverlay(new Dialog(['You lay the print face-up where the four roads cross. When you pick it up again, it is warm, and the sky to the west has gone a bruised colour.'])); } },
      { label: 'Not now', fn: () => undefined },
    ]));
    return true;
  }
  if (r.altarBoons[`off_${a.id}`] === game.clock.day) { game.openOverlay(new Dialog([a.awake, 'It has had its offering today.'])); return true; }
  const items = offerable(game, a);
  if (!items.length) { game.openOverlay(new Dialog([awake ? a.awake : a.dormant, `It takes ${a.takesText}. You have nothing it wants in your bag.`])); return true; }
  game.openOverlay(new Dialog([awake ? a.awake : a.dormant, `Offer ${a.takesText}? Grants ${BOON_NAME[a.boon]} for today.${awake ? '' : ' (It would wake.)'}`], [
    ...items.slice(0, 4).map((id) => ({ label: ITEMS[id].name, fn: () => {
      if (!game.inv.remove(id, 1)) return;
      const first = !awake;
      wake(game, a); grantBoon(game, a); if (!first) shift(game, 'worship', 2);
      game.openOverlay(new Dialog([first ? `The ${a.name} wakes. ${a.awake}` : `You leave the ${ITEMS[id].name} on the ${a.name}. When you look again, it is gone.`]));
    } })),
    { label: 'Not now', fn: () => undefined },
  ]));
  return true;
}

/* ---------------- Founding the Choir ---------------- */

function seed(game: Game, amount: number): void {
  const f = game.progress.flags;
  if (f.has('choir_seed')) return;
  f.add('choir_seed'); f.add('choir_sigil');
  const cr = ALTAR_BY_ID.crossroads;
  wake(game, cr);
  shift(game, 'worship', amount);
  game.toast('Workbench: you can make Lantern Sigils now (BLUEPRINTS).');
}

/** After the Crossroads' midnight tune on the Static Radio (secrets.ts), Act III+ with a Gold print: hum along? */
export function ritualOffer(game: Game): void {
  const f = game.progress.flags;
  if (f.has('choir_seed') || game.progress.act < 3 || !goldCount(game) || !choirOpen(game)) return;
  game.afterOverlays(() => game.openOverlay(new Dialog([
    'The tune fades, but the hum under it doesn\'t. It is coming up out of the ground, through your boots. Your Gold print is warm in your pocket.',
    'Something is asking whether you know the words.',
  ], [
    { label: 'Hum along', fn: () => { seed(game, 10); game.openOverlay(new Dialog(['You hum. You don\'t know the words. It doesn\'t seem to matter.', 'The flat stone by the dead tree glows dull orange. A copper ring and a sliver of quartz lie in the north groove, wound together, warm: a Lantern Sigil, and the knowledge of how to make more.', '(The Hollow Choir: give a Sigil to a friend with 3 hearts or more.)'])); giveOnce(game, 'lantern_sigil', 'item'); } },
    { label: 'Switch it off', fn: () => { game.toast('You switch the radio off. The hum fades into crickets.'); } },
  ])));
}

/** Indrid's bargain accepted (storyMain.ts): the Choir's seed comes with it. */
export function resonanceIndrid(game: Game): void {
  if (!choirOpen(game)) return;
  seed(game, 12);
  giveOnce(game, 'lantern_sigil', 'item');
}

/* ---------------- Conversions ---------------- */

/** Hearts for anyone in the Choir roster (the Reverend and Reid aren't friends: services and story stand in). */
function heartsOf(game: Game, id: string): number {
  if (isFriend(id)) return Math.floor(friendState(game, id).pts / POINTS_PER_HEART);
  if (id === 'garrett') return Math.min(5, Math.floor(game.progress.sermons.length / 2));
  if (id === 'rowan') return game.progress.story.rowan === 'mentor' ? 4 : game.progress.story.rowan === 'rival' ? 3 : 0;
  return 0;
}

/** Why this person can't take a Sigil yet (null: they can). */
function convertBlock(game: Game, m: ChoirMember): string | null {
  const r = res(game);
  if (m.tier === 4) return 'only a lantern will do';
  if (!game.progress.flags.has('choir_seed') || !altarAwake(game, 'crossroads')) return 'the Choir has no voice yet';
  if (game.inv.count('lantern_sigil') < 1) return 'you need a Lantern Sigil';
  const h = heartsOf(game, m.id);
  if (m.tier === 1 && h < 3) return '3 hearts first';
  if (m.tier === 2) {
    if (h < 3) return '3 hearts first';
    if (r.altarsAwake.length < 2) return 'two altars awake first';
    if (!TIER2_OFFERINGS.some((o) => game.inv.count(o) > 0)) return 'an offering: honeycomb, apple butter or silver silk';
  }
  if (m.tier === 3) {
    if (h < 4) return '4 hearts first';
    if (townConverts(game) < TIER3_NEEDS) return `half the valley humming first (${townConverts(game)}/${TIER3_NEEDS})`;
    if (!goldCount(game)) return 'a 3-star Gold print to show';
  }
  return null;
}

function convert(game: Game, m: ChoirMember): void {
  const r = res(game);
  if (!game.inv.remove('lantern_sigil', 1)) return;
  if (m.tier === 2) { const o = TIER2_OFFERINGS.find((x) => game.inv.count(x) > 0); if (o) game.inv.remove(o, 1); }
  r.convertedNpcs.push(m.id);
  const founded = !r.choirFounded;
  r.choirFounded = true;
  if (r.resonanceLocked) r.resonanceScore = Math.min(100, Math.max(r.resonanceScore + 7, conversionPct(game)));
  else shift(game, 'worship', 7, true);
  flash(game, 'worship');
  sfx.trustChime();
  const lines = [...CONVERT_LINES[m.id]];
  lines.push(`(${m.name} joined the Hollow Choir. ${r.convertedNpcs.length}/${CHOIR_SIZE}.)`);
  if (founded) lines.push('THE HOLLOW CHOIR IS FOUNDED. They gather behind the Historical Society after ten at night.');
  game.openOverlay(new Dialog(lines));
}

/** Talk-menu choices for the Choir (talk.ts adds them before Chat). */
export function choirChoices(game: Game, npcId: string): Array<{ label: string; fn: () => void }> {
  const m = CHOIR_BY_ID[npcId];
  if (!m || m.tier === 4 || converted(game, npcId) || !choirOpen(game)) return [];
  if (!game.progress.flags.has('choir_seed') || game.inv.count('lantern_sigil') < 1) return [];
  return [{ label: 'Lantern Sigil', fn: () => {
    const why = convertBlock(game, m);
    if (why) { sfx.error(); game.openOverlay(new Dialog([`${m.name.toUpperCase()} turns the Sigil over, curious, and hands it back. (Not yet: ${why}.)`])); return; }
    const ask = [`You hold out the Lantern Sigil. ${m.name} goes very still, listening to it hum.`];
    if (m.tier === 2) guardrail(game, 'worship', () => convert(game, m));
    else if (m.tier === 3 && !res(game).resonanceLocked) { sfx.error(); game.openOverlay(new Dialog([...ask, `${m.name} shakes their head. "Not while the valley's still making up its mind."`])); }
    else game.openOverlay(new Dialog(ask, [{ label: 'Offer it', fn: () => convert(game, m) }, { label: 'Not now', fn: () => undefined }]));
  } }];
}

/** Harlan on the ridge, waiting for a light: the Unburdened Lantern (talk.ts, before story talk). */
export function eliasLantern(game: Game, npcId: string): boolean {
  if (npcId !== 'vance' || !lockedTo(game, 'worship') || converted(game, 'vance')) return false;
  if (game.inv.count('unburdened_lantern') < 1) return false;
  game.openOverlay(new Dialog([
    'You hold out the Unburdened Lantern. Harlan looks at his own radio key, wound into the brass, for a long time.',
    'HARLAN: "[sad] Danny used to say the ridge sounded like a church with the doors open." He takes it. The Sigil inside catches, and the cabin fills with a soft violet-green.',
    'HARLAN: "[happy] I can hear them. All of them. Nora is singing flat." He laughs, wet-eyed. "She always did."',
    'HARLAN: "Go on down. Tell her I\'m coming. With a light to carry, this time."',
  ], [{ label: 'Walk down together', fn: () => {
    game.inv.remove('unburdened_lantern', 1);
    const r = res(game);
    r.convertedNpcs.push('vance'); r.resonanceScore = 100;
    game.progress.flags.add('elias_choir'); game.progress.flags.delete('elias_hum');
    flash(game, 'worship'); sfx.fanfare();
    game.openOverlay(new Dialog(['(Harlan joined the Hollow Choir: 15/15. Pine Holler is fully awake.)']));
  } }]));
  return true;
}

/* ---------------- Step back ---------------- */

function stepBackWorship(game: Game): void {
  const r = res(game);
  game.water = 0;
  r.resonanceScore = 0; r.resonancePath = 'preservation'; r.choirFounded = false;
  r.convertedNpcs = []; r.altarsAwake = []; r.altarBoons = {};
  game.progress.flags.delete('choir_seed');
  flash(game, 'preservation'); sfx.water();
  game.openOverlay(new Dialog([
    'The creek water hits the stone and goes up in steam. The tube in the north groove pops, and goes dark.',
    'Down in the valley, one by one, the paper lanterns go out. In the morning, nobody quite remembers why they\'d hung them.',
    '(You stepped back. The valley is quiet again: Keep the Quiet, 0%.)',
  ]));
}

/** The exclusivity ledger from the hotbar: sign it (the guardrail) or tear it up (step back). */
export function resonanceUse(game: Game, id: string): boolean {
  if (id !== 'exclusivity_ledger') return false;
  const r = res(game);
  if (lockedTo(game, 'exploitation')) { game.notice('Signed and countersigned. Allegheny keeps the original.'); return true; }
  game.openOverlay(new Dialog(['THE EXCLUSIVITY LEDGER. Allegheny Wireless & V. Voss Fine Prints: exclusive rights to the ridge, its signal and its pictures, in perpetuity. There is a line for your name.'], [
    { label: 'Sign it', fn: () => guardrail(game, 'exploitation', () => {
      game.inv.remove('exclusivity_ledger', 1);
      game.openOverlay(new Dialog(['You sign. By the next morning there is a surveyor\'s stake on the Crossroads and a man from Allegheny Wireless asking Ida for the Wi-Fi password.', '(Strip the Ridge is locked in.)']));
    }) },
    { label: 'Tear it up', fn: () => {
      game.inv.remove('exclusivity_ledger', 1);
      r.resonanceScore = 0; r.resonancePath = 'preservation';
      game.progress.flags.add('ledger_torn');
      flash(game, 'preservation'); sfx.confirm();
      game.openOverlay(new Dialog(['You tear the ledger in half, then in half again, and feed it to the porch stove.', '(You stepped back. Keep the Quiet, 0%.)']));
    } },
    { label: 'Put it away', fn: () => undefined },
  ]));
  return true;
}

/* ---------------- Overnight ---------------- */

/** Morning lines: path gear, the ledger, villagers' gifts, the lantern rite. */
export function resonanceOvernight(game: Game): string[] {
  const out: string[] = [];
  const r = res(game), f = game.progress.flags, pth = pathOf(game);
  if (pth === 'preservation' && game.progress.act >= 3 && (game.progress.conduct.gentle ?? 0) >= 5 && giveOnce(game, 'steward_mantle', 'outfit'))
    out.push('Nora left a parcel on your porch: a Ranger Steward\'s Mantle, and a note: "For keeping the quiet."');
  if (pth === 'preservation' && (game.progress.conduct.gentle ?? 0) >= 15 && giveOnce(game, 'archivist_lens', 'hat'))
    out.push('Nora sent up her Archivist Lens overnight: "You see them better than I ever did, dear."');
  if (r.choirFounded && pathOf(game) === 'worship' && giveOnce(game, 'moth_cloak', 'outfit'))
    out.push('A Moth-Wing Cloak was folded on your porch swing this morning. Nobody saw who left it.');
  if (lockedTo(game, 'worship')) giveOnce(game, 'lantern_hood', 'hat');
  if (r.resonancePath === 'exploitation' && r.resonanceScore >= 25 && giveOnce(game, 'collector_case', 'item'))
    out.push('A courier from V. Voss Fine Prints left a plum leather case on the porch. "For your better pictures."');
  if (r.resonancePath === 'exploitation' && !r.resonanceLocked && r.resonanceScore >= 30 && !f.has('ledger_sent') && !f.has('ledger_torn')) {
    f.add('ledger_sent');
    const left = game.inv.add('exclusivity_ledger', 1); if (left) game.storage.add('exclusivity_ledger', left);
    out.push('An envelope from Allegheny Wireless & V. Voss: an Exclusivity Ledger, awaiting your signature. (Use it from the hotbar.)');
  }
  // Locked worship: the town pays in kind every third morning.
  if (lockedTo(game, 'worship') && game.clock.day % 3 === 0) {
    const gifts = ['wild_honeycomb', 'pine_resin', 'brimstone_incense', 'silver_silk', 'glow_shroom', 'crushed_quartz'];
    const id = gifts[game.clock.day % gifts.length];
    if (ITEMS[id]) { const left = game.inv.add(id, 1); if (left) game.storage.add(id, left); out.push(`The Choir left a ${ITEMS[id].name} on your doorstep, wrapped in a moth-patterned cloth.`); }
  }
  // The lantern rite: Nora's radio key, three quarters of the town humming, after the finale.
  if (lockedTo(game, 'worship') && f.has('finale') && townConverts(game) >= ELIAS_NEEDS && !f.has('elias_lantern_rite')) {
    f.add('elias_lantern_rite');
    out.push('Nora slipped a note under your door: "He needs a light to carry. His key, a little silk, and one of your Sigils. You know how." (Workbench: Unburdened Lantern.)');
  }
  return out;
}

/** Twice-a-second housekeeping (from the campaign tick). */
export function resonanceTick(game: Game): void {
  const r = res(game);
  if (!r.eliasLanternCrafted && game.inv.count('unburdened_lantern') > 0) r.eliasLanternCrafted = true;
  // Older saves that already accepted Indrid's bargain hear the seed once.
  if (!game.progress.flags.has('res_seeded')) {
    game.progress.flags.add('res_seeded');
    if (game.progress.story.indrid === 'bargain' && choirOpen(game) && !game.progress.flags.has('choir_seed')) seed(game, 12);
  }
}

/* ---------------- Encounters ---------------- */

/** Path moves in the Field Kit, by category. */
export function pathMoves(game: Game, cat: 'bait' | 'signal' | 'document' | 'stealth'): string[] {
  const p = pathOf(game), r = res(game);
  if (cat === 'stealth' && p === 'preservation' && game.progress.act >= 2) return ['steward_focus'];
  if (cat === 'signal' && p === 'worship' && (r.choirFounded || r.resonanceLocked)) return ['attune'];
  if (cat === 'document' && p === 'exploitation' && (r.resonanceScore >= 10 || r.resonanceLocked)) return ['flash_rig'];
  return [];
}

/** Starting Trust and Startle from boons and path gear. */
export function resonanceIntro(game: Game, night: boolean): { trust: number; startle: number; lines: string[] } {
  const out = { trust: 0, startle: 0, lines: [] as string[] };
  if (boonActive(game, 'calm')) { out.trust += 15; out.lines.push('The Wayside Altar\'s calm hangs about you. It is less afraid. (+15 Trust)'); }
  if (game.look.outfit === 'steward_mantle' && pathOf(game) === 'preservation') { out.startle -= 10; out.lines.push('The Steward\'s Mantle smells of the woods. (-10 Startle)'); }
  if (quietDedicated(game) && pathOf(game) === 'preservation') { out.startle -= 5; out.lines.push('The Quiet Stone is warm in your pocket. (-5 Startle)'); }
  if (game.look.outfit === 'moth_cloak' && pathOf(game) === 'worship' && night) { out.trust += 10; out.lines.push('It sees the moth on your shoulders, and knows you. (+10 Trust)'); }
  return out;
}

/** A Gold photo's Trust bar, after the Archivist Lens. */
export function goldNeedBonus(game: Game): number {
  return game.look.hat === 'archivist_lens' && pathOf(game) === 'preservation' ? 10 : 0;
}

/** After an encounter: quiet logs pull toward the quiet, the Flash-Rig toward the buyers. */
export function resonanceAfterEncounter(game: Game, logged: boolean, endStartle: number, rigged: boolean): void {
  if (logged && endStartle <= 0) shift(game, 'preservation', 1);
  if (rigged) shift(game, 'exploitation', logged ? 2 : 1);
}

/* ---------------- Odds & prices ---------------- */

/** Replaces the old flat festival x3: x4 locked to the Choir, x1.5 locked to the buyers, else x3. */
export function festivalRareFactor(game: Game): number {
  return lockedTo(game, 'worship') ? 4 : lockedTo(game, 'exploitation') ? 1.5 : 3;
}

export function resonanceRareMult(game: Game): number {
  let k = 1;
  if (boonActive(game, 'rare')) k *= 2;
  if (game.look.hat === 'lantern_hood' && pathOf(game) === 'worship' && game.clock.phase() !== 'day') k *= 1.25;
  if (game.progress.days.rig === game.clock.day) k *= 0.5;
  if (lockedTo(game, 'exploitation') && !game.isFestival()) k *= 0.85;
  return k;
}

/** Ship/sell price multiplier (skills.ts sellPrice). */
export function resonancePrice(game: Game, id: string): number {
  if (pathOf(game) !== 'exploitation') return 1;
  let k = 1;
  if (id === 'tabloid_print' && game.inv.count('collector_case') + game.storage.count('collector_case') > 0) k *= 2;
  if (game.inv.count('signal_booster') + game.storage.count('signal_booster') > 0) k *= 1.5;
  return k;
}

/** Locked to the Choir, outside buyers don't come up the road (Voss, the tower). */
export const buyersBarred = (game: Game): boolean => lockedTo(game, 'worship');

/* ---------------- The town's remarks ---------------- */

export function resonanceBark(game: Game, npcId: string): string | null {
  const r = res(game), b = game.progress.barks;
  let key: keyof typeof RES_BARKS | null = null;
  if (game.isFestival() && trackerVisible(game)) {
    // Once a festival night, from whoever you talk to first.
    const k = `res:fest_${game.clock.day}`;
    if (!(k in b) && npcId !== 'voss') { b[k] = game.clock.day; return FESTIVAL_RES[pathOf(game)]; }
  }
  if (r.resonancePath === 'worship' && r.resonanceScore > 0) key = r.resonanceLocked ? 'worship_locked' : 'worship_drift';
  else if (r.resonancePath === 'exploitation' && r.resonanceScore > 0) key = r.resonanceLocked ? 'exploit_locked' : 'exploit_drift';
  else if (game.progress.act >= 3 && (game.progress.conduct.gentle ?? 0) >= 8) key = 'preservation';
  if (!key) return null;
  const lines = RES_BARKS[key];
  // Each remark once in the whole town, one a day.
  if (b['res:last'] === game.clock.day) return null;
  for (let i = 0; i < lines.length; i++) {
    const k = `res:${key}_${i}`;
    if (k in b) continue;
    b[k] = game.clock.day; b['res:last'] = game.clock.day;
    return lines[i];
  }
  return null;
}

/* ---------------- How converts look ---------------- */

function tierOf(id: string): number { return CHOIR_BY_ID[id]?.tier ?? 0; }

/** A person's look with the Choir's clothes (render.ts and speaker.ts; event costumes come first). */
export function choirLook(game: Game, id: string, base: Look): Look {
  if (!converted(game, id)) return base;
  const m = CHOIR_BY_ID[id];
  const mins = game.clock.minutes;
  if (m.tier === 2) return { outfit: 'npc_choir_shawl', hat: m.mask ? `npc_choir_${mins >= 18 * 60 ? 'mask' : 'maskup'}_${m.mask}` : base.hat };
  if (m.tier >= 3 && (mins >= 19 * 60 || mins < 5 * 60)) return { outfit: 'npc_choir_cloak', hat: 'npc_choir_hood' };
  return base;
}

/** The marks over the sprite: the pin, the dusk lantern, the night eyes. */
export function choirMarks(game: Game, id: string): { pin: boolean; lantern: boolean; eyes: boolean } {
  if (!converted(game, id)) return { pin: false, lantern: false, eyes: false };
  const t = tierOf(id), mins = game.clock.minutes, night = mins >= 19 * 60 || mins < 5 * 60;
  return { pin: t === 1 || (t >= 3 && !night), lantern: t === 1 && mins >= 18 * 60, eyes: t >= 3 && night };
}

/** One person's sprite with everything applied (used by render.ts and the dialogue portrait). */
export function npcSprite(game: Game, id: string, base: Canv, dir: Dir): Canv {
  return choirMarked(base, dir, choirMarks(game, id));
}

/* ---------------- Gatherings ---------------- */

export function townAwake(game: Game): boolean {
  if (!lockedTo(game, 'worship') || !converted(game, 'vance')) return false;
  const rowanStory = game.progress.story.rowan;
  const rowanHere = !!rowanStory && rowanStory !== 'alone' && rowanStory !== 'warned' && !game.progress.flags.has('rowan_gone');
  return CHOIR.every((m) => converted(game, m.id) || (m.id === 'rowan' && !rowanHere));
}

/** Where a convert goes at night: behind the Society (22:00-24:00), or the fountain circle once locked (23:00-01:00). */
export function choirStop(game: Game, id: string): Stop | null {
  if (!converted(game, id) || !choirOpen(game)) return null;
  if (id === 'garrett' && game.clock.weekday !== 'Sun') return null;
  if (id === 'vance' && !game.progress.flags.has('elias_choir')) return null;
  const mins = game.clock.minutes;
  const order = res(game).convertedNpcs.indexOf(id), n = res(game).convertedNpcs.length;
  if (lockedTo(game, 'worship') && mins >= 23 * 60 && mins < 25 * 60) {
    const a = (order / Math.max(1, n)) * Math.PI * 2;
    const x = Math.round(37.5 + Math.cos(a) * 4), y = Math.round(28.5 + Math.sin(a) * 3);
    const dir: Dir = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? (Math.cos(a) > 0 ? 'left' : 'right') : Math.sin(a) > 0 ? 'up' : 'down';
    return { map: 'PINE_HOLLOW_TOWN', x, y, dir, wander: 0, tag: 'choir' };
  }
  const end = lockedTo(game, 'worship') ? 23 * 60 : 24 * 60;
  if (tierOf(id) === 1 || !res(game).resonanceLocked) {
    if (mins >= 22 * 60 && mins < end) return { map: 'PINE_HOLLOW_TOWN', x: 34 + (order % 7), y: 12, dir: 'up', wander: 0, tag: 'choir' };
  }
  return null;
}

/* ---------------- Drawing the awake town ---------------- */

interface Drawable { y: number; fn: (g: CanvasRenderingContext2D) => void }

/** Depth-sorted pieces for the town: barn stars and watcher lanterns on cottages, the shrine, the loungers. */
export function choirDrawables(game: Game, time: number, cx: number, cy: number, lights: Array<{ x: number; y: number; r: number; flicker?: boolean }>): Drawable[] {
  const out: Drawable[] = [];
  const m = game.cur;
  if (m.id !== 'PINE_HOLLOW_TOWN' || !choirOpen(game)) return out;
  const r = res(game), mins = game.clock.minutes, dusk = mins >= 17 * 60 || mins < 5 * 60;
  const t2 = r.convertedNpcs.filter((id) => tierOf(id) === 2).length;
  if (t2) {
    const houses = m.def.structures.filter((s) => s.kind === 'house').slice(0, t2 + 1);
    for (const s of houses) {
      const sx = s.door.x * 16 - cx, sy = s.door.y * 16 - cy;
      if (sx < -32 || sy < -48 || sx > game.w + 32 || sy > game.h + 48) continue;
      const star = RS.barnstar[0], wat = RS.watcher[Math.floor(time * 2) % 2];
      out.push({ y: s.door.y * 16 + 15, fn: (g) => { g.drawImage(star, sx + 14, sy - 30); g.drawImage(wat, sx - 6, sy - 14); } });
      if (dusk) lights.push({ x: sx - 4, y: sy - 10, r: 12, flicker: true });
    }
  }
  if (townAwake(game)) {
    const fx = 37 * 16 - cx, fy = 30 * 16 - cy;
    const sh = RS.shrine[Math.floor(time * 1.2) % 2];
    out.push({ y: 30 * 16 + 2, fn: (g) => g.drawImage(sh, fx, fy - sh.height) });
    if (dusk) {
      lights.push({ x: fx + 16, y: fy - 22, r: 40, flicker: true });
      for (const l of LOUNGERS) {
        const lx = l.x * 16 - cx, ly = l.y * 16 - cy;
        if (lx < -32 || ly < -32 || lx > game.w + 32 || ly > game.h + 32) continue;
        const img = cryptidFrame(l.id, 'normal', Math.floor(time * 1.5 + l.x) % 2);
        out.push({ y: l.y * 16 + 15, fn: (g) => { g.globalAlpha = l.alpha; g.drawImage(img, lx - 4, ly + 16 - img.height); g.globalAlpha = 1; } });
      }
    }
  }
  return out;
}

/** After the lighting: violet-green lamp halos and the dusk fog, once the Choir has the town. */
export function drawChoirGlow(game: Game, g: CanvasRenderingContext2D, cx: number, cy: number, time: number): void {
  const m = game.cur;
  if (m.id !== 'PINE_HOLLOW_TOWN' || !choirOpen(game)) return;
  const r = res(game), mins = game.clock.minutes, dusk = mins >= 18 * 60 || mins < 5 * 60;
  if (!dusk) return;
  const awake = townAwake(game);
  const t2 = r.convertedNpcs.some((id) => tierOf(id) === 2);
  if (awake) {
    const x0 = Math.max(0, Math.floor(cx / 16)), y0 = Math.max(0, Math.floor(cy / 16));
    const x1 = Math.min(m.w - 1, Math.ceil((cx + game.w) / 16)), y1 = Math.min(m.h - 1, Math.ceil((cy + game.h) / 16));
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (m.obj(x, y) !== O.LAMP) continue;
      const px = x * 16 + 8 - cx, py = y * 16 - 10 - cy;
      const k = 0.5 + 0.5 * Math.sin(time * 1.7 + x * 0.9);
      const grd = g.createRadialGradient(px, py, 0, px, py, 22);
      grd.addColorStop(0, `rgba(${k > 0.5 ? '140,109,156' : '142,196,136'},0.35)`);
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grd; g.fillRect(px - 22, py - 22, 44, 44);
    }
    g.restore();
  }
  // A low fog off the cottages once the keepers are humming.
  if (t2 || awake) {
    const a = awake ? 0.16 : 0.09;
    g.fillStyle = hex(P.MOON);
    for (let i = 0; i < 6; i++) {
      const yy = ((i * 37 + time * 4) % (game.h + 40)) - 20;
      g.globalAlpha = a * (0.6 + 0.4 * Math.sin(time * 0.4 + i));
      g.fillRect(0, Math.round(game.h - yy * 0.35 - 24), game.w, 6 + (i % 3) * 3);
    }
    g.globalAlpha = 1;
  }
}

/* ---------------- Endings ---------------- */

export type PathEnding = 'choir' | 'commercial' | null;
/** Which path ending the finale's dawn becomes (null: the usual station or ridge dawn). */
export function resonanceEnding(game: Game): PathEnding {
  if (lockedTo(game, 'worship')) return 'choir';
  if (lockedTo(game, 'exploitation')) return 'commercial';
  return null;
}

/** Harlan waits on the ridge after a Choir dawn until the lantern comes (npcs.ts reads the flag). */
export function eliasHumming(game: Game): boolean {
  return game.progress.flags.has('elias_hum') && !game.progress.flags.has('elias_choir');
}

/* ---------------- NEXT STEPS ---------------- */

/** One live lead for the Valley Resonance (hints.ts). */
export function resonanceLead(game: Game): { text: string; hot?: boolean } | null {
  const r = res(game), f = game.progress.flags;
  if (game.inv.count('unburdened_lantern') && lockedTo(game, 'worship') && !converted(game, 'vance')) return { text: 'THE CHOIR: carry the Unburdened Lantern up Radio Ridge to Harlan at the warden cabin.' };
  if (f.has('elias_lantern_rite') && !r.eliasLanternCrafted) return { text: 'THE CHOIR: make the Unburdened Lantern at the Workbench (the brass radio key from Nora\'s 5-heart night scene in the Archive Basement, plus moth scale or silver silk, and a Sigil).' };
  if (canDedicateQuiet(game, ALTAR_BY_ID.town)) return { text: 'KEEP THE QUIET: the Wayside Altar behind the Historical Society is waiting for a dedication.', hot: true };
  if (game.inv.count('exclusivity_ledger')) return { text: 'THE LEDGER: sign it or tear it up (use it from the hotbar). Signing locks Strip the Ridge.' };
  if (f.has('choir_seed') && !r.choirFounded) return { text: 'THE CHOIR: give a Lantern Sigil to a friend with 3 hearts (Wren, Leo, Amara, Milo or Artie).' };
  if (!f.has('choir_seed') && game.progress.act >= 3 && goldCount(game) && choirOpen(game) && !r.resonanceScore) return { text: 'Folks say the Crossroads plays an old tune at midnight, if you bring the Static Radio and a Gold print.' };
  return null;
}

/* ---------------- The Journal page ---------------- */

export function resonancePageLines(game: Game): string[] {
  const r = res(game), p = pathOf(game);
  const out: string[] = [];
  out.push(`LEANING: ${PATH_NAME[p]}${r.resonanceLocked ? ' (LOCKED)' : ''}`);
  out.push(r.resonanceScore ? `${PATH_NAME[r.resonancePath]}: ${r.resonanceScore}%` : 'The needle rests at the quiet.');
  if (!r.resonanceLocked) {
    out.push(`At ${LOCK_AT}% the valley asks once, and then it holds.`);
    if (r.resonancePath === 'worship' && r.resonanceScore) out.push('Step back: douse the Crossroads Altar with creek water.');
    if (r.resonancePath === 'exploitation' && r.resonanceScore) out.push('Step back: tear up the exclusivity ledger (or keep logging quietly).');
  }
  out.push('');
  if (game.progress.flags.has('choir_seed') || r.choirFounded) {
    out.push(`HOLLOW CHOIR: ${r.convertedNpcs.length}/${CHOIR_SIZE} (${conversionPct(game)}%)`);
    for (const t of [1, 2, 3, 4] as const) {
      const ms = CHOIR.filter((m) => m.tier === t);
      out.push(`  Tier ${t}: ${ms.map((m) => (converted(game, m.id) ? m.name : '?')).join(', ')}`);
    }
    if (game.progress.flags.has('choir_awake')) out.push('  The town is fully awake. The fountain beat has been sung.');
    out.push('');
  }
  out.push('ALTARS:');
  for (const a of ALTARS) out.push(`  ${a.name}: ${a.id === 'town' && quietDedicated(game) ? 'dedicated to the quiet' : altarAwake(game, a.id) ? `awake, ${BOON_NAME[a.boon]}${boonActive(game, a.boon) ? ' (today)' : ''}` : 'dormant'}`);
  if (canDedicateQuiet(game, ALTAR_BY_ID.town)) out.push('  The Wayside Altar is waiting for a promise.');
  out.push('');
  const gear = PATH_GEAR.filter((g) => g.path === p || game.wardrobe.has(g.id) || game.inv.count(g.id) > 0);
  if (gear.length) { out.push('PATH GEAR:'); for (const g of gear) out.push(`  ${g.name}: ${g.perk}`); }
  return out;
}
