/**
 * The valley's Easter eggs (data/secrets.ts): placing their objects (on load,
 * a new game and every morning, idempotent), what A does at each, the tool and
 * radio hooks, the little daily luck they leave behind, and the people who have
 * something to say about what you found. Every one-time find is a flag
 * `egg_<id>`, so nothing can be taken twice.
 */
import { ritualOffer } from './resonance';
import type { Game } from './game';
import type { FriendId } from '../data/friends';
import { O, T } from '../data/tiles';
import { ITEMS } from '../data/items';
import { SECRETS, SECRET_BY_ID, LETTER_TEXT, FORTUNES, type SecretDef } from '../data/secrets';
import { sfx } from '../audio/sfx';
import { Dialog } from '../ui/menus';
import { befriend } from './friends';
import { gainXp } from './skills';

export const EGG_COUNT = SECRETS.length;
export const found = (game: Game, id: string) => game.progress.flags.has(`egg_${id}`);
export const foundCount = (game: Game) => SECRETS.filter((s) => found(game, s.id)).length;

/** Mark a secret found (once): a chime, a count, a little Field Craft. */
function discover(game: Game, id: string): void {
  if (found(game, id)) return;
  game.progress.flags.add(`egg_${id}`);
  sfx.fanfare();
  gainXp(game, 'fieldcraft', 15);
  game.toast(`Secret found: ${SECRET_BY_ID[id].title} (${foundCount(game)}/${EGG_COUNT}). It's in your Journal under LOST LETTERS.`);
}

function giveKeepsake(game: Game, id: string): void {
  if (game.inv.count(id) || game.storage.count(id)) return;
  const left = game.inv.add(id, 1);
  if (left) { game.storage.add(id, left); game.toast(`${ITEMS[id].name} went to your Storage Crate (bag full).`); }
}

/* ---------------- Placement ---------------- */

function openAt(game: Game, s: SecretDef, x: number, y: number): boolean {
  const m = game.getMap(s.map);
  if (!m.inBounds(x, y) || m.portalAt(x, y) || m.obj(x, y) !== O.NONE || m.blocked(x, y, false)) return false;
  const g = m.ground(x, y);
  return g !== T.PATH && g !== T.BRIDGE && g !== T.BOARDWALK && g !== T.RAIL && g !== T.PLATFORM;
}

/** The tile a secret's object stands on, if it's in the world. */
function placedAt(game: Game, s: SecretDef): [number, number] | null {
  if (!s.at || s.obj === undefined) return null;
  const m = game.getMap(s.map);
  for (let r = 0; r <= 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const x = s.at[0] + dx, y = s.at[1] + dy;
    if (m.inBounds(x, y) && m.obj(x, y) === s.obj) return [x, y];
  }
  return null;
}

/** Put every secret's object where it belongs (once), and take found turned earth away. */
export function applySecrets(game: Game): void {
  for (const s of SECRETS) {
    if (!s.at || s.obj === undefined) continue;
    const m = game.getMap(s.map);
    const here = placedAt(game, s);
    if (s.goneAfter && found(game, s.id)) { if (here) m.removeObject(m.idx(here[0], here[1])); continue; }
    if (here) continue;
    if (s.wall) { m.placeObject(m.idx(s.at[0], s.at[1]), s.obj); continue; }
    search: for (let r = 0; r <= 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = s.at[0] + dx, y = s.at[1] + dy;
      if (!openAt(game, s, x, y)) continue;
      m.placeObject(m.idx(x, y), s.obj);
      break search;
    }
  }
}

/** Which secret owns the object at this tile (two can share a kind of object on one map). */
function secretAt(game: Game, tx: number, ty: number): SecretDef | null {
  const o = game.cur.obj(tx, ty);
  let best: SecretDef | null = null, bd = 1e9;
  for (const s of SECRETS) {
    if (s.map !== game.cur.id || s.obj !== o || !s.at) continue;
    const d = Math.hypot(s.at[0] - tx, s.at[1] - ty);
    if (d < bd && d <= 6) { bd = d; best = s; }
  }
  return best;
}

