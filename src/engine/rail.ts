/**
 * The Ranger's Rail Pass: train trips out of Pine Holler.
 *
 *   Gate      : Act III + the station restored (Ledger P2) + the Grant's rail car. Then Opa Walter's
 *               invitation beat opens Stop 1 (flag `rail_invited`).
 *   Tickets   : the ticket booth / rail car at Artie's depot opens the board (150g the first visit,
 *               100g after). Trains run 7 AM to 5 PM. A departure is refused only while the epilogue
 *               is playing out, or when a timed story beat falls within a day (storyThreads.ts).
 *   Away      : the clock runs as usual; you sleep in the Hutte. At home, beds no sprinkler waters
 *               wither after WITHER_DRY dry nights, and Caleb feeds the animals for 1g each a day,
 *               billed on your return (fed and safe, but no affection grows while you're gone).
 *   Kit       : `regionalKit` (crampons, loden cape, alphorn, specimen satchel) is its own tray. It
 *               never touches the bag, crate, cellar, bin or gifts. Regional finds go in the satchel.
 *   Home      : the kit is handed back, the satchel's leftovers are bought off you on the train, the
 *               caretaker bill is paid, and a Trip Summary card plays at Artie's depot.
 *   Dex       : the regionals log into `regionalDex`, never the 37-species Holler Dex or the museum.
 *
 * Save fields (all optional, so old saves load unchanged): railPass, activeTrip, regionalDex,
 * regionalKit, railStamps.
 */
import type { Game } from './game';
import type { CryptidDef, Variant } from '../data/cryptids';
import type { MapId } from '../data/maps';
import type { Beat } from './storyBeats';
import type { Dex, DexEntry } from './dex';
import { emptyEntry, stars } from './dex';
import { REGIONAL, REGIONAL_BY_ID, REGIONAL_ITEM_IDS, BARRENS_KIT, TIDE_KIT, GHOST_KIT, LEFTOVER_RATE, isRegional, stopOfCreature } from '../data/regional';
import type { KitDef, RailStop } from '../data/regional';
import { TIDE_ARRIVE, INN_BED, isTidewater } from '../data/tidewater';
import { GHOST_ARRIVE, DEPOT_BED, isGhost } from '../data/ghost';
import { ghostInteract, ghostLead } from './ghost';
import { eventOn } from './calendar';
import { tideInteract, tidewaterTick, tideLead } from './tidewater';
import { finishArc, arcDone } from './bonds';
import { resolveHunches, railDarkroom } from './film';
import { LODGE_BED, WALTER_HUT, WALTER_SPOT, CAIRN_AT, STILL_HELL, WINDY_MAPS, isBarrens } from '../data/barrens';
import { ITEMS, CROP_BY_ID } from '../data/items';
import { O, T } from '../data/tiles';
import { Dialog } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { music } from '../audio/music';
import { funded } from './restoration';
import { befriend } from './friends';
import { gainXp } from './skills';
import { say } from './storyBeats';
import { timedSoon } from './storyThreads';
import { BED_SPAWN } from '../data/maps';
import type { Dir } from '../util';
import { timeTags } from '../data/weather';
import { TrainRide, TripSummary, TicketBoard, KaesereiMenu } from '../ui/train';

export type StopId = RailStop;

/** What differs from stop to stop. */
interface StopInfo {
  name: string;
  /** Fare the first trip, and repeat trips (halved again by the Honorary C&O Rail Pass). */
  fare: [number, number];
  arrive: { map: MapId; x: number; y: number; dir: Dir };
  bed: { map: MapId; x: number; y: number; dir: Dir };
  /** Kit handed out at the platform every trip (plus anything earned there, in `railPass.kit`). */
  kitBase: string[];
  kitDefs: readonly KitDef[];
  shop: string;
  bedName: string;
}
export const STOPS: Readonly<Record<StopId, StopInfo>> = {
  barrens: { name: 'THE HIGH BARRENS', fare: [150, 100], arrive: { map: 'BARRENS_VILLAGE', x: 12, y: 33, dir: 'up' }, bed: LODGE_BED, kitBase: ['kit_satchel', 'kit_crampons'], kitDefs: BARRENS_KIT, shop: 'the Kaeserei', bedName: 'the Hutte' },
  tidewater: { name: 'TIDEWATER', fare: [250, 150], arrive: TIDE_ARRIVE, bed: INN_BED, kitBase: ['kit_basket', 'kit_skiff', 'kit_tongs', 'kit_foghorn', 'kit_tides'], kitDefs: TIDE_KIT, shop: 'the chandlery', bedName: 'Mrs. Pearce\'s boarding house' },
  ghost: { name: 'CINDERBANK IN THE GORGE', fare: [200, 120], arrive: GHOST_ARRIVE, bed: DEPOT_BED, kitBase: ['kit_ghost_satchel', 'kit_ghost_lantern'], kitDefs: GHOST_KIT, shop: 'the company store', bedName: 'your cot at the Cinderbank depot' },
};
/** Any map of any stop. */
export const isRailMap = (id: MapId): boolean => isBarrens(id) || isTidewater(id) || isGhost(id);
/** The kit pieces for the stop you're at. */
export const kitDefsNow = (game: Game): readonly KitDef[] => STOPS[game.rail.trip?.stop ?? 'barrens'].kitDefs;

export interface RailPass {
  /** Stops opened so far. */
  stops: StopId[];
  /** Kit pieces earned at each stop (handed out at the platform on every later trip). */
  kit: string[];
}

export interface Trip {
  stop: StopId;
  /** Day you left, and the clock minute you arrived. */
  left: number;
  /** Caretaker bill so far (1g per animal per night). */
  owed: number;
  /** Nights away. */
  nights: number;
  /** Consecutive dry nights per home bed ("map:x,y"). */
  dry: Record<string, number>;
  withered: number;
  /** Creatures newly logged on this trip, and rewards earned. */
  logged: string[];
  earned: string[];
  /** Coin made at the Kaeserei. */
  sold: number;
}

export interface RegionalKit {
  items: string[];
  satchel: Record<string, number>;
  /** Regional costume worn only while away (Fasnacht mask in the Barrens). Never touches the wardrobe. */
  costume?: 'fasnacht';
}

export interface StopStamps { trips: number; first?: number; marks: string[] }

export class RailState {
  pass: RailPass = { stops: [], kit: [] };
  trip: Trip | null = null;
  dex: Dex = newRegionalDex();
  kit: RegionalKit | null = null;
  stamps: Record<string, StopStamps> = {};
}

export function newRegionalDex(): Dex {
  return Object.fromEntries(REGIONAL.map((c) => [c.id, emptyEntry()]));
}

export function loadRail(d: { railPass?: Partial<RailPass>; activeTrip?: Trip | null; regionalDex?: Partial<Dex>; regionalKit?: RegionalKit | null; railStamps?: Record<string, StopStamps> }): RailState {
  const r = new RailState();
  if (d.railPass) r.pass = { stops: [...(d.railPass.stops ?? [])], kit: [...(d.railPass.kit ?? [])] };
  if (d.activeTrip) r.trip = { ...d.activeTrip, dry: { ...(d.activeTrip.dry ?? {}) }, logged: [...(d.activeTrip.logged ?? [])], earned: [...(d.activeTrip.earned ?? [])] };
  if (d.regionalDex) for (const id of Object.keys(r.dex)) if (d.regionalDex[id]) r.dex[id] = { ...emptyEntry(), ...d.regionalDex[id] };
  if (d.regionalKit) r.kit = { items: [...d.regionalKit.items], satchel: { ...d.regionalKit.satchel }, ...(d.regionalKit.costume === 'fasnacht' ? { costume: 'fasnacht' as const } : {}) };
  if (d.railStamps) for (const [k, v] of Object.entries(d.railStamps)) r.stamps[k] = { trips: v.trips ?? 0, first: v.first, marks: [...(v.marks ?? [])] };
  return r;
}

export function saveRail(r: RailState): { railPass?: RailPass; activeTrip?: Trip | null; regionalDex?: Dex; regionalKit?: RegionalKit | null; railStamps?: Record<string, StopStamps> } {
  const used = r.pass.stops.length || r.trip || Object.values(r.dex).some((e) => e.seen);
  if (!used) return {};
  return { railPass: r.pass, activeTrip: r.trip, regionalDex: r.dex, regionalKit: r.kit, railStamps: r.stamps };
}

/* ------------------------------------------------------------------ */
/* Small queries                                                       */
/* ------------------------------------------------------------------ */

export const onTrip = (game: Game): boolean => !!game.rail.trip;
export const hasKit = (game: Game, id: string): boolean => !!game.rail.kit?.items.includes(id);
/** Crampons strapped on, and you're up in the high country. */
export const cramponsOn = (game: Game): boolean => isBarrens(game.cur.id) && hasKit(game, 'kit_crampons');

/** Which Dex an entry lives in. */
export function dexEntry(game: Game, id: string): DexEntry {
  if (isRegional(id)) return game.rail.dex[id] ?? (game.rail.dex[id] = emptyEntry());
  return game.dex[id];
}

