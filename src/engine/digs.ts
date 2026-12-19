/**
 * Dig spots, geodes, the museum's Valley Artifacts and Hollow Minerals wings,
 * the Hollow Completion tracker, and Caleb's year-end review (data in
 * src/data/digs.ts).
 */
import { agnesReaction, totalDonations } from '../data/donations';
import { applyUpgrades } from './artisan';
import { markMilestone } from './barks';
import { NPCS_BY_ID } from '../data/npcs';
import type { Game } from './game';
import type { MapId } from '../data/mapgen';
import { O, T } from '../data/tiles';
import { ITEMS, CROPS } from '../data/items';
import { HOLLER_CRYPTIDS } from '../data/cryptids';
import { RECIPES } from '../data/economy';
import { PROJECTS } from '../data/restoration';
import { FRIENDS, MAX_HEARTS, type FriendId } from '../data/friends';
import { SKILL_IDS } from '../data/skills';
import { ARTIFACTS, MINERALS, GEODES, ALMANAC_LEAVES, ARTIFACT_MILESTONES, MINERAL_MILESTONES, REVIEW_CATEGORIES } from '../data/digs';
import { Dialog, type Choice } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { gainXp, skillLevel, xpProgress } from './skills';
import { hearts, friendState } from './friends';
import { funded } from './restoration';
import { applyStoryProps } from './storyProps';

export interface YearSnap { shipped: number; logged: number; rare: number; museum: number; projects: number; sermons: number }
export interface DigSave {
  spots: string[];
  artifacts: string[];
  minerals: string[];
  shipped: string[];
  crafted: string[];
  snap: YearSnap | null;
  /** Year -> stars awarded. */
  stars: Record<string, number>;
  /** Years whose review is owed (Winter 28 and the Spring 1-7 grace week were both missed). */
  pending: number[];
}
export const freshDigs = (): DigSave => ({ spots: [], artifacts: [], minerals: [], shipped: [], crafted: [], snap: null, stars: {}, pending: [] });

const DIG_MAPS: readonly MapId[] = ['CABIN_YARD', 'PINE_TRAIL_AND_ORCHARD', 'CRANBERRY_BOG_AND_SPRINGS', 'OLD_GROWTH_AND_SAWMILL', 'RADIO_RIDGE_AND_CROSSROADS'];
const DIGGABLE = new Set<number>([T.GRASS, T.FOREST, T.CLOVER, T.ROCKY, T.HEMLOCK]);
const ARTIFACT_IDS = ARTIFACTS.map((a) => a[0]);
const MINERAL_IDS = MINERALS.map((a) => a[0]);

/* ------------------------------------------------------------------ */
/* Dig spots                                                           */
/* ------------------------------------------------------------------ */

/** Overnight: yesterday's spots grow over; new ones turn up (more after rain, and in the spring thaw). */
export function digsOvernight(game: Game): string[] {
  const d = game.progress.digs;
  const lines = reviewOvernight(game);
  for (const k of d.spots) {
    const [map, i] = k.split(':');
    const m = game.getMap(map as MapId), idx = Number(i);
    if (m.objects[idx] === O.DIG_SPOT) m.removeObject(idx);
  }
  d.spots = [];
  const wet = game.dayWeather.morning === 'RAIN' || game.dayWeather.morning === 'STORM';
  const thaw = game.clock.season === 'Spring' && ((game.clock.day - 1) % 28) < 7;
  const per = 2 + (wet ? 2 : 0) + (thaw ? 2 : 0);
  for (const id of DIG_MAPS) {
    const m = game.getMap(id);
    let placed = 0;
    for (let tries = 0; tries < 300 && placed < (id === 'CABIN_YARD' ? 1 : per); tries++) {
      const x = 2 + Math.floor(Math.random() * (m.w - 4)), y = 2 + Math.floor(Math.random() * (m.h - 4)), i = m.idx(x, y);
      if (!DIGGABLE.has(m.ground(x, y)) || m.objects[i] !== O.NONE || m.portalAt(x, y) || m.plotIndex(x, y) >= 0 || m.forage.has(i)) continue;
      m.placeObject(i, O.DIG_SPOT);
      d.spots.push(`${id}:${i}`);
      placed++;
    }
  }
  return wet ? [...lines, 'The rain has turned up the ground: more dig spots than usual out in the valley today.'] : lines;
}