/** What the Journal's LOST LETTERS page shows for a secret: the letter, the piece, or a hint. */
export function secretPage(game: Game, s: SecretDef): string[] {
  if (!found(game, s.id)) return [`Not found yet. ${s.where}`];
  if (LETTER_TEXT[s.id]) return [...LETTER_TEXT[s.id], ...(s.id === 'postcard' && game.progress.flags.has('postcard_shown') ? ['(You showed it to the town. Lettie\'s postcard finally got where it was going.)'] : []), ...(s.id === 'ledger' && game.progress.flags.has('ledger_read') ? ['(Opa Walter read it with you: the birds are buyers, the bean rows gallons, and the last page gave it all to the influenza children.)'] : [])];
  const d = game.progress.days;
  switch (s.id) {
    case 'brakeman': return ['A hickory-stripe C&O brakeman\'s cap and a red kerchief from the trackman\'s chest at the end of the line. In your wardrobe: +10% walking speed along railroad ties.'];
    case 'tinfoil': return ['The 1987 WKPB night engineer\'s tin-foil hat. In your wardrobe: cleaner Static Radio tuning. Amara insists it does not work.'];
    case 'oilskins': return ['A cranberry picker\'s oilskins and waders, from the hummock in the southeast Glades. In your wardrobe: no extra energy drain working in the rain.'];
    case 'flannel': return ['J. Kessler\'s timber-cruiser flannel, 1924, from the great hollow stump. In your wardrobe: axe swings land 10% faster.'];
    case 'mask': return ['The Junior Cryptid Club\'s papier-mache Mothman, from the orchard wall. In your wardrobe. Expect double takes.'];
    case 'crossroads': return ['At midnight, in the heart of the Crossroads, toss a coin or tune the Static Radio, and an old string-band tune comes through the static. Rare variants run likelier till morning. Once a night.'];
    case 'skipping': return [`At the springs in the Glades, face the water with a Field Stone in your bag and press A. Personal best: ${d.skip_best ?? 0} skips.`];
    case 'whistle': return ['At dusk, with a lump of coal, the sawmill\'s old boiler will blow its whistle across the Old Growth, and everything out there hears it. Once a day.'];
    case 'wish': return ['A penny in the Founders Fountain buys an old saying and a little luck for the day: rare finds, quick bites or good foraging. Once a day.'];
    case 'stash': return ['A dog\'s buried fortune from the creek bank: a red rubber ball, a C&O brass button and a soup bone. They\'re in your keepsakes.'];
  }
  return [s.title];
}

/* ---------------- Daily luck ---------------- */

const WISH_KINDS = ['luck', 'fish', 'forage'] as const;
/** Today's fountain wish (or none). */
export function wishToday(game: Game, kind: typeof WISH_KINDS[number]): boolean {
  const d = game.progress.days;
  return d.wish === game.clock.day && WISH_KINDS[d.wish_kind ?? 0] === kind;
}
/** Rare-variant multiplier from tonight's Crossroads tune and today's wish. */
export function secretRareMult(game: Game): number {
  let k = 1;
  if (game.progress.days.crossroads === game.clock.day && game.clock.phase() !== 'day') k *= 1.5;
  if (wishToday(game, 'luck')) k *= 1.15;
  return k;
}

/* ---------------- A on a thing ---------------- */

const hasHoe = (game: Game) => game.inv.count('hoe') > 0 || game.inv.count('loaner_hoe') > 0;
const petAlong = (game: Game) => !!game.progress.pet?.along;

export function secretPrompt(game: Game, tx: number, ty: number): string | null {
  const m = game.cur;
  const s = secretAt(game, tx, ty);
  if (s) {
    if (s.id === 'whistle') return 'BOILER';
    if (s.obj === O.LOOSE_EARTH) return 'DIG';
    return found(game, s.id) ? 'LOOK' : 'SEARCH';
  }
  if (m.obj(tx, ty) === O.FOUNTAIN || m.objects[m.anchorIdx(m.idx(tx, ty))] === O.FOUNTAIN) return game.progress.days.wish === game.clock.day ? 'LOOK' : 'MAKE A WISH';
  if (canSkip(game, tx, ty)) return 'SKIP A STONE';
  return null;
}