/** The gate: Act III, the station restored, and the Grant's rail car. */
export function railOpen(game: Game): boolean {
  return game.progress.act >= 3 && funded(game, 'station') && game.progress.has('grant');
}

export function stopOpen(game: Game, stop: StopId): boolean { return game.rail.pass.stops.includes(stop); }

export function fareFor(game: Game, stop: StopId): number {
  const [first, repeat] = STOPS[stop].fare;
  if (!(game.rail.stamps[stop]?.trips ?? 0)) return first;
  // The Honorary C&O Rail Pass (Tidewater): half fare on every repeat trip.
  return game.keepsake('honorary_pass') ? Math.round(repeat / 2) : repeat;
}

/** Animals Caleb looks after while you're away. */
export function animalsAtHome(game: Game): number {
  const f = game.progress.flags;
  let n = 0;
  if (f.has('hens')) n += f.has('hens2') ? 6 : 3;
  n += game.progress.farm.animals.length;
  if (game.progress.pet) n += 1;
  return n;
}

/** Why the train can't leave right now, or null. */
export function departureBlock(game: Game): string | null {
  const p = game.progress;
  if (p.days.finale === game.clock.day) return 'Not today. The whole town is at the station for Harlan, and so should you be.';
  const soon = timedSoon(game, 1);
  if (soon) return `Not with ${soon} so close. Artie won't sell you a ticket and let it slip by: "Go see to it, and the train will be here after."`;
  const m = game.clock.minutes;
  if (m < 7 * 60 || m >= 17 * 60) return 'The board says the next train is at seven in the morning. Trains run 7 AM to 5 PM.';
  return null;
}

/* ------------------------------------------------------------------ */
/* The invitation                                                      */
/* ------------------------------------------------------------------ */

const INVITE: Beat = {
  id: 'rail_invite', cast: ['walter'], map: 'PINE_HOLLOW_TOWN', near: [64, 36, 10], urgent: true,
  when: (t) => t.minutes >= 8 * 60 && t.minutes < 18 * 60,
  req: (g) => railOpen(g) && !g.progress.flags.has('rail_invited'),
  run: (g) => {
    g.progress.flags.add('rail_invited');
    if (!g.rail.pass.stops.includes('barrens')) g.rail.pass.stops.push('barrens');
    befriend(g, 'walter', 40);
    say(g, [
      'Opa Walter comes up the platform at a trot that his knees will make him pay for, waving his hat. Artie is right behind him with a fresh-painted timetable.',
      'OPA WALTER: "The rail car! Artie says the line is sound all the way to the high country. The Spruce Knob branch. Eleven miles up, past the bald, to the Barrens. I told you, when it runs, you go first."',
      'OPA WALTER: "And I go too, of course. I have a little hut up there, by the brook. One room, a stove, a rack for drying. I do not live there, ach, no. Liesl would not have it. It is for the herbs, and for when I need to see a long way."',
      'OPA WALTER: "There is something of my great-uncle Josef\'s on Bald Knob. A cairn. I have not been strong enough to climb to it in years. Will you come up and see it with me?"',
      'ARTIE: "Tickets are at the booth on the platform. A hundred and fifty the first time, a hundred after, and a bed at the Hutte up top is in the fare. Bring your tools. They\'ll hand you what you need for the mountain when you get off."',
      '(RAIL PASS: Stop 1, the High Barrens, is open. Buy a ticket at the depot\'s ticket booth, 7 AM to 5 PM.)',
    ]);
  },
};

/* ------------------------------------------------------------------ */
/* Departure                                                           */
/* ------------------------------------------------------------------ */

/** The warning before you leave, then the ticket, the ride and the platform. */
export function beginDeparture(game: Game, stop: StopId): void {
  const block = departureBlock(game);
  if (block) { sfx.error(); game.openOverlay(new Dialog([block])); return; }
  const fare = fareFor(game, stop);
  const S = STOPS[stop];
  if (game.gold < fare) { sfx.error(); game.openOverlay(new Dialog([`A ticket to ${S.name} is ${fare}g. You have ${game.gold}g.`])); return; }
  const animals = animalsAtHome(game);
  const lines = [
    stop === 'tidewater'
      ? `TIDEWATER: ${fare}g, ${S.bedName} included. Clear across the state and down to the Chesapeake. Stay as long as you like and catch any train home from the terminus.`
      : stop === 'ghost'
      ? `CINDERBANK IN THE GORGE: ${fare}g, ${S.bedName} included. Down into the old coal gorge: the depot, the company store, the tipple and the old works. Stay as long as you like and catch any train home from the platform.`
      : `THE HIGH BARRENS: ${fare}g, the Hutte included. Stay as long as you like and catch any train home from the platform up top.`,
    ...(stop === 'barrens' && game.clock.season === 'Winter'
      ? ['The Barrens in winter: the village keeps Fasnacht on Winter 26, 5-10 PM. If you are up there that night, a mask and costume join your regional kit, and they go back on the train with it.']
      : []),
    'While you\'re away the days pass at home. Beds that no sprinkler reaches get no water but the rain, and a crop that goes three dry nights in a row withers.',
    animals ? `Caleb will look in on the animals (${animals}): fed and safe, 1g each a day, billed when you get back. They won't grow any fonder of you while you're gone.` : 'You have no animals at home for Caleb to look after.',
    'The Signal won\'t wait on you while you\'re gone, and it won\'t come to you either: nothing on Radio Ridge happens while you\'re away.',
  ];
  game.openOverlay(new Dialog(lines, [
    { label: `Buy a ticket (${fare}g)`, fn: () => depart(game, stop, fare) },
    { label: 'Not today', fn: () => undefined },
  ]));
}

const rideMinutes = (stop: StopId): number => (stop === 'tidewater' ? 240 : stop === 'ghost' ? 210 : 150);

function depart(game: Game, stop: StopId, fare: number): void {
  game.gold -= fare;
  const first = !(game.rail.stamps[stop]?.trips);
  game.rail.trip = { stop, left: game.clock.day, owed: 0, nights: 0, dry: {}, withered: 0, logged: [], earned: [], sold: 0 };
  const S = STOPS[stop];
  const earned = game.rail.pass.kit.filter((k) => S.kitDefs.some((d) => d.id === k));
  game.rail.kit = { items: [...new Set([...S.kitBase, ...earned])], satchel: {} };
  game.progress.flags.add('rail_away');
  game.progress.flags.add(`rail_at_${stop}`);
  // The companion stays home with Caleb (it doesn't ride the train).
  if (game.progress.pet) game.progress.pet.along = false;
  const st = game.rail.stamps[stop] ?? (game.rail.stamps[stop] = { trips: 0, marks: [] });
  if (st.first === undefined) st.first = game.clock.day;
  sfx.whistle();
  {
    game.openOverlay(new TrainRide('up', stop, first && stop === 'barrens', () => {
      game.transition(() => {
        game.clock.minutes = Math.min(game.clock.minutes + rideMinutes(stop), 20 * 60);
        game.enterMap(S.arrive.map, S.arrive.x, S.arrive.y, S.arrive.dir);
        game.banner.t = 0;
        music.stinger('train');
        mark(game, 'ride', stop);
        const kit = game.rail.kit!.items.map((k) => S.kitDefs.find((d) => d.id === k)?.name ?? k);
        if (stop === 'tidewater') {
          game.openOverlay(new Dialog(first ? [
            'The train comes out of the pines and the world goes flat and wide and silver: salt marsh, then the bay. Gulls. Woodsmoke and low tide. At the end of the line a bell buoy is ringing somewhere in the fog.',
            'A boy in rubber boots meets the car with a handcart. "You\'re Artie Finch\'s ranger? Captain Callahan said to give you the waterman\'s kit." He runs through it like a catechism.',
            `REGIONAL KIT: ${kit.join(', ')}. (Press T or tap the tray. The tide table shows under it. The kit stays here when you go home.)`,
            'What you catch, tong or pick up goes in the bushel basket, not your bag: the chandlery buys it. Your bed is at Mrs. Pearce\'s. The captain is at the lighthouse on the point, east along the waterfront.',
          ] : [
            'Salt air, gulls, the bell buoy in the fog. The boy with the handcart grins and hands over your waterman\'s kit.',
            `REGIONAL KIT: ${kit.join(', ')}.`,
          ]));
          game.saveGame();
          return;
        }
        if (stop === 'ghost') {
          game.openOverlay(new Dialog(first ? [
            'The car shudders to a stop at a plank platform gone soft with moss. Cinderbank: hemlocks and rhododendron climbing the gorge wall, a river somewhere below, the store and the depot with their shutters half open. Nothing moves except a curtain in the depot window.',
            'A woman in a depot agent\'s visor comes out under the eaves, dusting flour from her hands. "Artie\'s ranger. I\'m Ada Redfern. I keep the depot and the ledger. The waiting room is warm and the kettle is on."',
            `REGIONAL KIT: ${kit.join(', ')}. (Press T or tap the tray at the top of the screen. The kit stays here when you go home.)`,
            'Anything you pick in the gorge goes in the depot canvas satchel, not your bag. The company store across the lane buys it at full price, and keeps a darkroom. Your cot is in the depot waiting room. The gorge trail and the old works are north, up the lane.',
          ] : [
            'The car rolls to a stop at mossy Cinderbank. Ada Redfern is waiting under the depot eaves with a fresh pot of tea and your kit.',
            `REGIONAL KIT: ${kit.join(', ')}.`,
          ]));
          game.saveGame();
          return;
        }
        const winter = game.clock.season === 'Winter';
        game.openOverlay(new Dialog(first ? [
          'The car shudders to a stop at the end of the line. The air is thin and cold and smells of spruce and woodsmoke. Somebody is ringing a cowbell on the green.',
          'The depot agent, a lean woman in a loden vest, looks you up and down. "Walter\'s ranger. He went up to his hut on the Sods already. He left these for you."',
          `REGIONAL KIT: ${kit.join(', ')}. (Press T or tap the tray at the top of the screen. The kit stays up here when you go home.)`,
          'Anything you pick or catch up here goes in the Specimen Satchel, not your bag. The Kaeserei on the green buys it. Your bed is at the Hutte. Walter\'s hut is up the north trail, on the plateau, by the brook.',
          ...(winter ? ['It is deep winter on the Sods. The heath is under snow, the village has its Fasnacht masks ready, and wintergreen berries and black walnuts are out along the treeline. The Kaeserei keeps its counter open, and the Hutte keeps its stove lit.'] : []),
        ] : [
          'The car rolls to a stop at the end of the line. The cowbells, the cold, the spruce. The depot agent nods you a "Gruess Gott" and hands over your kit.',
          `REGIONAL KIT: ${kit.join(', ')}.`,
          ...(winter ? ['Winter on the Barrens. The stove in the Hutte is lit and the village green is hung for Fasnacht.'] : []),
        ]));
        game.saveGame();
      });
    }));
  }
}

