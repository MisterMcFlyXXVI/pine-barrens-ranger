/**
 * The world keeping the story's promises: things the dialogue says exist, put
 * where you can walk up and read them. Placed from story state on load and every
 * morning (idempotent: each prop is placed once, near its spot, on open ground).
 *  - Station clock: Elias keeps it after the town meeting.
 *  - Broom rack: two brooms on the platform, after you stood by Barney.
 *  - Rowan's camp: past the orchard, once the new ranger stays.
 *  - Toast board: your bonfire toast, painted over by the diner, after the finale.
 *  - Archive drawer: Agnes's drawer in the Archive Basement (badge, irons, Danny's check).
 */
import type { Game } from './game';
import type { MapId } from '../data/mapgen';
import type { MapRuntime } from './world';
import { O, T } from '../data/tiles';
import { st } from './story';

interface Spot { o: number; map: MapId; at: [number, number]; when: (g: Game) => boolean }

const SPOTS: Spot[] = [
  { o: O.STATION_CLOCK, map: 'PINE_HOLLOW_TOWN', at: [64, 33], when: (g) => ['for', 'confess', 'quiet'].includes(st(g, 'meeting') ?? '') },
  { o: O.BROOM_RACK, map: 'PINE_HOLLOW_TOWN', at: [60, 33], when: (g) => st(g, 'past_choice') === 'stand' && g.progress.story.past === 'cruelty' },
  { o: O.RANGER_CAMP, map: 'PINE_TRAIL_AND_ORCHARD', at: [43, 41], when: (g) => ['mentor', 'rival', 'alone'].includes(st(g, 'rowan') ?? '') && (g.progress.days.rowan_met ?? 1e9) < g.clock.day },
  { o: O.TOAST_BOARD, map: 'PINE_HOLLOW_TOWN', at: [19, 35], when: (g) => !!st(g, 'toast') && g.progress.flags.has('finale') },
  { o: O.KEEPSAKE_DRAWER, map: 'MUSEUM_BASEMENT', at: [12, 8], when: (g) => st(g, 'irons_shown') === 'agnes' || st(g, 'danny_tag') === 'agnes' || g.progress.flags.has('heart_agnes1') },
];

function open(m: MapRuntime, x: number, y: number): boolean {
  if (!m.inBounds(x, y) || m.obj(x, y) !== O.NONE || m.blocked(x, y, false) || m.portalAt(x, y)) return false;
  const gr = m.ground(x, y);
  return gr !== T.PATH && gr !== T.BRIDGE && gr !== T.BOARDWALK;
}

/** Put any props the story has earned into the world. */
export function applyStoryProps(game: Game): void {
  for (const s of SPOTS) {
    if (!s.when(game)) continue;
    const m = game.getMap(s.map);
    if (m.countPlaced(s.o)) continue;
    search: for (let r = 0; r <= 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = s.at[0] + dx, y = s.at[1] + dy;
      if (!open(m, x, y)) continue;
      m.placeObject(m.idx(x, y), s.o);
      break search;
    }
  }
}

const TOAST_PAINTED: Record<string, string> = {
  town: 'Painted in red on white boards over the diner: "TO PINE HOLLER. TWO HUNDRED AND TWELVE PEOPLE AND A WHOLE LOT OF STORIES." Mabel says it was Barney\'s idea. Barney says it was Mabel\'s.',
  elias: 'Painted small, almost shy, on a board by the diner door: "TO ELIAS, WHEREVER HE IS." Somebody has added underneath, in fresh paint: "HOME."',
  gone: 'A plain board by the diner door, the paint careful: "TO THE ONES WHO AREN\'T HERE." There are always a few ramps tucked behind it.',
  second: 'A board by the diner door: "TO SECOND CHANCES." Someone has nailed a horseshoe over it, the right way up, so the luck doesn\'t run out.',
  quiet: 'A board by the diner door, painted twilight blue: "TO QUIET PLACES." WKPB\'s call letters are stenciled underneath.',
};

/** What a story prop says when you read it (game.ts asks). */
export function storyPropText(game: Game, o: number): string[] {
  const p = game.progress;
  switch (o) {
    case O.STATION_CLOCK: return [
      'A brass station clock on a cast-iron post, the face polished, the hands right to the minute. A small enamel plate on the post reads: "C&O PINE HOLLOW. KEPT BY E. VANCE."',
      game.clock.minutes >= 8 * 60 && game.clock.minutes < 17 * 60 ? 'It ticks, loud and steady. Somewhere behind the station, somebody is whistling a hymn off-key.' : 'It ticks in the dark, loud and steady, the only thing awake on the platform.',
    ];
    case O.BROOM_RACK: return ['Two brooms in an iron rack on the platform wall. One is Barney\'s, worn down to a slant. The other is newer, with your initials burned into the handle with a hot nail. Barney\'s work.'];
    case O.RANGER_CAMP: return st(game, 'rowan') === 'rival'
      ? ['Rowan\'s camp: a canvas lean-to, a cookfire, and a scoreboard nailed to a tree. ROWAN and RANGER, with tally marks. Somebody has been generous with their own column.']
      : ['Rowan\'s camp: a canvas lean-to, a cookfire, a battered notebook drying on a rock. A Jackalope print is pressed into the mud by the tent flap, very clean, as if it came by to check on them.'];
    case O.TOAST_BOARD: return [TOAST_PAINTED[st(game, 'toast') ?? 'town'] ?? TOAST_PAINTED.town];
    case O.KEEPSAKE_DRAWER: {
      const out = ['A tall oak cabinet of shallow drawers. One is labelled in Agnes\'s copperplate: "VANCE."'];
      const inside: string[] = [];
      if (p.flags.has('heart_agnes1')) inside.push(p.flags.has('finale') ? 'the space where a brass C&O badge used to be, until she pinned it on him at the diner' : 'a brass C&O badge on green felt: TRACK FOREMAN, E. VANCE, 34 YEARS');
      if (st(game, 'irons_shown') === 'agnes') inside.push('a rusted leg-hold trap with a tuft of yellowed fleece still in its jaws');
      if (st(game, 'danny_tag') === 'agnes') inside.push('a scorched brass check, 118, D. VANCE, laid beside the badge');
      out.push(inside.length ? `Inside: ${inside.join('; ')}.` : 'It\'s empty, and dusted every day.');
      return out;
    }
  }
  return ['Nothing to read.'];
}