/** A on a secret's object (or the fountain, or the spring pools). Returns true if handled. */
export function secretInteract(game: Game, tx: number, ty: number): boolean {
  if (canSkip(game, tx, ty)) { skipStone(game, tx, ty); return true; }
  const s = secretAt(game, tx, ty);
  if (!s) return false;
  const say = (pages: string[]) => game.openOverlay(new Dialog(pages));
  const done = found(game, s.id);
  sfx.blip();
  switch (s.id) {
    case 'brakeman':
      if (done) return say(['The trackman\'s chest, empty now but for a 1949 employee timetable and a lantern wick.']), true;
      sfx.door();
      game.wardrobe.add('brakeman_cap');
      discover(game, s.id);
      say([
        'The tracks run out here at a rusted buffer stop, two red lamps long dead. Beside it, a trackman\'s chest, its padlock rusted through. The lid comes up with a groan.',
        'Inside, folded in oilcloth: a hickory-stripe brakeman\'s cap and a red bandana kerchief, the kind trainmen tied at the throat against cinders. A tag on the cap: "C&O. RETURN TO STATIONMASTER." Artie never asked for it back.',
        '(The C&O Brakeman\'s Cap & Kerchief is in your wardrobe: change at the cabin dresser. +10% walking speed along railroad ties.)',
      ]);
      return true;
    case 'tinfoil':
      if (done) return say(['The generator shed hums, faintly, though nothing in it has run since 1987. A hand-lettered sign: "QUIET ZONE. NO TRANSMITTERS. THIS MEANS YOU, AMARA."']), true;
      game.wardrobe.add('tinfoil_hat');
      discover(game, s.id);
      say([
        'Behind the generator shed, wedged up under the tin eave where the wind can\'t get it, is a hat. A hat made of aluminum foil, carefully folded, many layers thick, with a little peak.',
        'Pinned inside: "PROPERTY OF THE 1987 WKPB NIGHT ENGINEER. IT WORKS. DON\'T ASK HOW." Somebody has added, in different ink: "it does not work. -- C.O."',
        '(The Tin-Foil Quiet Zone Hat is in your wardrobe. Cleaner Static Radio tuning. Dr. Okafor will have opinions.)',
      ]);
      return true;
    case 'oilskins':
      if (done) return say(['A twist of old twine in the marsh grass, where the oilskin bundle was.']), true;
      game.wardrobe.add('oilskins');
      discover(game, s.id);
      say([
        'Out on the hummock, half sunk in the sedge, is a bundle wrapped in waxed canvas and tied with tarred twine. Somebody meant it to stay dry, and it has.',
        'Inside: a bog-wader\'s oilskin coat, yellow gone to mustard, and a pair of patched rubber waders. A cranberry picker\'s, by the stains. The pockets still hold a few dried berries.',
        '(The Bog-Wader Oilskins are in your wardrobe. No extra energy drain for working in the rain.)',
      ]);
      return true;
    case 'flannel':
      if (done) return say(['The great hollow stump, furred in moss. A wren has moved into the hole where the flannel was.']), true;
      flannelFind(game);
      return true;
    case 'mask':
    case 'letters':
      if (done) return say(['A gap in the dry-stone wall where a stone was pushed back. Empty now. A spider has already started on it.']), true;
      if (s.id === 'mask') {
        game.wardrobe.add('mothman_mask');
        discover(game, s.id);
        say([
          'One stone in the old orchard wall rocks under your hand. Behind it, a hollow, and in the hollow a shoebox marked in crayon: "JUNIOR CRYPTID CLUB. TOP SECRET. KEEP OUT (this means you Leo)."',
          'Inside, a papier-mache Mothman mask, painted black, with two enormous red eyes and pipe-cleaner antennae. It\'s surprisingly well made. There\'s glitter on everything.',
          '(The Mothman Festival Mask is in your wardrobe. Wear it into town.)',
        ]);
        return true;
      }
      giveKeepsake(game, 'rail_letters');
      discover(game, s.id);
      say(['A loose stone in the broken wall. Behind it, dry and tucked in a coffee can, a bundle of letters tied with red ribbon.', ...LETTER_TEXT.letters]);
      return true;
    case 'postcard':
      if (done) return say(['A rusted tin box, empty, wedged back under the root where it was found. Somebody has set a sprig of mountain mint on it.']), true;
      giveKeepsake(game, 'armistice_postcard');
      discover(game, s.id);
      say(['Under the roots of the oak by the old headstones, something square. A rusted tin tobacco box, and in it, a single postcard.', ...LETTER_TEXT.postcard, '(Nora or Esther might know who Lettie was.)']);
      return true;
    case 'survey':
      if (done) return say(['The canvas satchel, empty, still buckled to the rock. The brass survey disc nearby has a very faint hoofprint scratched into it.']), true;
      giveKeepsake(game, 'survey_notes');
      discover(game, s.id);
      say(['Wedged in a crack on top of Eagle Rock: a canvas surveyor\'s satchel, the leather straps gone stiff. Inside, a field book.', ...LETTER_TEXT.survey]);
      return true;
    case 'ledger':
      digLedger(game, tx, ty);
      return true;
    case 'stash':
      if (!hasHoe(game) && !petAlong(game)) { say(['The earth on the creek bank here has been dug and filled in again, a long time ago, by someone with paws. You\'d need a hoe to get at it (or a nose).']); return true; }
      digStash(game, tx, ty, !hasHoe(game));
      return true;
    case 'whistle':
      boiler(game);
      return true;
  }
  return false;
}