/* ------------------------------------------------------------------ */
/* Coming home                                                         */
/* ------------------------------------------------------------------ */

export function beginReturn(game: Game): void {
  const t = game.rail.trip;
  if (!t) return;
  const m = game.clock.minutes;
  const S = STOPS[t.stop], tide = t.stop === 'tidewater', fasnachtToday = t.stop === 'barrens' && eventOn(game.clock.day)?.id === 'fasnacht';
  if (m < 7 * 60 || m >= 17 * 60) {
    sfx.error();
    game.openOverlay(new Dialog([tide
      ? 'The board: "NEXT TRAIN WEST, 7 AM." Trains run 7 AM to 5 PM. Mrs. Pearce has your room.'
      : t.stop === 'ghost'
      ? 'The board: "NEXT TRAIN WEST, 7 AM." Trains run 7 AM to 5 PM. Ada has kept your cot at the depot, and the stove is lit.'
      : fasnachtToday
      ? 'The board: "NEXT TRAIN DOWN THE MOUNTAIN, 7 AM." Trains run 7 AM to 5 PM. Nobody rides the branch on Fasnacht night: the lanterns are lit on the green and the Hutte has your bed.'
      : 'The board: "NEXT TRAIN DOWN THE MOUNTAIN, 7 AM." Trains run 7 AM to 5 PM. Your bed at the Hutte is waiting.']));
    return;
  }
  const sat = game.rail.kit?.satchel ?? {};
  const left = Object.values(sat).reduce((a, n) => a + n, 0);
  const holder = tide ? 'basket' : t.stop === 'ghost' ? 'canvas satchel' : 'satchel';
  game.openOverlay(new Dialog([
    tide ? 'The departure board at the terminus: "WESTBOUND. ALL STOPS TO PINE HOLLOW."'
      : t.stop === 'ghost' ? 'The departure board under the depot eaves, chalked fresh: "WESTBOUND. PINE HOLLOW AND ALL POINTS."'
      : 'The departure board, chalked fresh: "PINE HOLLOW AND ALL POINTS DOWN THE MOUNTAIN."',
    left ? `Your ${holder} still holds ${left} find${left === 1 ? '' : 's'}. The conductor buys leftovers at ${Math.round(LEFTOVER_RATE * 100)}% (${S.shop} pays full price).` : `Your ${holder} is empty. The kit stays here: they'll take it back at the door.`,
  ], [
    { label: 'Take the train home', fn: () => goHome(game) },
    { label: 'Stay a while longer', fn: () => undefined },
  ]));
}

function goHome(game: Game): void {
  const t = game.rail.trip!;
  const kit = game.rail.kit;
  // Leftover finds are bought off you on the train.
  let leftover = 0;
  const sold: string[] = [];
  for (const [id, n] of Object.entries(kit?.satchel ?? {})) {
    if (n <= 0) continue;
    const v = Math.floor((ITEMS[id]?.price ?? 0) * LEFTOVER_RATE) * n;
    leftover += v;
    sold.push(`${n} ${ITEMS[id]?.name ?? id}`);
  }
  // Nothing regional makes it home in the bag or any store either (it shouldn't be there, but be sure).
  for (const store of [game.inv, game.storage, game.pantry, game.cellar]) for (const id of REGIONAL_ITEM_IDS) { const n = store.count(id); if (n) { store.remove(id, n); leftover += Math.floor((ITEMS[id]?.price ?? 0) * LEFTOVER_RATE) * n; } }
  // Nor in the shipping bin: the conductor buys those off you on the train as well.
  for (const st of game.shipped) {
    if (!REGIONAL_ITEM_IDS.has(st.id) || !st.n) continue;
    leftover += Math.floor((ITEMS[st.id]?.price ?? 0) * LEFTOVER_RATE) * st.n;
    sold.push(`${st.n} ${ITEMS[st.id]?.name ?? st.id}`);
    st.n = 0;
  }
  game.shipped = game.shipped.filter((st) => st.n > 0);
  game.gold += leftover;
  const fee = Math.min(game.gold, t.owed);
  game.gold -= fee;
  const forgiven = t.owed - fee;
  const nights = t.nights;
  const st = game.rail.stamps[t.stop] ?? (game.rail.stamps[t.stop] = { trips: 0, marks: [] });
  st.trips++;
  const firstHome = st.trips === 1;
  // The Hutte's farewell gift on your first trip home: the pennant line off its porch.
  if (firstHome && t.stop === 'barrens') { giveItem(game, 'deco_pennants'); t.earned.push('Alpine Pennant Line (porch trim)'); }
  const logged = t.logged.map((id) => REGIONAL_BY_ID[id]?.name ?? id);
  const summary = [
    `${nights} night${nights === 1 ? '' : 's'} away.`,
    logged.length ? `Logged in the Regional Dex: ${logged.join(', ')}.` : 'Nothing new in the Regional Dex this time.',
    t.sold ? `Sold at ${STOPS[t.stop].shop}: ${t.sold}g.` : '',
    leftover ? `Leftovers bought on the train: +${leftover}g (${sold.slice(0, 3).join(', ')}${sold.length > 3 ? ', ...' : ''}).` : '',
    t.owed ? `Caleb's caretaker bill: -${fee}g${forgiven ? ` (he waved off the last ${forgiven}g)` : ''}.` : '',
    t.withered ? `${t.withered} unwatered crop${t.withered === 1 ? '' : 's'} withered at home.` : '',
    ...t.earned.map((e) => `Earned: ${e}.`),
  ].filter(Boolean);
  // So the town can talk about it: back from this stop, and Caleb kept your place.
  game.progress.days[`m_rail_${t.stop}`] = game.clock.day;
  if (t.owed) game.progress.days.m_caretaker = game.clock.day;
  game.rail.trip = null;
  game.rail.kit = null;
  game.progress.flags.delete('rail_away');
  game.progress.flags.delete(`rail_at_${t.stop}`);
  sfx.whistle();
  {
    game.openOverlay(new TrainRide('down', t.stop, false, () => {
      game.transition(() => {
        game.clock.minutes = Math.min(game.clock.minutes + rideMinutes(t.stop), 20 * 60);
        game.enterMap('PINE_HOLLOW_TOWN', 66, 36, 'right');
        game.banner.t = 0;
        music.stinger('train');
        game.openOverlay(new TripSummary(STOPS[t.stop].name, summary));
        game.openOverlay(new Dialog([
          firstHome && t.stop === 'tidewater'
            ? 'ARTIE: "You smell like the bay! Good Lord, I\'d forgotten. Coal smoke and low tide, that was Newport News." He turns the brass pass over in his fingers if you show it to him, and has to sit down on the bench. "Well. Well, well. Go on, tell me everything. Slowly."'
            : firstHome && t.stop === 'ghost'
            ? 'ARTIE: [happy] "Cinderbank! Ada Redfern wired ahead that you got in all right and did not fuss the store shelves. She does not wire about just anybody." He takes your bag before you can stop him. "Well? Is the old tipple still standing? Is the river still going the wrong way round that bend?"'
            : firstHome
            ? 'ARTIE: "There they are! Buster heard the whistle a mile off." He takes your bag off the step before you can stop him. "Well? Is it still cold up there in July? Walter will tell me it is. Walter tells me everything twice."'
            : 'ARTIE: "Welcome home, Ranger. Buster\'s been sitting on this platform since the noon train, like he knew."',
          t.owed ? 'ARTIE: "Caleb left a note on the booth: \'Animals fed. Goat ate the note I left before this one.\' Make of that what you will."' : 'ARTIE: "The cabin\'s right where you left it. I checked."',
        ]));
        game.saveGame();
      });
    }));
  }
}

