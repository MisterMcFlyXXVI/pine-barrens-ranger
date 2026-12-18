/**
 * Stop 3, Cinderbank in the Gorge: Ada Redfern's invitation and welcome, the
 * ghost town's own interactions, the Signal Lantern, and its NEXT STEPS lead.
 * The ride, tickets, stamps and rail logging live in engine/rail.ts.
 */import type { Game } from './game';
import type { Beat } from './storyBeats';
import { O, T } from '../data/tiles';
import { isGhost, ADA_SPOT, DEPOT_BED } from '../data/ghost';
import { REGIONAL } from '../data/regional';
import { Dialog } from '../ui/menus';
import { CompanyStoreMenu } from '../ui/train';
import { sfx } from '../audio/sfx';
import { say } from './storyBeats';
import { befriend } from './friends';
import { hasKit, mark, railOpen, stopOpen } from './rail';
import { timeTags } from '../data/weather';

/* ------------------------------------------------------------------ *//* Story beats                                                         *//* ------------------------------------------------------------------ */
const INVITE: Beat = {
  id: 'ghost_invite', cast: ['barnaby'], map: 'PINE_HOLLOW_TOWN', near: [66, 36, 10], urgent: true,
  when: (t) => t.minutes >= 7 * 60 && t.minutes < 17 * 60,
  req: (g) => railOpen(g) && stopOpen(g, 'tidewater') && (g.progress.flags.has('tide_part3') || g.progress.act >= 4) && !g.progress.flags.has('ghost_invited'),
  run: (g) => {
    g.progress.flags.add('ghost_invited');
    if (!g.rail.pass.stops.includes('ghost')) g.rail.pass.stops.push('ghost');
    befriend(g, 'barnaby', 30);
    say(g, [
      'BARNEY: [happy] \"Hold on, hold on. Before you buy a ticket anywhere else, there\'s a line I\'ve been meaning to put back on the board. The gorge branch. Cinderbank.\"',
      'He spreads a timetable on the ticket booth, its paper gone soft as cloth. \"C&O ran coal out of that gorge for fifty-odd years. Tipple, company store, depot, a row of tenant houses. The mine shut in \'58 and the trains stopped, but the depot agent up there, Ada Redfern, has been opening the waiting room and keeping the stove lit for anyone who gets off. She\'s asked after you by name.\"',
      'BARNEY: \"The rails only go so far now, so the last stretch is a walk. There\'s a river gorge, an old tipple, a sealed drift, and an overlook that shows you the whole town in one piece. It\'s quiet. Quiet like up the mountain, only older.\"',
      'BARNEY: \"Ada keeps a darkroom in the company store, and the store still buys what the gorge grows. She says the creatures up there aren\'t mine to name. Says they\'re old stories that moved into the empty houses.\" He slides a new ticket under the glass. \"When you\'re ready. Trains run seven to five, same as always.\"',
      '(RAIL PASS: Stop 3, Cinderbank in the Gorge, is open. Buy a ticket at the depot\'s ticket booth.)',
    ]);
  },
};

const AGENT: Beat = {
  id: 'ghost_agent', cast: ['ada'], map: 'GHOST_DEPOT', near: [ADA_SPOT.x, ADA_SPOT.y, 4], urgent: true,
  req: (g) => g.rail.trip?.stop === 'ghost' && !g.progress.flags.has('ghost_agent'),
  run: (g) => {
    g.progress.flags.add('ghost_agent');
    mark(g, 'agent', 'ghost');
    say(g, [
      'The woman at the table in the depot waiting room has a depot agent\'s visor, a cardigan gone thin at the elbows, and a ledger open in front of her with a pen laid across it. She looks up as if she has been expecting the afternoon train for twenty years.',
      'ADA: [happy] \"There you are. Ada Redfern. I keep the depot, the ledger, and the stove. Barney wired ahead that a ranger was coming up. I told him, ranger of what? The town\'s mostly trees now. He said, that\'s the kind of ranger I mean.\"',
      'ADA: \"Cinderbank was a coal town. Company store, depot, tipple down in the gorge, tenant houses for the miners. When the drift closed in \'58 the company left in a hurry and most everybody went down the river. I stayed. Somebody has to write down what the gorge is.\"',
      'She turns the ledger around. The pages are neat, dated, mostly short. \"The creatures in the gorge are old stories that took up residence after the people left. Some come from these hills. Some came over the water with miners and settlers who worked the camps. At least one is a story from lumber camps that never stood in this gorge at all; I\'ve written that down too. I don\'t lie in this ledger.\"',
      'ADA: \"Your kit: a depot canvas satchel for what you pick, and a signal lantern. Uncover the lantern from your kit tray in the gorge, after dark or toward evening, and it will bring out something that wants a look at you. Shine it in an encounter as well; they answer it.\"',
      'ADA: \"The company store is across the lane. The counter still works, and the darkroom in the back is mine. Sell what you find there, and drop any film rolls with me. If you climb to the overlook or find the old tipple, I\'ll stamp that page. The waiting room cot is yours. Nobody else has needed it since \'58.\"',
    ]);
  },
};