function geodeFor(map: MapId): string {
  if (map === 'CRANBERRY_BOG_AND_SPRINGS' || map === 'PINE_TRAIL_AND_ORCHARD' || map === 'CABIN_YARD') return Math.random() < 0.8 ? 'river_geode' : 'quartz_nodule';
  if (map === 'OLD_GROWTH_AND_SAWMILL') return Math.random() < 0.7 ? 'coal_geode' : 'river_geode';
  return Math.random() < 0.6 ? 'quartz_nodule' : 'coal_geode';
}

/** One find from the ground. */
function roll(game: Game, map: MapId): [string, number] | ['coins', number] {
  const r = Math.random();
  if (r < 0.26) return ['clay', 1 + Math.floor(Math.random() * 2)];
  if (r < 0.40) return ['coins', 10 + Math.floor(Math.random() * 35)];
  if (r < 0.52) return ['almanac_leaf', 1];
  if (r < 0.82) return [geodeFor(map), 1];
  // An artifact: one you have not given Nora yet, when there is one.
  const need = ARTIFACT_IDS.filter((a) => !game.progress.digs.artifacts.includes(a));
  const pool = need.length && Math.random() < 0.7 ? need : ARTIFACT_IDS;
  return [pool[Math.floor(Math.random() * pool.length)], 1];
}

/** Press A on a dig spot (you need the hoe with you). */
export function digSpot(game: Game, x: number, y: number): boolean {
  const m = game.cur, i = m.idx(x, y);
  if (m.objects[i] !== O.DIG_SPOT) return false;
  if (game.inv.count('hoe') <= 0) { sfx.error(); game.notice('Something is buried here. You need your hoe to dig it up.'); return true; }
  if (game.stamina < 2) { sfx.error(); game.notice("You're too exhausted to dig."); return true; }
  game.stamina -= 2;
  m.removeObject(i);
  game.progress.digs.spots = game.progress.digs.spots.filter((k) => k !== `${m.id}:${i}`);
  sfx.till();
  game.particles.clods(x * 16 + 8, y * 16 + 12);
  const finds = [roll(game, m.id)];
  if (game.keepsake('agnes_trowel') && Math.random() < 0.35) finds.push(roll(game, m.id));
  const said: string[] = [];
  for (const [id, n] of finds) {
    if (id === 'coins') { game.gold += n; said.push(`${n}g in old coins`); continue; }
    const left = game.inv.add(id, n);
    if (left) game.storage.add(id, left);
    said.push(`${n > 1 ? `${n} ` : ''}${ITEMS[id].name}${ARTIFACT_IDS.includes(id) ? ' (an artifact!)' : ''}`);
  }
  gainXp(game, 'fieldcraft', 6);
  game.toast(`You dig up ${said.join(' and ')}.`);
  return true;
}

/* ------------------------------------------------------------------ */
/* Geodes                                                              */
/* ------------------------------------------------------------------ */

export const GEODE_IDS = Object.keys(GEODES);
export const GEODE_FEE = 25;

function crackOne(game: Game, id: string): string[] {
  const t = GEODES[id].table;
  const need = t.filter((m) => !game.progress.digs.minerals.includes(m));
  const pick = () => { const pool = need.length && Math.random() < 0.5 ? need : t; return pool[Math.floor(Math.random() * pool.length)]; };
  const out = [pick()];
  if (game.keepsake('crystal_lamp') && Math.random() < 0.2) out.push(pick());
  for (const m of out) { const left = game.inv.add(m, 1); if (left) game.storage.add(m, 1); }
  return out;
}