/* ------------------------------------------------------------------ */
/* Overnight while away                                                */
/* ------------------------------------------------------------------ */

const WITHER_DRY = 3;

/** Runs before the night's growth. Returns morning lines. */
export function railOvernight(game: Game): string[] {
  const t = game.rail.trip;
  if (!t) return [];
  const out: string[] = [];
  t.nights++;
  // Dry beds at home (the rain and the sprinklers water them; nobody else does).
  let gone = 0;
  for (const m of game.maps.values()) {
    if (m.def.indoor || isRailMap(m.id)) continue;
    for (const plot of m.plots) {
      const crop = plot.crop ? CROP_BY_ID[plot.crop] : null;
      const key = `${m.id}:${plot.x ?? 0},${plot.y ?? 0}`;
      if (!crop || plot.watered || plot.days >= crop.days) { delete t.dry[key]; continue; }
      t.dry[key] = (t.dry[key] ?? 0) + 1;
      if (t.dry[key] >= WITHER_DRY) { plot.crop = null; plot.days = 0; plot.fert = undefined; delete t.dry[key]; gone++; }
    }
  }
  if (gone) { t.withered += gone; out.push(`(At home, ${gone} crop${gone === 1 ? '' : 's'} withered in a dry bed.)`); }
  // Caleb looks in on the animals: the barn never runs out of hay while you're gone.
  const n = animalsAtHome(game);
  if (n) {
    t.owed += n;
    const f = game.progress.farm;
    if (f.animals.length && game.clock.season !== 'Summer' && f.hay < f.animals.length) f.hay = f.animals.length;
  }
  return out;
}

/** Where you wake: the Hutte while you're up the mountain, else your own bed. */
export function bedSpawn(game: Game): { map: MapId; x: number; y: number; dir: Dir } {
  return game.rail.trip ? STOPS[game.rail.trip.stop].bed : BED_SPAWN;
}

/* ------------------------------------------------------------------ */
/* The kit                                                             */
/* ------------------------------------------------------------------ */

/** Regional finds go in the satchel, never the bag. True if it was taken. */
export function satchelTake(game: Game, id: string, n: number): boolean {
  if (!REGIONAL_ITEM_IDS.has(id)) return false;
  const k = game.rail.kit;
  if (!k) return false;
  k.satchel[id] = (k.satchel[id] ?? 0) + n;
  return true;
}

export function satchelCount(game: Game): number {
  return Object.values(game.rail.kit?.satchel ?? {}).reduce((a, n) => a + n, 0);
}

/** Bait you can throw: the bag's, plus the satchel's up here. */
export function baitCount(game: Game, id: string): number {
  return game.inv.count(id) + (game.rail.kit?.satchel[id] ?? 0);
}
export function takeBait(game: Game, id: string): void {
  const k = game.rail.kit;
  if (k && (k.satchel[id] ?? 0) > 0) { k.satchel[id]--; if (!k.satchel[id]) delete k.satchel[id]; return; }
  game.inv.remove(id, 1);
}
export function satchelBaits(game: Game): string[] {
  return Object.entries(game.rail.kit?.satchel ?? {}).filter(([, n]) => n > 0).map(([id]) => id);
}

/** The Alphorn Call, blown from the kit tray: shy alpine creatures come out to see. */
export function alphornBlow(game: Game): void {
  const m = game.cur;
  if (!hasKit(game, 'kit_alphorn')) return;
  if (!m.def.wild || m.def.indoor || !isBarrens(m.id)) { sfx.error(); game.notice('Not in here. The alphorn is for the open mountain.'); return; }
  const hr = game.clock.day * 24 + Math.floor(game.clock.minutes / 60);
  if (game.progress.days.alphorn === hr) { game.notice('Your lips are still buzzing. Give it an hour.'); return; }
  game.progress.days.alphorn = hr;
  sfx.alphorn();
  game.stamina = Math.max(0, game.stamina - 3);
  const ctx = game.spawnCtx(game.player.tx, game.player.ty);
  const tags = timeTags(ctx.minutes), w = ctx.weather;
  const pool = REGIONAL.filter((c) => c.traits.includes('alpine') && c.maps.includes(m.id) && (c.times === 'ANY' || c.times.some((x) => tags.includes(x))) && (c.weather === 'ANY' || c.weather.includes(w)));
  if (!pool.length) { game.toast('The long note rolls out over the heath and comes back off the crags. Nothing answers. (Try another hour.)'); return; }
  const def = pool[Math.floor(Math.random() * pool.length)];
  const p = game.player;
  for (let k = 0; k < 60; k++) {
    const a = Math.random() * Math.PI * 2, r = 5 + Math.random() * 4;
    const x = Math.round(p.tx + Math.cos(a) * r), y = Math.round(p.ty + Math.sin(a) * r);
    if (!m.inBounds(x, y) || m.portalAt(x, y) || m.blocked(x, y, true) || m.ground(x, y) === T.PATH) continue;
    const dark = game.clock.phase() !== 'day' || game.weatherNow() === 'FOG';
    game.sightings.signs.push({ x, y, kind: dark ? 'eyes' : 'rustle', def, variant: 'normal', age: 0, ttl: 70, live: true, fade: 0, prints: [], seed: Math.random() * 100 });
    game.toast(`The long note rolls out over the ${m.id === 'BARRENS_CRAGS' ? 'crags' : 'heath'}... and something stirs nearby to listen.`);
    return;
  }
}

/** The plateau wind: without the Loden Cape it takes a little energy all the time. */
let windT = 0;
export function railTick(game: Game, dt: number): void {
  if (!game.rail.trip) return;
  const m = game.cur;
  if (WINDY_MAPS.has(m.id) && !m.def.indoor && !hasKit(game, 'kit_cape')) {
    windT += dt;
    if (windT >= 6) {
      windT = 0;
      if (game.stamina > 5) game.stamina -= 1;
      if (game.progress.days.wind_warn !== game.clock.day) { game.progress.days.wind_warn = game.clock.day; game.toast('The wind across the Sods goes straight through your jacket. (It drains a little energy. Walter has something warmer at his hut.)'); }
    }
  }
  if (game.rail.trip.stop === 'tidewater') { tidewaterTick(game); return; }
  if (game.rail.trip.stop === 'ghost') return;
  // Barrens winter: Fasnacht at the village on Winter 26, 5-10 PM. The mask and costume live only in
  // the regional kit for this trip (never the wardrobe, bag or pass ki); both go back on the train.
  if (m.id === 'BARRENS_VILLAGE') {
    const ev = eventOn(game.clock.day);
    if (ev?.id === 'fasnacht' && game.clock.minutes >= ev.start && game.clock.minutes < ev.end && game.progress.days.rail_fasnacht !== game.clock.day && !game.overlays.length) {
      game.progress.days.rail_fasnacht = game.clock.day;
      const kit = game.rail.kit;
      if (kit) {
        if (!kit.items.includes('kit_fasnacht_mask')) kit.items.push('kit_fasnacht_mask');
        kit.costume = 'fasnacht';
        game.rail.trip?.earned.push('Fasnacht Mask (regional kit costume, stays on the mountain)');
      }
      mark(game, 'fasnacht');
      sfx.chimes();
      say(game, [
        'The green in the Barrens is full of lanterns and masks: a goat, an owl, two bears, a stag with real antlers, and a whole school of children in paper crowns. Someone presses a warm fastnacht donut into your hand before you can even ask what is happening.',
        'A masked figure with Matthias\'s height and Matthias\'s careful hands holds out a painted paper-mache mask: a hooked nose, red cheeks, a ribbon for tying it. "On Fasnacht nobody is anybody. Wear it tonight. The old country is in the streets, and so is Old Man Winter, and one of them is going to lose."',
        'Somebody has already hung a second mask on your regional kit: a smaller, plainer one tied with red ribbon. It is not for keeping. In the morning it goes back in the kit box and rides down the mountain with the crampons and the satchel.',
        '(A Fasnacht Mask has joined your REGIONAL KIT as a costume for this trip. Press T to see it in the tray. It cannot be worn in Pine Holler: it stays with the kit and goes back on the train.)',
      ]);
    }
  }
  // Stamps for the high places (the climbs record themselves).
  const f = game.progress.flags;
  if (f.has('climbed_BARRENS_CRAGS_38_4')) mark(game, 'chimney');
  // Warden arc (regional): the Bergmoench notices a climber on the Chimney Fin.
  if (m.id === 'BARRENS_CRAGS' && f.has('climbed_BARRENS_CRAGS_38_4') && !f.has('arc_bergmonch_1') && !f.has('arc_bergmonch')) {
    f.add('arc_bergmonch_1');
    sfx.chimes();
    game.toast('From the top of the Chimney Fin a cold draft rises, smelling of lamp oil and old stone. Something in the Crags noticed you. (Leave a light at the old prospect adit.)');
  }
  if ([...f].some((k) => k.startsWith('climbed_BARRENS_PLATEAU_62_'))) mark(game, 'raven');
  // The moonshiner's hut: found by walking into the laurel hell round it (or through its door).
  if (!f.has('rail_still')) {
    const px = game.player.x / 16, py = game.player.y / 16;
    if (m.id === 'BARRENS_STILL' || (m.id === 'BARRENS_PLATEAU' && Math.hypot(px - STILL_HELL[0], py - STILL_HELL[1]) < 3.6)) {
      f.add('rail_still');
      sfx.trustChime();
      game.toast('A hut in the laurel, slab walls gone green, a stovepipe through the roof: somebody\'s hidden still, from the dry years.');
      gainXp(game, 'fieldcraft', 40);
      mark(game, 'still');
    }
  }
  // The Saturday dance at the Mountain Hall.
  if (m.id === 'BARRENS_HALL' && game.clock.weekday === 'Sat' && game.clock.minutes >= 18 * 60 && game.clock.minutes < 22 * 60 && !f.has('rail_dance') && !game.overlays.length) {
    f.add('rail_dance');
    mark(game, 'dance');
    game.progress.flags.add('rail_record');
    if (game.rail.trip) game.rail.trip.earned.push('"Allgaeu Zither Waltz" (a record for the cabin)');
    sfx.banjo();
    say(game, [
      'The Mountain Hall is full: farmers in their good shirts, children underfoot, an accordion, a fiddle, a zither on a card table, and the alphorn propped in the corner for later.',
      'An old man with a white moustache takes your hands and walks you through a Laendler, slow-slow-quick, until you have it. Everyone claps when you don\'t step on him.',
      'At the break the zither player presses a record into your hands: a home pressing, a plain white label lettered "ALLGAEU ZITHER WALTZ -- BARRENS HALL BAND, 1971." "For your cabin. So you do not forget the steps."',
      '(A new record for the cabin\'s record player: "Allgaeu Zither Waltz.")',
    ]);
  }
}

