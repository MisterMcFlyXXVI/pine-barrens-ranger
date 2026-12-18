/**
 * The Rail Pass, Stop 2: Tidewater. Everything that only happens at the bay:
 *
 *  - the tide (engine/tide.ts) kept current every frame, so flats and bars flood and drain;
 *  - the skiff: open water and flooded ground are rowable while it's in your kit (`rowable`),
 *    drawn under you (`rowing`), a little slower than walking;
 *  - sea fog: a white wall a few tiles out on foggy days and fog-bound mornings (`tideFog`);
 *    the foghorn (kit tray) pushes it back for two hours and calls a coastal creature in;
 *  - oyster tonging at low and mid tide; the bell buoys; the chandlery; Friday shanty night;
 *  - Barney's manifest (the unlock), and Captain Maeve Callahan's three-part mystery of the
 *    collier Hinton, lost in fog in 1927 with Pine Hollow coal in her holds.
 */
import type { Game } from './game';
import type { Beat } from './storyBeats';
import type { Canv } from '../graphics/canvas';
import { O, T } from '../data/tiles';
import { TIDAL_MAPS, isTidewater, MAEVE_SPOT, WRECK_CHEST_AT } from '../data/tidewater';
import { REGIONAL } from '../data/regional';
import { TS } from '../graphics/tideSprites';
import { TIDE, FLAT_DRY, BAR_DRY } from './tideState';
import { setTide, tidePhase, minutesUntil, clockLabel } from './tide';
import { timeTags } from '../data/weather';
import { Dialog } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { say } from './storyBeats';
import { hasKit, mark, giveItem, railOpen, stopOpen, takeBait, baitCount } from './rail';
import { finishArc, arcDone } from './bonds';
import { ITEMS } from '../data/items';
import { hex, P } from '../graphics/palette';

const absNow = (game: Game) => game.clock.day * 1440 + game.clock.minutes;

/* ------------------------------------------------------------------ */
/* Tide, skiff & fog                                                   */
/* ------------------------------------------------------------------ */

/** Every frame: keep the shared tide level current. */
export function tideUpkeep(game: Game): void { setTide(game.clock.day, game.clock.minutes); }

const flooded = (g: number) => g === T.WATER || (g === T.FLAT && TIDE.level > FLAT_DRY) || (g === T.BAR && TIDE.level > BAR_DRY);

/** Can you row onto this tile (Tidewater, skiff in the kit, open or flooded water, nothing solid in the way)? */
export function rowable(game: Game, x: number, y: number): boolean {
  const m = game.cur;
  if (!TIDAL_MAPS.has(m.id) || !hasKit(game, 'kit_skiff') || !m.inBounds(x, y)) return false;
  const o = m.obj(x, y);
  if (o !== O.NONE && o !== O.OYSTER_BED) return false;
  return flooded(m.ground(x, y)) && !m.portalAt(x, y);
}

/** The skiff sprite while you're on the water, else null. */
export function rowing(game: Game): Canv | null {
  const m = game.cur, p = game.player;
  if (!TIDAL_MAPS.has(m.id) || !hasKit(game, 'kit_skiff')) return null;
  if (!flooded(m.ground(p.tx, p.ty))) return null;
  return TS.row[p.moving ? Math.floor(game.time * 4) % 2 : 0];
}

/** Sea fog: foggy weather, or the bay's own fog on early mornings (two days in three). */
export function seaFog(game: Game): boolean {
  if (!TIDAL_MAPS.has(game.cur.id)) return false;
  return game.weatherNow() === 'FOG' || (game.clock.minutes < 9 * 60 && game.clock.minutes >= 4 * 60 && game.clock.day % 3 !== 0);
}

export function tideFog(game: Game, g: CanvasRenderingContext2D, px: number, py: number, time: number): void {
  if (!seaFog(game)) return;
  const cleared = (game.progress.days.foghorn_until ?? 0) > absNow(game);
  const r0 = cleared ? 120 : 44, r1 = cleared ? 220 : 110;
  const grad = g.createRadialGradient(px, py, r0, px, py, r1);
  const fogc = hex(P.FOG);
  grad.addColorStop(0, `${fogc}00`);
  grad.addColorStop(1, `${fogc}e6`);
  g.fillStyle = grad;
  g.fillRect(0, 0, game.w, game.h);
  // A few drifting banks, so it moves.
  g.globalAlpha = 0.12;
  g.fillStyle = fogc;
  for (let k = 0; k < 5; k++) { const y = ((k * 53 + time * 6) % (game.h + 40)) - 20; g.fillRect(0, Math.round(y), game.w, 10 + (k % 3) * 4); }
  g.globalAlpha = 1;
}

