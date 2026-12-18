/**
 * Pine Hollow townsfolk: bodies, outfits, daily schedules, chatter and
 * rotating cryptid rumors. Schedules are functions of the clock, festival /
 * foggy-night state and quest progress, so NPCs re-route themselves daily.
 */
import type { MapId } from './mapgen';
import type { Dir } from '../util';
import { hash2 } from '../util';
import type { Body, Look } from '../graphics/playerSprite';
import { P } from '../graphics/palette';
import { HOLLER_CRYPTIDS, CryptidDef } from './cryptids';
import { ITEMS } from './items';
import { HOME_SPOTS } from './homes';
import { serviceHour, serviceVenue } from './church';
import { RUMOR_POOLS } from './rumors';

export type NpcId = 'agnes' | 'barnaby' | 'mabel' | 'gideon' | 'clara' | 'pippa' | 'sam' | 'toby' | 'buster' | 'ruth' | 'inspector' | 'ezri' | 'pike' | 'vance' | 'liesl' | 'matthias' | 'walter' | 'garrett' | 'carver' | 'voss' | 'rowan' | 'marsh' | 'maeve' | 'ada';

export interface Stop {
  map: MapId;
  x: number;
  y: number;
  dir: Dir;
  /** Idle wander radius around the stop (0 = stand still). */
  wander?: number;
  /** Asleep: walks to (x, y) beside the bed, then climbs into the bed tile. */
  sleep?: boolean;
  bed?: [number, number];
  /** What they're up to here (picks situational lines and little effects). */
  tag?: string;
}

export interface ScheduleCtx {
  minutes: number;
  weekday: string;
  /** Spring, Summer, Fall or Winter. */
  season: string;
  festival: boolean;
  foggyNight: boolean;
  /** Foggy weekend afternoon once the station is restored: merchants come in by rail. */
  foggyWeekend: boolean;
  /** Raining or storming right now. */
  wet: boolean;
  /** Absolute day number, a story flag check, and the day a story letter arrives (0 = not yet sent). */
  day: number;
  flag: (f: string) => boolean;
  /** A once-a-day marker from progress.days (the absolute day it was set), if any. */
  mark: (k: string) => number | undefined;
  mailDay: (id: string) => number;
  questStage: (id: string) => number;
  questDone: (id: string) => boolean;
  /** Campaign finale complete (Harlan Vance has come home). */
  campaignDone: boolean;
}

const arrivesForFestival = (c: ScheduleCtx): boolean => { const l = c.mailDay('mabel18'); return !!l && c.day >= l + 2 && !c.flag('festival') && c.flag('read_mabel18') && c.minutes >= H(11) && c.minutes < H(17); };

export interface NpcDef {
  id: NpcId;
  name: string;
  title: string;
  kind: 'person' | 'dog';
  body: Body;
  look: Look;
  where: (c: ScheduleCtx) => Stop | null;
  greet: string[];
  chat: string[];
  /** Fallback phrase template for rumors (people without a RUMOR_POOLS entry, and Buster); {c} cryptid, {place}, {time}, {lure}. */
  rumor: string;
  /** Greetings for particular situations, by stop tag ('home', 'bench', 'fishing'...) or 'rain'. */
  lines?: Partial<Record<string, string[]>>;
}

const body = (id: string, skin: number, skinSh: number, hair: number, hairSh: number, pants: number, hairStyle: Body['hairStyle']): Body => ({
  id, skin, skinSh, hair, hairSh, pants, pantsSh: P.SHADOW, boot: P.SHADOW, hairStyle,
});

const between = (m: number, a: number, b: number) => m >= a && m < b;
const H = (h: number, min = 0) => h * 60 + min;

/** Evenings at home (sitting room). */
const homeSit = (id: string): Stop => { const h = HOME_SPOTS[id]; return { map: h.map, x: h.sit[0], y: h.sit[1], dir: h.sit[2], wander: 1, tag: 'home' }; };
/** First thing in the morning, pottering around home. */
const homeAm = (id: string): Stop => { const h = HOME_SPOTS[id]; const [x, y, dir] = h.morning ?? h.sit; return { map: h.map, x, y, dir, wander: 1, tag: 'home' }; };
/** Tucked into bed. */
const asleep = (id: string): Stop => { const h = HOME_SPOTS[id]; return { map: h.map, x: h.bedSide[0], y: h.bedSide[1], dir: 'up', sleep: true, bed: h.bed }; };
const at = (map: MapId, x: number, y: number, dir: Dir, wander = 0, tag?: string): Stop => ({ map, x, y, dir, wander, tag });
const town = (x: number, y: number, dir: Dir, wander = 0, tag?: string) => at('PINE_HOLLOW_TOWN', x, y, dir, wander, tag);
const diner = (x: number, y: number, dir: Dir, tag = 'diner') => at('DINER_INT', x, y, dir, 0, tag);
/** Sunday breakfast at the Whistle-Stop, 8 to 11: most of the town turns up. */
const sundayBreakfast = (c: ScheduleCtx) => c.weekday === 'Sun' && between(c.minutes, H(8), H(11));
/** Once Harlan is home: Sunday evenings he sits out on Nora's porch with her and Artie. */
const sundayPorch = (c: ScheduleCtx) => c.campaignDone && c.weekday === 'Sun' && between(c.minutes, H(17), H(19, 30)) && !c.wet && c.season !== 'Winter';

/** Festival-night gathering spots in the Town Square. */
const FEST: Record<string, Stop> = {
  agnes: { map: 'PINE_HOLLOW_TOWN', x: 34, y: 29, dir: 'right' },
  barnaby: { map: 'PINE_HOLLOW_TOWN', x: 42, y: 29, dir: 'left' },
  mabel: { map: 'PINE_HOLLOW_TOWN', x: 35, y: 31, dir: 'right' },
  gideon: { map: 'PINE_HOLLOW_TOWN', x: 41, y: 31, dir: 'left' },
  clara: { map: 'PINE_HOLLOW_TOWN', x: 39, y: 26, dir: 'down' },
  pippa: { map: 'PINE_HOLLOW_TOWN', x: 36, y: 34, dir: 'up', wander: 2 },
  sam: { map: 'PINE_HOLLOW_TOWN', x: 40, y: 34, dir: 'up', wander: 2 },
  liesl: { map: 'PINE_HOLLOW_TOWN', x: 34, y: 32, dir: 'right' },
  walter: { map: 'PINE_HOLLOW_TOWN', x: 42, y: 32, dir: 'left' },
  matthias: { map: 'PINE_HOLLOW_TOWN', x: 38, y: 34, dir: 'up', wander: 1 },
};

/** Opa Walter goes up to the High Bald on Radio Ridge to pick herbs, Tuesdays and Fridays when it's dry and not winter. */
export const herbDay = (c: { weekday: string; wet: boolean; season?: string }) => (c.weekday === 'Tue' || c.weekday === 'Fri') && !c.wet && c.season !== 'Winter';
/** The High Bald burned in the last week (an omen you weren't there for). */
const burned = (c: ScheduleCtx) => { const d = c.mark('bald_burned'); return d !== undefined && c.day - d < 7; };
/** Omi Liesl's Saturday bakery stall in the Town Square. */
export const bakeryStall = (c: { weekday: string; wet: boolean; minutes: number }) => c.weekday === 'Sat' && !c.wet && between(c.minutes, H(9), H(13));

/** Sunday service in the churchyard (eleven till the last of the dinner crowd, dry weather only): a good part of the town turns up. */
const CHURCH: Record<string, Stop> = {
  liesl: town(24, 23, 'up'), walter: town(25, 23, 'up'), agnes: town(26, 23, 'up'),
  pippa: town(28, 23, 'up'), sam: town(29, 23, 'up'), clara: town(30, 23, 'up'),
  vance: town(24, 24, 'up'), ruth: town(25, 24, 'up'), barnaby: town(26, 24, 'up'),
  toby: town(28, 24, 'up'), matthias: town(29, 24, 'up'),
};
/** Where the Sunday service is held today (the chapel once the town has roofed it, unless there is a reason to be outdoors). */
const churchVenue = (c: ScheduleCtx) => serviceVenue({ roofed: c.flag('proj_chapel'), wet: c.wet, day: c.day, sealedDay: c.mark('m_seam_sealed'), gravesideDone: c.flag('graveside_done') });
/** The pews, where the congregation sits once the service is indoors. */
const CHAPEL_SEATS: Record<string, Stop> = {
  liesl: at('CHAPEL_INT', 3, 6, 'up'), walter: at('CHAPEL_INT', 4, 6, 'up'), agnes: at('CHAPEL_INT', 3, 8, 'up'), ruth: at('CHAPEL_INT', 4, 8, 'up'),
  barnaby: at('CHAPEL_INT', 3, 10, 'up'), pippa: at('CHAPEL_INT', 10, 6, 'up'), sam: at('CHAPEL_INT', 11, 6, 'up'),
  clara: at('CHAPEL_INT', 10, 8, 'up'), vance: at('CHAPEL_INT', 11, 8, 'up'), toby: at('CHAPEL_INT', 10, 10, 'up'), matthias: at('CHAPEL_INT', 11, 10, 'up'),
};
const churchStop = (id: string, c: ScheduleCtx): Stop => (churchVenue(c).where === 'chapel' ? CHAPEL_SEATS[id] : CHURCH[id]);
/** A roofed chapel holds the service in any weather; the open churchyard only in dry weather. */
const atService = (c: ScheduleCtx) => c.weekday === 'Sun' && serviceHour(c.minutes) && (c.flag('proj_chapel') || !c.wet);

/** The Junior Cryptid Club's day: town in the morning, the orchard after lunch, home by dark (with rain, Sunday and Saturday versions). */
function kidDay(c: ScheduleCtx, id: 'pippa' | 'sam', k: number): Stop {
  const m = c.minutes, o = k * 15;
  if (c.festival && m >= H(18)) return FEST[id];
  if (atService(c)) return churchStop(id, c);
  if (m < H(7, 30 + o)) return asleep(id);
  if (sundayBreakfast(c)) return diner(7 + k * 4, 8, 'up', 'sunday');
  if (m < H(8, 15 + o)) return homeAm(id);
  // Saturday mornings: Club field trip to the Ranger's cabin.
  if (c.weekday === 'Sat' && between(m, H(9), H(12)) && !c.wet) return at('CABIN_YARD', 25 + k, 21, 'down', 1, 'visit');
  if (m < H(12)) return c.wet ? at('MUSEUM_INT', 10 + k * 5, 10, 'up', 1, 'museum') : town(35 + k * 3, 32 + k, 'down', 3);
  if (m < H(17)) return c.wet || c.season === 'Winter' ? homeSit(id) : at('PINE_TRAIL_AND_ORCHARD', 62 + k * 2, 24 + k, k ? 'left' : 'down', 2, 'orchard');
  if (m < H(19)) return c.wet ? diner(7 + k * 4, 8, 'up', 'rain') : town(36 + k, 33 + k, 'down', 2);
  if (m < H(20, 30 + o)) return homeSit(id);
  return asleep(id);
}

