/**
 * GBC-style turn-based pacification encounter.
 *
 * Flow: "!" alert → the camcorder powers on → you watch the cryptid through the
 * ranger's viewfinder (REC dot, tape counter, battery, focus reticle, and
 * region-matched foreground framing) → 4-slot Field Kit turns → Trust 100% logs
 * the cryptid (specimen + Dex) / Startle 100% ends it → a short wrap-up (a capture confirmation, or the
 * creature slipping away into the region's cover) → the camcorder powers off.
 * Every turn the creature telegraphs what it is about to do (an OPENING, a STEADY beat or a GUARDED one),
 * ZOOM trades readable tells against a little Startle on sudden moves, and each turn ends with a plain
 * Trust / Startle tally that says why.
 */
import { skillLevel, prof, calmActive } from './skills';
import { afterEncounter, charges, noteStolen, shaken } from './risk';
import { textRate, settings } from './settings';
import { arcBonus } from './bonds';
import { storyEncounter } from './storyMain';
import { conduct } from './story';
import { goldNeedBonus, pathMoves, pathOf, resonanceAfterEncounter, resonanceIntro } from './resonance';
import type { Game } from './game';
import type { Overlay } from '../ui/overlay';
import { CryptidDef, STANCE_COUNTERS, Stance, Trait, Variant } from '../data/cryptids';
import { ITEMS, BAIT_KINDS, EXTRA_BAIT_IDS } from '../data/items';
import { dexEntry, baitCount, takeBait, satchelBaits, hasKit, railLogged } from './rail';
import { isRegional } from '../data/regional';
import { cryptidFrame } from '../graphics/cryptidSprites';
import { drawCryptidFx } from '../graphics/cryptidFx';
import { ICON } from '../graphics/sprites';
import { drawText, drawTextCentered, drawTextRight, textWidth, wrapText } from '../graphics/font';
import { hex, P } from '../graphics/palette';
import { panel, bar, inRect, Rect } from '../ui/panel';
import { music, instForMap } from '../audio/music';
import { sfx } from '../audio/sfx';
import { DOCUMENTS, Kit, MOVE_DESC, MOVE_NAMES, SIGNALS, SIGNAL_GEAR, STEALTHS, stars } from './dex';
import { clamp } from '../util';
import { O } from '../data/tiles';
import { exposeFilm } from './film';
import { drawClipped, More, tapMore } from '../ui/readMore';
import { drawBackdrop, drawAtmosphere, drawVignette, lookOf } from '../graphics/encounterScene';

export interface EncounterSetup {
  def: CryptidDef;
  variant: Variant;
  /** Encounter began on a steep slope tile (Wampahoofus bonus). */
  slope: boolean;
  summoned: boolean;
  /** How you came upon it: crept up quietly (calmer) or stumbled into it (startled). */
  approach?: 'quiet' | 'bumped';
}

type Phase = 'alert' | 'wipeIn' | 'msg' | 'menu' | 'kitCat' | 'kitPick' | 'focus' | 'wrap' | 'wipeOut';
/** Shots before it loses interest (so dithering costs you). */
const SHOT_LIMIT = 12;
type Category = keyof Kit;
type Outcome = 'logged' | 'bolted' | 'retreat' | 'fled' | 'forced';

/** One change to a meter this turn, and why: the turn's tally is a list of these. */
interface Delta { k: 'T' | 'S'; n: number; why: string }

interface Msg {
  text: string;
  trust: number;
  startle: number;
  fx?: () => void;
  /** A turn tally (drawn as +/- chips with their reasons instead of typed text). */
  delta?: Delta[];
}

const CATS: Category[] = ['bait', 'signal', 'document', 'stealth'];
const CAT_LABEL: Record<Category, string> = { bait: 'BAIT', signal: 'SIGNAL', document: 'DOC', stealth: 'STEALTH' };
const LOUD = new Set(['brass_bell', 'silver_bell', 'static_radio', 'mimic_call']);
const PASSIVE: Record<string, number> = { skittish: 5, neutral: 2, predator: 4, territorial: 3, spectral: 2 };

/** What the creature is about to do: telegraphed in the viewfinder before your move. */
type Intent = 'approach' | 'display' | 'feint' | 'watch' | 'forage' | 'withdraw' | 'charge' | 'settle';
const INTENT_LABEL: Record<Intent, string> = {
  approach: 'IT EDGES CLOSER',
  display: 'IT DRAWS ITSELF UP',
  feint: 'IT FEINTS A LUNGE',
  watch: 'IT WATCHES YOU',
  forage: 'IT NOSES AT THE GROUND',
  withdraw: 'IT TURNS AWAY',
  charge: 'IT COILS TO CHARGE',
  settle: 'IT PAUSES TO SETTLE',
};

/** The tell, as the timing line names it ("right for its display"). */
const INTENT_NOUN: Record<Intent, string> = {
  approach: 'its approach',
  display: 'its display',
  feint: 'its feint',
  watch: 'its watching',
  forage: 'its foraging',
  withdraw: 'it turning away',
  charge: 'its charge',
  settle: 'its pause',
};

/** The rhythm of a turn: a calm OPENING (it sniffs or settles), a STEADY beat, or a GUARDED, tense one. */
type Beat = 'open' | 'steady' | 'guarded';
const BEAT_OF: Record<Intent, Beat> = {
  settle: 'open', forage: 'open', watch: 'steady', approach: 'steady', display: 'steady', feint: 'guarded', charge: 'guarded', withdraw: 'guarded',
};
const BEAT_LABEL: Record<Beat, string> = { open: 'OPENING', steady: 'STEADY', guarded: 'GUARDED' };
const BEAT_COL: Record<Beat, number> = { open: P.FERN, steady: P.MIST, guarded: P.AMBER };
const STANCE_COL: Record<Stance, number> = { AGITATED: P.RED, CURIOUS: P.FERN, SPECTRAL: P.VIOLET, PRIDEFUL: P.AMBER, SHY: P.MIST };

/** The plain-English telegraph: what it is about to do (wide view), and the finer read the 2.0x zoom resolves. */
const TELL: Record<Intent, [string, string]> = {
  approach: ['Edging closer, curious about you.', 'Leaning in, unhurried. Food or a slow step suits it.'],
  display: ['Drawing itself up to show off.', 'Holding the pose, waiting on you. A bold sound or a photo fits.'],
  feint: ['Tensing up. Something sudden may come.', 'Tension with no commitment behind it. Stay still and it eases.'],
  charge: ['Tensing up. Something sudden may come.', 'Fully committed, eyes locked on you. Freeze, or ring something bold.'],
  watch: ['Watching you, not moving.', 'Still and steady, nothing building. Stay quiet or sketch.'],
  forage: ['Distracted, its attention off you.', 'Calm and busy: an opening. Food or a sketch lands well.'],
  withdraw: ['Turning away. About to lose interest.', 'Edging off, losing interest. Food, a call or a slow step holds it.'],
  settle: ['Pausing to settle. A quiet moment.', 'Breathing slows and its guard drops: an opening. Anything gentle lands.'],
};

type Tone = 'safe' | 'unknown' | 'caution' | 'risk';
interface Risk { tag: string; tone: Tone; note: string; tell: boolean }
const TONE_COL: Record<Tone, number> = { safe: P.FERN, unknown: P.MIST, caution: P.AMBER, risk: P.RED };

/** Tier 4 encounters get their own recurring tell, keyed to how deep into the encounter you are. */
interface Signature {
  tells: string[];
  lines: string[];
  answer: string[];
  good: string;
  bad: string;
}
const SIGNATURES: Record<string, Signature> = {
  flatwoods: {
    tells: ['IT RAISES THE MIST', 'THE COWL OPENS WIDE', 'THE ARMORED SKIRT HUMS'],
    lines: ['The mist thickens around its skirt. The air tastes of ozone.', 'It turns the whole cowl toward you. Something inside is listening.'],
    answer: ['dim_lantern', 'brass_bell'],
    good: 'You meet its display with a steady light. The mist thins.',
    bad: 'The mist swallows your move, and its eyes flare.',
  },
  van_meter_visitor: {
    tells: ['THE HORN BLAZES WHITE', 'ITS WINGS SPREAD WIDE', 'IT SHRIEKS AT THE MOON'],
    lines: ['The light on its brow swings across the bog, searching.', 'It lifts off the reeds and hangs there, wings beating slow.'],
    answer: ['flash_photo', 'parabolic_dish'],
    good: 'You answer its light with a flash of your own. It folds its wings, pleased.',
    bad: 'The glare drives it up into the dark, shrieking.',
  },
  sasquatch: {
    tells: ['IT STANDS TALL', 'IT LEANS CLOSER', 'IT HUFFS, PATIENT'],
    lines: ['It rises to its full height and waits to see what you are.', 'It leans down until its amber eyes are level with yours.'],
    answer: ['hold_breath', 'quick_sketch'],
    good: 'You go still and let it look you over. It decides you are all right.',
    bad: 'It huffs and steps back, disappointed.',
  },
  thunderbird: {
    tells: ['IT SPREADS ITS WINGS', 'THE CREST CRACKLES', 'IT SCREAMS AT THE SKY'],
    lines: ['The air prickles. A storm is coming down with it.', 'Lightning walks along its crest.'],
    answer: ['flash_photo', 'parabolic_dish'],
    good: 'You catch the lightning on film. The bird banks, pleased.',
    bad: 'Thunder rolls over you, and your ears ring.',
  },
  indrid_cold: {
    tells: ['THE SUIT SHIMMERS', 'IT TILTS ITS HEAD', 'ITS GRIN WIDENS'],
    lines: ['The green fabric ripples like water with no wind.', 'It mouths a word you almost hear.'],
    answer: ['static_radio', 'mimic_call'],
    good: 'You answer on the radio, and it nods as if you said its name.',
    bad: 'The static rises. Its grin is suddenly much older.',
  },
  bray_road: {
    tells: ['IT LOWERS ITS HEAD', 'ITS HACKLES RISE', 'IT DRAGS A CLAW'],
    lines: ['It circles, keeping the moon at its back.', 'It tests the air, and finds you in it.'],
    answer: ['hold_breath', 'silver_bell'],
    good: 'You freeze, then ring the silver bell. The hackles fall.',
    bad: 'It takes your movement for a challenge.',
  },
  wendigo: {
    tells: ['IT COCKS ITS HEAD', 'THE ANTLERS CREAK', 'FROST POURS FROM ITS JAW'],
    lines: ['The cold coming off it makes your teeth ache.', 'It is listening to something behind you.'],
    answer: ['hold_breath', 'dim_lantern'],
    good: 'You hold still in the cold. It loses interest, for now.',
    bad: 'It snaps its head toward you. The cold bites.',
  },
  black_shuck: {
    tells: ['ITS HACKLES RISE LIKE SMOKE', 'THE GREAT HEAD LOWERS', 'ITS EYES BURN LIKE COALS'],
    lines: ['The black dog fills the road. Storm-smell rolls off its coat.', 'It sets one huge paw forward and waits to see if you run.'],
    answer: ['silver_bell', 'hold_breath'],
    good: 'You go still, then ring the silver bell. The hackles fall.',
    bad: 'The great dog bares its teeth. You have read it wrong.',
  },
  awful: {
    tells: ['IT SCREAMS A CHALLENGE', 'IT BEATS ITS WINGS', 'IT BOWS ITS HEAD'],
    lines: ['It wants to know if you will stand.', 'The talons flex. It is waiting for you to flinch.'],
    answer: ['brass_bell', 'parabolic_dish'],
    good: 'You stand your ground and ring the bell. It accepts you.',
    bad: 'You flinch, and it screams in contempt.',
  },
  // ---- Mid and high tiers (Valley Resonance): every third turn, the same tells ----
  mothman: {
    tells: ['THE RED EYES FLARE', 'THE WINGS UNFOLD', 'IT HANGS IN THE RAFTERS'],
    lines: ['The eyes go bright, then dim, then bright, like a signal lamp.', 'It drops one wing, the way a heron does, to see you better.'],
    answer: ['hold_breath', 'dim_lantern', 'attune'],
    good: 'You go still under its gaze, and its eyes soften to embers.',
    bad: 'It flinches up into the dark, and the rafters creak.',
  },
  grafton: {
    tells: ['IT SHIFTS ITS WEIGHT', 'IT TURNS ITS SHOULDERS', 'IT STANDS LIKE A STONE'],
    lines: ['The ground shakes, very slightly, every time it breathes.', 'It turns its whole headless bulk to face you, and waits.'],
    answer: ['crouch_step', 'quick_sketch'],
    good: 'Low and patient, you match its slowness. It lets you closer.',
    bad: 'You moved too fast for something that never hurries.',
  },
  snallygaster: {
    tells: ['THE BEAK SNAPS', 'THE TENTACLES UNCURL', 'IT SHRIEKS FROM THE ROOF'],
    lines: ['Its metal beak clacks, testing the air.', 'Tentacles drift down from the eaves, feeling for something.'],
    answer: ['brass_bell', 'static_radio'],
    good: 'The bell rings out and it flinches, entranced.',
    bad: 'It shrieks over your move and lunges at the noise you didn\'t make.',
  },
  sheepsquatch: {
    tells: ['IT STAMPS AND SNORTS', 'THE HORNS LOWER', 'SULFUR ON THE WIND'],
    lines: ['The fleece rises along its back like a hackle.', 'It tilts the great curled horns toward you, considering.'],
    answer: ['mimic_call', 'hold_breath'],
    good: 'You answer it low, the way the ewes do. The horns come up.',
    bad: 'It stamps, and the ground thuds.',
  },
  dwayyo: {
    tells: ['IT SNIFFS THE AIR', 'THE CLAWS FLEX', 'IT RISES ON TWO LEGS'],
    lines: ['It scents you, and something you carry.', 'It stands upright, taller than a man, and looks at your hands.'],
    answer: ['hold_breath', 'dim_lantern'],
    good: 'You keep your hands still and the lantern low. It drops to all fours.',
    bad: 'It snarls at the movement.',
  },
  hodag: {
    tells: ['STEAM FROM THE NOSTRILS', 'THE SPINES RISE', 'IT PAWS THE GROUND'],
    lines: ['Steam curls from its nose in the cold.', 'It paws a furrow in the dirt between you.'],
    answer: ['hold_breath', 'quick_sketch'],
    good: 'You keep your distance and let it be territorial. It snorts, satisfied.',
    bad: 'You came too close. The spines rattle.',
  },
  pigman: {
    tells: ['THE SNOUT TWITCHES', 'IT HEAVES ITS SHOULDERS', 'IT GRUNTS, LOW'],
    lines: ['It works its snout, reading everything about you.', 'Its overalls creak as it straightens up.'],
    answer: ['crouch_step', 'quick_sketch'],
    good: 'You sink low and keep sketching. It grunts, as if that\'s the polite thing to do.',
    bad: 'It squeals and backs into the dark.',
  },
  ozark_howler: {
    tells: ['IT DRAWS A BREATH', 'THE HORNS TILT BACK', 'ITS THROAT SWELLS'],
    lines: ['The air goes tight before the howl.', 'Purple waves ripple out from it in the dark.'],
    answer: ['static_radio', 'parabolic_dish'],
    good: 'You catch the howl on the dish and send it back softer. It listens.',
    bad: 'The howl rolls over you.',
  },
  jersey_devil: {
    tells: ['IT HOVERS, WATCHING', 'THE FORKED TAIL LASHES', 'IT SCREAMS IN THE PINES'],
    lines: ['It hangs in the air on leather wings, the horse-head tilting.', 'The tail snaps like a whip.'],
    answer: ['hold_breath', 'brass_bell'],
    good: 'You hold still, then ring once. It wheels, curious, and lands.',
    bad: 'It screams and climbs out of sight.',
  },
  hopkinsville_goblin: {
    tells: ['THE EARS SWIVEL', 'IT FLOATS UP', 'IT GLINTS SILVER'],
    lines: ['Its huge ears swivel toward the camera.', 'It rises off the ground, hands up, as if to show they\'re empty.'],
    answer: ['flash_photo', 'quick_sketch'],
    good: 'It loves the light. It holds the pose for you.',
    bad: 'It drifts back toward the trees, disappointed.',
  },
};

export function availableBaits(game: Game): string[] {
  const out: string[] = [];
  for (const s of game.inv.slots) if (s && (BAIT_KINDS.has(ITEMS[s.id].kind) || EXTRA_BAIT_IDS.has(s.id)) && !out.includes(s.id)) out.push(s.id);
  // Up the mountain, the Specimen Satchel's finds can be thrown too.
  for (const id of satchelBaits(game)) if (!out.includes(id)) out.push(id);
  return out;
}