/** Caleb cracks every geode you carry, for a fee each (free with his loupe). */
export function gideonCracks(game: Game): void {
  const held = GEODE_IDS.map((id) => [id, game.inv.count(id)] as const).filter(([, n]) => n > 0);
  const total = held.reduce((a, [, n]) => a + n, 0);
  const fee = game.keepsake('gideon_loupe') ? 0 : GEODE_FEE * total;
  if (!total) { game.openOverlay(new Dialog(['CALEB: "Bring me a geode and I\'ll open it on the anvil. River stones, coal-seam knobs, quartz lumps. Twenty-five a crack, unless you\'re family."'])); return; }
  if (game.gold < fee) { sfx.error(); game.toast(`Caleb charges ${GEODE_FEE}g a crack. You need ${fee}g for all ${total}.`); return; }
  game.gold -= fee;
  const found: string[] = [];
  for (const [id, n] of held) { game.inv.remove(id, n); for (let k = 0; k < n; k++) found.push(...crackOne(game, id)); }
  sfx.rockHit();
  game.openOverlay(new Dialog([
    `CALEB: "Let's see what you've got." He sets each one on the anvil horn and gives it a single short tap. ${total === 1 ? 'It falls open' : 'They fall open'} like ${total === 1 ? 'a walnut' : 'walnuts'}.`,
    `Inside: ${summarize(found)}.${fee ? ` (${fee}g)` : ' (No charge, with the loupe.)'}`,
  ]));
}

/** Field Craft 7: crack a geode yourself (use it from the hotbar). */
export function selfCrack(game: Game, id: string): void {
  if (skillLevel(game, 'fieldcraft') < 7) { game.notice(`${ITEMS[id].name}: Caleb cracks these at the forge for ${GEODE_FEE}g. (At Field Craft 7 you'll know how to do it yourself.)`); return; }
  game.inv.remove(id, 1);
  const found = crackOne(game, id);
  sfx.rockHit();
  game.toast(`You find the seam and crack it on a stone: ${summarize(found)}!`);
}

function summarize(ids: string[]): string {
  const c = new Map<string, number>();
  for (const id of ids) c.set(id, (c.get(id) ?? 0) + 1);
  return [...c].map(([id, n]) => `${n > 1 ? `${n} ` : ''}${ITEMS[id].name}`).join(', ');
}

/** Read a torn almanac page. */
export function readAlmanac(game: Game): void {
  game.inv.remove('almanac_leaf', 1);
  gainXp(game, 'folklore', 8);
  sfx.open();
  game.openOverlay(new Dialog([ALMANAC_LEAVES[Math.floor(Math.random() * ALMANAC_LEAVES.length)]]));
}

/* ------------------------------------------------------------------ */
/* The museum's two new wings                                          */
/* ------------------------------------------------------------------ */

export function caseInteract(game: Game, x: number, y: number, kind: 'artifact' | 'mineral'): void {
  const m = game.cur, id = m.def.meta?.get(m.idx(x, y)) ?? '';
  if (!ITEMS[id]) return;
  const list = kind === 'artifact' ? game.progress.digs.artifacts : game.progress.digs.minerals;
  const wing = kind === 'artifact' ? 'VALLEY ARTIFACTS' : 'HOLLOW MINERALS';
  sfx.blip();
  if (list.includes(id)) {
    const plaque = list.length >= 12
      ? ' The wing is complete; a small brass plaque under the case reads: ALL TWELVE, BROUGHT HOME.'
      : ` Accession ${list.length}/12.`;
    game.openOverlay(new Dialog([`${ITEMS[id].name.toUpperCase()}. ${ITEMS[id].desc.replace(/^(ARTIFACT|MINERAL)\. /, '').replace(/ \(Donate.*\)$/, '')} "Found and donated by {name}."`, `${wing}:${plaque}`]));
    return;
  }
  if (game.inv.count(id) <= 0) { game.openOverlay(new Dialog([`${wing}: an empty case with a hand-lettered card: "${ITEMS[id].name}. Wanted."`])); return; }
  game.openOverlay(new Dialog([`${wing}: an empty case with a card that reads "${ITEMS[id].name}". You have one.`], [
    { label: 'Donate it', fn: () => donate(game, id, kind) },
    { label: 'Not yet', fn: () => undefined },
  ]));
}