/** The tide table line under the kit tray. */
export function tideTableLine(game: Game): string | null {
  if (!hasKit(game, 'kit_tides') || !isTidewater(game.cur.id)) return null;
  const d = game.clock.day, mm = game.clock.minutes;
  const ph = tidePhase(d, mm);
  const lo = mm + minutesUntil(d, mm, -1), hi = mm + minutesUntil(d, mm, 1);
  return `TIDE ${ph}  LO ${clockLabel(lo)}  HI ${clockLabel(hi)}`;
}

/** The Brass Foghorn, blown from the kit tray: the fog pulls back and a coastal creature answers. */
export function foghornBlow(game: Game): void {
  const m = game.cur;
  if (!hasKit(game, 'kit_foghorn')) return;
  if (!TIDAL_MAPS.has(m.id)) { sfx.error(); game.notice('Not indoors. The foghorn is for open water.'); return; }
  const hr = game.clock.day * 24 + Math.floor(game.clock.minutes / 60);
  if (game.progress.days.foghorn === hr) { game.notice('The reed is still ringing. Give it an hour.'); return; }
  game.progress.days.foghorn = hr;
  game.progress.days.foghorn_until = absNow(game) + 120;
  sfx.foghorn();
  if (seaFog(game)) {
    mark(game, 'foghorn', 'tidewater');
    // Regional Warden arc: the long fellow hears the note in the fog.
    if (!game.progress.flags.has('arc_gloucester_serpent_1') && !arcDone(game, 'gloucester_serpent')) {
      game.progress.flags.add('arc_gloucester_serpent_1');
      game.toast('Out in the fog, something long rolls over in the deep water. (Leave it a fish at a bell buoy.)');
    }
  }
  const tags = timeTags(game.clock.minutes), w = game.weatherNow();
  const pool = REGIONAL.filter((c) => c.traits.includes('coastal') && c.maps.includes(m.id) && (c.times === 'ANY' || c.times.some((x) => tags.includes(x)))
    && (c.weather === 'ANY' || c.weather.includes(w)) && (!c.fullMoon || game.spawnCtx(game.player.tx, game.player.ty).fullMoon));
  if (!pool.length) { game.toast('The long, low note rolls out over the water. A bell buoy answers, far off. Nothing else does. (Try another hour.)'); return; }
  const def = pool[Math.floor(Math.random() * pool.length)];
  const p = game.player;
  const swims = def.id === 'gloucester_serpent' || def.id === 'phantom_schooner';
  for (let k = 0; k < 80; k++) {
    const a = Math.random() * Math.PI * 2, r = 5 + Math.random() * 5;
    const x = Math.round(p.tx + Math.cos(a) * r), y = Math.round(p.ty + Math.sin(a) * r);
    if (!m.inBounds(x, y) || m.portalAt(x, y) || m.obj(x, y) !== O.NONE) continue;
    const g = m.ground(x, y);
    if (swims ? g !== T.WATER : (m.blocked(x, y, true) || g === T.BOARDWALK)) continue;
    game.sightings.signs.push({ x, y, kind: swims ? 'ripple' : 'eyes', def, variant: 'normal', age: 0, ttl: 70, live: true, fade: 0, prints: [], seed: Math.random() * 100 });
    game.toast('The long, low note rolls out over the water. The fog pulls back... and something out there answers.');
    return;
  }
  game.toast('The fog pulls back from the note. Whatever answered is too far out to see from here.');
}

/* ------------------------------------------------------------------ */
/* Interactions                                                        */
/* ------------------------------------------------------------------ */