export function availableSignals(game: Game): string[] {
  const out: string[] = SIGNALS.filter((s) => !SIGNAL_GEAR[s] || game.inv.count(SIGNAL_GEAR[s]) > 0);
  if (hasKit(game, 'kit_alphorn')) out.push('alphorn_call');
  if (hasKit(game, 'kit_foghorn')) out.push('foghorn_call');
  if (hasKit(game, 'kit_ghost_lantern')) out.push('signal_lantern');
  return out;
}

function options(game: Game, cat: Category): string[] {
  // Valley Resonance: each path brings its own move (Steward Focus / Attune / Flash-Rig).
  const extra = pathMoves(game, cat);
  if (cat === 'bait') return availableBaits(game);
  if (cat === 'signal') return [...availableSignals(game), ...extra];
  if (cat === 'document') return [...DOCUMENTS, ...extra];
  return [...STEALTHS, ...extra];
}

export function moveName(id: string): string {
  return MOVE_NAMES[id] ?? ITEMS[id]?.name ?? id;
}

export class Encounter implements Overlay {
  closed = false;
  private phase: Phase = 'alert';
  private t = 0;
  private trust = 0;
  private startle: number;
  /** The meters, for the music (Trust warms it, Startle quickens the heart). */
  get meters(): { trust: number; startle: number } { return { trust: this.trust, startle: this.startle }; }
  private shownTrust = 0;
  private shownStartle: number;
  private turn = 0;
  private stance: Stance;
  private stanceKnown = false;
  private queue: Msg[] = [];
  private cur: Msg | null = null;
  private shown = 0;
  private menuIdx = 0;
  private kitCat = 0;
  private kitIdx = 0;
  private kitScroll = 0;
  /** Clipped move descriptions in the Field Kit screens (tap to read all). */
  private mores: Array<More | null> = [];
  private flash = 0;
  /** Flash Photo focus beat: sweeping marker (0..1) and whether the last lock was sharp. */
  private focusPos = 0;
  private focusSharp = true;
  private shake = 0;
  private outcome: Outcome | null = null;
  private rnd = Math.random;
  // per-encounter state
  private fedBait = false;
  private mimicUsed = false;
  private breathLast = false;
  private howlSuppressed = false;
  private honeyFed = false;
  private surfaced = true;
  private eyesRed = false;
  private crouchCount = 0;
  private incenseTurns = 0;
  private gainThisTurn = 0;
  private obs = { sketch: false, cast: false, behavior: false, photo: false };
  /** Snarly Yow Shadow Cloak worn at night: initial Startle halved, early turns calmer. */
  private nightCloak = false;
  /** The creature's next move, telegraphed before your turn. */
  private intent: Intent = 'watch';
  private intentTag = '';
  /** How the move itself went over this turn (bait, signal), so the timing line can say "but" or "and". */
  private verdict: 'good' | 'bad' | null = null;
  private intentSig = false;
  /** Camcorder zoom: 1.0x wide or 2.0x tight, and the tween between them (0..1). */
  private zoomOn = false;
  private shownZoom = 0;
  /** Why the meters are moving right now, and the turn's running tally of changes. */
  private why = '';
  private ledger: Delta[] = [];
  /** Rhythm: the beats you have faced, the last intent, and whether one has been rolled yet. */
  private beatHist: Beat[] = [];
  private lastIntent: Intent | null = null;
  private rolled = false;
  /** The same move three turns running dulls it. */
  private lastMove = '';
  private repeats = 0;
  private habit = false;
  /** What it made of each bait this encounter, so the kit can warn you off a bad one. */
  private baitSeen: Record<string, 'love' | 'dislike' | 'meh'> = {};
  /** Floating +/- numbers by the meters. */
  private pops: Array<{ k: 'T' | 'S'; n: number; t: number }> = [];
  private snapT = 0;
  private snapS = 0;
  /** Wrap-up: how long it runs, and where the tape stopped. */
  private wrapDur = 1.6;
  private tapeStop: number | null = null;
  /** Turns left in which a Flash Photo is a guaranteed gold shot. */
  private window = 0;
  /** The one bold Push In each encounter. */
  private pushed = false;
  /** This species spooked before and starts warier. */
  private wary = false;
  /** Valley Resonance: Attune this turn (no passive Startle), Steward Focus used, Flash-Rig used. */
  private attuneTurn = -1;
  private attuneMissed = false;
  private stewarded = false;
  private rigged = false;
  /** Legendary tell phase (0-2), advanced as Trust grows. */
  private sigPhase = 0;
  private readonly def: CryptidDef;
  private readonly name: string;
  /** Tape counter: where the tape was when you hit record, and when that was. */
  private readonly tapeBase: number;
  private readonly startT: number;
  /** Next creature call over the camcorder mic. */
  private callT = 3;

  constructor(private readonly game: Game, private readonly setup: EncounterSetup) {
    this.def = setup.def;
    const prefix = setup.variant === 'albino' ? 'Albino ' : setup.variant === 'static' ? 'Static ' : '';
    this.name = prefix + this.def.name;
    this.startle = this.def.startStartle ?? 0;
    const ph = game.clock.phase();
    this.nightCloak = game.look.outfit === 'yow_cloak' && (ph === 'night' || ph === 'witching');
    if (this.nightCloak) this.startle = Math.round(this.startle * 0.5);
    // Matthias's carved Ranger's Mask: a still, masked face is less alarming to the shy ones.
    if (game.look.hat === 'ranger_mask' && this.def.temperament === 'skittish') this.startle = Math.max(0, this.startle - 5);
    // A painted barn star in your yard: the Snallygaster already knows you're under its protection.
    if (this.def.id === 'snallygaster' && game.getMap('CABIN_YARD').countPlaced(O.BARN_STAR) > 0) this.startle = Math.max(0, this.startle - 15);
    if (setup.approach === 'quiet') this.startle = Math.max(0, this.startle - 12 - (skillLevel(game, 'tracking') >= 2 ? 4 : 0));
    if (setup.approach === 'bumped') this.startle = Math.min(60, this.startle + 12);
    this.wary = game.progress.waryUntil(this.def.id) > game.clock.day;
    if (this.wary) this.startle = Math.min(70, this.startle + 15);
    this.shownStartle = this.startle;
    this.snapS = this.startle;
    this.startT = game.time;
    this.tapeBase = 600 + (game.stats.daysPlayed * 137 + Object.values(game.dex).reduce((a, e) => a + e.encounters, 0) * 211) % 9000;
    this.stance = this.def.stances[Math.floor(this.rnd() * this.def.stances.length)];
    sfx.alert();
    game.input.releaseAll();
  }

  private has(t: Trait): boolean { return this.def.traits.includes(t); }
  private gear(id: string): boolean { return this.game.inv.count(id) > 0; }

  /* ------------------------------------------------------------ */
  /* Message queue                                                 */
  /* ------------------------------------------------------------ */

  private say(text: string, fx?: () => void): void {
    this.queue.push({ text, trust: this.trust, startle: this.startle, fx });
  }

  private nextMsg(): void {
    this.cur = this.queue.shift() ?? null;
    this.shown = 0;
    if (this.cur) {
      // Numbers float up by the meters as each line lands.
      if (this.turn > 0 && !this.cur.delta) {
        if (this.cur.trust !== this.snapT) this.pops.push({ k: 'T', n: this.cur.trust - this.snapT, t: 1.5 });
        if (this.cur.startle !== this.snapS) this.pops.push({ k: 'S', n: this.cur.startle - this.snapS, t: 1.5 });
      }
      this.snapT = this.cur.trust; this.snapS = this.cur.startle;
      this.phase = 'msg'; this.cur.fx?.(); return;
    }
    if (this.outcome) { this.phase = 'wrap'; this.t = 0; this.finish(); this.wrapStart(); }
    else this.phase = 'menu';
  }

  /** The exit beat: a capture confirmation when logged, the creature slipping off when it is not. */
  private wrapStart(): void {
    this.tapeStop = this.game.time;
    this.pops = [];
    this.wrapDur = this.outcome === 'logged' ? 2.7 : this.outcome === 'fled' ? 2.0 : this.outcome === 'retreat' ? 1.8 : this.outcome === 'forced' ? 1.5 : 1.6;
    if (this.outcome === 'logged') { this.flash = 0.9; sfx.shutter(); }
    else if (this.outcome === 'forced') this.shake = 1.2;
    else this.zoomOn = false;
  }

  /** Name why the next change happens (shown in the turn tally). */
  private because(why: string): void { this.why = why; }

  /** Record what a change really did (after clamps and modifiers), under the current reason. */
  private note(k: 'T' | 'S', before: number, after: number): void {
    const n = Math.round(after - before);
    if (!n) return;
    const hit = this.ledger.find((d) => d.k === k && d.why === this.why && Math.sign(d.n) === Math.sign(n));
    if (hit) hit.n += n; else this.ledger.push({ k, n, why: this.why || 'THIS TURN' });
  }

  private addTrust(n: number): void {
    const before = this.trust;
    this.addTrustRaw(n);
    this.note('T', before, this.trust);
  }

  private addStartle(n: number): void {
    const before = this.startle;
    this.addStartleRaw(n);
    this.note('S', before, this.startle);
  }

  private addTrustRaw(n: number): void {
    if (n > 0 && this.habit) n = Math.round(n * 0.6);
    if (n > 0) {
      if (calmActive(this.game)) n = Math.round(n * (skillLevel(this.game, 'folklore') >= 8 ? 1.3 : 1.2));
      if ((this.curCat === 'document' || this.curCat === 'stealth') && prof(this.game, 'patient')) n = Math.round(n * 1.2);
      // Telephoto Lens and up: quiet observation earns 15% more Trust.
      if ((this.curCat === 'document' || this.curCat === 'stealth') && this.game.progress.tools.camera >= 1) n = Math.round(n * 1.15);
      if (this.has('mistShield') && !this.gear('thermal_lens') && this.game.look.hat !== 'mothman_goggles') n = Math.round(n / 2);
      this.gainThisTurn += n;
      if (this.has('crouch3') && this.crouchCount < 3) { this.trust = Math.min(this.trust + n, Math.max(this.trust, 60)); return; }
    }
    this.trust = clamp(this.trust + n, 0, 100);
  }

  private addStartleRaw(n: number): void {
    if (n < 0 && this.habit) n = Math.round(n * 0.6);
    if (n > 0) {
      if (this.has('fastStartle')) n *= 1.5;
      if (this.has('slowStartle')) n *= 0.5;
      if (this.incenseTurns > 0 && (this.def.temperament === 'predator' || this.def.temperament === 'territorial')) n *= 0.5;
      if (this.game.progress.buffs.stealth === this.game.clock.day) n *= 0.75;
      n = Math.round(n);
    }
    this.startle = clamp(this.startle + n, 0, 100);
  }

  /* ------------------------------------------------------------ */
  /* Turn resolution                                               */
  /* ------------------------------------------------------------ */

  private intro(): void {
    const d = this.def;
    const entry = dexEntry(this.game, d.id);
    const firstTime = !entry.seen;
    entry.seen = true;
    entry.encounters++;
    const art = /^[AEIOU]/i.test(this.name) ? 'An' : 'A';
    const variantTag = this.setup.variant === 'albino' ? 'An ALBINO' : this.setup.variant === 'static' ? 'A STATIC-CHARGED' : art;
    const shownName = this.setup.variant === 'normal' ? this.name : d.name;
    this.say(this.setup.summoned ? `${variantTag} ${shownName} answers the call!` : `${variantTag} ${shownName} appears!`);
    if (this.setup.approach === 'quiet') this.say('You crept close without a sound. It hasn\'t noticed the camera yet.');
    if (this.setup.approach === 'bumped') this.say('You stumbled right into it! It\'s rattled.');
    if (this.wary) this.say('It remembers you. It keeps its distance and watches every move.');
    if (shaken(this.game)) this.say('Your hands are still unsteady from earlier. It can tell. (SHAKEN: Startle builds faster.)');
    if (charges(this.game, this.def) && !this.game.progress.flags.has('tut_danger')) { this.game.progress.flags.add('tut_danger'); this.say('Careful: this one is dangerous. If its STARTLE fills, it will charge, and you will wake up somewhere else. Choose RUN to back away if it goes wrong.'); }
    if (this.setup.variant !== 'normal') this.say('A Rare Variant! Log it for a separate Dex entry.');
    {
      const sm = storyEncounter(this.game, d.id);
      for (const l of sm.lines) this.say(l);
      if (sm.startle) this.startle = Math.min(90, this.startle + sm.startle);
      if (sm.trust) this.trust = Math.min(99, this.trust + sm.trust);
    }
    {
      const ph = this.game.clock.phase();
      const rb = resonanceIntro(this.game, ph === 'night' || ph === 'witching');
      for (const l of rb.lines) this.say(l);
      if (rb.trust) this.trust = Math.min(99, this.trust + rb.trust);
      if (rb.startle) this.startle = Math.max(0, this.startle + rb.startle);
    }
    const peace = arcBonus(this.game, d.id);
    if (peace) { this.trust = Math.min(99, this.trust + peace); this.say(`It remembers what you did for it. It isn't afraid of you. (+${peace} Trust)`); }
    {
      const tl = skillLevel(this.game, 'tracking');
      const bonus = (tl >= 9 ? 10 : tl >= 6 ? 5 : 0) + (this.setup.variant !== 'normal' && prof(this.game, 'quiet') ? 15 : 0);
      if (bonus) { this.trust = Math.min(99, this.trust + bonus); this.say(`Years of tracking show in how you hold still. (+${bonus} Trust)`); }
    }
    if (d.id === 'indrid_cold' && this.game.look.hat === 'tinfoil_hat') {
      this.say('The man in green looks at your hat for a long moment. His grin gets, somehow, wider. "IT WILL NOT HELP," he says, kindly. "BUT IT IS VERY WELL FOLDED."');
      this.trust = Math.min(99, this.trust + 5);
    }
    if (firstTime) this.say(`New Cryptid-Dex sighting: No.${String(d.num).padStart(2, '0')} ${d.name}.`, () => { music.stinger('dex'); });
    if (this.has('squonk')) this.say('It is already weeping and half-startled...');
    if (this.has('odor') && !this.gear('scent_mask')) this.say('A wall of stench rolls over you.');
    if (this.has('sulfur') && !this.gear('scent_mask')) this.say('Sulfur fumes sting your eyes.');
    if (this.has('mistShield') && !this.gear('thermal_lens') && this.game.look.hat !== 'mothman_goggles') this.say('A shimmering mist shield surrounds it. Trust gains are halved.');
    if (this.has('timer4')) this.say('Its tail hook is slipping. You have 4 turns!');
    if (this.gear('parabolic_dish')) { this.stanceKnown = true; this.say(`Your Parabolic Dish reads its stance: ${this.stance}.`); }
    if (this.stance === 'AGITATED' && this.gear('perique_censer')) {
      const calmer = this.def.stances.filter((st) => st !== 'AGITATED');
      this.stance = calmer.length ? calmer[Math.floor(this.rnd() * calmer.length)] : 'CURIOUS';
      this.startle = Math.max(0, this.startle - 10);
      this.stanceKnown = true;
      this.say(`Your Perique Hearth Censer smoulders on its chain. The slow, sweet smoke drifts over, and the AGITATED creature lowers its head and breathes it in. It settles: ${this.stance} now. (-10 Startle)`);
    }
    // First time through: a quick field guide, once.
    if (!this.game.progress.flags.has('tut_enc')) {
      this.game.progress.flags.add('tut_enc');
      this.say('FIELD GUIDE: Fill TRUST to 100% to log it. Don\'t let STARTLE hit 100% or it bolts. Every turn it gets a little jumpier, and you only have ' + SHOT_LIMIT + ' shots.');
      this.say('FIELD GUIDE: BAIT is food it may love. SIGNAL calms its mood (see STANCE). DOC records it. STEALTH steadies it.');
      this.say('FIELD GUIDE: Watch the INTENT at the top of the viewfinder and the line under it. Answer it: freeze for a feint or a charge, offer food when it forages, stand your ground when it displays. Each turn is an OPENING (calm), a STEADY beat or a GUARDED one; the same trick three times running stops working.');
      this.say('FIELD GUIDE: ZOOM (TAB, the DEX pill, or tap ZOOM) closes to 2.0x. Tight, you read its tells in detail and see which moves answer them, but a sudden lunge or shift startles you more. Dots by each move: green safe, grey untried, amber off-mood, red risky. After every turn, TURN RESULT says what moved and why.');
      this.say('FIELD GUIDE: PUSH IN is a gamble: +20 Trust, +18 Startle, once. A Flash Photo needs film; catch the PHOTO WINDOW for a free gold shot. Every turn spends daylight.');
      this.say('FIELD GUIDE: Spent rolls come home with exposed frames. Dr. Okafor develops them in the darkroom over the diner, and the negatives name what else was standing there.');
    }
    this.rollIntent();
    this.nextMsg();
  }