function flannelFind(game: Game): void {
  game.wardrobe.add('cruiser_flannel');
  discover(game, 'flannel');
  game.openOverlay(new Dialog([
    'The biggest stump in the clearing is hollow, its heartwood long gone, its shell furred thick with moss. Reaching in, your hand finds wool.',
    'A heavy red-and-black plaid flannel, rolled tight and tied with a bootlace. Stitched inside the collar: "J. KESSLER, TIMBER CRUISER, MEADOW RIVER LUMBER CO. 1924." A timber cruiser walked the woods ahead of the loggers, marking what to cut. This one left the biggest tree standing until the end.',
    '(The 1920s Timber Cruiser\'s Flannel is in your wardrobe. Axe swings land 10% faster.)',
  ]));
}

function digLedger(game: Game, tx: number, ty: number): void {
  const m = game.cur;
  sfx.till();
  game.particles.clods(tx * 16 + 8, ty * 16 + 12, [8, 9, 7]);
  m.removeObject(m.idx(tx, ty));
  giveKeepsake(game, 'moonshine_ledger');
  discover(game, 'ledger');
  game.openOverlay(new Dialog(['Under the hemlock duff, a hand\'s depth down, a Mason jar with a rusted lid. No moonshine in it: just a little oilcloth tally book, dry as the day it was buried.', ...LETTER_TEXT.ledger, '(Opa Walter reads the old hands. He might make sense of it over tea.)']));
}

function digStash(game: Game, tx: number, ty: number, byPet: boolean): void {
  const m = game.cur;
  sfx.till();
  game.particles.clods(tx * 16 + 8, ty * 16 + 12, [8, 9, 7]);
  m.removeObject(m.idx(tx, ty));
  for (const id of ['rubber_ball', 'brass_button', 'soup_bone']) giveKeepsake(game, id);
  discover(game, 'stash');
  const pet = game.progress.pet;
  if (pet) pet.bond = Math.min(100, pet.bond + 5);
  game.openOverlay(new Dialog([
    byPet && pet ? `${pet.name} digs like the creek bank owes them money, then sits back, very pleased, with dirt to the elbows.` : 'The hoe turns up a cache somebody with paws buried a long time ago.',
    'A chewed red rubber ball, a brass C&O uniform button, and a soup bone boiled white by the years. Some dog\'s whole fortune. You keep it safe for them.',
  ]));
}