export const NPCS: readonly NpcDef[] = [
  {
    id: 'agnes', name: 'Nora Vance', title: 'Curator', kind: 'person',
    body: body('agnes', P.LANTERN, P.AMBER, P.FOG, P.MOON, P.CRAN, 'bun'),
    look: { outfit: 'npc_cardigan', hat: 'none' },
    where: (c) => {
      const m = c.minutes;
      if (c.festival && m >= H(18)) return FEST.agnes;
      if (atService(c)) return churchStop('agnes', c);
      if (m < H(7)) return asleep('agnes');
      if (sundayBreakfast(c)) return diner(14, 8, 'right', 'sunday');
      if (m < H(8) || (c.weekday === 'Sun' && m < H(12))) return homeAm('agnes');
      if (between(m, H(12), H(12, 45)) && !c.wet && c.season !== 'Winter') return town(33, 30, 'left', 0, 'bench');
      if (m < H(17)) return at('MUSEUM_INT', 13, 14, 'down', 0, 'work');
      if (sundayPorch(c)) return town(12, 48, 'right', 0, 'porch');
      if (m < H(20)) return diner(14, 8, 'right');
      if (m < H(22)) return homeSit('agnes');
      return asleep('agnes');
    },
    lines: {
      home: ['Make yourself at home, dear. Percival will make himself at home on you.', 'I do my best thinking in this chair. My best napping, too.'],
      bench: ['Lunch in the square. Pimento cheese, and the best people-watching in the county.', 'Sit, dear. The pigeons here are the only creatures in town who don\'t want me to catalogue them.'],
      sunday: ['Sunday breakfast is sacred. So is Ida\'s sausage gravy.', 'I open late on Sundays. Even history needs a lie-in.'],
      rain: ['Rain\'s good for the museum. Nobody minds old bones when it\'s pouring.', 'Wipe your feet, dear. The marble remembers everything.'],
    },
    greet: ['Ah, our Ranger! Mind the glass.', 'Good day. Any specimens for the collection?', 'History is just folklore with paperwork, dear.'],
    chat: [
      'The Society was founded in 1889, after the first Jersey Devil panic. We have been cataloguing ever since.',
      'Every specimen you donate fills a case. Fill enough of them and the town council finally listens to me.',
      'My grandmother swore the Fresno Nightcrawlers walked right past her porch. Two legs, no arms, all elegance.',
      'The Archive Basement holds survey maps older than the railroad. I only open it for proven researchers.',
      'Ida thinks I spend too much time with dead things. I think the dead things are better listeners.',
    ],
    rumor: 'Nora taps an old ledger: "{C} was recorded {time} near {place}. Records say it favored {lure}."',
  },
  {
    id: 'barnaby', name: 'Arthur "Artie" Finch', title: 'Retired Stationmaster', kind: 'person',
    body: body('barnaby', P.LANTERN, P.AMBER, P.FOG, P.MOON, P.TWILIGHT, 'bald'),
    look: { outfit: 'npc_conductor', hat: 'npc_conductor_cap' },
    where: (c) => {
      const m = c.minutes;
      if (c.festival && m >= H(18)) return FEST.barnaby;
      if (atService(c)) return churchStop('barnaby', c);
      if (m < H(6, 30)) return asleep('barnaby');
      if (sundayBreakfast(c)) return c.campaignDone ? diner(13, 8, 'right', 'sunday') : diner(5, 8, 'up', 'sunday');
      if (m < H(7)) return homeAm('barnaby');
      if (sundayPorch(c)) return town(16, 48, 'left', 0, 'porch');
      // Sunday afternoons he fishes your pond (with Caleb), weather permitting.
      if (c.weekday === 'Sun' && between(m, H(13), H(17)) && !c.wet) return at('CABIN_YARD', 34, 43, 'down', 0, 'fishing');
      if (m < H(18)) return c.wet && between(m, H(9), H(17)) ? diner(5, 8, 'up', 'rain') : town(67, 35, 'down', 1, 'station');
      if (m < H(21)) return diner(5, 8, 'up');
      if (m < H(22, 30)) return homeSit('barnaby');
      return asleep('barnaby');
    },
    lines: {
      home: ['Sit anywhere but Buster\'s chair. He\'ll know.', 'The 4:15 is running late tonight. It\'s always running late. It\'s a model.'],
      fishing: ['Hope you don\'t mind, Ranger. Best bluegill in the county\'s in your pond.', 'Shh. They can hear you thinking.', 'Caleb\'s caught two. I\'ve caught a cold.'],
      sunday: ['Sunday\'s the only day Ida lets Buster in. He knows it, too.'],
      rain: ['Station roof leaks like a sieve. I\'ll read the paper here till it lets up.', 'Rain on the rails. Sounds like a train coming, if you close your eyes.'],
      station: ['Mornin\'. Track\'s still rusty, sky\'s still blue.'],
    },
    greet: ['Tickets? Ha! Habit. No trains since \'79.', 'Mornin\', Ranger. Track\'s still rusty.', 'This was a C&O branch line once. Coal out, mail in.', 'Hear that whistle? ...No. Me neither. Not anymore.'],
    chat: [
      'Forty-one years I ran this station. The last train out carried the mail, a piano, and something in a crate that growled.',
      'The Snarly Yow used to pace the platform at dusk. Never bothered the passengers. Only the dogs.',
      'If the town ever gets that Restoration Grant, I\'d have the old car rolling in a week.',
      'Buster\'s a good boy. Nose like a bloodhound, which, well, he is.',
      'The signal lantern still flickers some nights. Nobody\'s wired it in decades.',
    ],
    rumor: 'Arthur lowers his voice: "Fellow on the last train saw {c} {time}, out by {place}. Swore by {lure}."',
  },
  {
    id: 'mabel', name: 'Ida Miller', title: 'Diner Cook', kind: 'person',
    body: body('mabel', P.AMBER, P.RUST, P.RUST, P.CRAN, P.TWILIGHT, 'bun'),
    look: { outfit: 'npc_diner_apron', hat: 'none' },
    where: (c) => {
      const m = c.minutes;
      if (c.festival && m >= H(18)) return FEST.mabel;
      if (m < H(6, 15)) return homeAm('mabel');
      if (between(m, H(14), H(14, 30)) && !c.wet) return town(22, 35, 'down', 0, 'break');
      if (m < H(21)) return at('DINER_INT', 7, 4, 'down', 2, sundayBreakfast(c) ? 'sunday' : 'work');
      if (m < H(22)) return homeSit('mabel');
      return asleep('mabel');
    },
    lines: {
      home: ['You\'re in my house now, hon, so you\'re eating. That\'s the rule.', 'Caleb fixed that hinge four times. It still squeaks. I think he likes the excuse.'],
      break: ['Five minutes off my feet and a sweet tea. Don\'t tell anybody you saw me sit down.', 'Best part of the day: the lunch rush is over and the supper rush ain\'t started.'],
      sunday: ['Sunday breakfast! Whole town in one room. Somebody\'s always crying, usually over the biscuits.', 'Grab a plate. Nora took the last of the gravy, but I\'ve got more hid.'],
      rain: ['Rainy days bring \'em in for soup. Soup beans and cornbread, hon?'],
    },
    greet: ['Sit anywhere, hon. Coffee\'s hot.', 'Pepperoni rolls are fresh out the oven, y\'all.', 'You look starved. What\'ll it be?', 'Wipe your boots! ...Oh, it\'s you. Come in, come in.'],
    chat: [
      'My cranberry pie wins the Folklore Festival bake-off every year. Every. Year.',
      'Something keeps stealing apples from the grove at dusk. Little hairy thing. Nora calls it an Albatwitch.',
      'Caleb and I have shared that house since the flood. He hammers, I bake. It works.',
      'Truckers used to stop here before the highway moved. Now it\'s just us, and whatever howls on the ridge.',
      'Eat something before you go chasing monsters. Nobody earns Trust on an empty stomach.',
    ],
    rumor: 'Ida refills your mug: "Trucker swore he saw {c} {time} near {place}. I told him, try {lure}."',
  },
  {
    id: 'gideon', name: 'Caleb Thorne', title: 'Blacksmith & Outfitter', kind: 'person',
    body: body('gideon', P.AMBER, P.RUST, P.SHADOW, P.VOID, P.SHADOW, 'beard'),
    look: { outfit: 'npc_smith_apron', hat: 'none' },
    where: (c) => {
      const m = c.minutes;
      const sun = c.weekday === 'Sun';
      if (c.festival && m >= H(18)) return FEST.gideon;
      if (m < H(6)) return asleep('gideon');
      if (sundayBreakfast(c)) return diner(9, 8, 'up', 'sunday');
      if (m < H(7, 45)) return homeAm('gideon');
      if (sun && between(m, H(13), H(17)) && !c.wet) return at('CABIN_YARD', 40, 43, 'down', 0, 'fishing');
      if (between(m, H(12), H(13))) return diner(9, 8, 'up', 'lunch');
      if (m < H(15) || (m < H(17) && (c.wet || sun))) return at('STORE_INT', 11, 4, 'down', 1, 'work');
      if (m < H(17)) return town(48, 31, 'up', 0, 'anvil');
      if (m < H(19)) return c.wet ? diner(9, 8, 'up') : town(55, 8, 'up', 0, 'mine');
      if (m < H(21)) return diner(9, 8, 'up');
      if (m < H(22)) return homeSit('gideon');
      return asleep('gideon');
    },
    lines: {
      home: ['House rules: shoes off, no talking about the mine, and Ida\'s right about everything.', 'Sit. The chair\'s rated for a mule.'],
      anvil: ['Mind the sparks.', 'Store\'s stuffy. Steel likes fresh air. So do I.', 'Bring that blade here. ...Hm. You\'ve been using it. Good.'],
      mine: ['Come up here most evenings. Somebody ought to.', 'Nineteen years. You don\'t just walk away from a hole like that. It walks with you.'],
      fishing: ['Artie talks to the fish. I just catch them.', 'Store\'s closed Sunday afternoons. Even steel needs a day off.'],
      lunch: ['Lunch. Back at one. Store\'s not going anywhere.'],
      sunday: ['Ida\'s biscuits. Only reason I come to church -- I mean breakfast.'],
    },
    greet: ['Steel\'s hot. What do you need?', 'Twenty years down the mine on pepperoni rolls. Best lunch there is.', 'Bring me nails and I\'ll bring you an edge.', 'Ranger.'],
    chat: [
      'I worked that coal mine nineteen years. Sealed it myself after the cave-in. Something down there hums.',
      'A scythe\'s only as good as its steel. Bring me Bog Iron and charred wood and I\'ll make it sing.',
      'Charcoal won\'t get steel hot enough for the good work. You want coke. Build yourself a little beehive oven, feed it coal, and bring me what comes out. My granddad tended a row of sixty of them down in McDowell County.',
      'Bog Waders. Don\'t go into that marsh without them. Ask Milo.',
      'The Hopkinsville Goblins came up out of the mine the year it closed. Silver, like they were made of it.',
      'Amara develops film over the diner. Chemicals smell like a struck match. She will not let me within ten feet of them, which is fair.',
      'Ida says I talk to the anvil more than people. The anvil doesn\'t argue.',
    ],
    rumor: 'Caleb wipes his hands: "Miners used to see {c} {time}, round {place}. Old-timers left {lure} out for it."',
  },
  {
    id: 'clara', name: 'Dr. Amara Okafor', title: 'Folklorist & Radio Host', kind: 'person',
    body: body('clara', P.RUST, P.CRAN, P.VOID, P.SHADOW, P.TWILIGHT, 'long'),
    look: { outfit: 'npc_labcoat', hat: 'npc_headphones' },
    where: (c) => {
      const m = c.minutes;
      if (c.festival && m >= H(18)) return FEST.clara;
      if (atService(c)) return churchStop('clara', c);
      // She broadcasts till the small hours, so mornings start late.
      if (m < H(8)) return asleep('clara');
      if (m < H(9)) return homeAm('clara');
      if (c.weekday === 'Mon' && m < H(12)) return at('MUSEUM_INT', 8, 12, 'up', 1, 'research');
      if (m < H(15)) return diner(14, 5, 'right', 'work');
      if (m < H(17)) return c.wet ? diner(14, 5, 'right', 'rain') : town(44, 27, 'left', 2);
      // Storms knock out the tower link, so she broadcasts from her room over the diner.
      if (c.wet) return m < H(23) ? homeSit('clara') : asleep('clara');
      return at('RADIO_RIDGE_AND_CROSSROADS', 19, 9, 'down', 1, 'tower');
    },
    lines: {
      home: ['You\'re on the air! ...Kidding. Mostly. Sit, sit.', 'Storm knocked the tower link out, so tonight\'s show is coming to you live from above the pie case.'],
      research: ['Monday mornings, Nora lets me into the ledgers. 1889 to now. The patterns are... unsettling.', 'Shh. Nora is a librarian at heart.'],
      tower: ['WKPB, broadcasting from the edge of the Quiet Zone. Which is to say: from the edge.'],
      rain: ['Rain\'s great for static. Not for my hair.'],
    },
    greet: ['This is WKPB, the voice of the hollers... oh, hello!', 'We broadcast from inside the Quiet Zone. Technically, we shouldn\'t exist.', 'I need evidence, Ranger. Real, peer-reviewable evidence.', 'Listeners called in three sightings last night!'],
    chat: [
      'I broadcast from the tower every night. You\'d be amazed who calls in at 3 AM.',
      'Folklore is data that nobody bothered to graph. I\'m graphing it.',
      'Every cryptid in this valley is from somewhere louder. Wyoming, Ohio, the Pine Barrens. They come here for the quiet. So do people, I think.',
      'A Parabolic Dish would let us record their calls cleanly. Pike sells the plans on foggy nights.',
      'The man in the green suit at the Crossroads asked me for the time. I checked. My watch had stopped.',
      'I keep a darkroom over the diner. A negative holds more than its subject -- look at the background of a good frame and the woods look back.',
      'My doctorate is in ethnography. My hobby is getting chased by things with too many teeth.',
    ],
    rumor: 'Amara checks her call log: "A listener reported {c} {time} near {place}. Bait of choice: {lure}."',
  },
  {
    id: 'pippa', name: 'Wren', title: 'Junior Cryptid Club', kind: 'person',
    body: body('pippa', P.LANTERN, P.AMBER, P.AMBER, P.RUST, P.TWILIGHT, 'pigtails'),
    look: { outfit: 'npc_kid_green', hat: 'npc_red_cap' },
    where: (c) => kidDay(c, 'pippa', 0),
    lines: {
      home: ['Welcome to Club HQ! Don\'t touch the evidence box. Okay, you can touch it a little.', 'Mom and Dad sleep days. I\'m VERY quiet. (She is not quiet.)'],
      visit: ['Field trip! The Club is inspecting your garden for cryptid activity!', 'Can we pet the chickens? You don\'t have chickens. Can you GET chickens?'],
      museum: ['Rainy day = museum day! Mrs. Vance says if we don\'t breathe on the glass we can stay ALL day.'],
      sunday: ['Pancakes! The Club runs on pancakes.'],
      rain: ['Rain means the Squonk is out crying somewhere. Poor Squonk.'],
    },
    greet: ['Junior Cryptid Club, Field Agent Wren reporting!', 'Did you see one?! Did you?!', 'Leo says Bigfoot is real. I KNOW Bigfoot is real.'],
    chat: [
      'Our club has two members, a sketchbook, and a secret handshake. Want to learn it? ...It\'s secret.',
      'I drew the Hoop Snake once! It rolled right past me. Mom says it was a bike tire.',
      'When I grow up I\'m going to be a Ranger. Or a Mothman. Whichever has better hours.',
      'Mrs. Vance lets us look at the cases if we don\'t breathe on the glass.',
    ],
    rumor: 'Wren whispers: "Club intel! {C} comes out {time} near {place}. You need {lure}!"',
  },
  {
    id: 'sam', name: 'Leo', title: 'Junior Cryptid Club', kind: 'person',
    body: body('sam', P.RUST, P.CRAN, P.VOID, P.SHADOW, P.FOREST, 'short'),
    look: { outfit: 'npc_kid_amber', hat: 'npc_explorer' },
    where: (c) => kidDay(c, 'sam', 1),
    lines: {
      home: ['This is my room. That\'s my bed. The glowing box under it is... nothing. It\'s nothing.', 'Grandma says you can stay for supper. It\'s soup beans. It\'s always soup beans.'],
      visit: ['We\'re documenting your garden. For science. Wren\'s idea. My notebook.'],
      museum: ['I\'m drawing every case. I\'m on case nine. It\'s going to take till I\'m old.'],
      sunday: ['Grandma lets me have coffee on Sundays. Half a cup. It\'s mostly milk.'],
    },
    greet: ['I\'m the club\'s official photographer. I don\'t have a camera yet.', 'Wren\'s in charge. Technically.', 'Shh! I\'m listening for the Jackalope.'],
    chat: [
      'If we get a gold photo of a Nightcrawler, the club gets famous. Wren says.',
      'My uncle saw the Wampus Cat. It had six legs! He had five drinks.',
      'Dr. Okafor read my letter on the radio once. Best day ever.',
    ],
    rumor: 'Leo flips through a notebook: "Field note: {c}, {time}, at {place}. Likes {lure}."',
  },
  {
    id: 'toby', name: 'Milo', title: "Caleb's Apprentice", kind: 'person',
    body: body('toby', P.LANTERN, P.AMBER, P.RUST, P.CRAN, P.SHADOW, 'short'),
    look: { outfit: 'npc_apprentice', hat: 'none' },
    where: (c) => {
      const s = c.questStage('toby');
      const m = c.minutes;
      if (s === 1) return { map: 'CRANBERRY_BOG_AND_SPRINGS', x: 32, y: 70, dir: 'down' };
      if (!(s === 2 || c.questDone('toby'))) return null;
      if (c.festival && m >= H(18)) return town(44, 32, 'left');
      if (atService(c)) return churchStop('toby', c);
      if (m < H(7)) return asleep('toby');
      if (sundayBreakfast(c)) return diner(3, 8, 'up', 'sunday');
      if (m < H(8)) return homeAm('toby');
      // Mid-morning errand: hauling a crate of hinges over to the museum.
      if (between(m, H(11), H(11, 40)) && !c.wet) return town(36, 23, 'up', 0, 'errand');
      if (m < H(17)) return at('STORE_INT', 15, 6, 'left', 1, 'work');
      if (m < H(19)) return c.wet ? diner(11, 8, 'up') : town(34, 34, 'left', 0, 'bench');
      if (m < H(21)) return diner(11, 8, 'up');
      if (m < H(22)) return homeSit('toby');
      return asleep('toby');
    },
    lines: {
      home: ['It\'s small, but it\'s mine. Well, it\'s Caleb\'s. But he says it\'s mine.', 'You can see the whole street from the little window. I count the lamplights.'],
      errand: ['Hinges for Mrs. Vance\'s new cases! Caleb says if I drop them I\'m sleeping in the bog.', 'Heavy crate. Good for the arms. Caleb says.'],
      bench: ['I whittle out here after work. This one\'s a jackalope. Or a dog. It\'s going great.'],
      sunday: ['Ida\'s pancakes are the size of hubcaps. I can eat four.'],
    },
    greet: ['Thanks again for pulling me out of that bog.', 'Caleb\'s got me sweeping. Again.'],
    chat: [
      'I was chasing a light over the marsh. It kept moving away. Then my boots kept sinking.',
      'Something big and pink swam under me in the shallows. I think it just wanted to look.',
      'Caleb pretends he wasn\'t worried. He was worried.',
    ],
    rumor: 'Milo shudders: "Out in the bog I heard about {c}: {time}, near {place}. Bring {lure}."',
  },
  {
    id: 'buster', name: 'Buster', title: 'Bloodhound', kind: 'dog',
    body: body('buster', P.AMBER, P.RUST, P.AMBER, P.RUST, P.AMBER, 'short'),
    look: { outfit: 'ranger_jacket', hat: 'none' },
    where: (c) => {
      const s = c.questStage('buster');
      if (s === 1) return null; // placed by the quest system at the end of the pawprints
      if (s === 2 || c.questDone('buster')) {
        const b = NPCS_BY_ID.barnaby.where(c);
        if (!b) return town(68, 36, 'left', 2);
        if (b.sleep) return asleep('buster');
        // Ida only lets him in on Sundays; otherwise he waits outside the door.
        if (b.map === 'DINER_INT' && b.tag !== 'sunday') return town(18, 36, 'up', 1, 'waiting');
        if (b.map === 'DINER_INT') return diner(b.x - 1, b.y, 'right', 'sunday');
        if (b.map === 'HOUSE_FINCH') return { ...homeSit('buster'), wander: 2 };
        return { map: b.map, x: b.x + 1, y: b.y, dir: 'left', wander: 2, tag: b.tag };
      }
      return null;
    },
    greet: ['Woof!', 'Buster wags his whole body.', 'Buster sniffs your pockets for venison.'],
    chat: ['Buster rolls over for belly rubs.', 'Buster howls at the rail car.'],
    rumor: 'Buster sniffs the air toward {place}...',
  },
  {
    id: 'ruth', name: 'Esther Haddix', title: "Leo's Grandma", kind: 'person',
    body: body('ruth', P.LANTERN, P.AMBER, P.FOG, P.MOON, P.CRAN, 'bun'),
    look: { outfit: 'npc_housecoat', hat: 'none' },
    where: (c) => {
      const m = c.minutes;
      if (c.festival && m >= H(18)) return town(40, 31, 'left');
      if (atService(c)) return churchStop('ruth', c);
      if (m < H(6, 30)) return asleep('ruth');
      if (sundayBreakfast(c)) return diner(14, 11, 'right', 'sunday');
      if (m < H(9) || (c.wet && m < H(17))) return homeAm('ruth');
      if (m < H(12)) return town(35, 57, 'down', 0, 'porch');
      if (m < H(14)) return homeSit('ruth');
      if (m < H(15, 30)) return town(40, 54, 'down', 2, 'chickens');
      if (m < H(17)) return town(35, 57, 'down', 0, 'porch');
      if ((c.weekday === 'Wed' || c.weekday === 'Fri') && m < H(19)) return diner(14, 11, 'right');
      if (m < H(21)) return homeSit('ruth');
      return asleep('ruth');
    },
    greet: ['Well, hey there, honey.', 'You\'re the Ranger! Samuel\'s told me all about you. All about you.', 'Mind the chickens. They don\'t mind you.'],
    chat: [
      'My Earl went down No. 3 every morning for thirty-one years. I packed his lunch every one of them. Pepperoni roll and an apple.',
      'Those hens lay better when there\'s fog. Don\'t ask me why. Don\'t ask the hens, either.',
      'Samuel thinks I don\'t know about the glowing box under his bed. I know about everything under that bed.',
      'Back in my day we called it "the thing on the ridge" and we didn\'t go up there. Now there\'s a radio show. Times change.',
      'You eat enough? You don\'t look like you eat enough.',
    ],
    rumor: 'Esther leans in: "My Earl saw {c} once, {time}, out by {place}. He swore it came for {lure}."',
    lines: {
      home: ['Sit by the fire, honey. Soup beans are on.', 'That quilt\'s older than me. Don\'t tell it I said so.'],
      porch: ['Best seat in Pine Hollow is a porch rocker and a cup of coffee.', 'I count the trucks go by. Used to be forty a day. Now I count chickens.'],
      chickens: ['Come on, girls! Come on! ...They\'re ignoring me. They know I\'ll feed them anyway.', 'That one\'s Pip. She lays the little ones. She tries her best.'],
      sunday: ['Sunday breakfast. Samuel gets half a coffee and acts like he\'s forty.'],
    },
  },
  {
    id: 'liesl', name: 'Omi Liesl Meissgeier', title: 'Baker', kind: 'person',
    body: body('liesl', P.LANTERN, P.AMBER, P.FOG, P.MOON, P.TWILIGHT, 'bun'),
    look: { outfit: 'npc_dirndl', hat: 'npc_kerchief' },
    where: (c) => {
      const m = c.minutes;
      if (c.festival && m >= H(18)) return FEST.liesl;
      if (atService(c)) return churchStop('liesl', c);
      if (m < H(5)) return asleep('liesl');
      if (sundayBreakfast(c)) return diner(13, 9, 'right', 'sunday');
      if (m < H(9) || (c.weekday === 'Sun' && m < H(12))) return homeAm('liesl');
      if (bakeryStall(c)) return town(42, 31, 'down', 0, 'bakery');
      // Weekday mornings she brings the bread round to Ida's.
      if (m < H(11) && c.weekday !== 'Sat' && c.weekday !== 'Sun') return diner(11, 8, 'up', 'bakery');
      if (m < H(14)) return homeSit('liesl');
      if (m < H(16) && !c.wet) return town(57, 55, 'down', 1, 'garden');
      if (m < H(19)) return { ...homeAm('liesl'), tag: 'baking' };
      if (m < H(20, 30)) return homeSit('liesl');
      return asleep('liesl');
    },
    greet: ['Ah, the Ranger! You have eaten? No? Here.', 'Guten Morgen! Or afternoon. In a bakery it is always morning.', 'Come, Schatz, try this. Tell me it needs more anise. It does not.'],
    chat: [
      'My grandmother brought her sourdough over on the ship in 1891, in a crock in her lap. It is still alive. I feed it every morning. It is the oldest one in the family.',
      'Fasnacht is the last night before Lent: you fry everything in the house so nothing tempts you for forty days. We burn Old Man Winter in the park. Matthias carves the masks. It is a very good night.',
      'Belsnickel comes the night before the Christmas candles. Opa wears the furs. He has worn them for fifty years. The children still cry. He is very proud.',
      'We came up from Pennsylvania in 1962, when No. 3 was hiring. Walter wanted mountains. He got them. I got a town that had never had a proper pretzel.',
      'After the collapse, Walter could not sit under a roof for a year without the window open. So he went up instead. Up the ridge, up the old grade, up anything. Like he did as a boy in the Alps. He has been going up ever since.',
      'On the old houses in Pennsylvania they paint stars on the barns. Some say for luck. My mother said they were to keep the Snallygaster away. She was a practical woman.',
      'Springerle must dry overnight before you bake them, or the picture puffs away. Patience is the whole recipe. Also anise.',
    ],
    rumor: 'Omi Liesl lowers her voice over the dough: "My mother saw {c} once, {time}, by {place}. She left out {lure} and it went away happy. That is how you do it."',
    lines: {
      home: ['Sit, sit. There is always coffee and there is always cake. That is the rule of this house.', 'Opa is up the mountain again. He will come home smelling of mint and complaining about his knees.'],
      bakery: ['Fresh this morning! The stollen is for Christmas but I make it all year. Who is going to stop me?', 'Springerle, lebkuchen, a loaf for your table. Look, look.'],
      garden: ['My cabbages. In the fall they become sauerkraut, and in January they become good luck.', 'Dill, savory, caraway. A German garden is mostly things to put on cabbage.'],
      baking: ['Dough for tomorrow. Shh. It is resting. Like me, it needs its nap.'],
      sunday: ['Ida\'s pancakes on Sunday. I don\'t bake on Sunday. I eat.'],
      rain: ['Rain is good bread weather. The dough likes the damp. So do my knees, not.'],
    },
  },
  {
    id: 'matthias', name: 'Matthias Meissgeier', title: 'Woodcarver', kind: 'person',
    body: body('matthias', P.LANTERN, P.AMBER, P.AMBER, P.RUST, P.SHADOW, 'short'),
    look: { outfit: 'npc_carver', hat: 'none' },
    where: (c) => {
      const m = c.minutes;
      if (c.festival && m >= H(18)) return FEST.matthias;
      if (atService(c)) return churchStop('matthias', c);
      if (m < H(7)) return asleep('matthias');
      if (sundayBreakfast(c)) return diner(11, 9, 'up', 'sunday');
      if (m < H(8)) return homeAm('matthias');
      if (m < H(12)) return c.wet ? { ...homeAm('matthias'), tag: 'carving' } : town(61, 55, 'left', 0, 'carving');
      if (m < H(13)) return diner(9, 9, 'up', 'lunch');
      // Tuesdays and Thursdays he helps Caleb at the forge (handles, stocks, the odd hinge).
      if ((c.weekday === 'Tue' || c.weekday === 'Thu') && m < H(17)) return at('STORE_INT', 14, 7, 'up', 0, 'forge');
      if (m < H(17)) return c.wet ? { ...homeAm('matthias'), tag: 'carving' } : town(61, 55, 'left', 0, 'carving');
      if (c.weekday === 'Fri' && m < H(21)) return diner(9, 9, 'up');
      if (m < H(22, 30)) return homeSit('matthias');
      return asleep('matthias');
    },
    greet: ['Hey.', 'Careful, there are shavings everywhere. There are always shavings everywhere.', 'Oh, hey, Ranger. Hold this. ...Thanks. You can let go now.'],
    chat: [
      'Linden wood for masks. It\'s soft, it doesn\'t split, and it smells like honey when you cut it. In the old country they call it the carver\'s tree.',
      'Harlan Vance taught me to carve, when I was twelve and nobody could get a word out of me. He just handed me a knife and a block and sat there whittling till I started too.',
      'Every Fasnacht mask is a little bit of a lie and a little bit of the truth. You put on the goat, you get to be the goat for a night. Everybody needs that.',
      'Omi says I\'m the last one in the family who\'ll keep the masks going. No pressure. None. Ha.',
      'I\'m carving a little one of every cryptid you log. Thirty-something now. Don\'t tell Nora or she\'ll want them for the museum.',
      'Caleb says my hinges are "artistic." That is not a compliment, from Caleb.',
    ],
    rumor: 'Matthias turns a half-carved figure in his hands: "Carving {c} right now. Harlan said they turn up {time} near {place}. Something about {lure}."',
    lines: {
      carving: ['Mind the chips. This one\'s an owl. Or it will be, once I find it in there.', 'You don\'t make the face. You find it. The wood knows.'],
      forge: ['Caleb\'s teaching me to forge my own chisels. I\'m teaching him that a hinge can have a curl on the end. We\'re both losing.'],
      lunch: ['Lunch. The only hour Omi doesn\'t feed me, so I come here and Ida feeds me.'],
      home: ['Pull up a stool. Just not that one, it\'s still drying.'],
      sunday: ['Sunday breakfast. I\'m carving a sugar spoon for Ida. Don\'t tell her.'],
    },
  },
  {
    id: 'walter', name: 'Opa Walter Meissgeier', title: 'Herbalist & Hiker', kind: 'person',
    body: body('walter', P.LANTERN, P.AMBER, P.FOG, P.MOON, P.SHADOW, 'beard'),
    look: { outfit: 'npc_loden', hat: 'npc_alpine' },
    where: (c) => {
      const m = c.minutes;
      // Rail Pass: whenever you're up the mountain, so is he: at his forager's hut on the plateau by day (he sleeps on its cot).
      if (c.flag('rail_at_barrens')) return m >= H(6, 30) && m < H(20) ? at('BARRENS_PLATEAU', 17, 55, 'left', 1, 'hut') : null;
      if (c.festival && m >= H(18)) return FEST.walter;
      if (atService(c)) return churchStop('walter', c);
      if (m < H(5, 30)) return asleep('walter');
      if (sundayBreakfast(c)) return diner(14, 9, 'right', 'sunday');
      if (m < H(6, 30)) return homeAm('walter');
      // Picking days: up the old grade to the High Bald on Radio Ridge, back down by mid-afternoon.
      if (herbDay(c) && m < H(15, 30) && !burned(c)) return at('RADIO_RIDGE_AND_CROSSROADS', 31, 17, 'down', 3, 'herbs');
      if (m < H(9)) return homeAm('walter');
      if (m < H(12) && !c.wet) return town(58, 55, 'down', 0, 'drying');
      // Noon at the station with Artie, arguing about railroads.
      if (m < H(14) && !c.wet && c.weekday !== 'Sun') return town(65, 36, 'right', 0, 'station');
      if (m < H(17)) return c.wet ? homeSit('walter') : town(58, 55, 'down', 0, 'drying');
      if (m < H(19)) return diner(13, 8, 'right');
      if (m < H(21)) return homeSit('walter');
      return asleep('walter');
    },
    greet: ['Gruss Gott! A good day for walking up.', 'Ah! The young Ranger. Sit with an old man a minute.', 'You smell that? Mountain mint. I have been up the ridge since dawn. My knees are furious.'],
    chat: [
      'I am from the Allgaeu, in the Alps. Cows with bells, a church on every hill, and mountains you climb all summer for the gentian and the arnica. After the war my father died, and I came over in \'48. Fourteen years in Pennsylvania, in the mills, and I met Liesl. Then in 1962 Great-Uncle Josef\'s old place up here came to us, and No. 3 was hiring. When I saw these mountains I thought: here, I can breathe.',
      'I worked No. 3 sixteen years. March of \'78, Danny Vance traded me his place at the face because my knee was bad. When the roof came in I was by the portal. Earl Haddix carried me out. Nobody could get to Danny.',
      'I hung my check on the lamp-house board that morning, and I never took it back. That man stayed down there. This one goes up the mountains instead.',
      'Harlan never once said a hard word to me. Not once, in all those years. He taught my grandson to carve instead. That is the kind of man he is.',
      'Up on the bald the herbs grow small and strong, like the people. Mountain mint, bee balm, Turk\'s-cap lily. You have to climb for anything worth having.',
      'Ginseng. "Sang," Esther calls it. You only dig a plant with three prongs or more, and you plant its red berries right there in the hole. Leave the mountain richer than you found it.',
      'The old line goes on past the bald, you know. The Spruce Knob branch. Shay engines climbed up into the red spruce where it is cold even in July. The best herbs on God\'s earth are up there. If Artie ever fixes that railroad, I am on the first car.',
      'In my village the Belsnickel came in furs with a switch and a sack. Good children got nuts and apples. The bad ones got a look. I have perfected the look.',
    ],
    rumor: 'Opa Walter taps his pipe out: "Up on the ridge, {time}, I saw {c}. By {place}. It wanted {lure}, I think. Or my lunch."',
    lines: {
      herbs: ['Pick only one in five. That is the rule. The mountain keeps four, you take one, and next year there are more.', 'Bee balm! The hummingbirds and I are fighting over this patch. They are winning.', 'You climbed all the way up here? Good legs. Here, chew this. Mountain mint. Now you can climb back down.'],
      hut: ['Up here I am twenty years younger. My knees do not agree.', 'Gentian for the stomach, edelweiss for the heart. That second one, my mother said. I have no evidence.', 'Listen. No cars, no radio, no mine. Only the wind and the brook. Josef wrote: the quiet up here has a sound. He was right.', 'When you go down, say hello to Liesl. Tell her I am eating. Tell her I am wearing the scarf.'],
      drying: ['Hang them upside down, in the shade, never the sun. The sun steals the oil.', 'Smell. ...Ja. That is what July smells like, in February.'],
      station: ['Artie says the Shay engines were ugly. I say they were beautiful. We have been having this fight since 1963.', 'If the old line ever runs to the high country again, Artie drives and I pick. We have it all planned. We have had it planned for thirty years.'],
      home: ['Liesl\'s chair is the comfortable one. Mine is the one with the view. A good marriage is knowing which chair.'],
      sunday: ['Sunday. No picking, no carving, no baking. Only eating. God made the Sabbath for Ida\'s gravy.'],
      rain: ['No picking today. The herbs drink, the old man rests.'],
    },
  },
  {
    id: 'garrett', name: 'Reverend D. Garrett', title: 'Circuit Preacher', kind: 'person',
    body: { ...body('garrett', P.LANTERN, P.AMBER, P.FOG, P.MOON, P.VOID, 'longbeard'), build: 'b' },
    look: { outfit: 'npc_preacher', hat: 'npc_widebrim' },
    where: (c) => {
      const m = c.minutes;
      // The Elk circuit: Pine Hollow on Sundays, and the rest of the week belongs to other hollers.
      if (c.weekday !== 'Sun') return null;
      if (m < H(8, 15)) return null;
      // Rain calls it off: no service, dinner at the Whistle-Stop, and back on the road.
      if (c.wet && !c.flag('proj_chapel')) return m < H(14) ? diner(6, 8, 'right', 'sunday') : null;
      const indoors = churchVenue(c).where === 'chapel';
      if (m < H(10, 55)) return indoors ? at('CHAPEL_INT', 7, 4, 'down', 0, 'arrive') : town(27, 21, 'down', 0, 'arrive');
      if (m < H(12, 40)) return indoors ? at('CHAPEL_INT', 7, 4, 'down', 0, 'service') : town(27, 21, 'down', 0, 'service');
      if (m < H(14)) return diner(6, 8, 'right', 'sunday');
      return null;
    },
    lines: {
      arrive: ['I am early. I am always early. The Lord and I have an understanding about it.', 'Mind the chairs. Two of them are buckets and one of them is not a chair at all.'],
      service: ['Sit anywhere that isn\'t a headstone. The back row is for backsliders, and it is plenty full.', 'We are short a hymnbook. You will have to sing from memory, and the good Lord will have to cope.'],
      sunday: ['Ida\'s biscuits are the closest thing to a sacrament in this county. I have looked into it.', 'I take dinner here after the service. It is the only hour of the week I am not on the road, and I intend to spend it eating.'],
      rain: ['No service in the rain. The hymnals are older than I am, and I am not carrying them back to the Ford wet.', 'Rain is good for the hay and hard on the righteous. Sit, and tell me what you have been finding in the woods.'],
    },
    greet: ['Ranger. Come and sit. The grass is dry enough.', 'Ah. The one who talks to the creatures. I have been wanting to meet you.', 'No collection plate. I know what a ranger makes.'],
    chat: [
      'Methodist Episcopal, on the Elk circuit. Four counties, one horse, and a Ford that hates hills. Pine Hollow has had no settled preacher since \'75, so the circuit sends me when it can.',
      'I was at Danny Vance\'s funeral. There was no body. His brother read the Twenty-Third Psalm and then walked out into the rain and kept walking. I have prayed for that man every Sunday since.',
      'The stone in that yard says THE ONES WHO WERE NEVER BROUGHT UP. Twelve names on it, the last in a newer bronze strip beneath. I read all twelve every time I come. It takes a while. It ought to.',
      'Folks ask whether I believe in their Mothman. I tell them I believe in their grief, and I have seen stranger things than that comfort a person.',
      'That bell up there has not rung since the mine closed. When they put a roof on the chapel I will ring it myself. I was a blacksmith\'s son before I was a preacher. I have the arms for it.',
      'Suspenders are a theology, Ranger. A man needs something holding him up that he can see.',
    ],
    rumor: 'Reverend Garrett folds his hands: "I buried a man who swore he saw {c} {time}, out by {place}. He was not a liar. His people left {lure} out, and it never came to the house."',
  },
  {
    id: 'inspector', name: 'Lloyd Pruitt', title: 'County Inspector', kind: 'person',
    body: body('inspector', P.LANTERN, P.AMBER, P.SHADOW, P.VOID, P.SHADOW, 'short'),
    look: { outfit: 'npc_county', hat: 'npc_county_cap' },
    where: (c) => {
      const m = c.minutes;
      // He comes back up once more, on his own time, to see something real.
      const back = c.mark('pruitt2');
      if (back && c.day === back) return between(m, H(9), H(18)) ? town(65, 35, 'right', 0, 'station') : null;
      // Act II: the day he walks the Town Square to see the town working (his letter names it).
      const walk = c.mark('walk');
      if (walk && c.day === walk) return between(m, H(9), H(17)) ? town(36, 30, 'down', 1, 'walk') : null;
      if (c.flag('funded')) return null;
      // He comes back to see the festival for himself.
      if (c.flag('inspector_done')) return c.festival && m >= H(18) ? town(45, 31, 'left', 0, 'festival') : null;
      const arrives = c.mailDay('barney12');
      if (!arrives || c.day < arrives) return null;
      return between(m, H(9), H(17)) ? town(65, 35, 'right', 0, 'station') : null;
    },
    lines: {
      walk: ['I said the Square at ten, and I meant it. Show me a town on an ordinary day.', 'Not a show, ranger. I can smell a show from the county road.'],
    },
    greet: ['Pruitt. County.', 'Don\'t mind me. Just counting things.'],
    chat: ['Every town I visit tells me it\'s special. Most of them are right. That\'s the hard part of this job.'],
    rumor: 'Pruitt flips a page: "Somebody filed a report about {c}, {time}, out by {place}. Says it likes {lure}. I don\'t file those."',
  },
  {
    id: 'vance', name: 'Ranger Harlan Vance', title: 'Former Fire-Watch Ranger', kind: 'person',
    body: body('vance', P.LANTERN, P.AMBER, P.MIST, P.TWILIGHT, P.TWILIGHT, 'beard'),
    look: { outfit: 'ranger_jacket', hat: 'ranger_cap' },
    where: (c) => {
      if (!c.campaignDone) return null;
      const m = c.minutes;
      // A season back up at the warden cabin, earning it (down on Sundays).
      // The Hollow Choir's dawn: he waits at the warden cabin, humming, until someone brings a light.
      if (c.flag('elias_hum') && !c.flag('elias_choir')) return at('RADIO_RIDGE_AND_CROSSROADS', 20, 10, 'left', m >= H(7) && m < H(21) ? 2 : 0, 'hum');
      const ridge = c.mark('elias_ridge');
      if (ridge !== undefined && c.day - ridge < 28 && c.weekday !== 'Sun') return at('RADIO_RIDGE_AND_CROSSROADS', 20, 10, 'left', m >= H(7) && m < H(21) ? 2 : 0, 'ridge');
      if (c.festival && m >= H(18)) return town(38, 31, 'down');
      if (atService(c)) return churchStop('vance', c);
      if (m < H(7)) return asleep('vance');
      if (sundayBreakfast(c)) return diner(14, 9, 'right', 'sunday');
      if (m < H(8)) return homeAm('vance');
      if (sundayPorch(c)) return town(13, 48, 'right', 0, 'porch');
      if (m < H(17)) return at('MUSEUM_INT', 9, 16, 'right', 1, 'work');
      if (m < H(20)) return diner(13, 9, 'right');
      // Thursday evenings he walks up to the warden cabin to leave the white one its supper.
      if (c.weekday === 'Thu' && !c.wet && m < H(23)) return at('RADIO_RIDGE_AND_CROSSROADS', 20, 10, 'left', 1, 'ridge');
      if (m < H(22)) return homeSit('vance');
      return asleep('vance');
    },
    lines: {
      home: ['Nora kept my room exactly as I left it. Down to the dust, I think.', 'Percival still doesn\'t trust me. Three years is a long time to a cat.'],
      porch: ['Sunday evenings on the porch. Artie brings the coffee. Nora brings the arguments.', 'Danny used to sit right where you\'re standing. He\'d have liked you.'],
      hum: ['I can hear them down there, every night at eleven. Nora sings flat. She always did.', 'Not yet, ranger. Not without a light to carry. I came up here empty-handed once already.'],
      ridge: ['Thursdays I bring the white one its supper. It still won\'t let me close. That\'s fair. It lets YOU close, I hear.'],
      sunday: ['Ida gave me the biggest stack of pancakes she\'s ever made, then told me she\'d kill me if I ever left again.'],
    },
    greet: ['Ranger. You kept the garden. Good.', 'Thirty-four years on the railroad and three in a warden cabin. I\'m still learning how to come home.', 'Nora won\'t let me out of her sight. Can\'t blame her.'],
    chat: [
      'I put a living thing in irons to win an argument with a ledger. You found the other way. Don\'t ever let anyone tell you it was the slow way.',
      'Danny went down No. 3 the morning of the cave-in and I was out walking track. I\'ve been out walking ever since, one way or another.',
      'The Wardens don\'t forget. But they let you try again, if you come with bait instead of iron. Most folks don\'t.',
      'I owe Amara a dozen interviews. I\'ve done two. She records everything. Even my snoring.',
      'The mine hums louder now. Caleb hears it too. Keep your lantern lit.',
      'My journal? Keep it. You\'ve earned the pages more than I have.',
    ],
    rumor: 'Harlan taps his old trackman\'s watch: "From the warden cabin I watched {c}, {time}, near {place}. It always came for {lure}."',
  },
  /* ---------------- Visitors the story brings ---------------- */
  {
    id: 'carver', name: 'Del Carver', title: 'TV Producer, "Mountain State Monsters"', kind: 'person',
    body: body('carver', P.LANTERN, P.AMBER, P.AMBER, P.RUST, P.SHADOW, 'short'),
    look: { outfit: 'sunday_suit', hat: 'none' },
    where: (c) => {
      const a = c.mark('carver');
      if (c.flag('carver_film') && c.festival && c.minutes >= H(18)) return town(41, 31, 'down', 1, 'festival');
      if (!a || c.day < a || c.day > a + 3 || c.flag('carver_gone')) return null;
      return between(c.minutes, H(9), H(17)) ? town(64, 34, 'right', 1, 'station') : null;
    },
    greet: ['Carver. "Mountain State Monsters." You\'ve seen it. Everybody\'s seen it.', 'Great light up here. Terrible signal. Great light.'],
    chat: ['Nine seasons. Never once got a monster on camera. Got a lot of men in suits on camera.', 'My viewers want one thing: proof. And a little blood, if I\'m honest.'],
    rumor: 'Carver checks a notepad: "Locals swear {c} comes out {time}, near {place}. Something about {lure}. Doesn\'t matter. Fog machine does the rest."',
  },
  {
    id: 'voss', name: 'Mr. Victor Voss', title: 'Private Collector', kind: 'person',
    body: body('voss', P.FOG, P.MIST, P.FOG, P.MIST, P.VOID, 'short'),
    look: { outfit: 'npc_collector', hat: 'npc_bowler' },
    where: (c) => {
      const a = c.mark('voss'), b = c.mark('voss_a2');
      const first = !!a && c.day >= a && c.day <= a + 3 && !c.flag('voss_gone');
      // Act II: he comes for your field notes while the county reviews the town.
      const second = !!b && c.day >= b && c.day <= b + 3 && !c.flag('voss2_gone');
      if (!first && !second) return null;
      return between(c.minutes, H(10), H(16)) ? town(67, 35, 'left', 0, 'station') : null;
    },
    greet: ['Voss. I collect the singular.', 'Such a quiet town. One could hear a coin drop.'],
    chat: ['There are perhaps four people alive who own a photograph of a true variant. I would like to be the fifth. Or the only.', 'I do not hunt. I acquire. The distinction matters to me.'],
    rumor: 'Voss smooths his gloves: "My sources place {c} {time} near {place}. It favours {lure}. Rarer ones even more so."',
  },
  {
    id: 'rowan', name: 'Reid Ash', title: 'The New Ranger', kind: 'person',
    body: body('rowan', P.AMBER, P.RUST, P.VOID, P.SHADOW, P.TWILIGHT, 'ponytail'),
    look: { outfit: 'ranger_jacket', hat: 'npc_explorer' },
    where: (c) => {
      const a = c.mark('rowan');
      if (!a || c.day < a || c.flag('rowan_gone')) return null;
      const m = c.minutes;
      if (c.flag('rowan_mentor') || c.flag('rowan_rival')) {
        if (m < H(8) || m >= H(21)) return null;
        if (c.weekday === 'Sat' && m < H(11)) return diner(10, 9, 'left', 'diner');
        return m < H(17) ? at('PINE_TRAIL_AND_ORCHARD', 40, 44, 'down', 4, 'field') : town(40, 40, 'down', 2, 'evening');
      }
      return c.day <= a + 6 && between(m, H(9), H(17)) ? town(64, 36, 'up', 1, 'station') : null;
    },
    greet: ['Hi! Reid. I answered the same ad you did, I think. Overnight fire-watch, no questions asked?', 'You\'re the ranger. THE ranger. Can I ask you about a hundred things?'],
    chat: ['I\'ve got a camp up past the orchard. It leaks. I like it.', 'Artie drove me up. He asked why I came. I told him. He didn\'t say anything for a whole mile.'],
    lines: {
      field: ['Out surveying. I\'ve got prints by the creek, I think they\'re Jackalope. Or a very determined rabbit.', 'Did you know the Hoop Snake actually rolls? I didn\'t believe it either.'],
      diner: ['Saturday pancakes. Ida says I\'m too skinny. She says it to everybody.'],
      evening: ['Long day. Good day. Is it always like this here?'],
    },
    rumor: 'Reid flips a battered notebook open: "I saw {c}! Well, prints. {time}, out by {place}. It went for {lure}."',
  },
  {
    id: 'maeve', name: 'Capt. Maeve Callahan', title: 'Keeper, Tidewater Point Light', kind: 'person',
    body: body('maeve', P.LANTERN, P.AMBER, P.FOG, P.MIST, P.TWILIGHT, 'bun'),
    look: { outfit: 'fisherman_sweater', hat: 'npc_captain' },
    // Rail Pass Stop 2: only ever at Tidewater, and only while you're there.
    where: (c) => {
      if (!c.flag('rail_at_tidewater')) return null;
      const m = c.minutes;
      if (between(m, H(8), H(20))) return at('TIDEWATER_LIGHT', 5, 10, 'down', 1, 'light');
      if (between(m, H(6, 30), H(8)) || between(m, H(20), H(21, 30))) return at('TIDEWATER_VILLAGE', 27, 31, 'down', 1, 'dock');
      return null;
    },
    greet: ['Maeve Callahan. Mind the doorsill, it\'s older than the Union.', 'Coffee\'s on. It\'s always on.', 'Fog\'s lifting. Or it isn\'t. The bay doesn\'t tell you ahead.'],
    chat: [
      'Thirty years tonging, twenty on the light. The light was easier. It doesn\'t talk back and it doesn\'t drink.',
      'Low water\'s when the bay tells you its business. High water\'s when it keeps it. Read the table, ranger.',
      'My grandda came from Donegal by way of a coal boat. Never learned to swim. Said a man who can swim just drowns slower.',
      'The C&O built this whole shore. Piers, the town, half the families. Then the coal stopped coming down the line and the town went quiet. Like yours, I hear.',
      'Every tonger on this bay has a story about something in the fog. Half are lies. I\'ve never worked out which half.',
    ],
    rumor: 'Maeve squints at the water: "The tongers say {c} was out {time}, off {place}. Partial to {lure}. Tongers say a lot."',
    lines: {
      light: ['Mind the log books; they\'re older than both of us put together.', 'The lens upstairs is a fourth-order Fresnel, 1872. She\'s turned every night since but six.'],
      dock: ['Tide\'s making. Hear it in the pilings?', 'Morning\'s the best of it, before the boats go out.'],
    },
  },
  {
    id: 'ada', name: 'Ada Redfern', title: 'Cinderbank Depot Agent & Archivist', kind: 'person',
    body: body('ada', P.LANTERN, P.AMBER, P.RUST, P.CRAN, P.SHADOW, 'bun'),
    look: { outfit: 'npc_county', hat: 'npc_conductor_cap' },
    // Rail Pass Stop 3: only ever at Cinderbank, and only while you're there.
    where: (c) => (c.flag('rail_at_ghost') ? at('GHOST_DEPOT', 5, 5, 'down', 0, 'agent') : null),
    greet: ['Ada Redfern. Depot agent, and keeper of the ledger. Mind the stove, it\'s hot.', 'You\'re the ranger from Pine Holler. Barney\'s wires are always shorter than his stories.', 'The kettle\'s on. Sit a minute; the day isn\'t going anywhere and neither am I.'],
    chat: [
      'I keep every train, every storm and every creature in that ledger. If I didn\'t write it down, it might as well have been a dream.',
      'The company left in \'58. Took the paymaster\'s safe and the office ledgers. Left the people, the houses and the coal dust. I was twenty-two and had just got the depot keys.',
      'Cinderbank was never a big town. The railroad had a grander depot than we had people. That was the C&O for you.',
      'Some of the stories in the gorge came from these hills. Some came over the water with miners from Cornwall and settlers from the old country. I write down which is which, when I can tell.',
      'The Hidebehind is a lumber-camp joke that wandered into a coal gorge. I know it. I wrote it in the margin. The gorge doesn\'t seem to care where a story came from.',
      'The lamp at the sealed drift is lit every dusk. I don\'t do it. I leave the oil out, and somebody takes it.',
      'The company store still opens its counter. I buy what the gorge grows because it\'s honest trade, and because it gives me a reason to keep the shelves dusted.',
      'If you find the tipple and climb to the overlook, come back and tell me. I\'ll stamp your pass. I like a visitor who walks the whole of a place.',
    ],
    rumor: 'Ada checks her ledger: "The old stories say {c} comes {time}, near {place}. Likes {lure}. I\'ve written down stranger things that turned out true."',
    lines: {
      agent: ['The waiting room is warm. There\'s tea in the pot and a cot by the stove that\'s yours while you\'re here.', 'The company store across the lane buys what the gorge gives you. Ring the counter bell; I\'ll hear it from here.', 'The gorge trail is the lane north. Tipple, sealed drift, overlook. Don\'t try to cross the river anywhere but the old trestle.'],
    },
  },
  {
    id: 'marsh', name: 'Tessa Marsh', title: 'Allegheny Wireless', kind: 'person',
    body: body('marsh', P.LANTERN, P.AMBER, P.RUST, P.CRAN, P.SHADOW, 'bun'),
    look: { outfit: 'npc_wireless', hat: 'none' },
    where: (c) => {
      const a = c.mark('marsh');
      if (!a || c.day < a || c.flag('tower_decided')) return null;
      return between(c.minutes, H(9), H(17)) ? town(37, 35, 'down', 1, 'square') : null;
    },
    greet: ['Tessa Marsh, Allegheny Wireless. Have you got a minute? Everyone up here has a minute.', 'Imagine calling your mother from the diner. Just imagine it.'],
    chat: ['One tower. Ninety feet. Your kids could do their homework online. Your diner could take cards.', 'I grew up two hollers over. No signal, no jobs. I\'m not the villain here, ranger.'],
    rumor: 'Tessa scrolls a dead phone out of habit: "Someone at the store said {c} comes {time} near {place}. Likes {lure}. I\'ll take their word."',
  },
  {
    id: 'ezri', name: 'Old Ezri Vance-Kerr', title: 'Traveling Apothecary', kind: 'person',
    body: body('ezri', P.LANTERN, P.AMBER, P.MOON, P.FOG, P.SHADOW, 'long'),
    look: { outfit: 'npc_ezri', hat: 'none' },
    where: (c) => ((c.festival || c.foggyNight) && c.minutes >= H(18) ? { map: 'PINE_HOLLOW_TOWN', x: 33, y: 33, dir: 'down' } : arrivesForFestival(c) ? { map: 'PINE_HOLLOW_TOWN', x: 67, y: 38, dir: 'left', tag: 'arrive' } : c.foggyWeekend ? { map: 'PINE_HOLLOW_TOWN', x: 67, y: 38, dir: 'left' } : null),
    lines: { arrive: ['Off the afternoon freight, Ranger. A festival, I hear? My cousin Nora wrote me three times. The fog\'s been following me up the valley all week. I believe it wants to come.', 'I have vials for the fire and a pocketful of lunar dew. Don\'t ask what it does. Come after dark.'] },
    greet: ['Mist and moonlight, Ranger. I have just the thing.', 'My cousin Nora keeps the dead things. I keep the living secrets.'],
    chat: ['Lunar Dew draws the elder spirits. A drop on the tongue of the night.', 'The wisps flee from lies. Bring them oil that does not lie.'],
    rumor: 'Ezri stirs a vial: "{C} walks {time} near {place}. It drinks of {lure}."',
  },
  {
    id: 'pike', name: 'Professor Everett Pike', title: 'Anomaly Machinist', kind: 'person',
    body: body('pike', P.LANTERN, P.AMBER, P.MIST, P.TWILIGHT, P.SHADOW, 'short'),
    look: { outfit: 'npc_pike', hat: 'npc_pike_goggles' },
    where: (c) => ((c.festival || c.foggyNight) && c.minutes >= H(18) ? { map: 'PINE_HOLLOW_TOWN', x: 43, y: 33, dir: 'down' } : arrivesForFestival(c) ? { map: 'PINE_HOLLOW_TOWN', x: 67, y: 41, dir: 'left', tag: 'arrive' } : c.foggyWeekend ? { map: 'PINE_HOLLOW_TOWN', x: 67, y: 41, dir: 'left' } : null),
    lines: { arrive: ['Professor Everett Pike, early, as ever. I have a crate of Static Feathers. Not for sale. Possibly for sale. What is a festival without one modest electrical incident?', 'Do not stand near the pylon. Do stand near the pylon after dark. It is much better after dark.'] },
    greet: ['Ah! A field operative! Have you any Static Feathers? No? Pity.', 'Fog is excellent for conductivity. Also for business.'],
    chat: ['My Tesla Pylon is perfectly safe. Mostly safe. Stand back.', 'The Chronos Shutter freezes a fraction of a second. Long enough.'],
    rumor: 'Pike adjusts his goggles: "Electromagnetic spikes: {c}, {time}, at {place}. Attracted to {lure}."',
  },
];

