/** Town Restoration Ledger: funding projects, and what each one changes about town life. */
import { applySecrets } from './secrets';
import { applyAltars } from './resonance';
import { markMilestone } from './barks';
import type { Game } from './game';
import { applyStoryProps } from './storyProps';
import { PROJECTS, PROJECT_BY_ID, GAZEBO } from '../data/restoration';
import { CHAPEL_SIGN_ROOF } from '../data/church';
import { museumHoldings } from '../data/donations';
import type { Project, ProjectId } from '../data/restoration';
import { ITEMS } from '../data/items';
import { O } from '../data/tiles';
import { addProjectNeed, haveCount, PROJ_PREFIX, removeNeed } from './materials';
import { Dialog } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { music } from '../audio/music';

export function funded(game: Game, id: ProjectId): boolean { return game.progress.flags.has(PROJECT_BY_ID[id].flag); }

/** Coins still needed (the County Grant matches the town, halving it). */
export function projectGold(game: Game, p: Project): number {
  return game.progress.has('grant') ? Math.ceil(p.gold / 2) : p.gold;
}

/** Why a project can't be started yet (null = it can). */
export function lockedWhy(game: Game, p: Project): string | null {
  if (p.id !== 'mine') return null;
  if (!game.progress.flags.has('finale')) return 'Nora: "Not yet, dear. Not until Harlan is home. It\'s his brother down there."';
  if (!game.keepsake('lamphouse_key')) return 'The lamp house is padlocked, and nobody in town has the key. (Caleb might, if you\'re close enough to him.)';
  return null;
}

export function openLedger(game: Game, where: 'museum' | 'bench'): void {
  const n = PROJECTS.filter((p) => funded(game, p.id)).length;
  sfx.open();
  const d = game.progress.digs;
  const holdings = where === 'museum' ? ` ${museumHoldings(game.progress.donations, d.artifacts.length, d.minerals.length)}` : '';
  const intro = where === 'museum'
    ? `TOWN RESTORATION LEDGER. Nora keeps it open on the lectern, every donation entered in her copperplate hand. (${n}/${PROJECTS.length} projects funded.)${holdings}${game.progress.flags.has('hollow_complete') ? ' A brass plaque beside the lectern reads: HOLLOW COMPLETION.' : ''}`
    : `Your copy of the Town Restoration Ledger, tacked up over the workbench. (${n}/${PROJECTS.length} projects funded.)${game.progress.donations + d.artifacts.length + d.minerals.length ? ` Holdings: ${game.progress.donations} specimens, ${d.artifacts.length}/12 artifacts, ${d.minerals.length}/12 minerals.` : ''}`;
  const grant = game.progress.has('grant') ? ' The County Grant is matching the town: coin costs are halved.' : '';
  game.openOverlay(new Dialog([intro + grant], [
    ...PROJECTS.map((p) => ({ label: `${p.num} ${p.title}${funded(game, p.id) ? ' -- DONE' : ''}`, fn: () => showProject(game, p, where) })),
    { label: 'Close', fn: () => undefined },
  ]));
}

function showProject(game: Game, p: Project, where: 'museum' | 'bench'): void {
  const back = { label: 'Back', fn: () => openLedger(game, where) };
  if (funded(game, p.id)) { game.openOverlay(new Dialog([`${p.num} ${p.title.toUpperCase()}: FUNDED.`, p.done[p.done.length - 1]], [back])); return; }
  const gold = projectGold(game, p);
      const mats = p.mats.map(([it, n]) => `${n} ${ITEMS[it].name} (bag ${game.inv.count(it)}, crate ${game.storage.count(it)}, pantry ${game.pantry.count(it)})`).join(', ');
  const locked = lockedWhy(game, p);
  const short = p.mats.filter(([it, n]) => haveCount(game, it) < n).map(([it, n]) => `${n - haveCount(game, it)} ${ITEMS[it].name}`);
  const can = !locked && short.length === 0 && game.gold >= gold;
  const pages = [`${p.num} ${p.title.toUpperCase()}. ${p.pitch}`, `Needs: ${mats}, and ${gold}g (you have ${game.gold}g). Materials in your Storage Crate count.`];
  if (!locked) {
    const need = [...short, ...(game.gold < gold ? [`${gold - game.gold}g more`] : [])];
    pages.push(need.length ? `Still missing: ${need.join(', ')}.` : 'You have everything. Fund it!');
  }
  if (locked) pages.push(locked);
  const key = PROJ_PREFIX + p.id;
  const listed = game.needs.some((n) => n.recipe === key);
  const choices = [
    ...(can ? [{ label: 'Fund it', fn: () => fund(game, p) }] : []),
    ...(!locked && short.length ? [listed
      ? { label: 'Take off my list', fn: () => { removeNeed(game, key); sfx.cancel(); game.toast(`${p.title} is off your materials list.`); } }
      : { label: '+LIST', fn: () => { addProjectNeed(game, p.id); sfx.confirm(); game.toast(`${p.title}: the materials are on your list (Journal, or the workbench LIST tab).`); } }] : []),
    back,
  ];
  game.openOverlay(new Dialog(pages, choices));
}