function boiler(game: Game): void {
  const d = game.progress.days, day = game.clock.day;
  const say = (pages: string[]) => game.openOverlay(new Dialog(pages));
  if (game.clock.phase() !== 'dusk') { say(['The sawmill\'s old donkey boiler, cold and riveted, its brass whistle green with age. Chalked on the firebox door, faint: "LIGHT HER AT DUSK. THE MILL\'S STILL WORKING."']); return; }
  if (d.whistle === day) { say(['The boiler ticks as it cools. The woods are still listening.']); return; }
  if (!game.inv.count('coal_lump')) { say(['The firebox is cold and empty. At dusk the chalk on the door seems fresher: "LIGHT HER AT DUSK." It takes coal.']); return; }
  game.inv.remove('coal_lump', 1);
  d.whistle = day;
  game.shake(0.4);
  sfx.crackle();
  setTimeout(() => sfx.steamWhistle(), 600);
  game.sightings.stir(game);
  discover(game, 'whistle');
  say([
    'You feed a lump of coal to the firebox. It catches far faster than it should. The gauge needle stirs, and the whistle lets go: a long, low, cracked note that rolls out over the whole Old Growth like the mill is calling the crew in.',
    'Somewhere out in the hemlocks, things that were sleeping are not sleeping now.',
  ]);
}

/* ---------------- Hoe and axe ---------------- */

/** The hoe on turned earth, or the axe on the great stump. Returns true if handled. */
export function secretTool(game: Game, tool: string, tx: number, ty: number): boolean {
  const s = secretAt(game, tx, ty);
  if (!s) return false;
  if (tool === 'hoe' && s.id === 'ledger') { digLedger(game, tx, ty); return true; }
  if (tool === 'hoe' && s.id === 'stash') { digStash(game, tx, ty, false); return true; }
  if (tool === 'axe' && s.id === 'flannel') {
    if (found(game, 'flannel')) { sfx.chop(); game.notice('The stump is too far gone to give any timber, and a wren lives in it now.'); return true; }
    sfx.chop(); flannelFind(game); return true;
  }
  return false;
}

/* ---------------- Skipping stones ---------------- */

function canSkip(game: Game, tx: number, ty: number): boolean {
  const m = game.cur;
  if (m.id !== 'CRANBERRY_BOG_AND_SPRINGS' || !game.inv.count('field_stone')) return false;
  if (game.selected && ITEMS[game.selected.id]?.tool === 'rod') return false;
  const g = m.ground(tx, ty);
  if (g !== T.SPRING && g !== T.WATER && g !== T.SHALLOW) return false;
  return m.zonesAt(game.player.tx, game.player.ty).includes('springs') || m.zonesAt(tx, ty).includes('springs');
}

function skipStone(game: Game, tx: number, ty: number): void {
  game.inv.remove('field_stone', 1);
  const r = Math.random;
  const n = Math.min(7, 1 + Math.floor(r() * 3) + Math.floor(r() * 3) + (r() < 0.15 ? 1 : 0));
  const [dx, dy] = [tx - game.player.tx, ty - game.player.ty];
  for (let k = 0; k < n; k++) {
    sfx.skip(k);
    setTimeout(() => game.particles.splash((tx + dx * k * 0.6) * 16 + 8, (ty + dy * k * 0.6) * 16 + 10), k * 220);
  }
  const d = game.progress.days, best = d.skip_best ?? 0;
  let msg = `${n} skip${n === 1 ? '' : 's'}!`;
  if (n > best) { d.skip_best = n; msg += best ? ` A new personal best (was ${best}).` : ''; if (best) sfx.trustChime(); }
  else msg += ` (Best: ${best}.)`;
  discover(game, 'skipping');
  const roll = r();
  if (roll < 0.12) { setTimeout(() => sfx.frogs(), n * 220 + 200); msg += ' A frog surfaces to see what the fuss is about.'; }
  else if (roll < 0.17 && n >= 4) msg += ' Far out, a long dark ripple rolls across the water, like something big turning over to look.';
  game.toast(msg);
}

/* ---------------- The Crossroads at midnight ---------------- */

/** Standing in the heart of the Crossroads at midnight (12:00-12:59 AM). */
export function atCrossroadsMidnight(game: Game): boolean {
  const p = game.player, mins = game.clock.minutes;
  return game.cur.id === 'RADIO_RIDGE_AND_CROSSROADS' && p.tx >= 39 && p.tx <= 42 && p.ty >= 71 && p.ty <= 74 && mins >= 24 * 60 && mins < 25 * 60;
}