  private doMove(cat: Category, id: string): void {
    this.turn++;
    this.gainThisTurn = 0;
    this.curCat = cat;
    this.verdict = null;
    this.ledger = [];
    // The same move three turns running dulls it (bait runs out and the camera has its own beat, so they are exempt).
    const key = `${cat}:${id}`, prevMove = this.lastMove, prevRepeats = this.repeats;
    this.repeats = key === this.lastMove ? this.repeats + 1 : 0;
    this.lastMove = key;
    this.habit = this.repeats >= 2 && cat !== 'bait' && id !== 'flash_photo';
    this.because(cat === 'bait' ? 'THE BAIT' : cat === 'signal' ? 'THE SIGNAL' : cat === 'document' ? 'THE SHOT' : 'YOUR POSTURE');
    const breathPrev = this.breathLast;
    this.breathLast = false;
    let used = true;
    if (id === 'attune' || id === 'steward_focus' || id === 'flash_rig') used = this.doPathMove(id);
    else if (cat === 'bait') used = this.doBait(id);
    else if (cat === 'signal') this.doSignal(id, breathPrev);
    else if (cat === 'document') this.doDocument(id);
    else this.doStealth(id);
    if (!used) { this.turn--; this.lastMove = prevMove; this.repeats = prevRepeats; this.habit = false; this.ledger = []; this.nextMsg(); return; }
    if (this.habit) { this.because('USED TO IT'); this.say('It has seen that trick before and barely reacts.'); }
    this.resolveIntent(cat, id);
    this.habit = false;
    this.window = 0;
    this.game.spendMinutes(3);
    this.advancePhase();
    const mark = this.queue.length;
    if (!this.checkEnd()) {
      this.react();
      if (!this.checkEnd()) this.goldNudge();
    }
    this.closeTurn(mark);
    this.nextMsg();
  }

  /** Queue the turn's tally (before any ending lines, so you see what tipped it). */
  private closeTurn(mark: number): void {
    const list = this.ledger.filter((d) => d.n);
    this.ledger = [];
    if (!list.length) return;
    list.sort((a, b) => Math.abs(b.n) - Math.abs(a.n));
    const m: Msg = { text: '', trust: this.trust, startle: this.startle, delta: list.slice(0, 4) };
    if (this.outcome) this.queue.splice(mark, 0, m); else this.queue.push(m);
  }

  /** Trust a Gold Flash Photo needs with this camera (lower with better lenses, Naturalist, the Archivist's Lens). */
  private goldNeed(): number {
    const camLv = this.game.progress.tools.camera;
    return ([75, 65, 55, 45][camLv] ?? 75) - (prof(this.game, 'naturalist') ? 10 : 0) - goldNeedBonus(this.game);
  }

  private nudged = false;
  /** Once per encounter: when Trust first reaches Gold range, put the Flash Photo in the DOCUMENT slot and say so,
   *  because Trust 100 ends the encounter and the window is easy to miss. */
  private goldNudge(): void {
    if (this.nudged || this.obs.photo || this.trust < this.goldNeed() || this.trust >= 100) return;
    if (!this.hasFilm()) return;
    const e = dexEntry(this.game, this.def.id);
    if (e?.photo) return;
    this.nudged = true;
    const swapped = this.game.kit.document !== 'flash_photo';
    if (swapped) this.game.kit.document = 'flash_photo';
    if (this.has('flashImmune')) {
      this.say(`Trust is high enough for a GOLD LONG EXPOSURE!${swapped ? ' FLASH PHOTO is now in your DOCUMENT slot.' : ''} A flash passes through it: hold steady and focus before Trust hits 100.`);
      return;
    }
    this.say(`Trust is high enough for a GOLD PHOTO!${swapped ? ' FLASH PHOTO is now in your DOCUMENT slot.' : ''} Shoot before Trust hits 100.`);
  }

  /** The three path moves (Valley Resonance). */
  private doPathMove(id: string): boolean {
    const n = this.def.name;
    if (id === 'attune') {
      // The note can't be held two turns running.
      this.attuneMissed = this.attuneTurn === this.turn - 1;
      if (this.attuneMissed) { this.addStartle(6); this.say('You reach for the hum again, but the note slips away. It flinches at the silence.'); return true; }
      this.attuneTurn = this.turn;
      this.because('ATTUNED');
      this.say('You hum, low, the way the Choir does at the fountain.');
      this.addTrust(8);
      this.obs.behavior = true;
      this.say(`The ${n} tilts its head, and for a moment you both know what it will do next.`);
      return true;
    }
    if (id === 'steward_focus') {
      this.stewarded = true;
      this.because('STEWARD FOCUS');
      this.addStartle(-12);
      this.say('You set down everything you carry and simply keep watch, the way a steward does.');
      if (this.startle <= 0) { this.addTrust(10); sfx.trustChime(); this.say(`The quiet holds. The ${n} steps closer. (+10 Trust)`); }
      else this.addTrust(4);
      return true;
    }
    // Flash-Rig: a lurid shot for the buyers.
    if (this.game.inv.count('film_roll') <= 0) { this.say('No film for the rig.'); return false; }
    this.game.inv.remove('film_roll', 1);
    this.exposeFrame();
    this.rigged = true;
    this.because('FLASH-RIG');
    this.say('You fire the Flash-Rig: three bulbs at once.', () => { this.flash = 1; sfx.shutter(); this.shake = 0.4; });
    this.addTrust(6); this.addStartle(25);
    const left = this.game.inv.add('tabloid_print', 1);
    if (left) this.game.storage.add('tabloid_print', left);
    this.game.progress.days.rig = this.game.clock.day;
    this.say(`A glossy, lurid shot of the ${n}. The buyers will love it. (Tabloid Print)`);
    return true;
  }

  private doBait(id: string): boolean {
    const n = this.def.name;
    const it = ITEMS[id];
    if (!it || baitCount(this.game, id) <= 0) { this.say(`You're out of ${it?.name ?? 'bait'}! Pick another with KIT.`); return false; }
    if (prof(this.game, 'outfitter') && this.rnd() < 0.5) this.say(`You toss the ${it.name}, and get it back after. (Master Outfitter)`);
    else { takeBait(this.game, id); this.say(`You toss the ${it.name}.`); }
    if (id === 'brimstone_incense') {
      this.because('INCENSE');
      this.incenseTurns = 5;
      this.say('Cedar smoke curls around you. Predator Startle spikes are halved for 5 turns.');
      if (this.has('beast')) { this.addTrust(25); this.addStartle(-20); this.obs.behavior = true; this.say(`The ${n} breathes the smoke and calms!`); }
      return true;
    }
    if (id === 'wisp_oil') this.game.wispNight = this.game.clock.day;
    if (id === 'lunar_dew') this.game.lunarNight = this.game.clock.day;
    if (this.has('foodImmune') && id !== 'wisp_oil' && id !== 'lunar_dew') { this.because('IGNORES FOOD'); this.addStartle(3); this.verdict = 'bad'; this.say(`The ${n} ignores physical food.`); return true; }
    if (this.has('dodgeBait') && !this.mimicUsed) { this.because('DODGED BAIT'); this.addStartle(6); this.verdict = 'bad'; this.say(`The ${n} bats the ${it.name} away! (Try Mimic Call first.)`); return true; }
    if (this.has('wendigo') && this.eyesRed) { this.because('EYES FLARED'); this.addStartle(20); this.say('Its eyes blaze -- it lunges at the movement!'); return true; }
    if (this.has('pukwudgie') && this.turn === 1 && id === 'wild_honeycomb') this.honeyFed = true;
    const lunar = id === 'lunar_dew' && this.def.tier >= 3;
    if (this.def.lures.includes(id) || lunar) {
      this.because('LOVED BAIT'); this.baitSeen[id] = 'love';
      this.addTrust(lunar ? 45 : 30);
      this.fedBait = true;
      this.obs.behavior = true;
      sfx.trustChime();
      this.verdict = 'good';
      this.say(`The ${n} LOVES the ${it.name}! Trust soars.`);
    } else if (this.def.dislikes?.includes(id)) {
      this.because('DISLIKED BAIT'); this.baitSeen[id] = 'dislike';
      this.addStartle(15); this.verdict = 'bad';
      this.say(`The ${n} recoils from the ${it.name}!`);
    } else {
      this.because('WARY OF BAIT'); this.baitSeen[id] = 'meh';
      this.addTrust(6);
      this.addStartle(2);
      this.fedBait = true;
      this.say(`The ${n} sniffs the ${it.name} warily.`);
    }
    return true;
  }

  private doSignal(id: string, breathPrev: boolean): void {
    const n = this.def.name;
    this.say(`You use the ${moveName(id)}.`);
    if (id === 'mimic_call') this.mimicUsed = true;
    if (id === 'parabolic_dish') this.stanceKnown = true;
    // Suppress a howl first, before any branch below returns, so the dish or radio silences the Howler on every path.
    if (this.has('howl') && (id === 'static_radio' || id === 'parabolic_dish')) { this.howlSuppressed = true; this.say('Your signal drowns out its howling!'); }
    const win = (trust: number, msg: string, calm = 0) => {
      this.because('MOVE SUITED IT');
      this.addTrust(trust); if (calm) this.addStartle(-calm);
      this.obs.behavior = true; sfx.trustChime(); this.say(msg); this.verdict = 'good';
    };
    if (this.def.id === 'mothman' && id === 'dim_lantern' && this.game.progress.tools.lantern >= 2) return win(30, 'The High-Beam Lantern blazes -- the Mothman glides toward the light, transfixed!');
    if (this.has('loudSpook') && LOUD.has(id)) { this.because('TOO LOUD'); this.addStartle(30); this.verdict = 'bad'; this.say(`The noise shrieks through the rafters! The ${n} recoils.`); return; }
    if (this.has('lanternMesmer') && id === 'dim_lantern') return win(35, `Mesmerized, the ${n} sways toward the lantern light.`);
    // Amara calibrated it on the ridge: it finds a calm voice between stations for anyone.
    if (id === 'static_radio' && this.game.progress.flags.has('radio_calibrated') && !this.has('loudSpook')) {
      this.addTrust(this.has('radioCalm') || this.has('radioTune') ? 10 : 8); this.addStartle(-6);
    }
    if (id === 'static_radio' && this.game.look.hat === 'tinfoil_hat' && !this.has('loudSpook')) this.addTrust(4);
    if (this.has('radioCalm') && id === 'static_radio') return win(30, `Static hums... the ${n} visibly relaxes.`, 15);
    if (this.has('radioTune') && id === 'static_radio') return win(35, 'You tune the dial... a calm voice answers between stations.');
    if (this.has('acoustic') && id === 'mimic_call') return win(35, `The ${n} answers your call with a gentle bellow!`);
    if (this.has('mimicLove') && id === 'mimic_call') return win(20, `The ${n} chatters back, delighted!`);
    if (this.has('bellWeak') && (id === 'brass_bell' || id === 'static_radio')) return win(30, `The ${n} flinches, then cocks its head, entranced.`, 10);
    if (this.has('bellBreath') && id === 'brass_bell' && breathPrev) return win(35, 'Holding steady, you ring the bell. Its shadowy form solidifies!');
    if (this.has('beast') && id === 'silver_bell' && breathPrev) return win(30, 'The silver tone rings out over your stillness. The beast lowers its hackles.', 15);
    if (this.has('stillness') && id === 'dim_lantern' && breathPrev) return win(30, `Perfectly still, you raise the lantern. The ${n} steps closer.`);
    if (this.has('proud') && (id === 'brass_bell' || id === 'parabolic_dish')) return win(25, `You stand your ground. The ${n} respects that.`);
    if (this.has('vocal') && id === 'parabolic_dish') return win(30, `The dish catches its calls perfectly. The ${n} seems flattered.`);
    if (id === 'foghorn_call') {
      if (this.has('coastal')) return win(30, `The foghorn moans out over the water, and far off a bell buoy answers. The ${n} turns toward the sound, settled, as if it knows the call.`, 10);
      this.because('WRONG CALL'); this.addStartle(15); this.verdict = 'bad'; this.say(`The foghorn blares across the water. The ${n} doesn't care for it at all.`); return;
    }
    if (id === 'alphorn_call') {
      if (this.has('alpine')) return win(30, `The long, low note rolls out over the mountain. The ${n} lifts its head as if it has heard it all its life.`, 10);
      this.because('WRONG CALL'); this.addStartle(15); this.verdict = 'bad'; this.say(`The alphorn's blare bounces off the rock. The ${n} does not care for it at all.`); return;
    }
    if (id === 'signal_lantern') {
      if (this.has('gorge')) return win(30, `You slide the signal lantern's shutter open. The pale beam crosses the ${n}, and it turns toward the light as if remembering an old road.`, 10);
      this.addStartle(15); this.verdict = 'bad'; this.say(`The signal lantern's beam swings over the ${n}. Something about the place is wrong, and it flinches away.`); return;
    }
    if (STANCE_COUNTERS[this.stance].includes(id)) {
      this.because('MATCHED ITS MOOD');
      this.addTrust(20); this.addStartle(-10); this.obs.behavior = true; sfx.trustChime(); this.verdict = 'good';
      this.say(`It works! The ${this.stance} ${n} settles down.`);
    } else {
      this.because('WRONG FOR ITS MOOD');
      this.addTrust(3); this.addStartle(6); this.verdict = 'bad';
      this.say(`The ${moveName(id)} isn't what the ${this.stance} ${n} wants.`);
    }
  }

  private doDocument(id: string): void {
    const n = this.def.name;
    if (id === 'quick_sketch') {
      if (this.trust >= 15 || this.has('squonk')) {
        this.because('FIELD SKETCH');
        this.obs.sketch = true; this.addTrust(4); this.addStartle(this.has('squonk') ? 0 : 4);
        this.say(`You sketch the ${n} quickly. Field notes recorded!`);
      } else { this.because('TOO EARLY'); this.addStartle(3); this.say(`It's too skittish to sketch yet. Build some Trust first.`); }
      return;
    }
    if (id === 'plaster_cast') {
      if (this.trust >= 40) {
        this.because('TRACK CAST');
        this.obs.cast = true; this.addStartle(8);
        this.say('You press plaster into a fresh track. Physical evidence collected!');
      } else { this.because('TOO EARLY'); this.addStartle(12); this.say(`You kneel to cast a track and the ${n} backs away.`); }
      return;
    }
    // A flash is useless on the flash-immune ones: they need a steady Long Exposure instead.
    if (this.has('flashImmune')) { this.longExposure(); return; }
    // Flash Photo
    this.because('FLASH PHOTO');
    this.say('You raise the camera...', () => { this.flash = 1; sfx.shutter(); });
    const chronos = this.gear('chronos_shutter');
    if (this.has('surfacing') && !this.surfaced) { this.addStartle(4); this.say('Only bubbles on the film. Wait for it to surface!'); return; }
    if (this.has('feedFirst') && !this.fedBait) { this.addStartle(40); this.say('The flash panics it! You should have offered food first.'); return; }
    if (this.window > 0) {
      if (!this.game.inv.remove('film_roll', 1)) { this.addStartle(4); this.say('The shutter clicks on an empty camera.'); return; }
      this.exposeFrame();
      this.obs.photo = true; this.obs.behavior = true;
      this.addTrust(12);
      this.say('You catch the display full-frame. GOLD PHOTO captured!');
      return;
    }
    if (this.game.inv.count('film_roll') <= 0) { this.addStartle(4); this.say('No film left. The shutter clicks on nothing.'); return; }
    this.game.inv.remove('film_roll', 1);
    this.exposeFrame();
    if (this.has('flashLove')) { this.addTrust(25); this.obs.photo = true; this.say(`The ${n} basks in the flash! GOLD PHOTO captured!`); return; }
    if (!this.focusSharp) { this.because('BLURRED SHOT'); this.addStartle(6); this.say('Out of focus: the shot smears. (Press A when the marker is in the green.)'); return; }
    const camLv = this.game.progress.tools.camera;
    if (chronos || this.trust >= this.goldNeed()) {
      this.obs.photo = true; this.addStartle(chronos ? 0 : 5);
      this.say('Click! A crisp, perfectly lit GOLD PHOTO!');
    } else {
      this.because('FLASH TOO EARLY');
      this.addStartle(Math.round((this.has('flashSpook') ? 60 : 35) * (camLv >= 2 ? 0.5 : 1)));
      this.say(this.has('flashSpook') ? `The flash terrifies the ${n}!` : 'Too early -- the flash startles it. Blurry shot.');
    }
  }