function fund(game: Game, p: Project): void {
  // Same order as the Workbench: bag, then Storage Crate, then the kitchen pantry.
  for (const [it, n] of p.mats) {
    let left = n;
    for (const box of [game.inv, game.storage, game.pantry]) {
      const k = Math.min(left, box.count(it));
      if (k) { box.remove(it, k); left -= k; }
    }
  }
  game.gold -= projectGold(game, p);
  removeNeed(game, PROJ_PREFIX + p.id);
  game.progress.flags.add(p.flag);
  markMilestone(game, p.flag);
  applyRestoration(game);
  if (!music.stinger('ledger')) sfx.fanfare();
  game.openOverlay(new Dialog([...p.done]));
  game.saveGame();
}

/** Put built things into the world (on funding, and again after loading). */
export function applyRestoration(game: Game): void {
  applyStoryProps(game);
  applySecrets(game);
  applyAltars(game);
  const m = game.getMap('PINE_HOLLOW_TOWN');
  // The chapel's sign is rewritten the morning after the roof goes on (the
  // building art keys off the flag in render.ts).
  if (funded(game, 'chapel')) m.def.signs.set(m.idx(28, 20), CHAPEL_SIGN_ROOF);
  if (!funded(game, 'gazebo')) return;
  const ax = GAZEBO.x, ay = GAZEBO.y + GAZEBO.h - 1, anchor = m.idx(ax, ay);
  if (m.objects[anchor] === O.GAZEBO) return;
  for (let y = GAZEBO.y; y < GAZEBO.y + GAZEBO.h; y++) for (let x = GAZEBO.x; x < GAZEBO.x + GAZEBO.w; x++) {
    const i = m.idx(x, y);
    if (i === anchor) continue;
    m.objects[i] = O.BLOCK;
    m.def.anchors.set(i, anchor);
  }
  m.objects[anchor] = O.GAZEBO;
  m.def.signs.set(anchor, 'THE PINE HOLLOW GAZEBO. Raised by the whole town. A brass plate on the rail: "FOR EARL, DANNY, AND EVERYBODY ELSE WHO WENT DOWN THE HILL. WE\'RE STILL PLAYING."');
}

/** Friday Night Story Hour at the diner (P1): friendship counts double. */
export function friendMult(game: Game): number {
  const c = game.clock;
  return funded(game, 'neon') && c.weekday === 'Fri' && c.minutes >= 18 * 60 && c.minutes < 21 * 60 && game.cur.id === 'DINER_INT' ? 2 : 1;
}

/** Sunday afternoon porch music in the park (P3). */
export function porchMusic(game: Game): boolean {
  const c = game.clock, w = game.weatherNow();
  return funded(game, 'gazebo') && c.weekday === 'Sun' && c.minutes >= 13 * 60 && c.minutes < 17 * 60 && w !== 'RAIN' && w !== 'STORM' && !game.isFestival();
}

/** Sit in the gazebo. */
export function gazeboRest(game: Game): void {
  const p = game.progress;
  sfx.blip();
  if (porchMusic(game) && p.days.porchMusic !== game.clock.day) {
    p.days.porchMusic = game.clock.day;
    game.stamina = game.maxStamina;
    sfx.trustChime();
    game.openOverlay(new Dialog([
      'You sit on the gazebo step. Artie has a fiddle under his chin, Caleb is thumping a washtub bass, and Esther is singing harmony on a song older than the railroad.',
      'You don\'t notice the time going. When you stand up, you feel like you slept all night. (Stamina fully restored.)',
    ]));
    return;
  }
  game.openOverlay(new Dialog([porchMusic(game) ? 'The music keeps going. You\'ve rested here already today, but nobody minds if you stay and listen.'
    : game.clock.weekday === 'Sun' ? 'Sunday porch music is 1 to 5 in the afternoon, weather permitting.'
      : 'The gazebo is quiet. Somebody has left a harmonica on the rail, and a jar of lightning bugs with holes punched in the lid. (Sunday afternoons, the town plays here.)']));
}

/** When Artie runs the handcar. Harlan's spare crank or Artie's whistle: any hour. */
export function handcarClosed(game: Game): string | null {
  if (game.keepsake('handcar_crank') || game.keepsake('conductor_whistle')) return null;
  const m = game.clock.minutes;
  const late = funded(game, 'station');
  if (m >= 6 * 60 && m < (late ? 24 : 21) * 60) return null;
  return m < 6 * 60 && m >= 3 * 60 ? 'The line is dark. Artie starts the first run at 6 AM.' : late
    ? 'Artie\'s gone home for the night. The first run is at 6 AM.'
    : 'Artie\'s gone home to bed. The handcar runs 6 AM to 9 PM. (Fund the Station Roof & Signal Lamp on the Restoration Ledger for runs until midnight.)';
}

/** Merchants come in by rail on foggy weekend afternoons (P2). */
export function foggyWeekend(game: Game): boolean {
  const c = game.clock, d = game.dayWeather;
  return funded(game, 'station') && (c.weekday === 'Sat' || c.weekday === 'Sun') && (d.morning === 'FOG' || d.evening === 'FOG') && c.minutes >= 12 * 60 && c.minutes < 18 * 60;
}