/** Toss a coin (A) or tune the Static Radio at the heart of the Crossroads at midnight. */
export function crossroadsRitual(game: Game, how: 'coin' | 'radio'): boolean {
  if (!atCrossroadsMidnight(game)) return false;
  // The finale's own Witching Hour comes first.
  if (how === 'radio' && game.progress.act === 4 && !game.progress.flags.has('finale')) return false;
  const d = game.progress.days;
  if (d.crossroads === game.clock.day) { game.notice('The tune is gone. The Crossroads has played for you once tonight.'); return true; }
  if (how === 'coin') { if (game.gold < 1) { game.notice('You turn out your pockets: not even a penny.'); return true; } game.gold -= 1; sfx.coin(); }
  else sfx.radioStatic();
  d.crossroads = game.clock.day;
  setTimeout(() => sfx.oldTune(), 500);
  discover(game, 'crossroads');
  game.openOverlay(new Dialog([
    how === 'coin' ? 'You flip a coin into the dust where the four roads meet. It lands on its edge, and stays there.' : 'You turn the Static Radio\'s dial at the heart of the Crossroads. Between two stations that aren\'t there, something comes in.',
    'Faint, under the hiss: a fiddle and a banjo and a voice, an old string band on a record nobody has played since 1946, singing about a road that only goes one way. Then static, and the crickets again.',
    '(The night feels lucky. Rare variants are a good deal likelier until morning.)',
  ]));
  // Valley Resonance: in Act III, with a Gold print, the tune is an invitation.
  if (how === 'radio') ritualOffer(game);
  return true;
}

/* ---------------- The Founders Fountain ---------------- */

export function wishFountain(game: Game): void {
  const d = game.progress.days, day = game.clock.day;
  sfx.water();
  if (d.wish === day) { game.openOverlay(new Dialog(['The Founders Fountain. Your penny is down there somewhere among the others, and a single antler. One wish a day, Ida says, or they get confused.'])); return; }
  if (game.gold < 1) { game.openOverlay(new Dialog(['The Founders Fountain. Coins glint at the bottom. You haven\'t a penny to add.'])); return; }
  game.gold -= 1;
  sfx.coin(); setTimeout(() => sfx.plop(), 350);
  const f = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
  d.wish = day; d.wish_kind = WISH_KINDS.indexOf(f.kind);
  discover(game, 'wish');
  game.openOverlay(new Dialog(['You toss a penny into the Founders Fountain and make a wish. The water settles, and an old saying comes to mind, the way they do:', f.text]));
}

/* ---------------- Ticks, talk and remarks ---------------- */

/** Twice a second: the companion noses at the old stash on the creek bank. */
export function secretsTick(game: Game): void {
  const pet = game.progress.pet, s = SECRET_BY_ID.stash;
  if (!pet?.along || found(game, 'stash') || game.cur.id !== 'CABIN_YARD' || game.overlays.length) return;
  const here = placedAt(game, s);
  if (!here || Math.hypot(game.player.tx - here[0], game.player.ty - here[1]) > 6) return;
  const d = game.progress.days;
  if (d.sniff === game.clock.day) return;
  d.sniff = game.clock.day;
  game.toast(`${pet.name} has their nose down at the creek bank, just north of the footbridge, and won't leave it alone.`);
}