/* ---------------- The season, the hour and the weather ---------------- */

/**
 * More hellos, mixed into each person's greetings by the season ('spring'..'winter'), the hour
 * ('morning' before 10, 'evening' 6-9 PM, 'night' after 9) and fog or snow on the window. 'rain' and
 * 'storm' replace the greeting outright, as 'rain' always has. Merged into `lines` below.
 */
const MORE_LINES: Partial<Record<NpcId, Partial<Record<string, string[]>>>> = {
  agnes: {
    spring: ['Mud on the marble again. It\'s spring. I\'ve made my peace with it.', 'The dogwoods are out on Hollow Lane. I count them. Seventeen this year.'],
    summer: ['It\'s cooler in here than anywhere in town. Stay as long as you like, dear.', 'Summer visitors ask if the Mothman case is real. I say: read the placard.'],
    fall: ['[happy] Fall! The leaves match the binding on the 1889 ledger. I notice these things.', 'Apple butter season. Ida brings me a jar and pretends she doesn\'t.'],
    winter: ['Woodsmoke and old paper. Winter suits a museum.', 'Mind the ice on the steps, dear. I salt them, but the steps are stubborn.'],
    morning: ['Good morning. I\'m on my second cup and my first accession.', 'Early, dear? Good. History keeps early hours.'],
    evening: ['Evening, dear. I\'m just going over the day\'s donations in my head.', 'Supper at the diner. Ida saves me the corner table. I pretend not to know.'],
    night: ['[stern] It\'s late, dear. Even the specimens are asleep.'],
    fog: ['Fog like this, Grandmother said the hollow was dreaming. I believe her more every year.'],
    snow: ['Snow! The whole town goes quiet, like a reading room.'],
    storm: ['[stern] Stay in, dear. Harlan went up the ridge on a night like this.'],
  },
  barnaby: {
    spring: ['Spring! The peepers by the station sound like a whole train of whistles.', 'Ramps on the bank by the water tower. I don\'t tell Esther where. She knows anyway.'],
    summer: ['Heat off the rails makes the line wobble. Like it\'s fixing to go somewhere.', 'Summer evenings I sit out till the lightning bugs come up. Buster snaps at them.'],
    fall: ['Best light of the year, on this platform. Gold all afternoon.', 'Leaves on the rails. In my day we\'d sand the line for that. Slick as soap.'],
    winter: ['Snow on the rails. Prettiest the line ever looks.', 'Cold one. The stove in the ticket booth still draws. I tested it.'],
    morning: ['Mornin\'. First coffee on the platform, like I\'ve done since \'38.', 'Morning, Ranger. Buster\'s already had his walk. I\'ve had half of mine.'],
    evening: ['Evening. The signal lamp\'s the last thing I check before supper.', 'Supper at Ida\'s. Buster waits by her back door. She slips him the bacon ends.'],
    night: ['Can\'t sleep? Me either. I listen for whistles that don\'t come.'],
    fog: ['Fog this thick, the old engineers rang the bell every hundred yards.'],
    snow: ['[happy] Snow! Buster eats it like it\'s a treat. Every year he\'s surprised.'],
  },
  mabel: {
    spring: ['[happy] Ramps on the menu! Don\'t stand too close to the kitchen.', 'Spring cleaning day. I washed every window and the sun came out to look.'],
    summer: ['Sweet tea\'s in the cooler, hon. Pour your own. My feet are done.', 'Too hot for the griddle. I\'m running it anyway. Pepperoni rolls wait for nobody.'],
    fall: ['Buckwheat cakes are back on the board! Fall is my favorite.', 'Apple pie, apple butter, apple stack cake. You can tell what week it is.'],
    winter: ['Soup beans and cornbread, hon. That\'s the whole winter menu and nobody complains.', 'Shut that door, the cold\'s getting in! Sit by the coffee urn.'],
    morning: ['[happy] Morning, hon! Coffee\'s fresh, eggs are on. Sit anywhere.', 'The six-thirty crowd\'s just Artie, Caleb and the radio. You\'re early company.', 'Biscuits in five. You can wait or you can watch.'],
    evening: ['Supper rush. Grab a stool and holler if I forget you.', 'Evening, hon. Pie\'s half-price after seven. Don\'t tell Nora, she\'ll come in at six fifty-nine.'],
    night: ['We\'re about to close up, hon. I\'ll wrap you a roll for the road.'],
    fog: ['Foggy morning. Folks come in quiet, like it\'s church.'],
    snow: ['Snow day! Everyone in town comes here. Nobody wants to shovel.'],
    storm: ['If the power goes, I bake by lantern. The biscuits come out better, honestly.'],
  },
  gideon: {
    spring: ['Spring. Mud to the axles and every hinge in town needs me.', 'Milo\'s been out at the bog every evening. Says he\'s fishing. He comes back with lights in his eyes.'],
    summer: ['Too hot to forge after noon. I forge anyway.', 'Summer. Sharpen your scythe twice as often. Grass grows faster than iron.'],
    fall: ['Fall. Everybody wants their axe sharp before the first frost.', 'Bring me your tools before the snow. I\'m slow in December. On purpose.'],
    winter: ['Forge is warm. Half the town stands by it in winter. I don\'t charge.', 'Cold snaps iron if you\'re careless. People too.'],
    morning: ['Morning. Fire\'s up. Milo\'s not.', 'Early. Good. The best work happens before anybody wants anything.'],
    evening: ['Evening. I bank the forge at dark. Hum\'s quiet tonight.', 'Long day. My arm\'s done. My ears aren\'t.'],
    night: ['Up late. Forge is banked. Some nights I just listen to it tick.'],
    fog: ['Fog. Sound carries strange. I heard the mine whistle once in fog like this. There\'s no whistle.'],
  },
  clara: {
    spring: ['Spring peepers ruin my recordings. I keep them anyway. They\'re data.', 'The ridge thaws loud. Ice cracks sound like footsteps on tape.'],
    summer: ['Cicadas hit ninety decibels last night. I measured it. Twice.', 'Summer storms make the best static. I live for August.'],
    fall: ['The air\'s crisp, so the static\'s crisp. Very scientific explanation.', 'Fall broadcasts get the most calls. People see more when the leaves come down.'],
    winter: ['Long nights, long tapes. I\'m never more productive than in January.', 'The snow muffles everything. My headphones have never been so quiet.'],
    morning: ['I haven\'t slept. I recorded a whippoorwill for four hours. Worth it.', 'Morning. Don\'t talk to me before the second coffee. Okay, talk. I\'m curious.'],
    evening: ['Show starts at nine. I\'m picking the songs now. Any requests?'],
    night: ['[smirk] Night shift! The good calls come in after midnight.', 'The ridge is singing tonight. Listen. No, closer.'],
    fog: ['Fog! The Quiet Zone gets even quieter. Best listening there is.'],
  },
  pippa: {
    spring: ['Spring means MUD. Mud means TRACKS. Tracks mean SCIENCE.'],
    summer: ['No school! The Club meets every day now. Leo says that\'s too many. Leo is wrong.'],
    fall: ['I\'m saving up for eleven buckwheat pancakes at the festival. It\'s a record attempt.'],
    winter: ['Snow tracks are the best tracks. I found a Jackalope print. Or a regular rabbit. Probably a Jackalope.'],
    morning: ['I\'m up! I\'ve been up since six! The Club has a schedule!'],
    evening: ['Grandma Esther says home by dark. It\'s almost dark. Almost isn\'t dark.'],
  },
  sam: {
    spring: ['I found a salamander. I named it Professor. It left.'],
    summer: ['It\'s hot. I\'m drawing in the shade. The shade is my office.'],
    fall: ['The leaves are good for drawing. They hold still.'],
    winter: ['My hands are too cold to draw. I\'m drawing anyway. Badly.'],
    morning: ['I had cereal. Wren had three breakfasts. She says expeditions need fuel.'],
    evening: ['Grandma\'s making soup beans. I can smell them from here. Probably.'],
  },
  toby: {
    spring: ['Spring at the bog! The peepers are so loud I can\'t hear Caleb yelling. It\'s great.'],
    summer: ['It\'s ninety degrees by the bellows. I\'ve lost a whole pound. Caleb says that\'s sweat, not muscle.'],
    fall: ['Caleb let me temper a hinge. It was mostly fine. Mostly is good, right?'],
    winter: ['Winter means the forge is the warmest place in town. Everybody visits. I pretend I\'m in charge.'],
    morning: ['I\'m up! I\'m up. I\'m mostly up.'],
    evening: ['I\'m going out to the bog after supper. Just to look. Not to follow anything. Promise.'],
  },
  ruth: {
    spring: ['Ramps are up on the north slope, honey. Take what you need and leave the rest growing.', 'Mud season. Wipe your feet twice before you come in my parlor.'],
    summer: ['Cicadas so loud I turned my radio up and it didn\'t help.', 'Tomatoes are coming. I\'ll be canning till my fingers wrinkle.'],
    fall: ['Earl drove me up the ridge every October to look at the leaves. I still go. I walk now.', 'Canning season. My kitchen\'s a steam bath and I love it.'],
    winter: ['Keep your woodbox full and your feet dry, honey.', 'Snow on the ridge. My hens hate it. They stand in the coop door and complain.'],
    morning: ['Morning, honey. Coffee on the porch is the best part of the day.', 'The hens were up before me. Then they woke me up. That\'s their job.'],
    evening: ['Supper\'s on. You hungry? Don\'t lie, I can tell.'],
    fog: ['Hens lay better in fog. Don\'t ask me why. Don\'t ask the hens, either.'],
  },
  liesl: {
    spring: ['Osterbrot season! Come Saturday, I braid the loaves like a girl\'s hair.', 'Matthias carves on his porch by my garden. He thinks I don\'t see him sneak my radishes.'],
    summer: ['Too hot to bake. I bake. What else would I do?', 'My garden is full of beans. Walter says they are "too many." There is no such thing.'],
    fall: ['Apples, pears, plums! My kitchen smells like heaven.', 'Fall. I put up sauerkraut in the big crock. You will smell it from the road.'],
    winter: ['Lebkuchen! Stollen! Come in, the oven is always on.', 'Snow, Schatz. Take your boots off. My floor has feelings.'],
    morning: ['Guten Morgen! The first loaves are out. Smell. Smell!', 'In a bakery it is always morning, but this time it is really morning.'],
    evening: ['Evening. The dough is resting. So am I. A little.'],
  },
  matthias: {
    spring: ['Spring. Wood\'s wet, carving\'s slow. I sharpen things instead.', 'I carve on the porch by Omi\'s garden. She pretends not to watch. She watches.'],
    summer: ['Summer. Basswood carves like butter when it\'s warm. Like butter that fights back a little.'],
    fall: ['A maple came down crooked on the ridge. I\'ll get a good bowl out of it.'],
    winter: ['Good carving weather. Too cold to do anything else but sit still.'],
    morning: ['Morning. I\'m up because Omi\'s up. Everyone\'s up because Omi\'s up.'],
    evening: ['Evening. I like this light for carving. Shadows show you the shape.'],
  },
  walter: {
    spring: ['[happy] The ramps are up! Tuesday, the bald. Bring a knife and a sack.', 'Spring. The mountain is waking slowly. Like me, after lunch.'],
    summer: ['Bee balm and blackberries on the bald. Bring a hat. Bring two.', 'Summer heat. In the Allgaeu we would be high with the cows now.'],
    fall: ['Ginseng berries are red. We look, and we leave the young ones be.', 'Fall. I hang the herbs in the attic. The house smells like a meadow upside down.'],
    winter: ['Winter. The bald sleeps. So I sleep a little more too.', 'Snow. Josef wrote that the hollow is quietest in winter. He was right.'],
    morning: ['Morning! I have already walked a mile. My knees disagree with this.'],
    evening: ['Evening. A tea, a chair, and Liesl telling me I walked too far.'],
  },
  vance: {
    spring: ['Spring on the ridge. The Sheepsquatch sheds its winter wool on the blackberry canes.'],
    summer: ['Fire season, we used to call it. I still look for smoke every afternoon.'],
    fall: ['The ridge in fall. I watched it from the warden cabin for three years. It never got old.'],
    winter: ['Winter. I know every cold draft in the warden cabin by name.'],
    morning: ['Morning. Nora made me eat breakfast. She stands there till I finish.'],
    evening: ['Evening. I walk the old line a little way. Habit.'],
  },
  garrett: {
    spring: ['Spring. The circuit\'s muddy and my horse would be complaining, if I still had a horse.'],
    summer: ['A hot Sunday. I will keep it short. I always say that.'],
    fall: ['Harvest Sunday. I preach about gleaning. Esther brings green beans. It works out.'],
    winter: ['Cold Sunday. The faithful are the ones who came anyway.'],
  },
  maeve: {
    morning: ['Morning. Tide\'s turning. I can feel it in my knees before the gauge says so.'],
    evening: ['Evening. The light goes on at dusk, every day for twenty years. I still check it twice.'],
    fog: ['Fog. This is what the light is for, and the horn, and me.'],
  },
};