  /**
   * Long Exposure (flash-immune species: Snarly Yow, Nachtkrapp, Hooper Strait Phantom).
   * A flash passes straight through them, so no Startle and no flash: hold the camera steady, land the
   * focus beat, and shoot at gold range (Trust >= goldNeed(), or during a PHOTO WINDOW).
   */
  private longExposure(): void {
    const n = this.def.name;
    this.say('You steady the camera for a long exposure. A flash would pass right through it.');
    if (this.game.inv.count('film_roll') <= 0) { this.addStartle(4); this.say('No film left. The shutter clicks on nothing.'); return; }
    this.game.inv.remove('film_roll', 1);
    this.exposeFrame();
    if (this.window > 0 || (this.focusSharp && this.trust >= this.goldNeed())) {
      this.obs.photo = true; this.obs.behavior = true;
      this.say(`The long exposure holds. GOLD PHOTO of the ${n} captured, and it never even flinched!`);
    } else if (!this.focusSharp) {
      this.say('Out of focus: the long exposure smears. (Press A when the marker is in the green.)');
    } else {
      this.say(`Too early -- the ${n} shifts before the shutter closes. Blurred shot. (Reach ${this.goldNeed()}% Trust first.)`);
    }
  }

  private doStealth(id: string): void {
    const n = this.def.name;
    if (id === 'hold_breath') {
      this.breathLast = true;
      this.because('HELD STILL');
      if (this.has('proud')) { this.because('COWERED'); this.addTrust(-15); this.say(`You cower... the ${n} sneers at your weakness. Trust drops!`); return; }
      if (this.has('wendigo') && this.eyesRed) {
        this.addTrust(25); this.addStartle(-10); this.obs.behavior = true; sfx.trustChime();
        this.say('You freeze as its eyes blaze. It loses its hunger... and grows curious.');
        return;
      }
      this.addStartle(-25); this.addTrust(2);
      this.say('You hold your breath and go still. Startle drops.');
      return;
    }
    this.crouchCount++;
    this.because('CREPT CLOSER');
    if (this.has('stillness')) { this.because('MOVED TOO MUCH'); this.addTrust(-10); this.addStartle(8); this.say(`The ${n} tracks your movement and tenses. Trust drops.`); return; }
    if (this.has('crouchHate')) { this.because('PROVOKED IT'); this.addStartle(15); this.say(`Creeping closer only provokes the ${n}!`); return; }
    if (this.has('feedFirst') && !this.fedBait) { this.addStartle(30); this.say('It squeals in alarm at your approach! Feed it first.'); return; }
    let gain = 8;
    let msg = 'You crouch-step closer, low and quiet.';
    if (this.has('slopeCrouch') && this.setup.slope) { gain = 16; this.obs.behavior = true; msg = 'Low on the steep slope, you match its tilted gait. Double Trust!'; }
    if (this.has('surfacing') && !this.surfaced) { gain = 20; this.obs.behavior = true; msg = 'While it is submerged, you slip right up to the bank!'; }
    if (this.has('crouch3')) msg += ` (Crouch ${Math.min(3, this.crouchCount)}/3)`;
    this.addTrust(gain); this.addStartle(2);
    this.say(msg);
  }

  /** The cryptid's half of the turn. */
  private react(): void {
    const d = this.def, n = d.name, inv = this.game.inv;
    if (this.has('pukwudgie') && this.turn === 1 && !this.honeyFed) {
      const idx = inv.slots.findIndex((s) => s && !['tool', 'gear'].includes(ITEMS[s.id].kind));
      if (idx >= 0) { const sid = inv.slots[idx]!.id, nm = ITEMS[sid].name; noteStolen(this.game, sid, 1, 'pukwudgie'); inv.removeAt(idx, 1); this.say(`The Pukwudgie snatches your ${nm}! (Honeycomb on Turn 1 prevents this.)`); }
    }
    if (this.has('thief') && this.gainThisTurn < 10 && this.rnd() < 0.6) {
      const bait = this.game.kit.bait;
      if (inv.count(bait) > 0 && this.rnd() < 0.5) {
        noteStolen(this.game, bait, 1, d.id);
        inv.remove(bait, 1);
        this.say(`The ${n} snatches a ${ITEMS[bait].name} and scampers back!`);
      }
    }
    let passive = this.has('squonk') ? 4 : PASSIVE[d.temperament] ?? 3;
    const meadow = ['PINE_TRAIL_AND_ORCHARD', 'RADIO_RIDGE_AND_CROSSROADS', 'CABIN_YARD'].includes(this.game.cur.id);
    if (this.game.look.hat === 'jackalope_cap' && d.temperament === 'skittish' && meadow) passive = Math.max(0, passive - 2);
    if (this.nightCloak && this.turn <= 2) passive = 0;
    // Attuned: humming with it, nothing you did this turn reads as a threat.
    if (this.attuneTurn === this.turn) passive = 0;
    // Knocked down earlier today: your hands still aren't steady.
    if (shaken(this.game)) passive += 2;
    // The closer you get, the more it notices: the last stretch is the dangerous one.
    if (this.trust >= 50) passive += Math.max(0, Math.floor(this.trust / 25) - 1);
    // The rhythm of the turn it just had: an opening lets it breathe, a guarded beat keeps it on edge.
    const beat = BEAT_OF[this.intent];
    if (beat === 'open') passive = Math.round(passive * 0.5);
    else if (beat === 'guarded') passive += 1;
    this.because(beat === 'open' ? 'QUIET MOMENT' : this.trust >= 50 ? 'CLOSE QUARTERS' : 'GROWS WARIER');
    this.addStartle(passive);
    if (this.has('squonk')) this.say('The Squonk weeps louder.');
    if (this.has('aggressive') && !this.breathLast) { this.because('IT ROLLS CLOSER'); this.addStartle(8); this.say(`The ${n} hisses and rolls closer! (Hold Breath to calm it.)`); }
    if (this.has('odor') && !this.gear('scent_mask')) { this.because('THE STENCH'); this.addStartle(12); this.say('The stench is overwhelming! (A Scent Mask would help.)'); }
    if (this.has('sulfur') && !this.gear('scent_mask')) { this.because('SULFUR FUMES'); this.addStartle(12); this.say('Sulfur fumes make you cough! (A Scent Mask would help.)'); }
    if (this.has('howl') && !this.howlSuppressed) { this.because('ITS HOWL'); this.addStartle(20); this.say('HOOOOWL! The roar rattles your nerves.'); }
    if (this.has('surfacing')) { this.surfaced = !this.surfaced; this.say(this.surfaced ? `${n} surfaces! Now's your photo.` : `${n} slips beneath the water.`); }
    if (this.has('wendigo')) { this.eyesRed = !this.eyesRed; this.say(this.eyesRed ? 'Its eyes flare RED!' : 'Its eyes dim to embers.'); }
    if (this.incenseTurns > 0) this.incenseTurns--;
    if (this.has('timer4') && this.turn >= 4) {
      this.say(`The ${n} lets go and slides away downhill!`);
      this.outcome = 'fled';
      return;
    }
    if (this.turn >= SHOT_LIMIT) {
      this.say(`The ${n} loses interest and wanders off into the trees.`);
      this.outcome = 'fled';
      return;
    }
    if (this.has('phaseOut') && this.game.wispNight !== this.game.clock.day && this.rnd() < 0.08) {
      this.say(`The ${n} flickers... and phases out of sight. (Wisp-Light Oil prevents this.)`);
      this.outcome = 'fled';
      return;
    }
    if (this.turn % 2 === 0 && d.stances.length > 1) {
      const next = d.stances.filter((s) => s !== this.stance);
      this.stance = next[Math.floor(this.rnd() * next.length)];
      if (this.stanceKnown || this.turn > 1) this.say(`It shifts its stance: now ${this.stance}.`);
      // Zoomed tight, a sudden shift fills the frame and rattles you both.
      if (this.zoomOn) { this.because('TIGHT ZOOM'); this.addStartle(3); this.say('Zoomed in tight, the sudden shift startles you both.'); }
    }
    if (!this.stanceKnown) { this.stanceKnown = true; this.say(`You read its body language: ${this.stance}.`); }
    this.rollIntent();
  }

  /** The kind of move being resolved this turn (for profession bonuses). */
  private curCat: Category | null = null;

  /** Startle reached 100 (the hard ending, as opposed to backing off or running out of shots). */
  private startled = false;

  private checkEnd(): boolean {
    if (this.outcome) return true;
    const n = this.def.name;
    if (this.trust >= 100) {
      this.outcome = 'logged';
      // The piece resolves on the creature's own instrument (or the old fanfare with the music off).
      this.say(`Trust 100%! The ${n} accepts your presence.`, () => { if (!music.stinger('log', instForMap(this.game.cur.id))) sfx.fanfare(); });
      this.reward();
      return true;
    }
    if (this.startle >= 100) {
      this.startled = true;
      if (charges(this.game, this.def)) {
        this.outcome = 'forced';
        this.say(this.def.id === 'wendigo' ? 'The eyes flare red. The cold comes all at once, and then nothing.' : `The ${n} charges straight at you!`, () => { this.shake = 1.4; sfx.thunder(); });
        return true;
      }
      const apex = this.game.look.outfit === 'wendigo_mantle' || this.game.look.hat === 'antler_crown';
      if (this.def.temperament === 'predator' && !apex) {
        this.outcome = 'forced';
        this.say(`The ${n} lunges! You scramble back to the trail. (-15 energy)`, () => { this.shake = 1; });
      } else {
        this.outcome = 'bolted';
        this.say(`The ${n} bolts into the shadows!`);
      }
      return true;
    }
    return false;
  }

  private reward(): void {
    const g = this.game, d = this.def, e = dexEntry(g, d.id);
    const firstLog = !e.logged;
    const firstVariant = this.setup.variant !== 'normal' && !e[this.setup.variant];
    const before = stars({ ...e, ...this.mergedObs(e) });
    this.say(firstLog ? `${d.name} LOGGED in the Cryptid-Dex!` : `${d.name} entry updated.`);
    if (firstVariant) this.say(`${this.setup.variant === 'albino' ? 'Albino' : 'Static-Charged'} Rare Variant logged!`);
    // Specimens are rare: if the bag is full, it goes home to the cabin Storage Crate instead.
    // Keep the Quiet: logged with Startle at zero after a Steward Focus, the specimen comes twice.
    const quiet = this.stewarded && this.startle <= 0 && pathOf(g) === 'preservation';
    const left = g.inv.add(d.drop.id, quiet ? 2 : 1);
    const crated = left > 0 && g.storage.add(d.drop.id, left) === 0;
    if (quiet) this.say(`Not a sound the whole time. You find a second ${d.drop.name}. (Steward Focus)`);
    this.say(!left ? `Received specimen: ${d.drop.name}!`
      : crated ? `Your bag is full, so the ${d.drop.name} goes home to your Storage Crate.`
      : `Your bag AND storage crate are full... the ${d.drop.name} was lost.`);
    if (firstLog) this.say('A Museum Specimen is now available for the Historical Society.');
    const after = stars({ ...e, ...this.mergedObs(e), logged: true });
    if (after === 3 && before < 3) this.say('3-STAR MASTERY: Gold Photo + Specimen!');
    else if (!this.obs.photo && !e.photo) this.say(this.has('flashImmune')
      ? 'Tip: it ignores a flash. Put FLASH PHOTO in your DOCUMENT slot (KIT) for a steady Long Exposure at 75%+ Trust to complete 3-Star mastery.'
      : 'Tip: a Gold Flash Photo completes 3-Star mastery. Put FLASH PHOTO in your DOCUMENT slot (KIT) and shoot at 75%+ Trust.');
  }

  private mergedObs(e: { sketch: boolean; cast: boolean; behavior: boolean; photo: boolean }) {
    return {
      sketch: e.sketch || this.obs.sketch, cast: e.cast || this.obs.cast,
      behavior: e.behavior || this.obs.behavior, photo: e.photo || this.obs.photo,
    };
  }

  /** Commit observations and outcome to game state (runs once, as the wipe-out starts). */
  private finish(): void {
    const g = this.game, e = dexEntry(g, this.def.id);
    const before = stars(e), wasLogged = e.logged;
    const v = this.setup.variant, hadVariant = v === 'albino' ? e.albino : v === 'static' ? e.static : true;
    Object.assign(e, this.mergedObs(e));
    if (this.outcome === 'logged') {
      e.logged = true;
      if (this.setup.variant === 'albino') e.albino = true;
      if (this.setup.variant === 'static') e.static = true;
    }
    // Album prints, hunches, XP and milestone news belong to a real log (Trust 100), not a fled/bolted ending.
    if (this.outcome === 'logged') {
      if (isRegional(this.def.id)) railLogged(g, this.def, v, !wasLogged, !hadVariant);
      else g.onLogged(this.def, v, before, !wasLogged, !hadVariant);
    }
    if (this.outcome === 'forced' && !charges(g, this.def)) g.stamina = Math.max(0, g.stamina - 15);
    afterEncounter(g, this.def, this.startled);
    if (this.outcome === 'logged' && this.def.id === 'sheepsquatch') g.progress.days.sheep_met = g.clock.day;
    if (this.outcome === 'bolted') conduct(g, 'scared');
    if (this.outcome === 'forced') conduct(g, 'forced');
    if (this.outcome === 'logged' && this.startle < 40) conduct(g, 'gentle');
    resonanceAfterEncounter(g, this.outcome === 'logged', this.startle, this.rigged);
    if (this.outcome === 'bolted' || this.outcome === 'forced') g.progress.markWary(this.def.id, g.clock.day + 3);
    else if (this.outcome === 'logged') delete g.progress.wary[this.def.id];
    g.encounterEnded();
  }

  /* ------------------------------------------------------------ */
  /* Update                                                        */
  /* ------------------------------------------------------------ */

  /* ------------------------------------------------------------ */
  /* Intent, signature tells and the bold move                     */
  /* ------------------------------------------------------------ */

  private hasFilm(): boolean { return this.game.inv.count('film_roll') > 0; }

  /** A spent roll carries an exposure home; the first one names the darkroom. */
  private exposeFrame(): void {
    if (!exposeFilm(this.game, this.def.id)) return;
    if (isRegional(this.def.id)) {
      const stop = this.game.rail.trip?.stop;
      this.say(stop === 'tidewater'
        ? 'Frame exposed. The chandlery has its own darkroom: drop the film there and collect the negatives the next morning.'
        : stop === 'ghost'
        ? 'Frame exposed. The company store has its own darkroom: drop the film there and collect the negatives the next morning.'
        : 'Frame exposed. The Kaeserei has its own darkroom: drop the film there and collect the negatives the next morning.');
      return;
    }
    this.say('Frame exposed. Dr. Okafor develops film in the darkroom over the diner.');
  }

  /** Roll the creature's next move: a signature tell every third turn for mythics, else a temperament-weighted intent.
   *  A rhythm governor keeps the beats varied: no third guarded turn in a row, no third opening, and a fresh read most turns. */
  private rollIntent(): void {
    if (this.rolled) { this.beatHist.push(BEAT_OF[this.intent]); if (this.beatHist.length > 6) this.beatHist.shift(); }
    this.rolled = true;
    this.window = 0;
    this.intentSig = false;
    const sig = SIGNATURES[this.def.id];
    if (sig && this.turn > 0 && this.turn % 3 === 0) {
      this.intent = 'display';
      this.lastIntent = 'display';
      this.intentSig = true;
      this.intentTag = sig.tells[Math.min(this.sigPhase, sig.tells.length - 1)] ?? 'IT WATCHES';
      this.window = 1;
      return;
    }
    const t = this.def.temperament;
    const pool: Intent[] = t === 'predator' ? ['charge', 'charge', 'feint', 'watch', 'approach', 'settle']
      : t === 'territorial' ? ['display', 'display', 'charge', 'watch', 'approach', 'settle']
        : t === 'spectral' ? ['watch', 'watch', 'feint', 'withdraw', 'display', 'settle']
          : t === 'skittish' ? ['withdraw', 'withdraw', 'forage', 'watch', 'feint', 'settle']
            : ['forage', 'forage', 'approach', 'watch', 'display', 'settle'];
    if (this.wary) pool.push('charge', 'watch');
    const n = this.beatHist.length, b1 = this.beatHist[n - 1], b2 = this.beatHist[n - 2];
    const calm: Intent[] = ['settle', 'forage'];
    const tense = pool.filter((i) => BEAT_OF[i] !== 'open');
    let pick = pool[Math.floor(this.rnd() * pool.length)];
    if (b1 === 'guarded' && b2 === 'guarded') pick = calm[Math.floor(this.rnd() * calm.length)];
    else if (b1 === 'open' && b2 === 'open') pick = tense[Math.floor(this.rnd() * tense.length)];
    else if (pick === this.lastIntent && this.rnd() < 0.7) pick = pool[Math.floor(this.rnd() * pool.length)];
    // The first turn is never an ambush: give a read first.
    if (this.turn === 0 && BEAT_OF[pick] === 'guarded' && pick !== 'withdraw') pick = 'watch';
    this.intent = pick;
    this.lastIntent = pick;
    this.intentTag = INTENT_LABEL[pick];
    if (pick === 'display' || pick === 'forage' || pick === 'settle') this.window = 1;
  }