/** Showing a found letter to the right person (talk.ts asks first). */
export function secretTalk(game: Game, npcId: string): boolean {
  const f = game.progress.flags;
  if ((npcId === 'agnes' || npcId === 'ruth') && game.keepsake('armistice_postcard') && !f.has('postcard_shown')) {
    f.add('postcard_shown');
    sfx.trustChime();
    const lines = npcId === 'agnes' ? [
      'NORA: "Oh. Oh, my." She takes the postcard in both hands and sits down very slowly.',
      'NORA: "Lettie Calloway. My grandmother\'s cousin. She was nineteen. Amos Kessler went over with the first draft from this county, and she rang that bell the whole morning of the eleventh. Everybody knew. Nobody ever knew she\'d written to him."',
      'NORA: "She never married. She taught Sunday school for fifty years and kept his picture on the piano. I used to think she was the saddest woman in Pine Hollow. Now I think she was just... faithful."',
      'NORA: "Keep it, dear. Or no: would you leave it with me a while? I\'d like to put it in the case with the honor roll. Next to his name. She\'d have wanted it delivered."',
    ] : [
      'ESTHER: "Well, I\'ll be." She reads it twice, lips moving, then sets her coffee down.',
      'ESTHER: "Lettie Calloway. Miss Lettie taught me my letters in that church basement. Ninety if she was a day and sharp as a tack. She\'d tap that piano and say, \'There\'s a boy who should\'ve been home for Christmas, 1918.\' We all thought it was just a song."',
      'ESTHER: "Earl\'s people said a Kessler boy died in the camps of the flu before he ever got overseas. Lord. All those years she had this in the ground by his stone."',
      'ESTHER: "You did a good thing, digging it up. Some letters ought to get where they\'re going, even late."',
    ];
    game.openOverlay(new Dialog(lines));
    befriend(game, npcId as FriendId, 60);
    return true;
  }
  if (npcId === 'walter' && game.keepsake('moonshine_ledger') && !f.has('ledger_read')) {
    f.add('ledger_read');
    sfx.trustChime();
    game.stamina = Math.min(game.maxStamina, game.stamina + 20);
    game.openOverlay(new Dialog([
      'OPA WALTER: "Ach, a ledger from the dry years. Sit, sit. Liesl! Tea." He pours two cups of something with mint in it, puts on his reading glasses, and turns the pages with one fingertip.',
      'OPA WALTER: "It is a code, but a farmer\'s code. Each bean row is a gallon. The birds are who bought: the jays are the mill men, the wrens are widows, he charged them nothing, see, a zero by every wren. And the owls..." He laughs. "The owls are the county deputies. Paid in jars, every one."',
      'OPA WALTER: "I.V. I think that is Isaac Varner. He had the hollow where your cabin is, before the C&O took it for a section house. A hard man, they said. But look, the last page."',
      'The last page is not birds. In plain pencil: "Fall 1926. Sold the still. Gave the money to the church for the influenza children. Done."',
      'OPA WALTER: "So. Everybody has two ledgers, ja? The one with the birds, and the last page." He closes it gently and hands it back. "Drink your tea."',
      '(You feel rested. Opa\'s tea: +20 energy.)',
    ]));
    befriend(game, 'walter' as FriendId, 30);
    return true;
  }
  return false;
}

/** One-time townsfolk remarks about a found hat (barks.ts asks after the outfit remarks). */
export const HAT_REMARKS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  tinfoil_hat: {
    _: 'Is that... tin foil? On your head? Well. Whatever keeps the Quiet Zone quiet.',
    clara: 'Oh, no. No, no, no. You found it. That hat has been the bane of my radio career since 1987. It does NOT work. Please don\'t wear it on the air.',
    gideon: 'Tin foil. Three layers, folded proper. Whoever made that knew what they were doing, even if they didn\'t know why.',
    agnes: 'The WKPB night engineer wore one of those for eleven years. Lovely man. Very sure of himself.',
    mabel: 'Honey, if the government\'s reading your mind, they\'re reading about pepperoni rolls. Sit down.',
  },
  mothman_mask: {
    _: 'AH! Oh. Oh, it\'s you. Lord, don\'t do that.',
    mabel: 'AAH! ...Ranger, I nearly threw a skillet at you. Is that Tessa\'s mask? It is. Lord have mercy.',
    pippa: 'THAT\'S OURS! You found the stash! ...Okay, you can keep it, but you have to say "THE MOTHMAN LIVES" every time you wear it into town.',
    sam: 'I made the antennae. Tessa did the eyes. The glitter was an accident that became a lifestyle.',
    barnaby: 'Saw a fella in a mask like that at the Point Pleasant festival in \'09. Walked right into the statue. Watch your step.',
    gideon: '...I\'m not going to ask.',
    agnes: 'Papier-mache! The Junior Cryptid Club\'s finest work. I\'ll want that for the museum when you\'re done with it, dear. In a hundred years.',
  },
  brakeman_cap: {
    _: 'Hickory stripe. You look like you\'re about to call the next stop.',
    barnaby: 'Well, look at you. A C&O brakeman\'s cap, and the kerchief knotted right, too. That came out of the trackman\'s chest down the line, didn\'t it? Wear it proud. Just don\'t ride the couplers.',
    gideon: 'Railroad stripe. My granddad wore one on the Greenbrier branch. Said the stripes hid the soot.',
  },
};