/* ------------------------------------------------------------------ */
/* Logging the regionals                                               */
/* ------------------------------------------------------------------ */

export function regionalTotals(game: Game, stop?: StopId): { seen: number; logged: number; rare: number; gold: number; of: number } {
  let seen = 0, logged = 0, rare = 0, gold = 0, of = 0;
  for (const c of REGIONAL) {
    if (stop && stopOfCreature(c) !== stop) continue;
    of++;
    const e = game.rail.dex[c.id];
    if (!e) continue;
    if (e.seen) seen++;
    if (e.logged) logged++;
    if (e.albino || e.static) rare++;
    if (stars(e) === 3) gold++;
  }
  return { seen, logged, rare, gold, of };
}

/** The encounter's close for a regional creature (no album, museum or Holler milestones). */
export function railLogged(game: Game, def: CryptidDef, variant: Variant, firstLog: boolean, rareNew: boolean): void {
  gainXp(game, 'tracking', firstLog ? 20 + def.tier * 10 : 5);
  if (rareNew && variant !== 'normal') game.toast(`${variant === 'albino' ? 'Albino' : 'Static-Charged'} ${def.name} logged in the Regional Dex!`);
  const solved = resolveHunches(game, def);
  if (solved) game.toast(solved);
  if (!firstLog) return;
  game.rail.trip?.logged.push(def.id);
  const stop = stopOfCreature(def);
  const tot = regionalTotals(game, stop), n = tot.logged;
  game.toast(`${def.name} logged in the REGIONAL DEX (${STOPS[stop].name}: ${n}/${tot.of}).`);
  if (stop === 'tidewater') {
    if (n >= 3 && !game.progress.flags.has('tide_dex3')) {
      game.progress.flags.add('tide_dex3');
      mark(game, 'dex3', 'tidewater');
      game.wardrobe.add('souwester_hat');
      game.rail.trip?.earned.push('Yellow Oilskin Sou\'wester (wardrobe)');
      game.afterOverlays(() => say(game, ['Mrs. Pearce meets you at the door of the boarding house with a yellow oilskin hat, its brim long at the back to shed the rain off your collar.', '"Three of them, the chandlery says. My late husband\'s. He went out forty years and never saw a one. Go on, it suits you." (The Yellow Oilskin Sou\'wester is in your wardrobe.)']));
    }
    if (n >= tot.of && !game.progress.flags.has('tide_dex5')) {
      game.progress.flags.add('tide_dex5');
      mark(game, 'dex5', 'tidewater');
      game.toast('All five of the bay\'s logged. The tongers will be telling this one for years.');
    }
    return;
  }
  if (stop === 'ghost') {
    if (n >= 3 && !game.progress.flags.has('ghost_dex3')) {
      game.progress.flags.add('ghost_dex3');
      mark(game, 'dex3', 'ghost');
      game.afterOverlays(() => say(game, ['Ada Redfern turns the ledger around on her table and reads back three entries: three names, three nights, three things the gorge kept after the people left. "Three of them logged. Artie will want to hear it, and I want to hear how you got the pictures."']));
    }
    if (n >= tot.of && !game.progress.flags.has('ghost_dex5')) {
      game.progress.flags.add('ghost_dex5');
      mark(game, 'dex5', 'ghost');
      game.afterOverlays(() => say(game, ['All five of Cinderbank\'s old stories logged in the Regional Dex. Ada writes the last line in the depot ledger, caps her pen, and sits back. "There. Let them say the gorge is empty now. I have it in writing that it is not."']));
    }
    return;
  }
  if (n >= 3 && !game.progress.flags.has('rail_dex3')) {
    game.progress.flags.add('rail_dex3');
    mark(game, 'dex3');
    giveItem(game, 'deco_wolpertinger');
    game.rail.trip?.earned.push('Hand-Carved Wooden Wolpertinger (yard decor)');
    game.afterOverlays(() => say(game, ['Back at the Hutte that evening, the innkeeper sets something on your table: a Wolpertinger whittled from a spruce knot, antlers, wings, fangs and all.', '"Three of them logged, the agent says. Nobody believes us down the mountain. Put this in your yard and let them wonder." (A Wooden Wolpertinger for the yard is in your bag.)']));
  }
  if (n >= tot.of && !game.progress.flags.has('rail_dex6')) {
    game.progress.flags.add('rail_dex6');
    mark(game, 'dex6');
    game.wardrobe.add('tyrolean_hat');
    game.rail.trip?.earned.push('Tyrolean Felt Hat (wardrobe)');
    game.afterOverlays(() => say(game, ['All six. The depot agent, when she hears, goes into the back and comes out with a green felt hat, a cord band and a little brush of chamois hair in it.', '"My grandfather\'s. He hunted every one of them his whole life and logged none. Wear it home." (The Tyrolean Felt Hat is in your wardrobe.)']));
  }
}

/* ------------------------------------------------------------------ */
/* Stamps                                                              */
/* ------------------------------------------------------------------ */

export const TIDE_STAMPS: ReadonlyArray<{ id: string; name: string; how: string }> = [
  { id: 'ride', name: 'TO THE BAY', how: 'Ride the C&O east to Tidewater, the end of the line.' },
  { id: 'maeve', name: 'THE KEEPER', how: 'Meet Captain Maeve Callahan at the Point Light.' },
  { id: 'hinton', name: 'THE OUTER BAR', how: 'Dig out what the Hinton kept, at dead low water.' },
  { id: 'keeper', name: 'ELEVEN LIVING', how: 'Bring the bell and the tin to Maeve.' },
  { id: 'tongs', name: 'TONGER', how: 'Tong an oyster bed.' },
  { id: 'foghorn', name: 'FOGHORN', how: 'Blow the foghorn in a sea fog.' },
  { id: 'shanty', name: 'CAPSTAN', how: 'Sing at Mrs. Pearce\'s on a Friday night.' },
  { id: 'dex3', name: 'THREE LOGGED', how: 'Log three of the bay\'s creatures.' },
  { id: 'dex5', name: 'ALL FIVE', how: 'Log all five.' },
  { id: 'gauge', name: 'TIDE GAUGE', how: 'Step inside the old U.S. Coast & Geodetic Survey tide-gauge house in the Salt Marsh.' },
  { id: 'lamp', name: 'THE LAMP ROOM', how: 'Climb the iron ladder up to the Fresnel lens in the Point Light.' },
  { id: 'serpent', name: 'THE LONG FELLOW', how: 'Make peace with the Gloucester Sea Serpent: blow the foghorn in a sea fog, then leave it a fish at a bell buoy.' },
];