export const GHOST_BEATS: Beat[] = [INVITE, AGENT];

/* ------------------------------------------------------------------ *//* NEXT STEPS                                                          *//* ------------------------------------------------------------------ */
export function ghostLead(game: Game): { text: string; hot?: boolean } | null {
  const f = game.progress.flags;
  const marks = game.rail.stamps.ghost?.marks ?? [];
  if (game.rail.trip?.stop === 'ghost') {
    if (!f.has('ghost_agent')) return { text: 'RAIL PASS: meet Ada Redfern, the depot agent, in the waiting room of the Cinderbank depot.', hot: true };
    if (!marks.includes('tipple')) return { text: 'RAIL PASS: follow the lanes north out of Cinderbank and find the old tipple in the gorge.', hot: true };
    if (!marks.includes('overlook')) return { text: 'RAIL PASS: follow the river trail east and climb to the Overlook above Cinderbank.' };
    if (!marks.includes('store')) return { text: 'RAIL PASS: the company store across the lane buys your finds at full price and keeps a darkroom.' };
    return { text: 'RAIL PASS: the departure board on the platform takes you home whenever you like (7 AM to 5 PM).' };
  }
  return null;
}

/* ------------------------------------------------------------------ *//* The Signal Lantern (from the kit tray)                              *//* ------------------------------------------------------------------ */
/** Uncover the Signal Lantern in the gorge: ghost-town creatures come out to look. Once an hour. */export function signalLantern(game: Game): void {
  const m = game.cur;
  if (!hasKit(game, 'kit_ghost_lantern')) return;
  if (!m.def.wild || m.def.indoor || !isGhost(m.id)) { sfx.error(); game.notice('Not in here. The signal lantern is for the open gorge.'); return; }
  const hr = game.clock.day * 24 + Math.floor(game.clock.minutes / 60);
  if (game.progress.days.signal_lantern === hr) { game.notice('The wick is still glowing down. Give it an hour.'); return; }
  game.progress.days.signal_lantern = hr;
  sfx.horn();
  game.stamina = Math.max(0, game.stamina - 2);
  const ctx = game.spawnCtx(game.player.tx, game.player.ty);
  const tags = timeTags(ctx.minutes), w = ctx.weather;
  const pool = REGIONAL.filter((c) => c.traits.includes('gorge') && c.maps.includes(m.id) && (c.times === 'ANY' || c.times.some((x) => tags.includes(x))) && (c.weather === 'ANY' || c.weather.includes(w)));
  if (!pool.length) { game.toast('You slide the shutter open. The pale beam swings across the dark trees and the old works. Nothing answers. (Try another hour.)'); return; }
  const def = pool[Math.floor(Math.random() * pool.length)];
  const p = game.player;
  for (let k = 0; k < 60; k++) {
    const a = Math.random() * Math.PI * 2, r = 5 + Math.random() * 4;
    const x = Math.round(p.tx + Math.cos(a) * r), y = Math.round(p.ty + Math.sin(a) * r);
    if (!m.inBounds(x, y) || m.portalAt(x, y) || m.blocked(x, y, true) || m.ground(x, y) === T.PATH || m.ground(x, y) === T.WATER) continue;
    const dark = game.clock.phase() !== 'day' || game.weatherNow() === 'FOG';
    game.sightings.signs.push({ x, y, kind: dark ? 'eyes' : 'rustle', def, variant: 'normal', age: 0, ttl: 70, live: true, fade: 0, prints: [], seed: Math.random() * 100 });
    mark(game, 'lantern', 'ghost');
    game.toast('The signal lantern\'s beam swings out over the gorge... and something stirs in the dark to look back.');
    return;
  }
}

/* ------------------------------------------------------------------ *//* Interactions                                                        *//* ------------------------------------------------------------------ */
const PROP_TEXT: Readonly<Record<string, string[]>> = {
  watertower: ['The Cinderbank water tower, a banded tank on a timber frame, a little rust weeping from the seams. Somebody has painted a white stripe around it, long faded. It still smells of cold iron and old rain.'],
  coalcar: ['A rusted coal hopper on the spur, heaped with coal that has settled and gone to slate-grey dust. The stencil on its side is gone except for a curved C and a bit of an O. It has not moved since \'58.'],
  tipple: ['The No. 2 tipple: a many-legged timber tower above the old grade, its screen house slumped, a chute angled down toward where the hoppers used to wait. One small window up top still catches the light. When the wind comes up the gorge, the timbers answer it, slow, like a knock in the rock.', 'Something small and deliberate taps back, once, from under the frame. Then nothing.'],
  adit: ['The No. 2 drift mouth, sealed by the company with a rock fall and heavy timbering. A miner\'s lamp hangs on an iron hook by the lintel, burning steady in a place with no one to tend it. Somebody leaves it filled. Nobody in Cinderbank admits to it.'],
  overlook: ['The Overlook. Cinderbank from above: the store, the depot, the rails along the south edge, the river taking the broad curve west, the old works grown over in green. The whole town fits in two hands.'],
  trestle: ['An old timber trestle footing at the river crossing, iron bolts red with rust. The bridge deck has been mended so many times that no two boards match. The river goes on underneath it exactly as it pleases.'],
  signal: ['The end-of-branch signal, a red lantern on a post. It is dark. It has been dark since the last train came through in 1958, and the glass is cracked across the middle.'],
};