function donate(game: Game, id: string, kind: 'artifact' | 'mineral'): void {
  if (!game.inv.remove(id, 1)) return;
  const list = kind === 'artifact' ? game.progress.digs.artifacts : game.progress.digs.minerals;
  list.push(id);
  gainXp(game, 'folklore', 15);
  sfx.trustChime();
  game.toast(`Donated ${ITEMS[id].name}! (${list.length}/12 ${kind === 'artifact' ? 'artifacts' : 'minerals'})`);
  const steps = kind === 'artifact' ? ARTIFACT_MILESTONES : MINERAL_MILESTONES;
  const hit = steps.find(([n]) => n === list.length);
  const d = game.progress.digs;
  if (list.length === 1) markMilestone(game, kind === 'artifact' ? 'first_artifact' : 'first_mineral');
  if (list.length === 12) markMilestone(game, kind === 'artifact' ? 'artifact_wing' : 'mineral_wing');
  const pages = agnesReaction(id, kind, totalDonations(game.progress.donations, d.artifacts.length, d.minerals.length), list.length);
  if (!hit) { game.openOverlay(new Dialog(pages)); return; }
  const [, gold, keep, line] = hit;
  game.gold += gold;
  if (keep) { const left = game.inv.add(keep, 1); if (left) game.storage.add(keep, 1); }
  sfx.fanfare();
  game.openOverlay(new Dialog([...pages, `NORA: "${line}"`, `(+${gold}g${keep ? `, and ${ITEMS[keep].name}: ${ITEMS[keep].desc}` : ''})`]));
}

/* ------------------------------------------------------------------ */
/* Hollow Completion                                                   */
/* ------------------------------------------------------------------ */

const FRIEND_IDS = Object.keys(FRIENDS) as FriendId[];
/** What counts as a distinct shippable good. Museum pieces and dig finds are left out: donating is their job. */
const DONATION_ONLY = new Set<string>([...ARTIFACT_IDS, ...MINERAL_IDS, ...Object.keys(GEODES), 'clay', 'almanac_leaf']);
const SHIPPABLE = Object.values(ITEMS).filter((i) => i.price > 0 && ['crop', 'forage', 'food', 'bait', 'material'].includes(i.kind) && !DONATION_ONLY.has(i.id)).map((i) => i.id);
const CRAFTABLE = RECIPES.map((r) => r.id);

export function noteShipped(game: Game, id: string): void { if (!game.progress.digs.shipped.includes(id)) game.progress.digs.shipped.push(id); }
export function noteCrafted(game: Game, id: string): void { if (!game.progress.digs.crafted.includes(id)) game.progress.digs.crafted.push(id); }