export const STAMPS: ReadonlyArray<{ id: string; name: string; how: string }> = [
  { id: 'ride', name: 'ALL ABOARD', how: 'Ride the Spruce Knob branch to the end of the line.' },
  { id: 'hut', name: 'THE HUT', how: 'Find Opa Walter at his forager\'s hut on the plateau.' },
  { id: 'cairn', name: 'BALD KNOB', how: 'Climb to Great-Uncle Josef\'s cairn.' },
  { id: 'stayed', name: 'WHY HE STAYED', how: 'Bring Walter what you found on Bald Knob.' },
  { id: 'dance', name: 'LAENDLER', how: 'Dance at the Mountain Hall on a Saturday night.' },
  { id: 'chimney', name: 'CHIMNEY FIN', how: 'Climb the iron ladder up the Chimney Fin, in the Crags.' },
  { id: 'raven', name: 'RAVEN ROCK', how: 'Rope up Raven Rock, above the Allegheny Front.' },
  { id: 'still', name: 'THE DRY YEARS', how: 'Somebody ran a still on the Sods once. Nobody ever found where.' },
  { id: 'fasnacht', name: 'FASNACHT', how: 'Join Fasnacht on the Barrens village green, Winter 26, 5-10 PM.' },
  { id: 'dex3', name: 'THREE LOGGED', how: 'Log three creatures in the Regional Dex.' },
  { id: 'dex6', name: 'ALL SIX', how: 'Log all six.' },
  { id: 'monk', name: 'THE MOUNTAIN MONK', how: 'Make peace with the Bergmoench: climb the Chimney Fin, then leave a light at the old prospect adit.' },
];

export const GHOST_STAMPS: ReadonlyArray<{ id: string; name: string; how: string }> = [
  { id: 'ride', name: 'TO THE GORGE', how: 'Ride the C&O to Cinderbank in the Gorge.' },
  { id: 'agent', name: 'THE AGENT', how: 'Meet Ada Redfern at the Cinderbank depot.' },
  { id: 'store', name: 'COMPANY STORE', how: 'Step up to the counter of the Cinderbank Company Store.' },
  { id: 'tipple', name: 'THE TIPPLE', how: 'Find the old No. 2 tipple in the gorge.' },
  { id: 'overlook', name: 'THE OVERLOOK', how: 'Climb to the Overlook above Cinderbank.' },
  { id: 'lantern', name: 'SIGNAL LANTERN', how: 'Uncover the Signal Lantern in the gorge and bring something out to look.' },
  { id: 'dex3', name: 'THREE LOGGED', how: 'Log three of the gorge\'s creatures.' },
  { id: 'dex5', name: 'ALL FIVE', how: 'Log all five.' },
];

export function mark(game: Game, id: string, stop: StopId = 'barrens'): void {
  const st = game.rail.stamps[stop] ?? (game.rail.stamps[stop] = { trips: 0, marks: [] });
  if (st.marks.includes(id)) return;
  st.marks.push(id);
  const list = stop === 'tidewater' ? TIDE_STAMPS : stop === 'ghost' ? GHOST_STAMPS : STAMPS;
  const s = list.find((x) => x.id === id);
  if (s) { sfx.stamp(); game.toast(`RAIL PASS: stamped "${s.name}" (${st.marks.length}/${list.length}).`); }
}

export function giveItem(game: Game, id: string): void {
  const left = game.inv.add(id, 1);
  if (left) game.storage.add(id, left);
}

/* ------------------------------------------------------------------ */
/* Opa Walter's story: the hut, the cairn, why he stayed               */
/* ------------------------------------------------------------------ */

const HUT_NEAR: [number, number, number] = [WALTER_SPOT.x, WALTER_SPOT.y, 5];
const dayish = (t: { minutes: number }) => t.minutes >= 7 * 60 && t.minutes < 19 * 60;

const HUT: Beat = {
  id: 'rail_hut', cast: ['walter'], map: 'BARRENS_PLATEAU', near: HUT_NEAR, urgent: true, when: dayish,
  req: (g) => g.rail.trip?.stop === 'barrens' && !g.progress.flags.has('rail_part1'),
  run: (g) => {
    const f = g.progress.flags;
    f.add('rail_part1');
    f.add('taught_rosti');
    if (!g.rail.pass.kit.includes('kit_cape')) g.rail.pass.kit.push('kit_cape');
    if (g.rail.kit && !g.rail.kit.items.includes('kit_cape')) g.rail.kit.items.push('kit_cape');
    mark(g, 'hut');
    befriend(g, 'walter', 40);
    g.rail.trip?.earned.push('Roesti & Fried Egg (stove recipe)');
    say(g, [
      'Opa Walter is sitting on an upturned crate outside a hut no bigger than Artie\'s ticket booth, bundles of herbs hanging from every rafter inside. He is out of breath and grinning.',
      'OPA WALTER: "You found it! My hut. Josef built it, in 1913, for the survey crew: a shanty for the axemen who cut the sight lines for the railroad. He was the timber-wright, so he built their towers. I found it again in 1962, with the roof on the floor, and I put the roof back on."',
      'He holds out a heavy green cape, felted loden, smelling of lanolin and smoke. "Put this on. The wind up here does not care that it is your first day. In the Allgaeu every shepherd has one. Here, only me, and now you." (REGIONAL KIT: Heavy Wool Loden Cape. The plateau wind won\'t drain you now.)',
      'OPA WALTER: "Great-Uncle Josef wrote letters home to my grandmother, his sister. Thirty years of letters. \'Here there is a mountain like home,\' he wrote. \'Cold, high, the flowers small and brave.\' My father died after the war, and there was nothing left for me in Germany, so I came over in \'48 and worked in Pennsylvania. Fourteen years. That is where I met Liesl."',
      'OPA WALTER: "In 1962 Josef\'s old place in Pine Hollow came to the family, and I came up to claim it, and No. 3 was hiring. That is why I came. Not for the mine. For this."',
      'He points north, to a rocky knob above the heath with something standing on top of it, small against the sky. "Bald Knob. Josef raised a cairn up there, for the survey. Something of his is on it still, he wrote. My knees will not go. Will you go, and tell me what is there?"',
      'OPA WALTER: "And tonight eat roesti at the Hutte. Potatoes, grated raw, fried in a skillet with butter till the edges are like glass. An egg on top. I will write it down for you: it is better than anything Ida makes, and you will never tell her I said so." (New stove recipe: Helvetia Roesti & Fried Egg.)',
    ]);
  },
};

const STAYED: Beat = {
  id: 'rail_stayed', cast: ['walter'], map: 'BARRENS_PLATEAU', near: HUT_NEAR, urgent: true, when: dayish,
  req: (g) => g.rail.trip?.stop === 'barrens' && g.progress.flags.has('rail_bob') && !g.progress.flags.has('rail_part3'),
  run: (g) => {
    const f = g.progress.flags;
    f.add('rail_part3');
    mark(g, 'stayed');
    befriend(g, 'walter', 80);
    g.wardrobe.add('loden_coat');
    g.rail.trip?.earned.push('Great-Uncle Josef\'s Brass Plumb-Bob (keepsake)', 'Allgaeu Loden Coat (wardrobe)');
    say(g, [
      'You hand Opa Walter the tin and the plumb-bob. He unfolds the paper inside very carefully, puts on his other glasses, and reads it to himself first. Then aloud, translating as he goes.',
      'OPA WALTER, reading: "\'Bald Knob, September 1913. The line is run. Tomorrow we go down. I leave my plumb-bob on the cairn, so that whoever comes after knows which way is down, and which way is up. In a new country a man needs both. -- J. M.\'"',
      'He is quiet a long time. The wind moves the herbs on the rafters. "Down and up. He would say that. The next year he was down in No. 3 with the cribs, and after 1914 he never went down again. Only up. Like me."',
      'OPA WALTER: "You know what they asked me, in \'78, after Danny? My sister wrote: come home, Walter, you have no reason to stay. And she was right, a little. I had no wife yet, no Liesl, a bad knee, and a mountain that had kept the better man."',
      'OPA WALTER: "I stayed because Danny traded me his place, and a man does not walk away from a gift like that. You stay and you make the place better for it, or what was it for? And because Earl Haddix dug me out with his hands, and Harlan never said a hard word, and the town brought me soup for a month."',
      'OPA WALTER: "And because of up here. Down and up. A man needs both. I go down to the town, to Liesl, to the boy carving his masks. And then I come up here and I can see the sky all the way round, and I am not angry at the mountain anymore."',
      'He presses the plumb-bob back into your hand and closes your fingers on it. "Keep it. On a shelf in your cabin, where you can see it. Josef would want it to point somewhere it is needed." (Great-Uncle Josef\'s Brass Plumb-Bob: a keepsake for your study shelf.)',
      'Then he reaches into the hut and brings out a coat on a hanger, loden green with horn buttons, the twin of his own. "Liesl sent it up. She measured you at the Sunday supper with her eyes; she is never wrong." (The Allgaeu Loden Coat is in your wardrobe.)',
    ]);
    g.afterOverlays(() => giveItem(g, 'plumb_bob'));
  },
};

export const RAIL_BEATS: Beat[] = [INVITE, HUT, STAYED];

/* ------------------------------------------------------------------ */
/* Interactions                                                        */
/* ------------------------------------------------------------------ */