const SHORE_TEXT: Readonly<Record<string, string>> = {
  riprap: 'Riprap: granite blocks barged down from the quarries and tumbled along the point to keep the bay from taking the lighthouse. Barnacles below the tide line, gulls above it.',
  driftwood: 'A driftwood log, silver and smooth, worn soft as a bone. Its roots still hold a fist of stones from wherever it came down the river.',
  fence: 'A slatted sand fence. The wind drops its sand on the lee side, and the dunes grow back a little every winter.',
  clothes: 'Somebody\'s wash on the line: work shirts, a flannel, a pair of oilskin bibs. It\'ll smell of salt for a week.',
  clothes_end: 'A sheet and a striped dish towel snapping in the wind off the bay.',
  buoytree: 'A buoy tree: every crab-pot float the family ever lost and found again, nailed up on a cedar post. Each waterman paints his own colours, so a stray float always finds its way home.',
  anchor: 'A big old stock anchor, rusted to lace and sunk half in the sand. It\'s been here longer than anybody can remember; the kids say it\'s the Hinton\'s.',
  shanty_sign: 'CRABS: SOFT & PEELER. Hand-lettered. Out at the end of the dock, the shedding floats wait under a bare bulb all night for the blue crabs to slip their shells.',
};

const TIDE_TEXT: Readonly<Record<string, string[]>> = {
  'TIDEWATER_INN:bookshelf': ['Mrs. Pearce\'s shelf: tide tables back to 1952, a Bible, "Beautiful Swimmers," and a guest book. In 1927, in pencil: "T. Callahan, mate, S.S. Hinton. Back Tuesday." He did not come back Tuesday.'],
  'TIDEWATER_INN:table': ['Oilcloth, a jar of Old Bay, a dish of saltines. Friday nights the tables go against the wall and somebody brings a concertina.'],
  'TIDEWATER_SHOP:shelf': ['Tarred line, cotton gloves, culling hammers, a box of crab pot zincs, a jar of hard candy, and a postcard rack of the Point Light.'],
  'TIDEWATER_SHOP:counter': ['A bell and a chalkboard: "WE BUY: OYSTERS, CRABS, ROCKFISH, CROAKER, FLUKE, SEA TROUT, BLUES, DRUM, COBIA, TOADFISH, GLASSWORT, SEA GLASS. ASK AT THE NETS."'],
  'TIDEWATER_LIGHT:bookshelf': ['The keeper\'s logs, 1872 to 1963, in a row of green canvas spines. One volume, 1927, has a page cut out with a razor.'],
  'TIDEWATER_LIGHT:maptable': ['A chart of the lower bay under glass. Somebody has drawn a pencil X on the outer bar off Cedar Island and written beside it: "H."'],
  'TIDEWATER_LIGHT:stove': ['A cast-iron stove with a kettle that is never empty. Maeve takes her coffee black, "like the bay at four in the morning."'],
  'TIDEWATER_LIGHT:shelf': ['A tin of the C&O\'s 1934 calendar, the kitten Chessie asleep under a blanket: "Sleep like a kitten." Somebody framed the page for November.'],
  'TIDEWATER_VILLAGE:signal': ['The end-of-line signal at the terminus. Barney would like it: polished, wired, and very proud of itself.'],
  'TIDEWATER_LIGHT:fresnel': ['The Fresnel lens: a beehive of hand-ground prisms in a brass frame, taller than you and heavy as a stove. A single lamp in its heart becomes a fixed white beam out over the bay. Every pane is dusted and bright: somebody still climbs up here to keep it.'],
  'TIDEWATER_GAUGE:table': ['A brass float well runs down through the floor to the bay. A float on a wire rises and falls with the tide, and the wire turns the drum on the chart table.'],
  'TIDEWATER_GAUGE:maptable': ['The clockwork drum: a pen on a pivoted arm has drawn sixty years of tides in ink, two high and two low strokes a day. The last line is dated 1971, and stops in the middle of a rising tide.'],
  'TIDEWATER_GAUGE:bookshelf': ['Bound tide rolls, 1911 to 1971, in grey cloth. The 1960s volumes have a second set of pencil marks in the margin: somebody was checking the predictions by eye.'],
  'TIDEWATER_GAUGE:shelf': ['A rack of pen nibs, a bottle of iron-gall ink gone to sludge, a brass magnifier, and a U.S. Coast & Geodetic Survey brass tag: "TIDEWATER, VA. -- 1911."'],
  'TIDEWATER_GAUGE:desk': ['The observer\'s desk: a logbook open to a storm in 1933, the ink run where the roof leaked.'],
  'TIDEWATER_GAUGE:crate': ['A crate of spare chart paper, warped at the edges but dry inside.'],
};