/** Who mentions whom: neighbors' doings, so the town feels like one place. Added to each person's chat. */
const MORE_CHAT: Partial<Record<NpcId, string[]>> = {
  agnes: ['Matthias carves on his porch by Liesl\'s garden. I\'ve asked for a carving for the Society. He says "when it\'s good enough." It\'s always good enough.', 'The Reverend rides the whole circuit. Four churches, one Sunday each. Ours is the only one with a museum next door.'],
  barnaby: ['Buster begs at Ida\'s back door every evening. She says she doesn\'t feed him. Buster says otherwise.', 'Milo\'s out at the bog most evenings. Caleb pretends not to worry. I can see him from the platform, looking.'],
  mabel: ['That hound of Artie\'s sits at my back door every supper like he\'s got a reservation.', 'Caleb came in this morning with soot to his eyebrows. Milo lit the forge "a little early." I gave him extra bacon.', 'The Reverend eats here when it rains. Two plates of soup beans and a sermon on gratitude.'],
  gideon: ['Milo\'s getting better at the forge. Don\'t tell him. He\'ll stop trying.', 'Matthias asked me for a carving gouge. I made him three. He used the ugly one.'],
  clara: ['Reverend Garrett asked if he could read a psalm on my show. I said yes. Best ratings of the year.', 'Walter brought me a mint tea for my throat. Now I want it every broadcast.'],
  ruth: ['Liesl and I trade. My chow-chow for her bread. I\'m winning, but don\'t tell her.', 'Artie\'s hound got into my hens once. Nobody was hurt. Buster was scared of Pip for a month.'],
  toby: ['Caleb says I\'m not allowed at the bog after dark. I go at dusk. Dusk isn\'t dark. Technically.', 'Ida gives me pie for fixing her hinge. I broke the hinge a little so I could fix it again. Don\'t tell her.'],
  liesl: ['Matthias carves on his porch while I garden. He says the beans help him think.', 'Buster comes to my back door too, after Ida\'s. He has a route. Like the Reverend.'],
  matthias: ['Omi waters her garden while I carve. She talks to the beans. They grow. I don\'t argue.', 'Reverend Garrett asked for a pulpit he can carry. I\'m making a pocket-sized one. It\'s mostly a joke. Mostly.'],
  walter: ['Milo asked me which herbs keep you calm. I gave him chamomile and said "for Caleb." He laughed so loud.', 'The Reverend walks up the bald on Mondays to pray. I pick around him. We are both very quiet.'],
  pippa: ['Buster has a route: Ida\'s door, Liesl\'s door, Grandma Esther\'s porch. The Club mapped it.'],
  sam: ['Matthias showed me how to carve a whistle. Mine doesn\'t whistle. It\'s a decorative whistle.'],
};