export function completion(game: Game): { total: number; cats: Array<[string, number]>; next: string[] } {
  const p = game.progress, d = p.digs;
  const dex = HOLLER_CRYPTIDS.map((c) => game.dex[c.id]).filter(Boolean);
  const logged = dex.filter((e) => e.logged).length, rare = dex.reduce((a, e) => a + (e.albino ? 1 : 0) + (e.static ? 1 : 0), 0);
  const heartSum = FRIEND_IDS.reduce((a, f) => a + hearts(game, f), 0);
  const projects = PROJECTS.filter((pr) => funded(game, pr.id)).length;
  const shippable = SHIPPABLE.filter((id) => !CROPS.some((c) => c.seed === id));
  const cats: Array<[string, number]> = [
    ['CRYPTID DEX & VARIANTS', (logged + rare) / (HOLLER_CRYPTIDS.length * 3)],
    ['MUSEUM', (p.donations + d.artifacts.length + d.minerals.length) / (HOLLER_CRYPTIDS.length + 24)],
    ['SHIPPED GOODS', d.shipped.filter((id) => shippable.includes(id)).length / shippable.length],
    ['RECIPES & CRAFTING', d.crafted.length / CRAFTABLE.length],
    ['FRIENDS & RESTORATION', (heartSum / (FRIEND_IDS.length * MAX_HEARTS)) * 0.6 + (projects / PROJECTS.length) * 0.4],
  ];
  cats.forEach((c) => { c[1] = Math.max(0, Math.min(1, c[1])); });
  const total = cats.reduce((a, [, v]) => a + v, 0) / cats.length;
  // The closest few things you could finish next.
  const cand: Array<[number, string]> = [];
  const nextA = ARTIFACT_MILESTONES.find(([n]) => n > d.artifacts.length);
  if (nextA) cand.push([d.artifacts.length / nextA[0], `${nextA[0] - d.artifacts.length} more artifact${nextA[0] - d.artifacts.length > 1 ? 's' : ''} for Nora's next reward`]);
  const nextM = MINERAL_MILESTONES.find(([n]) => n > d.minerals.length);
  if (nextM) cand.push([d.minerals.length / nextM[0], `${nextM[0] - d.minerals.length} more mineral${nextM[0] - d.minerals.length > 1 ? 's' : ''} for the next Minerals reward`]);
  for (const f of FRIEND_IDS) {
    const h = hearts(game, f), pts = friendState(game, f).pts;
    if (h < MAX_HEARTS) cand.push([(pts % 100) / 100, `${Math.ceil((100 - (pts % 100)) / 10)} chats or a good gift to ${h + 1} hearts with ${NPCS_BY_ID[f].name.split(' ')[0].replace(/"/g, '')}`]);
  }
  for (const s of SKILL_IDS) {
    const lv = skillLevel(game, s);
    if (lv < 10) {
      const [have, need] = xpProgress(game, s);
      cand.push([(need > 0 ? Math.min(1, have / need) : 1) * 0.9, `${s === 'homestead' ? 'Homesteading' : s === 'fieldcraft' ? 'Field Craft' : s[0].toUpperCase() + s.slice(1)} level ${lv + 1}`]);
    }
  }
  const unlogged = HOLLER_CRYPTIDS.filter((c) => !game.dex[c.id]?.logged && game.dex[c.id]?.seen);
  if (unlogged.length) cand.push([0.7, `Log the ${unlogged[0].name} (you have seen it)`]);
  const next = cand.sort((a, b) => b[0] - a[0]).slice(0, 4).map(([, t]) => t);
  return { total, cats, next };
}

/** Once Hollow Completion reaches 100%, Nora hangs a plaque at her lectern and leaves the keepsake. */
export function completionTick(game: Game): void {
  const f = game.progress.flags;
  if (f.has('hollow_complete')) return;
  if (completion(game).total < 0.9999) return;
  f.add('hollow_complete');
  const left = game.inv.add('hollow_plaque', 1);
  if (left) game.storage.add('hollow_plaque', left);
  sfx.fanfare();
  game.toast('HOLLOW COMPLETION: 100%! Nora has hung a brass plaque at her lectern and left the keepsake for you.');
  applyStoryProps(game);
}

/* ------------------------------------------------------------------ */
/* Caleb's year-end review                                            */
/* ------------------------------------------------------------------ */

function snapNow(game: Game): YearSnap {
  const dex = Object.values(game.dex);
  return {
    shipped: game.stats.shippedGold,
    logged: dex.filter((e) => e.logged).length,
    rare: dex.reduce((a, e) => a + (e.albino ? 1 : 0) + (e.static ? 1 : 0), 0),
    museum: game.progress.donations + game.progress.digs.artifacts.length + game.progress.digs.minerals.length,
    projects: PROJECTS.filter((pr) => funded(game, pr.id)).length,
    sermons: game.progress.sermons.length,
  };
}

const steps = (v: number, t: readonly number[]) => t.filter((x) => v >= x).length;

/** The year's five scores (0-5 each) against the snapshot taken when the year began. */
export function reviewScores(game: Game): number[] {
  const now = snapNow(game), s = game.progress.digs.snap ?? now;
  const heartSum = FRIEND_IDS.reduce((a, f) => a + hearts(game, f), 0);
  const skillSum = SKILL_IDS.reduce((a, k) => a + skillLevel(game, k), 0);
  return [
    steps(now.logged - s.logged + (now.rare - s.rare) * 2, [1, 4, 8, 13, 19]),
    steps(now.shipped - s.shipped, [800, 2500, 5500, 9500, 15000]),
    steps(now.museum - s.museum + (now.projects - s.projects) * 3, [2, 5, 9, 14, 20]),
    steps(heartSum + (now.sermons - s.sermons), [4, 10, 18, 28, 40]),
    steps(skillSum, [10, 15, 22, 30, 40]),
  ];
}