export function tideInteract(game: Game, tx: number, ty: number, kind: string): boolean {
  const m = game.cur, o = m.obj(tx, ty);
  if (!isTidewater(m.id)) return false;
  switch (o) {
    case O.LIGHTHOUSE:
      sfx.blip();
      game.openOverlay(new Dialog([game.clock.phase() === 'day' ? 'Tidewater Point Light: a white tower banded in red, the Fresnel lens up top catching the sun. The door is on the south side.' : 'The light turns slowly over the bay, a long white beam and then the dark. Somewhere out on the water a bell buoy rings.']));
      return true;
    case O.OYSTER_BED: tong(game, tx, ty); return true;
    case O.WRECK: sfx.blip(); game.openOverlay(new Dialog(['Iron ribs, scaled with rust and barnacles, standing up out of the sand like the bones of something huge. A brass plate on one says "S.S. HINTON."'])); return true;
    case O.WRECK_CHEST: wreckChest(game); return true;
    case O.BELL_BUOY: bellBuoy(game); return true;
    case O.SKIFF: sfx.blip(); game.openOverlay(new Dialog([hasKit(game, 'kit_skiff') ? 'Your cedar skiff\'s twin, pulled up on the sand. Yours goes wherever you go: walk off the dock into open water and you\'re rowing.' : 'A cedar skiff, pulled up on the sand.'])); return true;
    case O.BEACH_WRECK:
      sfx.blip();
      game.openOverlay(new Dialog(['The bones of a Chesapeake bugeye, one of the two-masted boats that dredged the bay\'s oysters under sail. The August storm of \'33 drove her up the beach and nobody ever pulled her off.', 'Her name board still reads IDA MAY, CRISFIELD. The bow has rotted down to its ribs; fiddler crabs live under her stern, and the kids play pirates in what is left of the deckhouse.']));
      return true;
    case O.DEADRISE:
      sfx.blip();
      game.openOverlay(new Dialog(['A deadrise workboat up on blocks for her spring paint: a sharp V at the bow flattening aft, the cabin forward and the open work deck behind it, the way every bay waterman\'s boat is built. A can of copper bottom paint sits by the stern, lid off.']));
      return true;
    case O.SCENERY: {
      const key = m.def.meta?.get(m.idx(tx, ty)) ?? '';
      const t = SHORE_TEXT[key];
      if (t) { sfx.blip(); game.openOverlay(new Dialog([t])); return true; }
      return false;
    }
    case O.NET_RACK:
      sfx.open();
      void import('../ui/train').then(({ ChandleryMenu }) => game.openOverlay(new ChandleryMenu()));
      return true;
  }
  const text = TIDE_TEXT[`${m.id}:${kind}`] ?? (kind === 'fountain' ? null : null);
  if (text) { sfx.blip(); game.openOverlay(new Dialog(text)); return true; }
  return false;
}

/** The bell buoys: channel marks, and where the Gloucester Sea Serpent is offered its fish. */
function bellBuoy(game: Game): void {
  const f = game.progress.flags;
  sfx.churchBell();
  if (arcDone(game, 'gloucester_serpent')) {
    game.openOverlay(new Dialog(['A red bell buoy, rocking on the swell: clang... clang. The long fellow has your measure now: he rolls one dark hump out of the channel and sinks again, easy.']));
    return;
  }
  if (!f.has('arc_gloucester_serpent_1')) {
    game.openOverlay(new Dialog(['A red bell buoy, rocking on the swell: clang... clang... It marks the channel. In fog the tongers steer by its sound.']));
    return;
  }
  const fish = ['striped_bass', 'smoked_fish', 'oyster_toadfish', 'blue_crab'].find((id) => baitCount(game, id) > 0);
  if (!fish) {
    game.openOverlay(new Dialog(['The buoy clangs on the swell. Since the foghorn, a long dark back has been rolling out in the channel, waiting. It wants a fish, and your basket has none. (Catch a striped bass, or bring a smoked fish, and come back.)']));
    return;
  }
  const name = ITEMS[fish]?.name ?? fish;
  game.openOverlay(new Dialog([`The bell buoy rocks on the swell. Since the foghorn, something long has been pacing the channel, waiting. Leave it your ${name}?`], [
    { label: `Leave the ${name}`, fn: () => {
      takeBait(game, fish);
      finishArc(game, 'gloucester_serpent', [
        'You lean over the buoy rail and set the fish on the flat of the buoy, where the gulls can\'t get it. The bell clangs once.',
        'A hump rises beside the buoy, then another and another, and a long dark head considers you with one amber eye. The fish is gone. So is the serpent, in a slow boil of water.',
      ]);
      mark(game, 'serpent', 'tidewater');
    } },
    { label: 'Leave it be', fn: () => undefined },
  ]));
}