  private answers(intent: Intent, cat: Category, id: string): boolean {
    const bell = id === 'brass_bell' || id === 'silver_bell' || id === 'parabolic_dish';
    switch (intent) {
      case 'charge': return id === 'hold_breath' || bell;
      case 'feint': return id === 'hold_breath';
      case 'approach': return cat === 'bait' || id === 'crouch_step' || id === 'dim_lantern';
      case 'forage': return cat === 'bait' || id === 'quick_sketch';
      case 'display': return bell || id === 'flash_photo' || id === 'dim_lantern';
      case 'watch': return id === 'hold_breath' || id === 'quick_sketch' || id === 'plaster_cast';
      case 'withdraw': return cat === 'bait' || id === 'mimic_call' || id === 'crouch_step';
      case 'settle': return !LOUD.has(id) && id !== 'flash_photo' && id !== 'plaster_cast' && id !== 'parabolic_dish';
    }
    return false;
  }

  /** Resolve the read: answering the tell earns Trust; ignoring a charge costs dearly. An opening pays extra to those who use it. */
  private resolveIntent(cat: Category, id: string): void {
    const sig = this.intentSig ? SIGNATURES[this.def.id] : undefined;
    const answered = (id === 'attune' && !this.attuneMissed) || (sig ? sig.answer.includes(id) : this.answers(this.intent, cat, id));
    const beat = BEAT_OF[this.intent];
    const sudden = this.intent === 'charge' || this.intent === 'feint';
    if (this.intent === 'charge' && !answered) {
      this.because('IT CHARGED');
      this.addStartle(20);
      this.shake = 1;
      this.say('It charges! You reel back and barely keep your feet.');
      if (this.zoomOn) { this.because('TIGHT ZOOM'); this.addStartle(4); this.say('Zoomed in tight, the lunge fills the frame.'); }
      return;
    }
    if (answered) {
      this.because(sig ? 'READ ITS SIGNAL' : this.intent === 'charge' ? 'HELD YOUR GROUND' : 'READ ITS TELL');
      const trust = sig ? 14 : this.intent === 'charge' ? 10 : 7;
      const calm = sig ? 8 : this.intent === 'charge' ? 12 : 4;
      this.addTrust(trust); this.addStartle(-calm); this.obs.behavior = true;
      sfx.trustChime();
      this.say(sig ? sig.good : this.intent === 'charge' ? 'You hold your ground, and it pulls up short.' : this.timingLine(true));
      if (beat === 'open' && !sig) {
        this.because('THE OPENING');
        this.addTrust(3);
        this.say('You used the quiet moment. (Opening: +3 Trust)');
      }
    } else {
      this.because(sig ? 'MISREAD ITS SIGNAL' : 'MISSED ITS TELL');
      this.addStartle(sig ? 12 : beat === 'open' ? 3 : 6);
      this.say(sig ? sig.bad : this.timingLine(false));
      if (this.zoomOn && sudden) { this.because('TIGHT ZOOM'); this.addStartle(4); this.say('Zoomed in tight, its feint fills the frame and startles you both.'); }
    }
  }

  /** The second verdict of a turn: whether the move fit what the creature was doing (the tell above it).
   *  It joins the first verdict (whether the move suits its mood) with "but" or "and", so the two never read as a contradiction. */
  private timingLine(answered: boolean): string {
    const what = INTENT_NOUN[this.intent];
    if (answered) {
      if (this.verdict === 'bad') return `But your timing was right for ${what}, so it settles a little anyway.`;
      if (this.verdict === 'good') return `Your timing was right for ${what}, too. It settles a little more.`;
      return `Good timing for ${what}. It settles a little.`;
    }
    if (this.verdict === 'good') return `But the timing was wrong for ${what}, so it tenses a little.`;
    if (this.verdict === 'bad') return `The timing was wrong for ${what}, too. It tenses.`;
    return `Wrong timing for ${what}. It tenses.`;
  }

  /** Legendary beats: a line each time the encounter deepens. */
  private advancePhase(): void {
    const ph = this.trust >= 67 ? 2 : this.trust >= 34 ? 1 : 0;
    while (this.sigPhase < ph) {
      this.sigPhase++;
      const line = SIGNATURES[this.def.id]?.lines[this.sigPhase - 1];
      if (line) this.say(line);
    }
  }

  /** Push In: one bold commitment per encounter, big Trust for big Startle. */
  private pushIn(): void {
    if (this.pushed) { this.say('You already made your move. Steady, now.'); this.nextMsg(); return; }
    this.turn++;
    this.gainThisTurn = 0;
    this.breathLast = false;
    this.pushed = true;
    this.ledger = [];
    this.habit = false;
    this.because('PUSHED IN');
    this.say('You commit and step into its space.');
    this.addTrust(20);
    if (this.has('proud')) {
      this.addStartle(-8); this.obs.behavior = true;
      this.say('Standing tall before it, you earn a measure of respect.');
    } else {
      this.addStartle(18);
    }
    this.window = 0;
    this.game.spendMinutes(3);
    this.advancePhase();
    const mark = this.queue.length;
    if (!this.checkEnd()) { this.react(); this.checkEnd(); }
    this.closeTurn(mark);
    this.nextMsg();
  }

  /** Wide view merges look-alike tells (a feint and a charge both just "stiffen"); 2.0x resolves them. */
  private shownTag(): string {
    if (!this.zoomOn && !this.intentSig && (this.intent === 'charge' || this.intent === 'feint')) return 'IT STIFFENS';
    return this.intentTag;
  }

  /** The plain-English telegraph (always) and the finer read that only the tight zoom resolves. */
  private telegraph(): { plain: string; fine: string } {
    if (this.intentSig) return { plain: `${this.intentTag.charAt(0)}${this.intentTag.slice(1).toLowerCase()}. A signature tell.`, fine: 'It will do this every few turns. Answer it with what its legend suggests.' };
    const [plain, fine] = TELL[this.intent];
    const widePlain = !this.zoomOn && (this.intent === 'charge' || this.intent === 'feint') ? TELL.charge[0] : plain;
    return { plain: widePlain, fine };
  }

  /** Does this move answer what it is doing right now? (The 2.0x view confirms it on the move.) */
  private fitsTell(cat: Category, id: string): boolean {
    const sig = this.intentSig ? SIGNATURES[this.def.id] : undefined;
    return id === 'attune' ? this.attuneTurn !== this.turn : sig ? sig.answer.includes(id) : this.answers(this.intent, cat, id);
  }

  /** What you can tell, from what you already know, about how a move will go: a tag, a tone and one line. */
  private inspect(cat: Category, id: string): Risk {
    const e = dexEntry(this.game, this.def.id);
    const lore = !!e.behavior;
    const R = (tag: string, tone: Tone, note: string): Risk => ({ tag, tone, note, tell: this.zoomOn && this.fitsTell(cat, id) });
    if (cat === 'bait') {
      if (!id || baitCount(this.game, id) <= 0) return R('NONE LEFT', 'risk', 'Out of this bait. Swap it in KIT.');
      const seen = this.baitSeen[id];
      if (seen === 'love' || (lore && this.def.lures.includes(id))) return R('FAVORITE', 'safe', 'It loves this: a big Trust boost.');
      if (seen === 'dislike') return R('DISLIKED', 'risk', 'It recoiled from this before: Startle.');
      if (seen === 'meh') return R('MILD', 'unknown', 'It only sniffed this: a little Trust.');
      return R('UNTRIED', 'unknown', 'Unknown taste. A good one lands big; a bad one startles.');
    }
    if (id === 'attune') { const held = this.attuneTurn === this.turn && this.turn > 0; return R(held ? 'NOTE FADES' : 'CALMING', held ? 'caution' : 'safe', 'Hum with it: Trust, no passive Startle. Not twice running.'); }
    if (id === 'steward_focus') return R('CALMING', 'safe', 'Sets Startle down and watches quietly.');
    if (id === 'flash_rig') return R('RISKY', 'risk', 'Big Startle for a lurid print.');
    if (cat === 'signal') {
      if (lore && this.has('loudSpook') && LOUD.has(id)) return R('TOO LOUD', 'risk', 'Loud sounds make it bolt.');
      if (id === 'foghorn_call') return R(lore ? (this.has('coastal') ? 'SUITS IT' : 'WRONG CALL') : 'UNTRIED', lore ? (this.has('coastal') ? 'safe' : 'risk') : 'unknown', 'A call from the coast: it answers or it startles.');
      if (id === 'alphorn_call') return R(lore ? (this.has('alpine') ? 'SUITS IT' : 'WRONG CALL') : 'UNTRIED', lore ? (this.has('alpine') ? 'safe' : 'risk') : 'unknown', 'A call from the mountain: it answers or it startles.');
      if (!this.stanceKnown) return R('READ ITS MOOD', 'unknown', 'Its stance is not read yet. Zoom in, or wait a turn.');
      if (STANCE_COUNTERS[this.stance].includes(id)) return R('SUITS MOOD', 'safe', `Counters a ${this.stance} mood.`);
      return R('OFF MOOD', 'caution', `Not what a ${this.stance} mood wants.`);
    }
    if (cat === 'document') {
      if (id === 'quick_sketch') return this.trust >= 15 || this.has('squonk') ? R('SAFE', 'safe', 'Quiet notes. Small Startle.') : R('TOO EARLY', 'caution', 'Needs 15% Trust first.');
      if (id === 'plaster_cast') return this.trust >= 40 ? R('EVIDENCE', 'caution', 'Collects a cast. Some Startle.') : R('TOO EARLY', 'risk', 'Needs 40% Trust. Kneeling now startles it.');
      if (!this.hasFilm()) return R('NO FILM', 'risk', 'Out of film.');
      if (lore && this.has('flashImmune')) {
        return this.window > 0 || this.trust >= this.goldNeed()
          ? R('LONG EXPOSURE', 'safe', 'No flash: hold the camera steady for a Gold Long Exposure.')
          : R('LONG EXPOSURE', 'caution', `No flash, no Startle. Hold steady and focus; gold at ${this.goldNeed()}% Trust (now ${Math.round(this.trust)}%).`);
      }
      if (lore && this.has('flashLove')) return R('IT LOVES IT', 'safe', 'It basks in the flash.');
      if (this.window > 0) return R('PHOTO WINDOW', 'safe', 'Catch this display: a free gold shot.');
      if (this.gear('chronos_shutter') || this.trust >= this.goldNeed()) return R('GOLD READY', 'safe', 'Trust is high enough for a Gold Photo.');
      return R('RISKY', 'risk', `Too early: a big Startle. Gold at ${this.goldNeed()}% Trust (now ${Math.round(this.trust)}%).`);
    }
    if (id === 'hold_breath') return lore && this.has('proud') ? R('LOSES TRUST', 'risk', 'A proud one sneers at cowering.') : R('CALMS', 'safe', 'Freeze: a big drop in Startle.');
    if (lore && (this.has('crouchHate') || this.has('stillness'))) return R('PROVOKES', 'risk', 'Creeping closer sets it off.');
    return R('CLOSES IN', 'unknown', 'Creep closer for Trust, with a little Startle.');
  }

  private drawIntent(g: CanvasRenderingContext2D, W: number): void {
    const tag = this.shownTag();
    if (!tag) return;
    const tw = textWidth(tag);
    const x = Math.round((W - tw) / 2), y = 10;
    g.globalAlpha = 0.7; g.fillStyle = hex(P.VOID); g.fillRect(x - 4, y - 2, tw + 8, 9); g.globalAlpha = 1;
    const col = this.intent === 'charge' || this.intent === 'feint' ? (this.zoomOn ? (this.intent === 'charge' ? P.RED : P.AMBER) : P.AMBER)
      : this.intent === 'display' ? P.AMBER : BEAT_OF[this.intent] === 'open' ? P.FERN : P.MIST;
    drawText(g, tag, x, y, col);
    if (this.window > 0) drawTextCentered(g, 'PHOTO WINDOW', W / 2, y + 9, P.LANTERN);
  }

  private layout(): { boxY: number; boxH: number; arenaH: number; s: number; cells: Rect[] } {
    const W = this.game.w, H = this.game.h;
    const boxH = 54, boxY = H - boxH;
    const arenaH = boxY;
    const s = arenaH >= 190 ? 4 : arenaH >= 125 ? 3 : 2;
    const cw = Math.floor((W - 12) / 2);
    const cells: Rect[] = [];
    for (let i = 0; i < 6; i++) cells.push({ x: 6 + (i % 2) * cw, y: boxY + 3 + Math.floor(i / 2) * 10, w: cw - 2, h: 9 });
    cells.push({ x: 6, y: boxY + 33, w: W - 12, h: 9 });
    return { boxY, boxH, arenaH, s, cells };
  }