for (const d of NPCS) {
  const more = MORE_LINES[d.id];
  if (more) {
    d.lines ??= {};
    for (const [k, v] of Object.entries(more)) if (v) d.lines[k] = [...(d.lines[k] ?? []), ...v];
  }
  const talk = MORE_CHAT[d.id];
  if (talk) d.chat.push(...talk);
}

export const NPCS_BY_ID: Record<NpcId, NpcDef> = Object.fromEntries(NPCS.map((n) => [n.id, n])) as Record<NpcId, NpcDef>;

const PLACE: Record<string, string> = {
  CABIN_YARD: 'your cabin', PINE_TRAIL_AND_ORCHARD: 'Pine Trail', CRANBERRY_BOG_AND_SPRINGS: 'the Cranberry Glades',
  OLD_GROWTH_AND_SAWMILL: 'the Old Growth', RADIO_RIDGE_AND_CROSSROADS: 'Radio Ridge',
};
/** Spoken names for the zones (the old "Pine Trail (orchard)" read like an index card). */
const ZONE_PLACE: Record<string, string> = {
  orchard: 'the apple grove on Pine Trail', canal: 'the old canal in the Glades', lake: 'the Glades lake',
  deep: 'the deep water in the Glades', springs: 'the Sulphur Springs', roof: 'the sawmill roof',
  sawmill: 'the old sawmill', timber: 'the timber stand in the Old Growth', slope: 'the Ridge slopes',
  cliffs: 'the high cliffs on the Ridge', crossroads: 'the Crossroads',
};
/** Creatures that go by a name, not "the ...". */
const PROPER: Record<string, string> = {
  chessie: 'Chessie', bessie: 'Bessie', mothman: 'Mothman', indrid_cold: 'Indrid Cold', slippery_skin: 'Ole Slippery Skin',
  sasquatch: 'the Elder Sasquatch', black_shuck: 'the Black Shuck', awful: 'the Awful',
};