/** Long-handled tongs on an oyster bed: low and mid tide only, once a day a bed. */
function tong(game: Game, tx: number, ty: number): void {
  const m = game.cur;
  if (!hasKit(game, 'kit_tongs')) { sfx.blip(); game.openOverlay(new Dialog(['An oyster bed: grey shells piled on one another, the tide trickling between them. You\'d need tongs.'])); return; }
  if (TIDE.level > 0.55) { sfx.error(); game.notice('Too much water over the bed: the tongs won\'t reach. Come back when the tide drops.'); return; }
  const key = `oyster_${m.id}_${m.idx(tx, ty)}`;
  if (game.progress.days[key] === game.clock.day) { game.notice('You\'ve worked this bed today. Leave the rest to grow.'); return; }
  if (game.stamina < 3) { sfx.error(); game.notice('Your arms are done for. Eat something.'); return; }
  game.stamina -= 3;
  game.progress.days[key] = game.clock.day;
  const n = 1 + (Math.random() < 0.45 ? 1 : 0);
  const k = game.rail.kit;
  if (k) k.satchel.eastern_oyster = (k.satchel.eastern_oyster ?? 0) + n;
  sfx.rockHit();
  game.particles.splash(tx * 16 + 8, ty * 16 + 10);
  game.toast(`You scissor the tongs shut and lift: ${n} oyster${n === 1 ? '' : 's'} into the bushel basket.`);
  if (!game.progress.flags.has('tide_tonged')) { game.progress.flags.add('tide_tonged'); mark(game, 'tongs', 'tidewater'); }
}

/** Part 2: the thing in the sand by the Hinton's ribs, uncovered only near dead low water. */
function wreckChest(game: Game): void {
  const f = game.progress.flags;
  sfx.blip();
  if (f.has('tide_bell')) { game.openOverlay(new Dialog(['Just a hollow in the sand where the bell was. The tide is already filling it.'])); return; }
  if (!f.has('tide_part1')) { game.openOverlay(new Dialog(['Something round and green sticks out of the sand by the wreck. It\'s far too heavy to lift alone, and you don\'t yet know whose it is. (Talk to the lighthouse keeper.)'])); return; }
  if (TIDE.level > -0.5) { game.openOverlay(new Dialog(['Something round and green sticks out of the sand by the wreck, but the tide keeps washing back over it. Come at dead low water to dig it out.'])); return; }
  f.add('tide_bell');
  mark(game, 'hinton', 'tidewater');
  giveItem(game, 'hinton_bell');
  sfx.churchBell();
  game.rail.trip?.earned.push('The Hinton\'s bell (bring it to Maeve)');
  say(game, [
    'You dig with your hands while the tide is all the way out. Wet sand, shell, and then brass: a ship\'s bell, green with salt, the clapper rusted to the lip. Engraved round the crown: "S.S. HINTON 1911."',
    'Lashed to the yoke with tarred line is a flat tobacco tin, soldered shut. Something inside shifts when you tilt it.',
    '(You have the Hinton\'s bell and the tin. Captain Callahan will want to see both.)',
  ]);
}

/* ------------------------------------------------------------------ */
/* Ticks: shanty night                                                 */
/* ------------------------------------------------------------------ */

export function tidewaterTick(game: Game): void {
  const m = game.cur, f = game.progress.flags;
  if (m.id === 'TIDEWATER_GAUGE') mark(game, 'gauge', 'tidewater');
  if (f.has('climbed_TIDEWATER_LIGHT_5_6')) mark(game, 'lamp', 'tidewater');
  if (m.id === 'TIDEWATER_INN' && game.clock.weekday === 'Fri' && game.clock.minutes >= 19 * 60 && game.clock.minutes < 22 * 60 && !f.has('tide_shanty') && !game.overlays.length) {
    f.add('tide_shanty');
    f.add('tide_record');
    mark(game, 'shanty', 'tidewater');
    game.rail.trip?.earned.push('"Chesapeake Capstan Shanty" (a record for the cabin)');
    sfx.banjo();
    say(game, [
      'Friday night at Mrs. Pearce\'s: the tables are against the wall, there\'s a concertina, a fiddle, a washtub bass and every waterman in the village.',
      'They sing the old capstan songs, call and answer, stamping on the beat, the way crews walked a capstan round to raise an anchor. You know none of the words and by the third chorus you know all of them.',
      'At the end the concertina player hands you a 78 in a paper sleeve: "CHESAPEAKE CAPSTAN SHANTY -- TIDEWATER MEN\'S CHORUS, 1938." "Take it up the mountain. Somebody up there ought to hear what the sea sounds like."',
      '(A new record for the cabin\'s record player: "Chesapeake Capstan Shanty.")',
    ]);
  }
}

