/**
 * Ranger skills (data in data/skills.ts): XP, levels, perks, professions and
 * item quality rolls. Every system calls `gainXp` for what you did and checks
 * `skillLevel` / `prof` for what it changes.
 */
import { resonancePrice } from './resonance';
import type { Game } from './game';
import { storyPrice } from './storyMain';
import { SKILL_IDS, SKILL_NAME, XP_AT, PERKS, PROFESSIONS, type SkillId, type Profession } from '../data/skills';
import { sfx } from '../audio/sfx';
import { O } from '../data/tiles';
import { P } from '../graphics/palette';

export type Quality = 0 | 1 | 2;
/** Sell price and energy multipliers by quality. */
export const QMULT: readonly number[] = [1, 1.35, 1.75];
/** Friendship multiplier for a gift, by quality. */
export const QGIFT: readonly number[] = [1, 1.15, 1.35];
export const QNAME: readonly string[] = ['', 'Silver', 'Gold'];

export function skillXp(game: Game, s: SkillId): number { return game.progress.skills[s] ?? 0; }

export function levelFor(xp: number): number {
  let lv = 1;
  for (let l = 2; l <= 10; l++) if (xp >= XP_AT[l]) lv = l;
  return lv;
}

export function skillLevel(game: Game, s: SkillId): number { return levelFor(skillXp(game, s)); }

/** Has the ranger taken this profession (at either tier, in any skill)? */
export function prof(game: Game, id: string): boolean {
  return Object.values(game.progress.profs).includes(id);
}

/** XP toward the next level, as [have, need] (need 0 at level 10). */
export function xpProgress(game: Game, s: SkillId): [number, number] {
  const xp = skillXp(game, s), lv = levelFor(xp);
  if (lv >= 10) return [0, 0];
  return [xp - XP_AT[lv], XP_AT[lv + 1] - XP_AT[lv]];
}

/** Award XP; announces a level-up (and its perk, or a profession waiting). */
export function gainXp(game: Game, s: SkillId, n: number): void {
  if (n <= 0) return;
  const p = game.progress;
  const before = levelFor(p.skills[s] ?? 0);
  p.skills[s] = Math.min(XP_AT[10], (p.skills[s] ?? 0) + Math.round(n));
  const after = levelFor(p.skills[s]);
  if (after <= before) return;
  for (let lv = before + 1; lv <= after; lv++) {
    sfx.levelUp();
    const perk = PERKS[s][lv];
    const choice = lv === 5 || lv === 10;
    game.toast(`${SKILL_NAME[s]} LEVEL ${lv}! ${choice ? 'A profession is ready to choose: at bedtime, or the SKILLS page in your Journal.' : perk ?? ''}`);
  }
}

/** A profession choice that's waiting: the skill and tier (5 or 10). */
export function pendingChoice(game: Game): { skill: SkillId; tier: 5 | 10; options: [Profession, Profession] } | null {
  const pr = game.progress.profs;
  for (const s of SKILL_IDS) {
    const lv = skillLevel(game, s), d = PROFESSIONS[s];
    if (lv >= 5 && !pr[`${s}5`]) return { skill: s, tier: 5, options: d.five };
    if (lv >= 10 && pr[`${s}5`] && !pr[`${s}10`]) return { skill: s, tier: 10, options: d.ten[pr[`${s}5`]] };
  }
  return null;
}

export function chooseProfession(game: Game, s: SkillId, tier: 5 | 10, id: string): void {
  game.progress.profs[`${s}${tier}`] = id;
  sfx.fanfare();
}

/** The profession taken at a tier, by name. */
export function profName(game: Game, s: SkillId, tier: 5 | 10): string | null {
  const id = game.progress.profs[`${s}${tier}`];
  if (!id) return null;
  const d = PROFESSIONS[s];
  const all = [...d.five, ...Object.values(d.ten).flat()];
  return all.find((x) => x.id === id)?.name ?? null;
}

/* ------------------------------------------------------------------ */
/* Quality                                                             */
/* ------------------------------------------------------------------ */

export type Source = 'crop' | 'forage' | 'fish' | 'animal' | 'orchard';

/** Roll a quality for something you just gathered. */
export function rollQuality(game: Game, src: Source): Quality {
  const skill: SkillId = src === 'crop' || src === 'animal' || src === 'orchard' ? 'homestead' : src === 'fish' ? 'fishing' : 'fieldcraft';
  const lv = skillLevel(game, skill);
  let silver = 0.06 + lv * 0.035, gold = lv * 0.012;
  if (skill === 'homestead' && src === 'crop') { if (lv >= 3) silver += 0.08; if (lv >= 7) gold += 0.06; if (prof(game, 'greenthumb')) { silver += 0.08; gold += 0.05; } }
  if (skill === 'fieldcraft') { if (lv >= 4) silver += 0.08; if (lv >= 8) gold += 0.06; }
  if (skill === 'fishing') { if (lv >= 3) silver += 0.08; if (lv >= 7) gold += 0.06; if (prof(game, 'trophy')) gold += 0.15; }
  if (src === 'animal' && lv >= 4) silver += 0.12;
  const r = Math.random();
  let q: Quality = r < gold ? 2 : r < gold + silver ? 1 : 0;
  if (src === 'forage' && prof(game, 'botanist') && q < 1) q = 1;
  if (src === 'animal' && lv >= 9 && q < 1) q = 1;
  if ((src === 'animal' || src === 'orchard') && prof(game, 'stockman') && q < 2) q = (q + 1) as Quality;
  return q;
}