const TIME_WORD: Record<string, string> = { DAWN: 'at dawn', DAY: 'by day', DUSK: 'at dusk', NIGHT: 'after dark', WITCHING: 'in the Witching Hour' };
function timeText(c: CryptidDef): string {
  if (c.times === 'ANY') return 'at all hours';
  return c.times.slice(0, 2).map((t) => TIME_WORD[t] ?? 'at night').join(' or ');
}
const spokenName = (c: CryptidDef): string => PROPER[c.id] ?? `the ${c.name}`;
const placeText = (c: CryptidDef): string => (c.zones && ZONE_PLACE[c.zones[0]]) || PLACE[c.maps[0]] || 'the wilds';
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Does this person have a fresh rumor today? About a third of the town does on any given day. */
export function rumorToday(npc: NpcDef, day: number): boolean {
  return hash2(day, NPCS.indexOf(npc), 911) < 0.35;
}

/** Which creature they talk about today: never the same one two days running. */
function rumorSpecies(idx: number, day: number, depth = 3): number {
  const n = HOLLER_CRYPTIDS.length;
  const pick = Math.floor(hash2(day, idx, 909) * n);
  if (depth <= 0) return pick;
  const prev = rumorSpecies(idx, day - 1, depth - 1);
  return pick === prev ? (pick + 1 + Math.floor(hash2(day, idx, 910) * (n - 1))) % n : pick;
}

