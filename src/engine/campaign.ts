/**
 * Campaign tracker for "The Signal on Radio Ridge". Objectives are derived
 * from existing game state (garden, Dex, donations, exploration) so free-roam
 * play is never blocked; only story beats (act cards, the decode scene, the
 * radio call and the finale) are scripted here.
 */
import type { Game } from './game';
import { ACT_TITLES, WARDENS, JOURNAL_PAGES, ACT4_CALL, DECODE_SCENE } from '../data/campaign';
import { HOLLER_CRYPTIDS, CRYPTID_BY_ID } from '../data/cryptids';
import type { MapId } from '../data/mapgen';
import { dexTotals } from './dex';
import { PROJECTS } from '../data/restoration';
import { arcStatus, arcDone } from './bonds';
import type { WardenId } from './bonds';
import { Dialog } from '../ui/menus';
import { ActCard } from '../ui/intro';
import { sfx } from '../audio/sfx';
import { bonfireToast } from './storyPast';
import { boardLeft } from './storyMain';
import { decodeEcho } from './storyTown';
import { act2Echo, act2Tick, webCount } from './storyAct2';
import { st } from './story';
import { WEB_ENOUGH } from '../data/act2';

export interface Objective {
  text: string;
  done: boolean;
  /** Nice to do, never required to move the story on. */
  optional?: boolean;
}

const WARDEN_HINT: Record<string, string> = {
  sasquatch: '3 Lure Totems in the Old Growth, visit one at dusk',
  wendigo: 'Bone & Antler Chime, Old Growth, foggy/snowy Witching Hour',
  thunderbird: 'Radio Ridge in a thunderstorm (a Lightning Rod helps)',
  awful: 'Radio Ridge High Cliffs at dawn, or in any storm',
};

export function pagesFound(game: Game): number {
  return [...game.progress.pages].filter((p) => p > 0).length;
}

export function objectives(game: Game, act: number): Objective[] {
  const p = game.progress;
  const yard = game.getMap('CABIN_YARD');
  const visited = (m: MapId) => p.visited.has(m);
  const tot = dexTotals(game.dex);
  switch (act) {
    case 1:
      return [
        { text: "Read Ranger Vance's Field Journal (cabin table)", done: p.flags.has('journal') },
        { text: `Clear the overgrown garden (${yard.plotsCleared()}/16 plots)`, done: yard.plotsCleared() >= 16 },
        { text: 'Grow and harvest your first lure crop', done: game.stats.harvested >= 1 },
        { text: 'Explore Pine Trail & Orchard', done: visited('PINE_TRAIL_AND_ORCHARD') },
        { text: 'Meet Nora at the Historical Society in town', done: p.flags.has('agnes') },
        { text: `Log your first cryptid (${tot.logged}/1)`, done: tot.logged >= 1 },
      ];
    case 2: {
      const list: Objective[] = [
        { text: 'Explore the Cranberry Glades & Sulphur Springs', done: visited('CRANBERRY_BOG_AND_SPRINGS') },
        { text: 'Explore the Old Growth & Sawmill', done: visited('OLD_GROWTH_AND_SAWMILL') },
        { text: `Find torn journal pages in the wilds (${Math.min(4, pagesFound(game))}/4)`, done: pagesFound(game) >= 4 },
        { text: `6 donations: read Nora's letter about the Archive (${Math.min(6, p.donations)}/6)`, done: p.flags.has('read_agnes6') },
        { text: '  Optional: read the County Notice, then hear the Whistle-Stop out (afternoons)', done: st(game, 'doubt') !== undefined, optional: true },
        { text: `12 donations: meet the County Inspector at the station (${Math.min(12, p.donations)}/12)`, done: p.flags.has('inspector_done') },
        { text: '  Optional: the station\'s freight book (Artie, daytime)', done: st(game, 'a2_freight') !== undefined, optional: true },
        { text: `  Optional: Harlan's trail, what the town remembers (${Math.min(WEB_ENOUGH, webCount(game))}/${WEB_ENOUGH} neighbours, from 15 donations)`, done: st(game, 'a2_web_done') !== undefined, optional: true },
        { text: `18 donations: read Ida's letter, see the park get ready (${Math.min(18, p.donations)}/18)`, done: p.flags.has('read_mabel18') },
        { text: '  Optional: Pruitt\'s walk-through of the Town Square (his letter names the day)', done: st(game, 'rally') !== undefined, optional: true },
        { text: `24 donations: the Folklore Festival in the Town Park (${Math.min(24, p.donations)}/24)`, done: p.flags.has('festival') },
      ];
      const left = boardLeft(game);
      if (left !== null && left >= 0) list.push({ text: `  The county board meets Fall 28: ${left} day${left === 1 ? '' : 's'} to hold the festival`, done: p.flags.has('funded'), optional: true });
      if (list.every((o) => o.done || o.optional)) list.push({ text: 'Find Nora by the festival bonfire (festival nights, 6 PM)', done: false });
      return list;
    }
    case 3:
      return WARDENS.flatMap((id) => [
        { text: `Log ${CRYPTID_BY_ID[id].name}: ${WARDEN_HINT[id]}`, done: game.dex[id].logged },
        // Optional errand that makes the meeting gentler.
        { text: `  Optional: ${arcStatus(game, id as WardenId)}`, done: arcDone(game, id), optional: true },
      ]);
    case 4:
      return [
        { text: 'Carry a Static Radio (craft it at your Porch Workbench)', done: game.inv.count('static_radio') > 0 },
        { text: 'Use the Static Radio at the Radio Ridge Crossroads in the Witching Hour', done: false },
      ];
    default: {
      // The Deep Seam is an optional post-epilogue expansion hook, never a campaign gate.
      const core = PROJECTS.filter((x) => x.id !== 'mine');
      const coreDone = core.filter((x) => p.flags.has(x.flag)).length;
      return [
        { text: `Reach 32 donations: the County Restoration Grant (${p.donations}/32)`, done: p.donations >= 32 },
        { text: `Fund the Town Restoration Ledger (${coreDone}/${core.length} core projects)`, done: coreDone === core.length },
        { text: `  Optional expansion: Fund P4 Mine & Lamp House and walk up to the open mine gate (${p.flags.has('mine_open') ? 'open' : 'locked'})`, done: p.flags.has('mine') && p.flags.has('mine_open'), optional: true },
        { text: `Complete the Cryptid-Dex (${tot.entries}/${HOLLER_CRYPTIDS.length * 2})`, done: tot.entries >= HOLLER_CRYPTIDS.length * 2 },
        { text: `Recover every journal page (${pagesFound(game)}/${JOURNAL_PAGES.length - 1})`, done: pagesFound(game) >= JOURNAL_PAGES.length - 1 },
      ];
    }
  }
}