/** Rail objects, the depot booth once the line is open, and the Barrens' rooms. True if handled. */
export function railInteract(game: Game, tx: number, ty: number, kind: string): boolean {
  const m = game.cur, o = m.obj(tx, ty);
  // At home: the booth and the rail car sell tickets once Stop 1 is open.
  if (m.id === 'PINE_HOLLOW_TOWN' && (kind === 'booth' || kind === 'railcar') && railOpen(game)) {
    sfx.open();
    game.openOverlay(new TicketBoard());
    return true;
  }
  if (isTidewater(m.id)) {
    if (o === O.RAIL_BOARD) { sfx.blip(); beginReturn(game); return true; }
    if (kind === 'darkroom') { railDarkroom(game, 'tidewater'); return true; }
    return tideInteract(game, tx, ty, kind);
  }
  if (isGhost(m.id)) {
    if (o === O.RAIL_BOARD) { sfx.blip(); beginReturn(game); return true; }
    if (kind === 'darkroom') { railDarkroom(game, 'ghost'); return true; }
    return ghostInteract(game, tx, ty, kind);
  }
  if (!isBarrens(m.id)) return false;
  if (kind === 'darkroom') { railDarkroom(game, 'barrens'); return true; }
  switch (o) {
    case O.RAIL_BOARD: sfx.blip(); beginReturn(game); return true;
    case O.CAIRN: cairn(game); return true;
    case O.ALPHORN_STAND: alphornStand(game); return true;
    case O.CHEESE_WHEEL:
      sfx.open();
      game.openOverlay(new KaesereiMenu());
      return true;
  }
  const ao = m.objects[m.anchorIdx(m.idx(tx, ty))];
  if (o === O.SCENERY || ao === O.TOR || ao === O.HEUSTADEL) {
    const key = o === O.SCENERY ? m.def.meta?.get(m.idx(tx, ty)) ?? '' : ao === O.TOR ? 'tor' : 'stadel';
    if (key === 'adit_lamp') { aditLamp(game); return true; }
    const t = ALPINE_TEXT[`${m.id}:${key}`] ?? ALPINE_TEXT[key];
    if (t) { sfx.blip(); game.openOverlay(new Dialog(t)); return true; }
  }
  const text = BARRENS_TEXT[`${m.id}:${kind}`] ?? ALPINE_TEXT[`${m.id}:${kind}`] ?? BARRENS_TEXT[kind];
  if (text) { sfx.blip(); game.openOverlay(new Dialog(text)); return true; }
  if (kind === 'pew') { sfx.blip(); game.openOverlay(new Dialog(['A plain pine bench along the wall, worn smooth by a hundred and fifty years of Saturday nights and Sunday mornings.'])); return true; }
  return false;
}

/** The village's and the Sods' scenery (O.SCENERY by meta key, tors and the hay barn). */
const ALPINE_TEXT: Readonly<Record<string, string[]>> = {
  brunnen: ['The village Brunnen: a spruce log hollowed into a trough, a spring pipe running into it day and night, ice-cold even in August. A tin cup hangs on a chain. Somebody has carved "1869" in the lip.'],
  maibaum: ['The Maibaum: a peeled spruce pole painted in a spiral, a wreath near the top and the trades of the village on boards up its sides: the cheese house, the bakery, the sheep on the Sods, a miner\'s pick for the boys who went down to the coal. A new one goes up every May, and the young men sit up all night to guard it from the next village over.'],
  shrine: ['A wayside shrine, the kind that stands at every fork in the Allgaeu: a little roofed niche on a stone post, a painted panel faded almost to nothing, a candle in a jar and somebody\'s wildflowers. A card tucked in the niche reads, in pencil, "For the ones who walked up here and didn\'t walk down."'],
  heinzen: ['Hay drying on Heinzen, poles with pegs driven through them, the way they do it in the Alps where the ground is too wet to cure hay on. The Kaeserei\'s cows eat it all winter.'],
  beige: ['A Holzbeige: split firewood stacked in a round tower, bark side out, with its own little shingle roof. It takes a whole afternoon and a good eye. Nobody here would dream of just making a pile.'],
  bienen: ['Bee hives painted red, green and yellow so the bees can find their own door. The Kaeserei sells the honey; the bees work the blueberry and laurel on the Sods.'],
  keller: ['The cheese cellar, dug into the bank where the ground stays cold all year. Through the gap in the door: wheels of cheese on spruce boards, rows and rows of them, and the smell.'],
  'BARRENS_PLATEAU:still': ['A copper pot still on a stone firebox, the worm running off to a barrel. Ashes in the box, cold a long time. Gentian root in a sack beside it, gone to dust: the moonshiner up here made Enzian, the bitter schnapps they distill from gentian root in the Alps.'],
  'BARRENS_STILL:still': ['The big still, the one the outside pot only fed. Hammered copper, patched in three places, a cap shaped like an onion. Scratched into the copper: "U.K. 1916". West Virginia went dry in 1914, six years before the rest of the country.'],
  jugs: ['Stoneware jugs and a little cask. One jug still sloshes. It smells like gentian and a winter that went on too long.'],
  'BARRENS_STILL:table': ['A tally book nailed to the table by its corner, so it would not blow away. Every page is birds: owls and wrens and finches in rows, the way a man keeps accounts when he does not want them read.', 'One line in plain letters, near the back: "I.V. -- PINE HOLLOW -- 6. Paid coffee." Somebody from home came all the way up the branch for this.'],
  'BARRENS_STILL:bed': ['A cot of spruce poles and a straw tick. Long enough for a tall man. A window over it, so he could watch the trail.'],
  'BARRENS_STILL:shelf': ['Empty bottles, a funnel, a hydrometer in a tin tube, and a cheese-house order slip from 1919 used as a bookmark in an almanac.'],
  'BARRENS_STILL:woodpile': ['Laurel wood, cut small. It burns hot and makes little smoke, which was the point.'],
  pinnacle: ['A weathered pinnacle of Pottsville sandstone, layered like a stack of books, crusted with orange lichen. The wind has been carving it for a long time.'],
  slab: ['Sandstone slabs heaved up through the heath, bedded like the pages of a book. The rock up here is hard and pale: it is why the Sods are flat on top.'],
  tor: ['A tor: beds of hard sandstone stacked one on another, the softer layers weathered out between them until the whole thing looks balanced by hand. Frost, wind and ten thousand winters.'],
  stadel: ['The Dahles\' old hay barn (Heustadel): logs laid with gaps between them so the wind cures the hay, a shingle roof held down with stones. The Dahles\' sheep are long gone, but the village still summers a flock up on the Sods and puts hay up in here for the spring.'],
};

/** Warden arc: leave a light at the prospect adit for the Bergmoench. */
function aditLamp(game: Game): void {
  const f = game.progress.flags;
  sfx.blip();
  if (arcDone(game, 'bergmonch')) {
    game.openOverlay(new Dialog(['The little miner\'s lamp burns steady at the mouth of the old prospect adit, shading a tin plate: FOR THE MONK. The Crags feel easier than they did.']));
    return;
  }
  if (!f.has('arc_bergmonch_1')) {
    game.openOverlay(new Dialog(['An old iron hook is bolted to the adit\'s timbering, empty. A cold draft breathes out of the rock. (Something up here wants noticing first: climb the Chimney Fin.)']));
    return;
  }
  if (game.inv.count('lantern_fuel') < 1) {
    game.openOverlay(new Dialog(['An old iron hook is bolted to the adit\'s timbering, where a miner\'s lamp used to hang. The Bergmoench keeps his mountain quiet; a light left burning here might square things with him. (Hold High-Proof Lantern Fuel and press A.)']));
    return;
  }
  game.inv.remove('lantern_fuel', 1);
  finishArc(game, 'bergmonch', [
    'You fill the little miner\'s lamp at the adit and hang it on the hook. The flame steadies, though there is no wind.',
    'A tall shadow bends in the dark of the adit, hooding its own lamp in answer. The cold draft turns warm, and smells of tallow and pine.',
  ]);
  mark(game, 'monk');
}

const BARRENS_TEXT: Readonly<Record<string, string[]>> = {
  'BARRENS_LODGE:bookshelf': ['The Hutte\'s guest book, a century of it. "Saw the Wolpertinger! (Fritz says it was a rabbit.)" "Fog for three days. Ate roesti for three days. No complaints." And, in 1962, in a careful hand: "W. Meissgeier, Pine Hollow. Up to the hut."'],
  'BARRENS_LODGE:table': ['A scrubbed pine table with a pot of geraniums and a dish of salt. The innkeeper leaves a plate of bread and cheese out for whoever comes in late.'],
  'BARRENS_LODGE:fireplace': ['A tile stove, green glazed, warm all the way round. You could sit with your back against it for a week.'],
  'BARRENS_SHOP:shelf': ['Wheels of mountain cheese, rye loaves as big as hubcaps, jars of blueberry jam and gentian bitters, and a tray of postcards of the Sods.'],
  'BARRENS_SHOP:counter': ['A brass bell and a hand-lettered card: "WE BUY: BLUEBERRIES, PEAT, GENTIAN, EDELWEISS, TROUT, CHAR. ASK AT THE CHEESE RACK."'],
  'BARRENS_HALL:poster': ['"DANCE SATURDAY 6 TO 10. BARRENS HALL BAND. ALL WELCOME. NO HOBNAILS ON THE FLOOR."'],
  'BARRENS_HALL:crate': ['Folding chairs, a box of Fasnacht masks wrapped in newspaper, and the alphorn case, empty: the horn is out on its stand.'],
  'BARRENS_VILLAGE:signal': ['The end-of-line signal, a red lantern on a post. It burns all night, every night, for a train that used to come at 2 AM and hasn\'t since 1979.'],
  'BARRENS_VILLAGE:board': ['The village board: a dance on Saturday, a lost goat (answers to Heidi), and the Kaeserei\'s prices for berries by the pint.', 'And an old clipping under the tacks, from the Buckhannon paper, 1921: "REVENUE MEN SEARCH THE SODS. STILL NOT FOUND." Somebody has written underneath: "Still not."'],
};