const SAY: readonly (readonly string[])[] = [
  ['"You barely went out there. The woods noticed."', '"A few good sightings. A start."', '"You\'re learning their habits. They\'re learning yours."', '"Folks talk about what you\'ve seen out there. Good things."', '"I don\'t know anybody who\'s been closer to those creatures and come back kind about it."', '"Danny would have walked behind you to watch you work. That\'s the highest thing I know how to say."'],
  ['"The bin\'s been mostly empty."', '"You shipped a little. Paid the light bill, I expect."', '"Honest work, honest money."', '"That garden of yours fed half the valley."', '"Artie says the freight car smells like apples and smoke every week now."', '"You\'ve made this place pay. Harlan never could."'],
  ['"Nora says the cases are mostly dust."', '"A few new things behind the glass."', '"The museum\'s got a pulse again."', '"Between the Ledger and the cases, the town looks different. People stop and look at it."', '"You put the town back together, piece by piece."', '"There\'s a brass plate somewhere with your name on it. If there isn\'t, there will be."'],
  ['"You keep to yourself. That\'s allowed. It\'s lonely, though."', '"A few folks know your name."', '"You\'ve got friends here. Real ones."', '"Half of Pine Hollow would bring you soup if you were sick."', '"You\'re one of us. I don\'t say that."', '"You\'re family. Don\'t argue."'],
  ['"Still green. Everybody is, at first."', '"You\'re handy enough."', '"You know your way around a tool and a trail."', '"You do things right the first time now. I notice."', '"There\'s not much I could teach you anymore."', '"You\'d have made a fine miner. That\'s a compliment, from me."'],
];

let summoning = false;

/** Queue every finished year that has no stars yet, oldest first. */
function queueReviews(game: Game): void {
  const p = game.progress, d = p.digs;
  if (!d.snap) { d.snap = snapNow(game); return; }
  const c = game.clock, dos = c.dayOfSeason;
  const endOfWinter = c.season === 'Winter' && dos === 28;
  // At Winter 28 the ending year is due; from Spring 1 onward, every earlier year is due.
  const latest = endOfWinter ? c.year : c.year > 1 ? c.year - 1 : 0;
  for (let y = 1; y <= latest; y++) {
    if (d.stars[String(y)] === undefined && !d.pending.includes(y)) d.pending.push(y);
  }
  d.pending = d.pending.filter((y) => d.stars[String(y)] === undefined);
  d.pending.sort((a, b) => a - b);
}

/** On the last day of Winter (or the first week after, if you were out), Caleb walks up to the cabin with his notebook. */
export function reviewTick(game: Game): void {
  const d = game.progress.digs;
  if (!d.snap) { d.snap = snapNow(game); return; }
  queueReviews(game);
  if (summoning || !d.pending.length) return;
  const c = game.clock;
  const year = d.pending[0];
  if (game.cur.id !== 'CABIN_YARD' || game.overlays.length || c.minutes < 9 * 60 || c.minutes > 19 * 60) return;
  summoning = true;
  game.townsfolk.summon(game, ['gideon'], () => {
    summoning = false;
    d.pending = d.pending.filter((y) => y !== year);
    if (d.stars[String(year)] === undefined) runReview(game, year);
  });
}

/**
 * Safety net: if a review is still owed once the Spring 1-7 grace week has passed, it runs on the next
 * overnight (after the sleep summary closes) so a year can never be silently skipped. Pending reviews
 * stay on the queue during the grace week and Caleb still catches you on the next cabin-yard visit.
 */
function reviewOvernight(game: Game): string[] {
  const d = game.progress.digs;
  if (!d.snap) { d.snap = snapNow(game); return []; }
  queueReviews(game);
  if (!d.pending.length) return [];
  const c = game.clock;
  if (c.season === 'Spring' && c.dayOfSeason <= 7) return [];
  const year = d.pending[0];
  d.pending = d.pending.filter((y) => y !== year);
  if (d.stars[String(year)] === undefined) game.afterOverlays(() => { if (d.stars[String(year)] === undefined) runReview(game, year); });
  return [`Caleb's year-end review for Year ${year} is owed. He knocks at the cabin door this morning.`];
}