const GHOST_TEXT: Readonly<Record<string, string[]>> = {
  'GHOST_DEPOT:desk': ['Ada\'s ledger lies open on the desk. Columns of dates and weather in a neat hand, with margins full of small notes: birds heard, trains that did not come, who left a jar of soup beans on the step. The last page is half blank.'],
  'GHOST_DEPOT:bookshelf': ['Railroad timetables and company ledgers from the Cinderbank Mining & Manufacturing Co., bound in olive cloth. One shelf is all field guides, spines cracked from use: ferns, mosses, moths, the mammals of West Virginia.'],
  'GHOST_DEPOT:shelf': ['A row of mason jars of river glass, sorted by colour: brown, green, a single shelf of pale blue. An empty jar waits at the end with a scrap of paper taped to it: "RANGER -- ADD WHATEVER THE GORGE GIVES YOU."'],
  'GHOST_DEPOT:fireplace': ['The waiting-room stove: an old coal stove, glowing dull red at the seams. A dented kettle steams gently on top. Ada keeps it lit, and the whole room smells of coal smoke and black tea.'],
  'GHOST_DEPOT:table': ['Ada\'s table, covered with a piece of oilcloth and a survey map of the gorge weighted down by a coal lump. The tipple, the adit, the overlook and the old grade are marked in pencil, with question marks where the trail has grown over.'],
  'GHOST_STORE:counter': ['The company store counter, scrubbed pale by years of elbows. A brass bell, a set of brass scales, a cardboard box of paper bags, and a handwritten card: "WE BUY WHAT THE GORGE GROWS. ASK ABOUT SCRAP AND GLASS."'],
  'GHOST_STORE:shelf': ['Shelves that were built for a whole company town: cans and jars and boxes stacked thin now, dusted weekly. The labels are mostly old brands from the forties and fifties. A few modern cans sit at the front, set there by hand.'],
  'GHOST_STORE:table': ['A small table by the shelf of river glass. A kerosene lamp, a tin of tea, and a stack of paperbacks with cracked spines. This is where Ada takes her lunch.'],
  'GHOST_STORE:crate': ['A crate of empty bottles, sorted and ready for the glass bin. One bottle still has its paper label: "CINDERBANK BOTTLING WORKS -- GINGER ALE."'],
  'GHOST_STORE:darkroom': ['A darkroom in the back of the company store: a red safelight, a sink, and a line strung across the room where strips of film hang drying. Drop off a spent roll and the negatives are ready the next morning.'],
  'GHOST_STORE:poster': ['A company notice, yellowed behind glass: "CINDERBANK MINING & MANUFACTURING CO. --- SAFETY FIRST. Every man home whole, every shift." Somebody has added, in pencil, the name of a man who did not come home whole.'],
  'GHOST_VILLAGE:signal': PROP_TEXT.signal,
  'GHOST_VILLAGE:bench': ['A slat bench under the depot eaves, worn smooth in the middle where the whole town used to wait for the evening train.'],
};

/** Cinderbank objects, scenery and the company store counter. True if handled. */export function ghostInteract(game: Game, tx: number, ty: number, kind: string): boolean {
  const m = game.cur, o = m.obj(tx, ty);
  if (!isGhost(m.id)) return false;
  // The company store counter and its shelves are in GHOST_STORE.
  if (m.id === 'GHOST_STORE' && o === O.COUNTER && kind !== 'shelf') {
    sfx.open();
    mark(game, 'store', 'ghost');
    game.openOverlay(new CompanyStoreMenu());
    return true;
  }
  if (o === O.SCENERY) {
    const key = m.def.meta?.get(m.idx(tx, ty)) ?? '';
    const t = PROP_TEXT[key];
    if (t) {
      sfx.blip();
      if (key === 'tipple') mark(game, 'tipple', 'ghost');
      if (key === 'overlook') mark(game, 'overlook', 'ghost');
      game.openOverlay(new Dialog(t));
      return true;
    }
  }
  const text = GHOST_TEXT[`${m.id}:${kind}`] ?? GHOST_TEXT[`${m.id}:${o === O.COUNTER ? 'counter' : ''}`] ?? GHOST_TEXT[kind];
  if (text) { sfx.blip(); game.openOverlay(new Dialog(text)); return true; }
  // A floorboard or a doorway that has nothing special to say.
  return false;
}

/** Where you wake at Cinderbank (the depot cot). Kept here for rail.ts. */export const GHOST_BED_SPOT = DEPOT_BED;