export type RumorDepth = 'full' | 'vague' | 'hush';

export interface Rumor {
  text: string;
  cryptid: string;
  depth: RumorDepth;
  /** Short Field Guide note: place, hour and lure. */
  note: string;
}

/**
 * The rumor an NPC shares today (same all day, different per NPC). `trusted` people tell the whole story
 * with the lure; otherwise it's a vague whisper, sometimes not even naming the creature.
 */
export function rumorFor(npc: NpcDef, day: number, trusted = true): Rumor {
  const idx = NPCS.indexOf(npc);
  const c = HOLLER_CRYPTIDS[rumorSpecies(idx, day)];
  const place = placeText(c), time = timeText(c);
  const lure = ITEMS[c.lures[0]]?.name ?? c.lures[0];
  const pool = RUMOR_POOLS[npc.id];
  let depth: RumorDepth = 'full';
  let tpl = npc.rumor;
  if (pool) {
    const r = hash2(day, idx, 912);
    depth = trusted ? 'full' : r < 0.6 ? 'vague' : 'hush';
    const list = pool[depth];
    tpl = list[Math.floor(hash2(day, idx, 913) * list.length)];
  }
  const fill: Record<string, string> = { c: spokenName(c), place, time, lure };
  const text = tpl.replace(/\{(c|C|place|Place|time|Time|lure|Lure)\}/g, (_m, k: string) => {
    const v = fill[k.toLowerCase()];
    return k === k.toLowerCase() ? v : cap(v);
  });
  // A vague whisper jots place and hour only; the lure is the reward for earning (or gifting) the full story.
  const note = depth === 'full' ? `${cap(place)}, ${time}; goes for ${lure}.` : depth === 'vague' ? `${cap(place)}, ${time}.` : '';
  return { text, cryptid: c.id, depth, note };
}