/* ------------------------------------------------------------------ */
/* Beats: Barney's manifest, and Captain Maeve Callahan                */
/* ------------------------------------------------------------------ */

const MANIFEST: Beat = {
  id: 'tide_manifest', cast: ['barnaby'], map: 'PINE_HOLLOW_TOWN', near: [64, 36, 10], urgent: true,
  when: (t) => t.minutes >= 8 * 60 && t.minutes < 18 * 60,
  req: (g) => railOpen(g) && stopOpen(g, 'barrens') && !g.rail.trip && (g.progress.flags.has('rail_part3') || g.progress.act >= 4) && !g.progress.flags.has('tide_invited'),
  run: (g) => {
    g.progress.flags.add('tide_invited');
    if (!g.rail.pass.stops.includes('tidewater')) g.rail.pass.stops.push('tidewater');
    say(g, [
      'Barney waves you over to the ticket booth with a sheet of yellowed paper held flat under both hands, like it might blow away.',
      'BARNEY: "Found this behind the booth\'s back wall when Toby took the old panelling off. A pier manifest. C&O Pier No. 9, Newport News, November 1927. Collier Hinton, 9,400 tons of Pine Hollow No. 3 coal, out for Boston."',
      'BARNEY: "She never got there. Fog off the Capes, they said, and never a stick of her found. My granddad loaded that coal. Look at the bottom: somebody\'s written in pencil, \'Ask the keeper at Tidewater Point. -- M.C.\'"',
      'BARNEY: "The line runs east again, all the way to the water: Tidewater, the end of the C&O. Two hundred and fifty the first time, a hundred and fifty after, and Mrs. Pearce\'s boarding house is in the fare. You\'ve got the legs for it. I\'d go myself if the salt air didn\'t make my knees sing."',
      '(RAIL PASS: Stop 2, Tidewater, is open. Buy a ticket at the depot\'s ticket booth.)',
    ]);
  },
};

const inLight = (t: { minutes: number }) => t.minutes >= 8 * 60 && t.minutes < 20 * 60;
const NEAR: [number, number, number] = [MAEVE_SPOT.x, MAEVE_SPOT.y, 6];

const PART1: Beat = {
  id: 'tide_part1', cast: ['maeve'], map: 'TIDEWATER_LIGHT', near: NEAR, urgent: true, when: inLight,
  req: (g) => g.rail.trip?.stop === 'tidewater' && !g.progress.flags.has('tide_part1'),
  run: (g) => {
    g.progress.flags.add('tide_part1');
    g.progress.flags.add('taught_corncakes');
    mark(g, 'maeve', 'tidewater');
    g.rail.trip?.earned.push('Crab-Style Corn Cakes (stove recipe)');
    say(g, [
      'A tall woman in a cable-knit sweater and a captain\'s cap turns from the stove with a coffee pot in one hand. Seventy if she\'s a day, and she\'d out-row you.',
      'MAEVE: "Maeve Callahan. Captain, once: oyster boats, then the light. You\'re the mountain ranger Barney Finch wrote me about. He sent the manifest? Good. I\'ve been waiting sixty years for somebody to ask about it."',
      'MAEVE: "My grandfather, Tom Callahan, was mate on the Hinton. November 1927. Fog came in off the ocean like a wall, the way it does, and she never made the Capes. The C&O wrote her off: \'Lost with all hands, location unknown.\' Grandda came home three weeks later and never said one word about it. Not one, his whole life."',
      'She sets a chart on the table and puts her finger on the outer bar off Cedar Island. "There\'s iron out there at dead low water. Ribs. The tongers have seen them all my life, and nobody would say whose. You\'ve got the skiff and the tide table. Go and look, at low water. Bring me whatever she\'s keeping."',
      'MAEVE: "And eat something before you go. Corn cakes, the way my mother made them when there wasn\'t a crab in the house: all the seasoning, none of the crab. You can make them up your mountain." (New stove recipe: Tidewater Crab-Style Corn Cakes.)',
    ]);
  },
};