  update(game: Game, dt: number): void {
    this.t += dt;
    // Now and then the creature calls, close enough for the camcorder mic to pick it up.
    if (this.phase !== 'alert' && this.phase !== 'wipeIn' && this.phase !== 'wipeOut' && !this.outcome) {
      this.callT -= dt;
      if (this.callT <= 0) { this.callT = 6 + this.rnd() * 6; sfx.creature(this.def.temperament); }
    }
    this.flash = Math.max(0, this.flash - dt * 2.5);
    this.shake = Math.max(0, this.shake - dt * 3);
    const k = Math.min(1, dt * 6);
    const tgtT = this.cur?.trust ?? this.trust, tgtS = this.cur?.startle ?? this.startle;
    if (tgtS > this.shownStartle + 0.5 && this.shake <= 0) this.shake = 0.5;
    this.shownTrust += (tgtT - this.shownTrust) * k;
    this.shownStartle += (tgtS - this.shownStartle) * k;
    this.shownZoom += ((this.zoomOn ? 1 : 0) - this.shownZoom) * Math.min(1, dt * 8);
    if (Math.abs((this.zoomOn ? 1 : 0) - this.shownZoom) < 0.01) this.shownZoom = this.zoomOn ? 1 : 0;
    for (const p of this.pops) p.t -= dt;
    this.pops = this.pops.filter((p) => p.t > 0);
    const inp = game.input;

    switch (this.phase) {
      case 'alert':
        if (this.t > 0.6) { this.phase = 'wipeIn'; this.t = 0; }
        return;
      case 'wipeIn':
        if (this.t > 0.75) { this.t = 0; this.intro(); }
        return;
      case 'wrap':
        // The exit beat plays on its own; A (after a moment) moves on.
        if (this.t > this.wrapDur || (this.t > 0.8 && (inp.pressed('a') || inp.pressed('b') || inp.taps.length))) { this.phase = 'wipeOut'; this.t = 0; }
        return;
      case 'wipeOut':
        if (this.t > 0.9) this.closed = true;
        return;
      case 'msg': {
        if (!this.cur) { this.nextMsg(); return; }
        const len = this.cur.text.length;
        if (this.shown < len) {
          this.shown = Math.min(len, this.shown + dt * textRate(75));
          if (inp.pressed('a') || inp.pressed('b') || inp.taps.length) this.shown = len;
          return;
        }
        if (inp.pressed('a') || inp.pressed('b') || inp.taps.length) { sfx.blip(); this.nextMsg(); }
        return;
      }
      case 'menu': {
        const L = this.layout();
        const prev = this.menuIdx;
        if ((inp.repeat('left') || inp.repeat('right')) && this.menuIdx < 6) this.menuIdx ^= 1;
        if (inp.repeat('up')) this.menuIdx = this.menuIdx === 6 ? 4 : (this.menuIdx + 4) % 6;
        if (inp.repeat('down')) this.menuIdx = this.menuIdx === 6 ? 0 : this.menuIdx >= 4 ? 6 : this.menuIdx + 2;
        if (prev !== this.menuIdx) sfx.blip();
        let pick = inp.pressed('a') ? this.menuIdx : -1;
        let zoomHit = inp.pressed('dex');
        for (const t of inp.taps) {
          if (inRect(this.zoomRect(), t.x, t.y)) { zoomHit = true; continue; }
          const hit = L.cells.findIndex((r) => inRect(r, t.x, t.y));
          if (hit >= 0) { this.menuIdx = hit; pick = hit; }
        }
        if (zoomHit) { this.toggleZoom(); return; }
        if (pick < 0) return;
        sfx.confirm();
        if (pick < 4) {
          const cat = CATS[pick];
          const id = this.game.kit[cat];
          if (cat === 'bait' && (!id || baitCount(this.game, id) <= 0)) {
            const alts = availableBaits(this.game);
            if (!alts.length) { this.say('You have no bait! Forage or grow some lures.'); this.nextMsg(); return; }
            this.game.kit.bait = alts[0];
          }
          if (cat === 'signal' && !options(this.game, 'signal').includes(id)) this.game.kit.signal = 'dim_lantern';
          // A path move that's no longer yours (the valley turned) falls back to the plain one.
          if (cat === 'document' && !options(this.game, 'document').includes(this.game.kit.document)) this.game.kit.document = 'quick_sketch';
          if (cat === 'stealth' && !options(this.game, 'stealth').includes(this.game.kit.stealth)) this.game.kit.stealth = 'hold_breath';
          if (cat === 'document' && this.game.kit.document === 'flash_photo' && !this.hasFilm()) {
            this.say('Your camera is out of film. Caleb sells rolls at the General Store (and Dr. Okafor develops them over the diner).');
            this.nextMsg();
            return;
          }
          if (cat === 'document' && this.game.kit.document === 'flash_photo' && !this.gear('chronos_shutter')) {
            this.phase = 'focus'; this.focusPos = 0; this.t = 0; return;
          }
          this.focusSharp = true;
          this.doMove(cat, this.game.kit[cat]);
        } else if (pick === 4) { this.phase = 'kitCat'; this.kitCat = 0; }
        else if (pick === 5) {
          this.say('You back away slowly and slip out of sight.');
          this.outcome = 'retreat';
          this.nextMsg();
        } else this.pushIn();
        return;
      }
      case 'focus': {
        this.focusPos = (this.t * 0.9) % 2;
        const x = this.focusPos > 1 ? 2 - this.focusPos : this.focusPos;
        if (inp.pressed('b')) { this.phase = 'menu'; sfx.cancel(); return; }
        if (inp.pressed('a') || inp.taps.length) {
          const half = this.focusHalf();
          // Master Naturalist Rig: burst framing, so the best frame of the burst counts (a near miss still lands).
          this.focusSharp = Math.abs(x - 0.5) <= half * (this.game.progress.tools.camera >= 3 ? 1.8 : 1);
          this.doMove('document', 'flash_photo');
        }
        return;
      }
      case 'kitCat': {
        if (inp.repeat('up')) { this.kitCat = (this.kitCat + 3) % 4; sfx.blip(); }
        if (inp.repeat('down')) { this.kitCat = (this.kitCat + 1) % 4; sfx.blip(); }
        let go = inp.pressed('a');
        for (const t of inp.taps) {
          if (tapMore(this.game, this.mores, t)) return;
          const r = this.kitRects();
          const hit = r.findIndex((rr) => inRect(rr, t.x, t.y));
          if (hit >= 0) { this.kitCat = hit; go = true; }
        }
        if (go) {
          const opts = options(this.game, CATS[this.kitCat]);
          if (!opts.length) { sfx.error(); return; }
          this.kitIdx = Math.max(0, opts.indexOf(this.game.kit[CATS[this.kitCat]]));
          this.kitScroll = 0;
          this.phase = 'kitPick';
          sfx.confirm();
        }
        if (inp.pressed('b')) { this.phase = 'menu'; sfx.cancel(); }
        return;
      }
      case 'kitPick': {
        const cat = CATS[this.kitCat];
        const opts = options(this.game, cat);
        const n = opts.length;
        if (inp.repeat('up')) { this.kitIdx = (this.kitIdx + n - 1) % n; sfx.blip(); }
        if (inp.repeat('down')) { this.kitIdx = (this.kitIdx + 1) % n; sfx.blip(); }
        let go = inp.pressed('a');
        for (const t of inp.taps) {
          if (tapMore(this.game, this.mores, t)) return;
          const hit = this.pickRects(n).findIndex((rr) => inRect(rr, t.x, t.y));
          if (hit >= 0) { this.kitIdx = hit + this.kitScroll; go = true; }
        }
        if (go && opts[this.kitIdx]) {
          this.game.kit[cat] = opts[this.kitIdx];
          sfx.plant();
          this.phase = 'kitCat';
        }
        if (inp.pressed('b')) { this.phase = 'kitCat'; sfx.cancel(); }
        return;
      }
    }
  }

  /** The ZOOM button (bottom-left of the frame): a big tap target well clear of the text box. */
  private zoomRect(): Rect {
    const L = this.layout();
    return { x: 18, y: L.arenaH - 23, w: 50, h: 18 };
  }

  /** 1.0x wide <-> 2.0x tight. Free to flip; tight resolves fine tells, but a sudden lunge or shift rattles you more. */
  private toggleZoom(): void {
    this.zoomOn = !this.zoomOn;
    sfx.blip();
    // Close in and the body language reads at once.
    if (this.zoomOn && !this.stanceKnown) this.stanceKnown = true;
  }

  private kitRects(): Rect[] {
    const L = this.layout();
    return CATS.map((_, i) => ({ x: 6, y: L.boxY - 52 + i * 11, w: this.game.w - 12, h: 10 }));
  }

  private pickRects(n: number): Rect[] {
    const L = this.layout();
    const rows = Math.min(n, Math.max(3, Math.floor((L.arenaH - 30) / 10)));
    return Array.from({ length: rows }, (_, i) => ({ x: 8, y: L.boxY - 8 - rows * 10 + i * 10, w: this.game.w - 16, h: 10 }));
  }

  /* ------------------------------------------------------------ */
  /* Drawing                                                       */
  /* ------------------------------------------------------------ */