function cairn(game: Game): void {
  const f = game.progress.flags;
  sfx.blip();
  if (f.has('rail_bob')) {
    game.openOverlay(new Dialog(['Josef\'s cairn: flat stones stacked chest-high, a weathered post and a bare nail where the plumb-bob hung for sixty-odd years. The whole plateau runs off below it to the edge of the world.']));
    return;
  }
  game.openOverlay(new Dialog([
    'A cairn of flat sandstone, chest-high, built with a timber-wright\'s care: every stone sits on two. A weathered post rises out of it, and from a hand-forged nail hangs a brass plumb-bob on a waxed line, turning slowly in the wind and pointing straight down.',
    'Wedged between the top stones is a flat tobacco tin, rusted shut. Inside, folded small, a page of old German handwriting signed "J. M." You can\'t read it. Walter can.',
  ], [
    { label: 'Take the tin and the plumb-bob to Walter', fn: () => {
      f.add('rail_bob');
      mark(game, 'cairn');
      sfx.chimes();
      game.cur.reveal(CAIRN_AT[0], CAIRN_AT[1], 30);
      game.toast('You wrap the tin and the plumb-bob in your kerchief. Walter is down at his hut by the brook.');
    } },
    { label: 'Leave them for now', fn: () => undefined },
  ]));
}

function alphornStand(game: Game): void {
  sfx.blip();
  if (hasKit(game, 'kit_alphorn')) {
    game.openOverlay(new Dialog(['The village alphorn, fourteen feet of spruce on its trestle. Your own short call horn is in your kit tray.']));
    return;
  }
  game.openOverlay(new Dialog([
    'A real alphorn, fourteen feet of spruce bound in birch bark, its bell resting on the grass. Beside it, in a rack, hangs a short travel horn, a "call", with a card: "FOR RAIL TRAVELERS. Blow at dusk on the heath. Return on your way home."',
    'You blow it once, badly. A sound like a lonely cow rolls off toward the plateau. Somewhere a dog answers.',
    '(REGIONAL KIT: Carved Alphorn Call. Blow it from the kit tray on the plateau or the crags to draw shy alpine creatures out. It works as an encounter signal, too.)',
  ]));
  if (!game.rail.pass.kit.includes('kit_alphorn')) game.rail.pass.kit.push('kit_alphorn');
  if (game.rail.kit && !game.rail.kit.items.includes('kit_alphorn')) game.rail.kit.items.push('kit_alphorn');
}

/** Walter's whereabouts while you're up the mountain (npcs.ts asks). */
export const WALTER_AT_HUT = { map: WALTER_SPOT.map, x: WALTER_SPOT.x, y: WALTER_SPOT.y, dir: WALTER_SPOT.dir };
export const HUT_RECT = WALTER_HUT;

/* ------------------------------------------------------------------ */
/* Journal: the Rail Pass stamp card                                   */
/* ------------------------------------------------------------------ */

export function railPassLines(game: Game): string[] {
  if (!railOpen(game) && !game.rail.pass.stops.length) return [
    'THE RANGER\'S RAIL PASS',
    '',
    'The old C&O line out of Pine Hollow is still closed. When the station is restored (the Restoration Ledger) and the Grant has paid for the rail car, and you are well into the story (Act III), somebody may have somewhere to take you.',
  ];
  const st = game.rail.stamps.barrens ?? { trips: 0, marks: [] };
  const tot = regionalTotals(game, 'barrens');
  const out = [
    'THE RANGER\'S RAIL PASS',
    stopOpen(game, 'barrens') ? `STOP 1: THE HIGH BARRENS. Trips: ${st.trips}. Fare ${fareFor(game, 'barrens')}g. Regional Dex ${tot.logged}/${tot.of}.` : 'STOP 1: THE HIGH BARRENS. Not open yet: Opa Walter has been asking after the line.',
    '',
    ...STAMPS.map((s) => `${st.marks.includes(s.id) ? '[X]' : '[ ]'} ${s.name}: ${st.marks.includes(s.id) ? 'stamped' : s.how}`),
    '',
  ];
  const ts = game.rail.stamps.tidewater ?? { trips: 0, marks: [] };
  const tt = regionalTotals(game, 'tidewater');
  if (stopOpen(game, 'tidewater')) {
    out.push(`STOP 2: TIDEWATER. Trips: ${ts.trips}. Fare ${fareFor(game, 'tidewater')}g. Regional Dex ${tt.logged}/${tt.of}.`);
    out.push(...TIDE_STAMPS.map((s) => `${ts.marks.includes(s.id) ? '[X]' : '[ ]'} ${s.name}: ${ts.marks.includes(s.id) ? 'stamped' : s.how}`));
  } else out.push('STOP 2: TIDEWATER. The line east is closed. (Opens after Walter\'s story on the Barrens, or in Act IV: Artie will find something.)');
  const gs = game.rail.stamps.ghost ?? { trips: 0, marks: [] };
  const gt = regionalTotals(game, 'ghost');
  if (stopOpen(game, 'ghost')) {
    out.push(`STOP 3: CINDERBANK IN THE GORGE. Trips: ${gs.trips}. Fare ${fareFor(game, 'ghost')}g. Regional Dex ${gt.logged}/${gt.of}.`);
    out.push(...GHOST_STAMPS.map((s) => `${gs.marks.includes(s.id) ? '[X]' : '[ ]'} ${s.name}: ${gs.marks.includes(s.id) ? 'stamped' : s.how}`));
  } else out.push('STOP 3: CINDERBANK IN THE GORGE. The gorge branch is closed. (Opens after Tidewater\'s story, or in Act IV: Artie will find something.)');
  if (game.keepsake('honorary_pass')) out.push('HONORARY C&O RAIL PASS: repeat fares half price at every stop.');
  if (game.rail.trip) out.splice(2, 0, `Away now (${STOPS[game.rail.trip.stop].name}): ${game.rail.trip.nights} night${game.rail.trip.nights === 1 ? '' : 's'}. Caleb's bill so far: ${game.rail.trip.owed}g.`);
  return out;
}

/** For the Regional Dex tab (REGIONAL ids in order). */
export const REGIONAL_IDS = REGIONAL.map((c) => c.id);

/** NEXT STEPS: what the Rail Pass wants from you right now. */
export function railLead(game: Game): { text: string; hot?: boolean } | null {
  const f = game.progress.flags, t = game.rail.trip;
  if (t && t.stop === 'ghost') return ghostLead(game) ?? { text: 'RAIL PASS: the departure board on the platform takes you home whenever you like (7 AM to 5 PM).' };
  if (t && t.stop === 'tidewater') return tideLead(game) ?? { text: 'RAIL PASS: the departure board at the terminus takes you home whenever you like (7 AM to 5 PM).' };
  if (t) {
    if (!f.has('rail_part1')) return { text: 'RAIL PASS: find Opa Walter at his forager\'s hut, up the north trail on the plateau, by the brook (daytime).', hot: true };
    if (!f.has('rail_bob')) return { text: 'RAIL PASS: climb to Great-Uncle Josef\'s cairn on Bald Knob, at the north end of the plateau.' };
    if (!f.has('rail_part3')) return { text: 'RAIL PASS: bring the tin from the cairn back to Walter at his hut.', hot: true };
    return { text: 'RAIL PASS: the departure board on the village platform takes you home whenever you like (7 AM to 5 PM).' };
  }
  if (stopOpen(game, 'barrens') && !(game.rail.stamps.barrens?.trips)) return { text: 'RAIL PASS: the High Barrens is open. Buy a ticket at the depot\'s ticket booth (7 AM to 5 PM).' };
  if (stopOpen(game, 'tidewater') && !(game.rail.stamps.tidewater?.trips)) return { text: 'RAIL PASS: Tidewater is open. Buy a ticket east at the depot\'s ticket booth (7 AM to 5 PM).' };
  if (stopOpen(game, 'ghost') && !(game.rail.stamps.ghost?.trips)) return { text: 'RAIL PASS: Cinderbank in the Gorge is open. Buy a ticket at the depot\'s ticket booth (7 AM to 5 PM).' };
  return null;
}