export function setAct(game: Game, act: number): void {
  game.progress.act = act;
  const [num, title] = ACT_TITLES[act];
  sfx.fanfare();
  game.openOverlay(new ActCard(num, title));
}

/** Called a few times a second during free-roam: advances acts when goals are met. */
export function campaignTick(game: Game): void {
  const p = game.progress;
  if (game.overlays.length || game.fading) return;
  act2Tick(game);
  // Festival attendance: be in the Town Square on a festival night.
  if (!p.flags.has('festival') && game.isFestival() && game.cur.id === 'PINE_HOLLOW_TOWN') {
    const t = game.player;
    if (t.tx >= 30 && t.tx <= 46 && t.ty >= 24 && t.ty <= 35) {
      p.flags.add('festival');
      game.toast('You join the Folklore Festival! Nora is waiting by the bonfire.');
    }
  }
  if (p.act === 1 && objectives(game, 1).every((o) => o.done)) setAct(game, 2);
  else if (p.act === 3 && objectives(game, 3).every((o) => o.done || o.optional)) {
    p.act = 4;
    sfx.alert();
    game.openOverlay(new Dialog([...ACT4_CALL]));
    game.openOverlay(new ActCard(...ACT_TITLES[4]));
  }
}

/** Nora conversation hook: the Act II -> III decode scene. Returns true if it played. */
export function agnesStory(game: Game): boolean {
  const p = game.progress;
  p.flags.add('agnes');
  if (p.act !== 2) return false;
  // The Act II climax happens by the festival bonfire.
  if (!game.isFestival()) return false;
  const act2 = objectives(game, 2).filter((o) => !o.text.startsWith('Find Nora'));
  if (!act2.every((o) => o.done || o.optional)) return false;
  p.act = 3;
  p.flags.add('ridge_map');
  sfx.open();
  // First the town asks you for a toast; then Nora takes you aside with the map.
  bonfireToast(game, () => {
    game.openOverlay(new ActCard(...ACT_TITLES[3]));
    game.openOverlay(new Dialog([...act2Echo(game), ...DECODE_SCENE, ...decodeEcho(game), 'Nora presses Harlan\'s Ridge Survey Map into your hands. (It\'s copied into your journal.) ACT III: earn the four Wardens\' trust.']));
  });
  return true;
}