  /** The camcorder switching on: static, then the picture opening out from a bright line. */
  private powerOn(game: Game, g: CanvasRenderingContext2D, p: number): void {
    const W = game.w, H = game.h;
    p = clamp(p, 0, 1);
    if (p > 0.45) {
      this.drawBattle(game, g);
      const open = (p - 0.45) / 0.55;
      const keep = Math.round(H * open / 2);
      g.fillStyle = hex(P.VOID);
      g.fillRect(0, 0, W, Math.max(0, H / 2 - keep)); g.fillRect(0, H / 2 + keep, W, H);
      return;
    }
    g.fillStyle = hex(P.VOID); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) { g.fillStyle = hex(i % 3 ? P.SHADOW : P.MIST); g.fillRect(Math.floor(Math.random() * W), Math.floor(Math.random() * H), 2, 1); }
    const lw = Math.round(W * Math.min(1, p / 0.35));
    g.fillStyle = hex(P.FOG); g.fillRect(Math.round((W - lw) / 2), Math.floor(H / 2), lw, 1);
    drawText(g, 'CAM', 6, H - 10, P.MIST);
  }

  /** And off again: the picture squeezes to a line, then a dot. */
  private powerOff(game: Game, g: CanvasRenderingContext2D, p: number): void {
    const W = game.w, H = game.h;
    p = clamp(p, 0, 1);
    const keep = Math.round((H / 2) * (1 - Math.min(1, p / 0.6)));
    g.fillStyle = hex(P.VOID);
    g.fillRect(0, 0, W, Math.max(0, H / 2 - keep)); g.fillRect(0, H / 2 + keep + 1, W, H);
    if (p > 0.6) {
      g.fillRect(0, 0, W, H);
      const lw = Math.round(W * (1 - (p - 0.6) / 0.4));
      g.fillStyle = hex(P.FOG); g.fillRect(Math.round((W - lw) / 2), Math.floor(H / 2), Math.max(1, lw), 1);
    }
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    if (this.phase === 'alert') {
      const px = Math.round(game.player.x) - game.cam.ix + 8, py = Math.round(game.player.y) - game.cam.iy - 14;
      const bob = Math.round(Math.sin(this.t * 20) * 1);
      panel(g, px - 4, py - 9 + bob, 9, 11);
      g.fillStyle = hex(P.RED);
      g.fillRect(px, py - 6 + bob, 1, 4); g.fillRect(px, py - 1 + bob, 1, 1);
      return;
    }
    if (this.phase === 'wipeIn') { this.powerOn(game, g, this.t / 0.75); return; }
    if (this.phase === 'wipeOut') {
      if (this.t < 0.5) { this.drawBattle(game, g); this.powerOff(game, g, this.t / 0.5); }
      else { g.fillStyle = hex(P.VOID); g.globalAlpha = 1 - (this.t - 0.5) / 0.4; g.fillRect(0, 0, game.w, game.h); g.globalAlpha = 1; }
      return;
    }
    this.drawBattle(game, g);
  }

  /** 0..1 through the exit beat (1 once it is over, 0 before it starts). */
  private wrapP(): number {
    if (this.phase === 'wipeOut') return 1;
    return this.phase === 'wrap' ? clamp(this.t / this.wrapDur, 0, 1) : 0;
  }

  /** The line under the picture as it ends: how it left, in the region's own cover. */
  private slipLine(game: Game): string {
    const look = lookOf(game.cur.id), fog = game.weatherNow() === 'FOG' || game.clock.minutes >= 1200;
    const out = this.outcome;
    if (out === 'retreat') return 'You ease back, one slow step at a time. It never saw you go.';
    if (out === 'forced') return 'The picture tears into static.';
    const into = look === 'woods' ? 'between the hemlocks' : look === 'bog' ? 'through the reeds'
      : look === 'ridge' ? 'over the rocks' : look === 'heath' ? 'across the heath' : look === 'crags' ? 'up the fins'
        : look === 'coast' || look === 'bay' ? 'into the water' : look === 'mine' ? 'into the dark' : 'into the brush';
    if (out === 'fled') return fog && look !== 'mine' ? 'It wanders off and the mist closes behind it.' : `It loses interest and wanders off ${into}.`;
    return fog && look !== 'mine' && look !== 'bog' ? `It dissolves into the mist ${look === 'woods' ? 'between the trees' : ''}`.trim() + '.' : `It bolts ${into} and is gone.`;
  }

  private drawBattle(game: Game, g: CanvasRenderingContext2D): void {
    const W = game.w;
    const L = this.layout();
    const { boxY, arenaH, s } = L;
    const time = game.time;
    const minutes = game.clock.minutes;
    const [skyDay, groundC] = game.cur.def.battleColors;
    const sky = minutes < 1080 ? skyDay : minutes < 1200 ? P.VIOLET : minutes < 1440 ? P.SHADOW : P.VOID;
    const horizon = Math.floor(arenaH * 0.48);
    const wthr = game.weatherNow();
    const out = this.outcome, wp = this.wrapP(), wrapping = this.phase === 'wrap' || this.phase === 'wipeOut';
    const dir = this.def.num % 2 ? 1 : -1;
    const zt = this.shownZoom;

    // Slide-in
    const intro = Math.min(1, this.t / 0.5);
    const slideC = this.turn === 0 && this.phase !== 'wrap' && this.phase !== 'wipeOut' ? Math.round((1 - intro) * W * 0.6) : 0;

    // 1.0x draws at the base scale, 2.0x one step up (a whole pixel multiple at rest).
    const sc = s + zt;
    const cx = Math.round(W * (0.58 - 0.06 * zt)) + slideC;
    const cy = Math.min(arenaH - 8, Math.max(Math.round(arenaH * (0.58 + 0.12 * zt)), Math.round(16 + 22 * sc)));

    // The way it leaves: a bolt dashes off, a wander fades into mist, a retreat shrinks back, a charge looms.
    let ox = 0, oy = 0, grow = 1, alpha = 1, mist = 0, ghosts = 0;
    if (out === 'bolted' && wrapping) { const e = clamp((wp - 0.12) / 0.88, 0, 1); ox = dir * e * e * W * 1.1; oy = -Math.sin(Math.min(1, e * 1.4) * Math.PI) * 3 * s; ghosts = e > 0 && e < 1 ? 2 : 0; mist = wp * 0.25; }
    else if (out === 'fled' && wrapping) { ox = dir * wp * W * 0.22; alpha = 1 - wp * 0.96; mist = wp * 0.9; }
    else if (out === 'retreat' && wrapping) { grow = 1 - 0.3 * wp; oy = -wp * 5 * s; alpha = 1 - wp * 0.75; mist = wp * 0.9; }
    else if (out === 'forced' && wrapping) grow = 1 + 0.4 * Math.min(1, wp * 3);

    const scene = { map: game.cur.id as string, W, H: arenaH, horizon, minutes, weather: wthr, time, sky, ground: groundC, zoom: zt, cx, mist };
    drawBackdrop(g, scene);

    // The cryptid, framed in the viewfinder (we're looking through the camcorder now, so no ranger in shot).
    const dw = 24 * sc * grow, dh = dw, bottom = cy + 2 * sc + oy;
    g.fillStyle = hex(P.VOID); g.globalAlpha = 0.3 * alpha;
    g.beginPath(); g.ellipse(cx + ox, cy + 2 + oy * 0.2, 14 * sc * grow, 3.5 * sc * grow, 0, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
    const frame = Math.floor(time * 2.6);
    const spr = cryptidFrame(this.def.id, this.setup.variant, frame);
    const sh = this.shake > 0 && settings().shake ? Math.round(Math.sin(time * 70) * 2 * sc * this.shake) : 0;
    const x0 = Math.round(cx + ox - dw / 2 + sh), y0 = Math.round(bottom - dh);
    for (let k = ghosts; k >= 1; k--) { g.globalAlpha = 0.22 / k; g.drawImage(spr, Math.round(x0 - dir * k * 16 * s), y0, dw, dh); }
    g.globalAlpha = alpha;
    g.drawImage(spr, x0, y0, dw, dh);
    drawCryptidFx(g, this.setup.variant, { x: x0, y: y0, w: dw, h: dh, scale: sc * grow, time, seed: this.def.num });
    g.globalAlpha = 1;
    // Trust sparkles
    if (!wrapping && this.shownTrust < (this.cur?.trust ?? this.trust) - 1) {
      g.fillStyle = hex(P.LANTERN);
      for (let i = 0; i < 6; i++) g.fillRect(cx - 10 * sc + ((i * 37 + Math.floor(time * 20)) % (20 * sc)), cy - 22 * sc + ((i * 23 + Math.floor(time * 30)) % (20 * sc)), 1 + (i % 2), 1 + (i % 2));
    }

    // Nearer weather and mist, then the region-matched foreground, the lens, and the camcorder's OSD.
    drawAtmosphere(g, scene);
    this.drawForeground(game, g, W, arenaH, time);
    this.drawGrain(game, g, W, arenaH, time);
    this.drawOsd(game, g, W, arenaH, cx, cy, sc, time, wp);
    if (this.phase === 'menu' || this.phase === 'focus' || (this.phase === 'msg' && this.turn === 0)) this.drawIntent(g, W);
    if (this.phase === 'menu' || this.phase === 'focus') this.drawTell(g, W);
    if (out === 'forced' && wrapping) this.drawStatic(g, W, arenaH, time, wp);

    // Cryptid status box (top-left)
    // Starts below the DOM corner toggles (SND/PAD) on desktop & landscape.
    const bw = Math.min(124, Math.floor(W * 0.5)), bx = 4, by = this.window > 0 ? 27 : 18;
    g.globalAlpha = 0.62; g.fillStyle = hex(P.VOID); g.fillRect(bx, by, bw, 48); g.globalAlpha = 1;
    g.fillStyle = hex(P.FOG); g.fillRect(bx, by, 4, 1); g.fillRect(bx, by, 1, 4); g.fillRect(bx + bw - 4, by + 47, 4, 1); g.fillRect(bx + bw - 1, by + 44, 1, 4);
    const label = this.name.length * 4 > bw - 24 ? this.def.name : this.name;
    drawText(g, label.slice(0, Math.floor((bw - 24) / 4)), bx + 5, by + 5, this.setup.variant === 'normal' ? P.LANTERN : this.setup.variant === 'albino' ? P.FOG : P.MIST);
    drawTextRight(g, `T${this.def.tier}`, bx + bw - 5, by + 5, P.VIOLET);
    drawText(g, 'TRUST', bx + 5, by + 13, P.FERN);
    bar(g, bx + 28, by + 13, bw - 52, 5, this.shownTrust / 100, P.FERN);
    drawTextRight(g, `${Math.round(this.shownTrust)}%`, bx + bw - 5, by + 13, P.FERN);
    drawText(g, 'STARTLE', bx + 5, by + 21, P.RED);
    bar(g, bx + 36, by + 21, bw - 60, 5, this.shownStartle / 100, P.RED);
    drawTextRight(g, `${Math.round(this.shownStartle)}%`, bx + bw - 5, by + 21, P.RED);
    // Stance badge and the beat it is in right now.
    let bxx = bx + 5;
    if (this.stanceKnown) {
      const sw = textWidth(this.stance) + 4;
      g.fillStyle = hex(STANCE_COL[this.stance]); g.fillRect(bxx, by + 28, sw, 7);
      drawText(g, this.stance, bxx + 2, by + 29, P.VOID);
      bxx += sw + 4;
    } else {
      drawText(g, 'STANCE ???', bxx, by + 29, P.MIST);
      bxx += textWidth('STANCE ???') + 4;
    }
    const curBeat = BEAT_OF[this.intent];
    if (!wrapping && (this.phase === 'menu' || this.phase === 'focus' || this.phase === 'kitCat' || this.phase === 'kitPick')) {
      const bcol = this.intent === 'charge' && this.zoomOn ? P.RED : BEAT_COL[curBeat];
      drawText(g, BEAT_LABEL[curBeat], bxx, by + 29, bcol);
    }
    if (bw >= 100) { const st = stars(dexEntry(game, this.def.id)); for (let i = 0; i < 3; i++) drawStar(g, bx + bw - 24 + i * 7, by + 38, i < st); }
    // Rhythm strip: the last beats you faced, oldest to newest, then the one in front of you.
    drawText(g, 'RHYTHM', bx + 5, by + 39, P.MIST);
    const hist = this.beatHist.slice(-5);
    hist.forEach((b, i) => { g.fillStyle = hex(BEAT_COL[b]); g.globalAlpha = 0.65; g.fillRect(bx + 33 + i * 5, by + 40, 3, 3); });
    g.globalAlpha = 1;
    if (!wrapping && this.phase !== 'msg') { g.fillStyle = hex(BEAT_COL[curBeat]); g.fillRect(bx + 33 + hist.length * 5, by + 39, 3, 5); }
    // Numbers that float up by the meters as each line lands.
    for (const p of this.pops) {
      const up = Math.round((1.5 - p.t) * 5), good = p.k === 'T' ? p.n > 0 : p.n < 0;
      drawText(g, `${p.n > 0 ? '+' : ''}${p.n}`, bx + bw + 3, by + (p.k === 'T' ? 13 : 21) - up, good ? P.FERN : P.RED, P.VOID);
    }

    // Text box / menu
    panel(g, 0, boxY, W, L.boxH);
    if (wrapping) this.drawWrapBox(game, g, W, boxY, L.boxH, time);
    else if (this.phase === 'msg' && this.cur?.delta) this.drawDelta(g, W, boxY, this.cur.delta, time, L.boxH);
    else if (this.phase === 'msg' && this.cur) {
      const lines = wrapText(this.cur.text, W - 14);
      let left = Math.floor(this.shown);
      lines.slice(0, 5).forEach((line, k) => {
        if (left <= 0) return;
        drawText(g, line.slice(0, left), 7, boxY + 6 + k * 8, P.FOG);
        left -= line.length + 1;
      });
      if (this.shown >= this.cur.text.length && Math.floor(time * 3) % 2 === 0) this.drawMore(g, W, boxY, L.boxH);
    } else if (this.phase === 'focus') {
      const bw = W - 40, bx = 20, byF = boxY + Math.floor(L.boxH / 2) - 2;
      drawTextCentered(g, 'HOLD FOCUS: PRESS A IN THE GREEN   (B: BACK)', W / 2, boxY + 6, P.LANTERN);
      g.fillStyle = hex(P.VOID); g.fillRect(bx - 1, byF - 1, bw + 2, 9);
      g.fillStyle = hex(P.SHADOW); g.fillRect(bx, byF, bw, 7);
      const half = this.focusHalf();
      g.fillStyle = hex(P.FERN); g.fillRect(Math.round(bx + bw * (0.5 - half)), byF, Math.round(bw * half * 2), 7);
      const mx = this.focusPos > 1 ? 2 - this.focusPos : this.focusPos;
      g.fillStyle = hex(P.LANTERN); g.fillRect(Math.round(bx + bw * mx) - 1, byF - 2, 3, 11);
    } else if (this.phase === 'menu' || this.phase === 'kitCat' || this.phase === 'kitPick') {
      const labels = [...CATS.map((c) => this.cellLabel(c)), ['', 'KIT'], ['', 'RUN'], ['', this.pushed ? 'PUSH IN (used)' : 'PUSH IN']];
      L.cells.forEach((r, i) => {
        const sel = i === this.menuIdx && this.phase === 'menu';
        if (sel) { g.fillStyle = hex(P.FOREST); g.fillRect(r.x, r.y, r.w, r.h); }
        const [cat, val] = labels[i];
        let x = r.x + 7;
        if (sel) drawText(g, '>', r.x + 2, r.y + 3, P.LANTERN);
        if (cat) { drawText(g, cat, x, r.y + 3, P.MIST); x += textWidth(cat) + 4; }
        // Risk / fit pip for the four field-kit moves (green safe or fitting, grey untried, amber off, red risky),
        // and a lantern pip when the tight zoom shows it answers what the creature is doing.
        const risk = i < 4 ? this.inspect(CATS[i], this.game.kit[CATS[i]]) : null;
        const maxC = Math.floor((r.x + r.w - x - 2 - (risk ? (risk.tell ? 12 : 7) : 0)) / 4);
        drawText(g, val.slice(0, maxC), x, r.y + 3, sel ? P.LANTERN : P.FOG);
        if (risk) {
          g.fillStyle = hex(P.VOID); g.fillRect(r.x + r.w - 7, r.y + 2, 5, 5);
          g.fillStyle = hex(TONE_COL[risk.tone]); g.fillRect(r.x + r.w - 6, r.y + 3, 3, 3);
          if (risk.tell) { g.fillStyle = hex(P.VOID); g.fillRect(r.x + r.w - 13, r.y + 2, 5, 5); g.fillStyle = hex(P.LANTERN); g.fillRect(r.x + r.w - 12, r.y + 3, 3, 3); }
        }
      });
      if (this.phase === 'menu') {
        const i = this.menuIdx;
        let cap: string, col: number = P.MIST;
        if (i < 4) {
          const rk = this.inspect(CATS[i], this.game.kit[CATS[i]]);
          cap = `${rk.tell ? 'FITS ITS TELL. ' : ''}${rk.tag}: ${rk.note}`; col = TONE_COL[rk.tone];
        } else if (i === 4) cap = 'Swap bait, signal, document or stealth move.';
        else if (i === 5) cap = 'Back away. It stays calm, but the encounter ends.';
        else cap = this.pushed ? 'Already used this encounter.' : 'One bold step: +20 Trust, +18 Startle.';
        drawText(g, cap.slice(0, Math.floor((W - 14) / 4)), 7, boxY + 45, col);
      }
    }
    if (this.phase === 'kitCat' || this.phase === 'kitPick') this.drawKit(game, g);

    // Flash
    if (this.flash > 0) {
      g.globalAlpha = Math.min(1, this.flash);
      g.fillStyle = hex(P.FOG); g.fillRect(0, 0, W, arenaH);
      g.globalAlpha = 1;
      g.fillStyle = hex(P.VOID);
      const fx = cx - 14 * sc, fy = cy - 24 * sc, fw = 28 * sc, fh = 28 * sc;
      for (const [x, y, w, h] of [[fx, fy, 8, 2], [fx, fy, 2, 8], [fx + fw - 8, fy, 8, 2], [fx + fw - 2, fy, 2, 8], [fx, fy + fh - 2, 8, 2], [fx, fy + fh - 8, 2, 8], [fx + fw - 8, fy + fh - 2, 8, 2], [fx + fw - 2, fy + fh - 8, 2, 8]]) g.fillRect(x, y, w, h);
    }
  }

  /** The blinking "more" arrow in the text box corner. */
  private drawMore(g: CanvasRenderingContext2D, W: number, boxY: number, boxH: number): void {
    g.fillStyle = hex(P.LANTERN);
    g.fillRect(W - 12, boxY + boxH - 8, 5, 1); g.fillRect(W - 11, boxY + boxH - 7, 3, 1); g.fillRect(W - 10, boxY + boxH - 6, 1, 1);
  }

  /** The turn's tally: each meter change with a one-line reason (green helps you, red hurts). */
  private drawDelta(g: CanvasRenderingContext2D, W: number, boxY: number, list: Delta[], time: number, boxH: number): void {
    drawText(g, 'TURN RESULT', 7, boxY + 4, P.MIST);
    list.forEach((d, i) => {
      const y = boxY + 12 + i * 9;
      const good = d.k === 'T' ? d.n > 0 : d.n < 0;
      const col = good ? P.FERN : P.RED;
      g.fillStyle = hex(col);
      // An arrow: up for more, down for less.
      if (d.n > 0) { g.fillRect(9, y, 1, 1); g.fillRect(8, y + 1, 3, 1); g.fillRect(7, y + 2, 5, 1); }
      else { g.fillRect(7, y, 5, 1); g.fillRect(8, y + 1, 3, 1); g.fillRect(9, y + 2, 1, 1); }
      drawText(g, `${d.n > 0 ? '+' : ''}${d.n} ${d.k === 'T' ? 'TRUST' : 'STARTLE'}`, 16, y - 1, col);
      const wx = 16 + 12 * 4 + 6;
      drawText(g, d.why.slice(0, Math.max(4, Math.floor((W - wx - 8) / 4))), wx, y - 1, P.FOG);
    });
    if (Math.floor(time * 3) % 2 === 0) this.drawMore(g, W, boxY, boxH);
  }

  /** The exit beat's text: capture confirmation, or how it left. */
  private drawWrapBox(game: Game, g: CanvasRenderingContext2D, W: number, boxY: number, boxH: number, time: number): void {
    const fade = clamp((this.t - 0.25) / 0.4, 0, 1);
    g.globalAlpha = fade;
    if (this.outcome === 'logged') {
      const d = this.def, e = dexEntry(game, d.id);
      drawTextCentered(g, 'ENTRY SAVED', W / 2, boxY + 6, P.LANTERN);
      drawTextCentered(g, `No.${String(d.num).padStart(2, '0')} ${this.name}`.slice(0, Math.floor((W - 12) / 4)), W / 2, boxY + 16, P.FOG);
      const st = stars(e);
      for (let i = 0; i < 3; i++) drawStar(g, Math.round(W / 2) - 11 + i * 8, boxY + 26, i < st);
      const secs = Math.floor((this.tapeStop ?? time) - this.startT) + this.tapeBase;
      drawTextCentered(g, `TAPE SAVED  ${String(Math.floor(secs / 60) % 60).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`, W / 2, boxY + 37, P.MIST);
    } else {
      const lines = wrapText(this.slipLine(game), W - 14);
      lines.slice(0, 2).forEach((line, k) => drawText(g, line, 7, boxY + 8 + k * 9, P.FOG));
      const wary = this.outcome === 'bolted' || this.outcome === 'forced';
      drawText(g, (wary ? 'It will be wary of you for a few days.' : this.outcome === 'retreat' ? 'No harm done.' : 'Maybe it will come back.').slice(0, Math.floor((W - 14) / 4)), 7, boxY + 30, P.MIST);
    }
    g.globalAlpha = 1;
    if (this.t > 0.8 && Math.floor(time * 3) % 2 === 0) this.drawMore(g, W, boxY, boxH);
  }

  /** A charge or a knock-out: the picture tears into static. */
  private drawStatic(g: CanvasRenderingContext2D, W: number, arenaH: number, time: number, wp: number): void {
    const a = Math.min(1, wp * 2.2);
    const seed = Math.floor(time * 24);
    for (let i = 0; i < 160 * a; i++) {
      const h = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453, r = h - Math.floor(h);
      const h2 = Math.sin((i + 1) * 93.989 + seed * 17.13) * 24634.6345, r2 = h2 - Math.floor(h2);
      g.fillStyle = hex(i % 3 ? P.SHADOW : P.MIST); g.globalAlpha = 0.6;
      g.fillRect(Math.floor(r * W), Math.floor(r2 * arenaH), 2 + (i % 3), 1);
    }
    for (let i = 0; i < 3; i++) {
      const y = Math.floor((((seed * 7 + i * 41) % 100) / 100) * arenaH);
      g.fillStyle = hex(P.FOG); g.globalAlpha = 0.25 * a; g.fillRect(0, y, W, 2);
    }
    g.fillStyle = hex(P.RED); g.globalAlpha = 0.18 * a; g.fillRect(0, 0, W, arenaH);
    g.globalAlpha = 1;
  }

  /** The tell strip: what it is about to do in plain English (and, zoomed in, the finer read). */
  private drawTell(g: CanvasRenderingContext2D, W: number): void {
    const tg = this.telegraph();
    const maxW = W - 28;
    const plain = wrapText(tg.plain, maxW - 8).slice(0, 2);
    const fine = this.zoomOn ? wrapText(tg.fine, maxW - 8).slice(0, plain.length > 1 ? 1 : 2) : [];
    const n = plain.length + fine.length, h = 4 + n * 8;
    const bottom = this.zoomRect().y - 3, top = bottom - h, x = 8;
    g.globalAlpha = 0.6; g.fillStyle = hex(P.VOID); g.fillRect(x, top, maxW + 8, h); g.globalAlpha = 1;
    const beat = BEAT_OF[this.intent];
    g.fillStyle = hex(this.intent === 'charge' && this.zoomOn ? P.RED : BEAT_COL[beat]); g.fillRect(x, top, 2, h);
    plain.forEach((l, i) => drawText(g, l, x + 6, top + 3 + i * 8, P.FOG));
    fine.forEach((l, i) => drawText(g, l, x + 6, top + 3 + (plain.length + i) * 8, P.LANTERN));
  }

  /** The focus beat's green zone (half-width, 0..1): wider with Trust and with the Telephoto Lens. */
  private focusHalf(): number { return 0.07 + this.trust * 0.0016 + (this.game.progress.tools.camera >= 1 ? 0.025 : 0) + (this.zoomOn ? 0.03 : 0); }

  /** Sensor grain along the frame's edges: a little by day, more at dusk and night (less with the Low-Light Night Lens), and a haze in fog. */
  private drawGrain(game: Game, g: CanvasRenderingContext2D, W: number, arenaH: number, time: number): void {
    const ph = game.clock.phase();
    let n = ph === 'day' ? 8 : ph === 'dusk' ? 60 : 140;
    if (game.progress.tools.camera >= 2) n = Math.round(n * 0.2);
    if (game.weatherNow() === 'FOG') n += 24;
    const seed = Math.floor(time * 12);
    for (let k = 0; k < n; k++) {
      const h = Math.sin((k + 1) * 12.9898 + seed * 78.233) * 43758.5453, r = h - Math.floor(h);
      const h2 = Math.sin((k + 1) * 93.989 + seed * 17.13) * 24634.6345, r2 = h2 - Math.floor(h2);
      // Half of the specks gather toward the edges.
      let x = r * W;
      if (k % 2 === 0) x = x < W / 2 ? x * 0.4 : W - (W - x) * 0.4;
      g.fillStyle = hex(k % 3 ? P.SHADOW : P.MIST);
      g.globalAlpha = 0.45;
      g.fillRect(Math.floor(x), Math.floor(r2 * arenaH), 1, 1);
    }
    g.globalAlpha = 1;
  }

  /** What's in front of the lens: boughs, reeds or rocks for the region, and rain or snow on the glass. */
  private drawForeground(game: Game, g: CanvasRenderingContext2D, W: number, arenaH: number, time: number): void {
    const id = game.cur.id;
    const night = game.clock.minutes >= 1200;
    const dark = night ? P.VOID : P.SHADOW, mid = night ? P.SHADOW : P.PINE;
    const sway = Math.sin(time * 0.8) * 2;
    if (id === 'CRANBERRY_BOG_AND_SPRINGS') {
      // Cattails and sphagnum along the bottom of the frame.
      for (let i = 0; i < 14; i++) {
        const x = (i * 37 + 11) % W, h = 18 + ((i * 13) % 22), lean = Math.sin(time * 1.1 + i) * 1.5;
        g.fillStyle = hex(i % 2 ? dark : mid);
        for (let k = 0; k < h; k++) g.fillRect(Math.round(x + lean * (k / h)), arenaH - k, 2, 1);
        if (i % 3 === 0) { g.fillStyle = hex(night ? P.SHADOW : P.RUST); g.fillRect(Math.round(x + lean - 1), arenaH - h - 6, 4, 7); }
      }
    } else if (id === 'RADIO_RIDGE_AND_CROSSROADS') {
      // Rocks and dry grass at the frame's edge.
      g.fillStyle = hex(dark);
      g.beginPath(); g.ellipse(-6, arenaH + 4, 46, 26, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(W + 10, arenaH + 8, 40, 20, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = hex(night ? P.SHADOW : P.RUST);
      for (let i = 0; i < 24; i++) { const x = (i * 29) % W, h = 6 + (i * 7) % 10; g.fillRect(x + Math.round(Math.sin(time + i) * 1), arenaH - h, 1, h); }
    } else {
      // Pine boughs hanging into the top corners, ferns along the bottom.
      g.fillStyle = hex(dark);
      // (Left side only: the right corner is where REC and the tape counter live.)
      for (const [ox, dir] of [[0, 1]] as Array<[number, number]>) {
        for (let b = 0; b < 3; b++) {
          const y0 = 4 + b * 9 + sway, len = 42 - b * 8;
          for (let k = 0; k < len; k++) {
            const x = ox + dir * k, y = y0 + k * 0.35;
            g.fillRect(Math.round(x), Math.round(y), 1, 2);
            if (k % 3 === 0) { g.fillRect(Math.round(x), Math.round(y - 3), 1, 3); g.fillRect(Math.round(x), Math.round(y + 2), 1, 3); }
          }
        }
      }
      g.fillStyle = hex(mid);
      for (let i = 0; i < 18; i++) {
        const x = (i * 41 + 5) % W, h = 8 + (i * 11) % 12;
        for (let k = 0; k < h; k++) g.fillRect(Math.round(x + (k / h) * (i % 2 ? 4 : -4)), arenaH - k, 2, 1);
      }
    }
    // Weather on the lens.
    const w = game.weatherNow();
    if (w === 'RAIN' || w === 'STORM') {
      for (let i = 0; i < 9; i++) {
        const x = (i * 53 + 17) % W, y = ((i * 37 + 9) % Math.max(1, arenaH - 20)) + 10 + ((time * 6 + i * 3) % 8);
        g.globalAlpha = 0.45; g.fillStyle = hex(P.MIST);
        g.beginPath(); g.arc(x, y, 2 + (i % 3), 0, Math.PI * 2); g.fill();
        g.globalAlpha = 0.8; g.fillStyle = hex(P.FOG); g.fillRect(x - 1, Math.round(y - 1), 1, 1);
      }
      g.globalAlpha = 1;
    } else if (w === 'SNOW') {
      g.fillStyle = hex(P.FOG);
      for (let i = 0; i < 7; i++) { const x = (i * 61 + 23) % W, y = (i * 29 + 13) % arenaH; g.fillRect(x, y, 2, 2); g.fillRect(x - 1, y + 1, 4, 1); }
    }
  }

  /** The camcorder's on-screen display. `s` is the sprite scale in use (the reticle follows it); `wp` the exit beat's progress. */
  private drawOsd(game: Game, g: CanvasRenderingContext2D, W: number, arenaH: number, cx: number, cy: number, s: number, time: number, wp: number): void {
    const wrapping = this.phase === 'wrap' || this.phase === 'wipeOut';
    const out = this.outcome;
    // Scanlines, a soft vignette that deepens after dark, and a thin frame.
    g.fillStyle = hex(P.VOID);
    g.globalAlpha = 0.07; for (let y = 0; y < arenaH; y += 2) g.fillRect(0, y, W, 1);
    g.globalAlpha = 1;
    drawVignette(g, W, arenaH, game.clock.minutes, game.weatherNow(), out === 'forced' ? 0.2 * wp : out === 'bolted' ? 0.08 * wp : 0);
    g.fillStyle = hex(P.VOID);
    g.globalAlpha = 0.25; g.fillRect(0, 0, W, 2); g.fillRect(0, arenaH - 2, W, 2); g.fillRect(0, 0, 2, arenaH); g.fillRect(W - 2, 0, 2, arenaH);
    g.globalAlpha = 1;
    // Viewfinder corner brackets.
    const m = 6, L = 10;
    const bracket = (x: number, y: number, dx: number, dy: number, len: number, col: number) => {
      for (const [o, c] of [[1, P.VOID], [0, col]] as Array<[number, number]>) {
        g.fillStyle = hex(c);
        g.fillRect(Math.min(x, x + dx * len) + o, y + o, len, 1); g.fillRect(x + o, Math.min(y, y + dy * len) + o, 1, len);
      }
    };
    const frameCol = out === 'logged' && wrapping ? P.FERN : P.FOG;
    for (const [x, y, dx, dy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, arenaH - m, 1, -1], [W - m, arenaH - m, -1, -1]] as Array<[number, number, number, number]>) bracket(x, y, dx, dy, L, frameCol);
    // Film-strip sprocket marks down both edges once a frame is captured.
    if (out === 'logged' && wrapping) {
      g.fillStyle = hex(P.VOID); g.globalAlpha = 0.5 * Math.min(1, wp * 4);
      for (let y = 14; y < arenaH - 14; y += 8) { g.fillRect(3, y, 3, 4); g.fillRect(W - 6, y, 3, 4); }
      g.globalAlpha = 1;
    }
    // REC, tape counter, battery (your stamina), shot ticks.
    const rx = W - 52, blink = Math.floor(time * 2) % 2 === 0;
    let recLabel = 'REC', dotCol: number = P.RED, showDot = blink;
    if (wrapping) {
      if (out === 'logged') { recLabel = 'SAVED'; dotCol = P.FERN; showDot = true; }
      else if (out === 'fled' || out === 'retreat') { recLabel = 'STBY'; dotCol = P.AMBER; showDot = blink; }
      else { recLabel = 'LOST'; showDot = Math.floor(time * 6) % 2 === 0; }
    }
    if (showDot) { g.fillStyle = hex(dotCol); g.beginPath(); g.arc(rx + 3, 15, 2.5, 0, Math.PI * 2); g.fill(); }
    drawText(g, recLabel, rx + 8, 12, P.FOG, P.VOID);
    const secs = Math.floor((this.tapeStop ?? time) - this.startT) + this.tapeBase;
    const tape = `${String(Math.floor(secs / 3600)).padStart(2, '0')}:${String(Math.floor(secs / 60) % 60).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
    drawTextRight(g, tape, W - 8, 21, P.FOG, P.VOID);
    const bxB = W - 26, byB = 30, frac = game.stamina / game.maxStamina;
    g.fillStyle = hex(P.FOG); g.fillRect(bxB, byB, 16, 7); g.fillRect(bxB + 16, byB + 2, 2, 3);
    g.fillStyle = hex(P.VOID); g.fillRect(bxB + 1, byB + 1, 14, 5);
    const bars = Math.ceil(frac * 4);
    g.fillStyle = hex(frac < 0.25 ? P.RED : P.FOG);
    for (let i = 0; i < bars; i++) g.fillRect(bxB + 2 + i * 3.5, byB + 2, 2, 3);
    drawTextRight(g, `SHOT ${Math.min(SHOT_LIMIT, this.turn + 1)}/${SHOT_LIMIT}`, bxB - 3, byB + 1, P.FOG, P.VOID);
    // Tape ticks: one per shot, so the limit is always in view.
    const tx0 = W - 8 - (SHOT_LIMIT * 3 - 1);
    for (let i = 0; i < SHOT_LIMIT; i++) { g.fillStyle = hex(i < Math.min(SHOT_LIMIT, this.turn) ? P.FOG : P.SHADOW); g.fillRect(tx0 + i * 3, byB + 10, 2, 3); }
    // Focus reticle on the subject; it tightens as Trust grows. Once it is over it locks (saved) or hunts (lost).
    const tight = 1 + this.shownTrust / 100;
    // The cryptid is drawn 24*s square from (cx - 12s, cy - 22s): centre the reticle on it.
    const half = Math.round((14 * s * (game.progress.tools.camera >= 1 ? 1.25 : 1)) / tight);
    const fx = cx, fy = cy - 10 * s;
    const lostNow = wrapping && out !== 'logged';
    const lock = out === 'logged' && wrapping ? true : !lostNow && this.shownTrust >= this.goldNeed();
    const rcol = lock ? P.FERN : lostNow && Math.floor(time * 4) % 2 === 0 ? P.RED : P.FOG;
    const drift = lostNow ? Math.round(Math.sin(time * 9) * 2) : 0;
    for (const [x, y, dx, dy] of [[fx - half + drift, fy - half, 1, 1], [fx + half + drift, fy - half, -1, 1], [fx - half - drift, fy + half, 1, -1], [fx + half - drift, fy + half, -1, -1]] as Array<[number, number, number, number]>) bracket(x, y, dx, dy, 5, rcol);
    drawText(g, out === 'logged' && wrapping ? 'LOGGED' : lostNow ? 'AF LOST' : lock ? 'AF LOCK' : 'AF', fx - half, fy + half + 3, rcol, P.VOID);
    // Zoom: a real button (tap it, or press TAB / the DEX pill) and the W..T slider that shows where you are.
    if (!wrapping) {
      const z = this.zoomRect(), live = this.phase === 'menu';
      g.globalAlpha = live ? 0.7 : 0.4; g.fillStyle = hex(P.VOID); g.fillRect(z.x, z.y, z.w, z.h);
      g.globalAlpha = live ? 1 : 0.5; g.fillStyle = hex(this.zoomOn ? P.LANTERN : P.FOG);
      g.fillRect(z.x, z.y, z.w, 1); g.fillRect(z.x, z.y + z.h - 1, z.w, 1); g.fillRect(z.x, z.y, 1, z.h); g.fillRect(z.x + z.w - 1, z.y, 1, z.h);
      drawText(g, 'ZOOM', z.x + 4, z.y + 3, P.MIST);
      drawText(g, 'TAB', z.x + z.w - 16, z.y + 3, P.SHADOW);
      drawText(g, `${(1 + this.shownZoom).toFixed(1)}x`, z.x + 4, z.y + 10, this.zoomOn ? P.LANTERN : P.FOG);
      const sx = z.x + z.w + 12;
      drawText(g, 'W', sx - 8, z.y + 6, P.FOG, P.VOID); drawText(g, 'T', sx + 38, z.y + 6, P.FOG, P.VOID);
      g.fillStyle = hex(P.VOID); g.fillRect(sx + 1, z.y + 9, 34, 1);
      g.fillStyle = hex(P.FOG); g.fillRect(sx, z.y + 8, 34, 1);
      g.fillRect(sx + Math.round(this.shownZoom * 32), z.y + 6, 2, 5);
      g.globalAlpha = 1;
    }
    // Date stamp.
    const c = game.clock;
    const hh = Math.floor(c.minutes / 60) % 24, mm = c.minutes % 60;
    drawTextRight(g, `${c.season.slice(0, 3).toUpperCase()} ${c.dayOfSeason}  ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, W - 8, arenaH - 10, P.LANTERN, P.VOID);
  }

  private cellLabel(c: Category): [string, string] {
    const id = this.game.kit[c];
    if (c === 'bait') {
      const n = baitCount(this.game, id);
      return [CAT_LABEL[c], n > 0 ? `${moveName(id)} x${n}` : '(choose in KIT)'];
    }
    return [CAT_LABEL[c], moveName(id)];
  }

  private drawKit(game: Game, g: CanvasRenderingContext2D): void {
    const W = game.w;
    const L = this.layout();
    const rects = this.kitRects();
    panel(g, 2, rects[0].y - 12, W - 4, 4 * 11 + 16);
    drawText(g, 'FIELD KIT  (A: CHANGE  B: BACK)', 7, rects[0].y - 8, P.LANTERN);
    rects.forEach((r, i) => {
      const sel = i === this.kitCat;
      if (sel) { g.fillStyle = hex(P.FOREST); g.fillRect(r.x, r.y, r.w, r.h); }
      const [cat, val] = this.cellLabel(CATS[i]);
      drawText(g, `${i + 1}. ${cat}`, r.x + 3, r.y + 2, P.MIST);
      drawText(g, val, r.x + 52, r.y + 2, sel ? P.LANTERN : P.FOG);
      const rk = this.inspect(CATS[i], this.game.kit[CATS[i]]);
      if (r.x + r.w - 3 - textWidth(rk.tag) > r.x + 52 + textWidth(val) + 6) drawTextRight(g, rk.tag, r.x + r.w - 3, r.y + 2, TONE_COL[rk.tone]);
    });
    if (this.phase !== 'kitPick') {
      const id = game.kit[CATS[this.kitCat]];
      const desc = MOVE_DESC[id] ?? ITEMS[id]?.desc ?? '';
      panel(g, 0, L.boxY, W, L.boxH); // clear the action menu underneath
      this.mores = [drawClipped(g, desc, 7, L.boxY + 6, W - 14, 4, 8, P.MIST, moveName(id), [P.FOREST, P.LANTERN])];
      this.drawRiskLine(g, W, L.boxY, CATS[this.kitCat], id);
      return;
    }
    const cat = CATS[this.kitCat];
    const opts = options(game, cat);
    const prects = this.pickRects(opts.length);
    const rows = prects.length;
    if (this.kitIdx < this.kitScroll) this.kitScroll = this.kitIdx;
    if (this.kitIdx >= this.kitScroll + rows) this.kitScroll = this.kitIdx - rows + 1;
    panel(g, 4, prects[0].y - 4, W - 8, rows * 10 + 8);
    prects.forEach((r, i) => {
      const idx = i + this.kitScroll;
      const id = opts[idx];
      if (!id) return;
      const sel = idx === this.kitIdx;
      if (sel) { g.fillStyle = hex(P.FOREST); g.fillRect(r.x, r.y, r.w, r.h); }
      const icon = ICON[id];
      if (icon) g.drawImage(icon, 4, 4, 8, 8, r.x + 1, r.y + 1, 8, 8);
      const cnt = cat === 'bait' ? ` x${baitCount(game, id)}` : '';
      drawText(g, `${moveName(id)}${cnt}`, r.x + 12, r.y + 2, sel ? P.LANTERN : P.FOG);
      const rk = this.inspect(cat, id);
      drawTextRight(g, rk.tag, r.x + r.w - 3 - (rk.tell ? 7 : 0), r.y + 2, TONE_COL[rk.tone]);
      if (rk.tell) { g.fillStyle = hex(P.LANTERN); g.fillRect(r.x + r.w - 6, r.y + 3, 3, 3); }
    });
    const id = opts[this.kitIdx];
    const desc = MOVE_DESC[id] ?? ITEMS[id]?.desc ?? '';
    panel(g, 0, L.boxY, W, L.boxH);
    this.mores = [drawClipped(g, desc, 7, L.boxY + 6, W - 14, 4, 8, P.MIST, moveName(id), [P.FOREST, P.LANTERN])];
    this.drawRiskLine(g, W, L.boxY, cat, id);
  }

  /** One line under a move's description: how it is likely to go, from what you know of this creature. */
  private drawRiskLine(g: CanvasRenderingContext2D, W: number, boxY: number, cat: Category, id: string): void {
    const rk = this.inspect(cat, id);
    drawText(g, `${rk.tell ? 'FITS ITS TELL. ' : ''}${rk.tag}: ${rk.note}`.slice(0, Math.floor((W - 14) / 4)), 7, boxY + 45, TONE_COL[rk.tone]);
  }
}

/** 5x5 pixel star used for Dex mastery. */
export function drawStar(g: CanvasRenderingContext2D, x: number, y: number, filled: boolean, on: number = P.LANTERN, off: number = P.SHADOW): void {
  const rows = ['..x..', '.xxx.', 'xxxxx', '.xxx.', 'x...x'];
  g.fillStyle = hex(filled ? on : off);
  rows.forEach((row, j) => { for (let i = 0; i < 5; i++) if (row[i] === 'x') g.fillRect(x + i, y + j, 1, 1); });
}