/** Ship price for one item of this quality (with profession bonuses). */
export function sellPrice(game: Game, id: string, base: number, q: Quality, kind: string): number {
  let k = QMULT[q] ?? 1;
  if (FISH_IDS.has(id) && prof(game, 'angler')) k *= 1.25;
  if (ARTISAN.has(id) && prof(game, 'preserver')) k *= 1.25;
  if (kind === 'specimen' && prof(game, 'naturalist')) k *= 1.15;
  k *= storyPrice(game);
  // Valley Resonance: the buyers' gear on Strip the Ridge.
  k *= resonancePrice(game, id);
  return Math.round(base * k);
}

/** Fish ids (filled from the fishing tables at startup, to avoid an import cycle). */
export const FISH_IDS = new Set<string>();
/** Processed homestead goods (smokehouse, skeps). */
export const ARTISAN = new Set<string>(['smoked_venison', 'smoked_fish', 'smoked_egg', 'smoked_cheese', 'wild_honeycomb', 'apple_butter', 'maple_syrup', 'sweet_cider', 'cranberry_cordial', 'sorghum_syrup', 'pickled_ramps', 'chow_chow', 'canned_goods', 'lantern_fuel', 'cured_burley', 'aged_whiskey', 'perique']);

/** Every skill as [id, level], for menus. */
export function allSkills(game: Game): Array<[SkillId, number]> { return SKILL_IDS.map((s) => [s, skillLevel(game, s)]); }

/** The Sunday service calm: the day of the service, or three days with Keeper of the Hollow. */
export function calmActive(game: Game): boolean {
  const d = game.progress.buffs.calm;
  if (d === undefined) return false;
  return game.clock.day === d || (prof(game, 'keeper') && game.clock.day - d >= 0 && game.clock.day - d < 3);
}

/* ------------------------------------------------------------------ */
/* Things counted rather than hooked                                   */
/* ------------------------------------------------------------------ */

const countFlags = (game: Game, prefix: string) => [...game.progress.flags].filter((f) => f.startsWith(prefix)).length;

/** Older saves: credit what the ranger already did, once, quietly. */
function backfill(game: Game): void {
  const p = game.progress, s = game.stats;
  const dex = Object.values(game.dex);
  const cap = XP_AT[7];
  const set = (k: SkillId, v: number) => { p.skills[k] = Math.min(cap, Math.max(p.skills[k] ?? 0, Math.round(v))); };
  set('tracking', dex.filter((e) => e.logged).length * 35 + dex.filter((e) => e.seen).length * 8);
  set('fieldcraft', s.foraged * 2 + s.cleared);
  set('homestead', s.harvested * 3 + s.tilled);
  set('fishing', p.flags.has('did_fish') ? 40 : 0);
  set('folklore', p.donations * 25 + countFlags(game, 'heart_') * 20 + p.sermons.length * 15);
  if (Object.values(p.skills).some((v) => v > 0)) game.toast('Your field notes have been tallied: Ranger Skills are on the new SKILLS page of your Journal.');
}

/** Runs with the campaign tick: XP for pages read and scenes lived, and the one-time backfill. */
export function skillsTick(game: Game): void {
  const p = game.progress, d = p.days;
  const manual = countFlags(game, 'manual_read_'), heart = countFlags(game, 'heart_'), alm = p.mine.seen.length;
  if (!p.flags.has('skills_seeded')) {
    p.flags.add('skills_seeded');
    backfill(game);
    d.sk_manual = manual; d.sk_heart = heart; d.sk_alm = alm;
    return;
  }
  if (manual > (d.sk_manual ?? 0)) { gainXp(game, 'folklore', 5 * (manual - (d.sk_manual ?? 0))); d.sk_manual = manual; }
  if (alm > (d.sk_alm ?? 0)) { gainXp(game, 'folklore', 4 * (alm - (d.sk_alm ?? 0))); d.sk_alm = alm; }
  if (heart > (d.sk_heart ?? 0)) { gainXp(game, 'folklore', 20 * (heart - (d.sk_heart ?? 0))); d.sk_heart = heart; }
}

let shimmerT = 0;
/** Dowsing Instinct: at dawn and dusk, forage and wild frames nearby glint now and then. */
export function dowsingTick(game: Game, dt: number): void {
  const medal = game.keepsake('heritage_medal');
  if ((!prof(game, 'dowsing') && !medal) || game.cur.def.indoor) return;
  const m = game.clock.minutes, ph = game.clock.phase();
  if (!medal && !(ph === 'dusk' || (m >= 5 * 60 && m < 8 * 60 + 30))) return;
  shimmerT -= dt;
  if (shimmerT > 0) return;
  shimmerT = 0.6;
  const map = game.cur, px = game.player.tx, py = game.player.ty;
  const spots: number[] = [];
  for (const i of map.forage.keys()) { const x = i % map.w, y = Math.floor(i / map.w); if (Math.abs(x - px) <= 12 && Math.abs(y - py) <= 9) spots.push(i); }
  for (let y = py - 9; y <= py + 9; y++) for (let x = px - 12; x <= px + 12; x++) if (map.inBounds(x, y) && (map.obj(x, y) === O.WILD_FRAME || map.obj(x, y) === O.DIG_SPOT)) spots.push(map.idx(x, y));
  if (!spots.length) return;
  const i = spots[Math.floor(Math.random() * spots.length)];
  game.particles.sparkle((i % map.w) * 16 + 8, Math.floor(i / map.w) * 16 + 8, P.MOON);
}