function runReview(game: Game, year: number): void {
  const d = game.progress.digs;
  const s = reviewScores(game), total = s.reduce((a, b) => a + b, 0);
  const stars = total >= 20 ? 4 : total >= 15 ? 3 : total >= 10 ? 2 : total >= 5 ? 1 : 0;
  const best = Math.max(0, ...Object.values(d.stars));
  d.stars[String(year)] = stars;
  d.snap = snapNow(game);
  const pages = [
    `YEAR ${year} REVIEW.`,
    `CALEB: "Year ${year}'s end. I told Harlan I'd do this for whoever had the cabin. Sit down a minute." He takes a pencil stub and a pocket notebook out of his coat.`,
    ...REVIEW_CATEGORIES.map((cat, i) => `${cat.toUpperCase()}: ${'*'.repeat(s[i])}${'.'.repeat(5 - s[i])}  ${SAY[i][s[i]]}`),
    stars ? `CALEB: "That's ${stars} star${stars > 1 ? 's' : ''}." He takes ${stars > 1 ? `${stars} little iron-and-oak stars` : 'a little iron-and-oak star'} out of his pocket, and goes inside to fit ${stars > 1 ? 'them' : 'it'} to the plaque over your mantel.${stars > best && best ? ' More than last year.' : ''}`
      : 'CALEB: "No stars this year. That\'s not a judgment. It\'s a starting place. I\'ll be back next winter."',
  ];
  if (stars >= 4 && !game.keepsake('forge_lantern')) {
    const left = game.inv.add('forge_lantern', 1); if (left) game.storage.add('forge_lantern', 1);
    pages.push('He comes back out carrying something wrapped in a feed sack. CALEB: "I started this the winter you came. Wasn\'t sure I\'d ever give it to anybody." It is a lantern: brass and blued steel, every rivet set by hand. "Four stars. It\'s yours."', `(${'Caleb\'s Masterwork Forge Lantern'}: +1 energy every few seconds outdoors, and a wider circle of light at night.)`);
  }
  pages.push('CALEB: "Same time next year. Do better, or don\'t. Just don\'t do worse on purpose."');
  sfx.fanfare();
  applyUpgrades(game);
  game.openOverlay(new Dialog(pages));
}

/** Best stars ever on the mantel plaque. */
export function plaqueStars(game: Game): number { return Math.max(0, ...Object.values(game.progress.digs.stars)); }

export function plaqueRead(game: Game): void {
  const st = game.progress.digs.stars, years = Object.keys(st).sort();
  sfx.blip();
  game.openOverlay(new Dialog([years.length
    ? `An oak plaque over the mantel, hand-planed, with room for four iron stars. ${years.map((y) => `YEAR ${y}: ${st[y]} star${st[y] === 1 ? '' : 's'}`).join('. ')}.`
    : 'An oak plaque over the mantel, hand-planed, with four empty star-shaped recesses. Caleb put it up. He said he\'d explain at the end of winter.']));
}

/** Forge lantern: warmth on the trail. */
let regenT = 0;
export function lanternTick(game: Game, dt: number): void {
  if (game.cur.def.indoor || !game.keepsake('forge_lantern')) return;
  regenT += dt;
  if (regenT >= 4) { regenT = 0; game.stamina = Math.min(game.maxStamina, game.stamina + 1); }
}

/** Choices for Caleb's talk menu. */
export function gideonChoices(game: Game): Choice[] {
  const has = GEODE_IDS.some((id) => game.inv.count(id) > 0);
  return has ? [{ label: game.keepsake('gideon_loupe') ? 'Crack geodes (free)' : `Crack geodes (${GEODE_FEE}g each)`, fn: () => gideonCracks(game) }] : [];
}

export const isArtifact = (id: string) => ARTIFACT_IDS.includes(id);
export const isMineral = (id: string) => MINERAL_IDS.includes(id);