const PART3: Beat = {
  id: 'tide_part3', cast: ['maeve'], map: 'TIDEWATER_LIGHT', near: NEAR, urgent: true, when: inLight,
  req: (g) => g.rail.trip?.stop === 'tidewater' && g.progress.flags.has('tide_bell') && !g.progress.flags.has('tide_part3'),
  run: (g) => {
    const f = g.progress.flags;
    f.add('tide_part3');
    mark(g, 'keeper', 'tidewater');
    g.wardrobe.add('fisherman_sweater');
    g.rail.trip?.earned.push('Ship-in-a-Bottle (keepsake)', 'Cable-Knit Fisherman\'s Sweater (wardrobe)', 'Honorary C&O Rail Pass (repeat fares half price)', 'Brass Tide-Bell (porch decor)');
    say(g, [
      'Maeve turns the bell over in her hands for a long time without saying anything. Then she takes a knife to the solder on the tin.',
      'Inside, wrapped in oilcloth: a page cut from a lighthouse log with a razor, the ink still black. 14 November 1927. Her great-grandmother\'s hand, the keeper then.',
      'MAEVE, reading: "\'Thick fog. Steamer aground on the outer bar 3 a.m., breaking up. Rowed out with T.C. and the Dize boys. Took off eleven men, all living. The underwriters\' man came at noon and said she was never here: her cargo was insured as lost at sea, and the bar is in no one\'s chart. He paid us to keep still. God forgive me, I took it: the light needed a new lens. Entered here for the record and cut out.\'"',
      'She sits down. "Eleven men. All living. Grandda, and ten others, and an insurance man paid my great-grandmother to call them drowned, so a claim would pay for coal sitting on a sandbar. Grandda never said a word because he\'d given his word. Sixty years I thought he\'d watched his friends die."',
      'She laughs, wet-eyed, and points at the framed calendar page over the stove: the C&O\'s kitten Chessie, asleep under a blanket. "The railroad put that kitten on its calendars in 1934. \'Sleep like a kitten.\' Great-grandmother hung one up the year it came out and kept it till she died. I thought she just liked cats. She hadn\'t slept right since 1927."',
      'MAEVE: "Here." A bottle from the shelf: a little collier in thread and paper, every hatch and stay. "Grandda built that, the winter after. The Hinton. I want it up your mountain, where her coal came from." (Ship-in-a-Bottle: a keepsake for your study shelf.)',
      'MAEVE: "Hang her bell on your porch, too. A bell should be rung, not buried. And take this sweater: my sister knits one for every fool who goes out on that bar at low water. You\'ve earned the cables." (The Brass Tide-Bell for your porch, and the Cable-Knit Fisherman\'s Sweater, in your wardrobe.)',
      'She writes something on a card and stamps it with the old C&O stamp from the keeper\'s desk. "And Barney\'s getting a letter. The railroad owes this family a good deal more than a ticket. Until he finds it, here: an honorary pass, from the last keeper of the C&O\'s last light. Half fare, every stop." (Honorary C&O Rail Pass: repeat tickets cost half.)',
    ]);
    g.afterOverlays(() => { giveItem(g, 'ship_bottle'); giveItem(g, 'honorary_pass'); giveItem(g, 'deco_tide_bell'); g.inv.remove('hinton_bell', 1); g.storage.remove('hinton_bell', 1); });
  },
};

export const TIDE_BEATS: Beat[] = [MANIFEST, PART1, PART3];

/** NEXT STEPS on the bay. */
export function tideLead(game: Game): { text: string; hot?: boolean } | null {
  const f = game.progress.flags;
  if (!f.has('tide_part1')) return { text: 'RAIL PASS: find Captain Maeve Callahan in the lighthouse on the point, east of the village (8 AM to 8 PM).', hot: true };
  if (!f.has('tide_bell')) return { text: 'RAIL PASS: the Hinton\'s ribs are on the outer bar, southeast in the bay. Go at dead low water (check the tide table), on foot over the bars or in the skiff.', hot: true };
  if (!f.has('tide_part3')) return { text: 'RAIL PASS: bring the Hinton\'s bell and the tin to Maeve at the lighthouse.', hot: true };
  return null;
}

/** For the wreck spot and tests. */
export const HINTON_AT = WRECK_CHEST_AT;
