/**
 * Batch 5 of the upgraded cryptid art: the last five.
 *
 * Slide-Rock Bolter, Skunk Ape, Grafton Monster, Sasquatch (Elder),
 * The Weaver (Fresno Elder).
 *
 * Silhouette first: a big-headed lizard with a barbed tail, a
 * knuckle-walking swamp ape, a flat-topped headless hulk, a broad
 * upright elder, and a narrow hooded patriarch trailing silk streamers.
 */
import { Pen } from './canvas';
import { P } from './palette';
import { Ramp, Ramps, eye } from './cryptidPaint';
import type { CreatureArt } from './cryptidArt';

const PALE_BODY: Ramp = { dark: P.TWILIGHT, mid: P.MOON, light: P.FOG, line: P.VIOLET };
const PALE_WARM: Ramp = { dark: P.VIOLET, mid: P.MOON, light: P.FOG, line: P.TWILIGHT };
const PALE_BONE: Ramp = { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.TWILIGHT };
const STORM_BODY: Ramp = { dark: P.VOID, mid: P.TWILIGHT, light: P.MIST, line: P.VOID };
const STORM_WARM: Ramp = { dark: P.TWILIGHT, mid: P.MIST, light: P.LANTERN, line: P.TWILIGHT };
const STORM_BONE: Ramp = { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.PINE };

/* ---------------------------------------------------------------- */
/* Slide-Rock Bolter: a big-headed lizard slung from a hooked tail.  */
/* ---------------------------------------------------------------- */

const BOLTER_RAMPS: Ramps = {
  hide: { dark: P.PINE, mid: P.FOREST, light: P.MOSS, line: P.VOID },
  belly: { dark: P.PINE, mid: P.MOSS, light: P.FERN, line: P.VOID },
  hook: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.CRAN, flat: true },
};

const bolter: CreatureArt = {
  frames: 4,
  seed: 401,
  textures: { hide: 'scale', belly: 'scale', hook: 'smooth' },
  ramps: BOLTER_RAMPS,
  albino: { ...BOLTER_RAMPS, hide: PALE_BODY, belly: PALE_WARM, hook: PALE_BONE },
  static: { ...BOLTER_RAMPS, hide: STORM_BODY, belly: STORM_WARM, hook: STORM_BONE },
  draw(p, f) {
    const dip = f === 1 ? 0.6 : f === 3 ? -0.4 : 0; // the body settles against the anchor
    const hx = f === 2 ? -0.7 : 0;                  // and swings its head downhill

    // A short, very thick tail climbs from the hips to the open hook.
    p.use('hide');
    p.use('hide');
    p.thick(17.2, 13.4 + dip, 19.8, 12.4 + dip, 2.0);
    p.thick(19.8, 12.4 + dip, 20.8, 10.2 + dip, 1.5);
    p.thick(20.8, 10.2 + dip, 19.8, 8.6 + dip, 1.2);
    p.thick(19.8, 8.6 + dip, 18.6, 8.2 + dip, 1.0);
    // The tail curls back over the haunches; the hook tucks in close.
    p.use('hook');
    p.thick(18.6, 8.2 + dip, 18.0, 7.2 + dip, 0.6);
    p.thick(18.0, 7.2 + dip, 18.6, 6.2 + dip, 0.5);
    p.thick(18.6, 6.2 + dip, 19.4, 6.6 + dip, 0.4);
    p.thick(19.4, 6.6 + dip, 19.4, 7.6 + dip, 0.35);

    // A compact, fat lizard body.
    p.use('hide');
    p.organic(12, 14.0 + dip, 5.6, 4.2, 3, 0.07);
    p.use('belly');
    p.organic(11.8, 16.0 + dip, 4.4, 1.6, 5, 0.08);

    // A huge flat head at the low end.
    p.use('hide');
    p.organic(6.0 + hx, 16.4 + dip, 4.2, 2.8, 9, 0.08);
    p.ellipse(2.8 + hx, 16.8 + dip, 2.2, 1.4);

    // Four splayed legs with hooked toes.
    p.thick(7.6, 17.4 + dip, 6.2, 21.2 + dip, 1.5);
    p.thick(10.6, 17.6 + dip, 10.2, 21.6 + dip, 1.4);
    p.thick(14.0, 17.4 + dip, 14.6, 21.2 + dip, 1.5);
    p.thick(16.4, 16.8 + dip, 17.6, 20.8 + dip, 1.4);
    p.use('hook');
    p.ellipse(6.0, 21.4 + dip, 1.2, 0.6);
    p.ellipse(10.0, 21.8 + dip, 1.1, 0.55);
    p.ellipse(14.8, 21.4 + dip, 1.2, 0.6);
    p.ellipse(17.8, 21.0 + dip, 1.1, 0.55);
  },
  details(g, f) {
    const p = new Pen(g);
    const dip = f === 1 ? 0.6 : f === 3 ? -0.4 : 0;
    const hx = f === 2 ? -0.7 : 0;

    // A cold reptilian eye under a heavy ridge.
    eye(p, 5.0 + hx, 16.2 + dip, P.RED, { socket: P.VOID, glint: P.LANTERN, closed: f === 3 });
    p.px(4.2 + hx, 15.4 + dip, P.MOSS);
    p.px(6.0 + hx, 15.2 + dip, P.MOSS);

    // Wide mouth, nostril, and the heavy jaw.
    p.hline(1.4 + hx, 8.6 + hx, 18.2 + dip, P.VOID);
    p.px(1.6 + hx, 16.8 + dip, P.VOID);
    p.px(8.2 + hx, 18.8 + dip, P.PINE);

    // A ridge of scutes down the back, and pale belly plates.
    p.px(8.2, 11.2 + dip, P.MOSS);
    p.px(9.8, 10.4 + dip, P.MOSS);
    p.px(11.4, 10.0 + dip, P.FERN);
    p.px(13.0, 10.0 + dip, P.MOSS);
    p.px(14.6, 10.4 + dip, P.MOSS);
    p.px(16.0, 11.0 + dip, P.PINE);
    p.px(9.6, 16.6 + dip, P.FERN);
    p.px(11.2, 16.8 + dip, P.FERN);
    p.px(12.8, 16.6 + dip, P.MOSS);
    p.px(14.4, 16.4 + dip, P.MOSS);

    // Hook glints, and rain on the tail.
    p.px(19.0, 6.2 + dip, P.AMBER);
    p.px(18.4, 7.0 + dip, P.CRAN);
    p.px(19.4, 7.4 + dip, P.RUST);
    p.px(18.8, 7.6 + dip, P.MIST);
    p.px(18.2, 9.0 + dip, P.MIST);
  },
};

/* ---------------------------------------------------------------- */
/* Skunk Ape: a squat knuckle-walking ape with a dark shaggy back.   */
/* ---------------------------------------------------------------- */

const SKUNK_RAMPS: Ramps = {
  fur: { dark: P.CRAN, mid: P.RUST, light: P.AMBER, line: P.VOID },
  mane: { dark: P.VOID, mid: P.CRAN, light: P.RUST, line: P.VOID },
  belly: { dark: P.CRAN, mid: P.RUST, light: P.AMBER, line: P.VOID },
  face: { dark: P.VOID, mid: P.SHADOW, light: P.CRAN, line: P.VOID },
};

const skunkApe: CreatureArt = {
  frames: 4,
  seed: 409,
  textures: { fur: 'fur', mane: 'fur', belly: 'fur' },
  ramps: SKUNK_RAMPS,
  albino: { ...SKUNK_RAMPS, fur: PALE_BODY, mane: PALE_WARM, belly: PALE_WARM, face: PALE_WARM },
  static: { ...SKUNK_RAMPS, fur: STORM_BODY, mane: STORM_BODY, belly: STORM_WARM, face: STORM_BODY },
  draw(p, f) {
    const heave = f === 1 ? 0.8 : 0;   // the chest swells
    const hx = f === 2 ? 0.7 : 0;      // the head swings

    // Thick legs and wide feet.
    p.use('fur');
    p.thick(10.4, 17.2, 9.6, 21.4, 2.0);
    p.thick(14.0, 17.2, 14.8, 21.4, 2.0);
    p.ellipse(9.2, 21.8, 2.3, 0.7);
    p.ellipse(15.2, 21.8, 2.3, 0.7);

    // Compact torso.
    p.organic(12.2, 13.8 - heave * 0.3, 4.4, 4.6, 3, 0.06);

    // Dark shaggy mantle across the back and shoulders.
    p.use('mane');
    p.organic(12, 9.4 - heave, 5.2, 2.8, 7, 0.1);
    p.organic(7.4, 9.8 - heave, 2.8, 2.4, 11, 0.1);
    p.organic(17.0, 9.8 - heave, 2.8, 2.4, 13, 0.1);
    p.poly([[8.0, 9.0 - heave], [7.0, 11.0 - heave], [9.2, 10.2 - heave]]);
    p.poly([[16.4, 9.0 - heave], [17.4, 11.0 - heave], [15.2, 10.2 - heave]]);

    // Sagging belly.
    p.use('belly');
    p.organic(12.2, 15.2 - heave * 0.3, 3.2, 2.4, 17, 0.08);

    // A big head held above the mantle, muzzle forward.
    p.use('fur');
    p.organic(10.0 + hx, 6.2 - heave, 3.6, 3.1, 19, 0.05);
    p.ellipse(13.4 + hx, 7.2 - heave, 1.9, 1.7);
    p.use('face');
    p.ellipse(9.2 + hx, 7.0 - heave, 2.6, 2.2);
    p.ellipse(6.6 + hx, 8.2 - heave, 2.2, 1.3);

    // Long arms outside the torso, knuckles down.
    p.use('fur');
    p.thick(7.4, 10.6, 3.6, 14.8, 1.9);
    p.thick(3.6, 14.8, 4.2, 19.2, 1.7);
    p.thick(17.0, 10.6, 20.4, 14.8, 1.9);
    p.thick(20.4, 14.8, 19.8, 19.2, 1.7);
    p.ellipse(4.2, 19.6, 1.7, 1.2);
    p.ellipse(19.8, 19.6, 1.7, 1.2);

    // Shaggy tufts break the outline at the elbows.
    p.poly([[2.8, 14.6], [1.8, 16.8], [4.0, 16.0]]);
    p.poly([[21.2, 14.6], [22.2, 16.8], [20.0, 16.0]]);
  },
  details(g, f) {
    const p = new Pen(g);
    const heave = f === 1 ? 0.8 : 0;
    const hx = f === 2 ? 0.7 : 0;
    const closed = f === 3;

    // Deep-set amber eyes under a heavy brow.
    eye(p, 8.2 + hx, 6.0 - heave, P.AMBER, { socket: P.VOID, glint: P.LANTERN, closed });
    eye(p, 10.6 + hx, 6.0 - heave, P.AMBER, { socket: P.VOID, glint: P.LANTERN, closed });
    p.hline(7.4 + hx, 11.4 + hx, 5.2 - heave, P.CRAN);

    // Flat nose and a downturned mouth.
    p.px(6.0 + hx, 7.8 - heave, P.VOID);
    p.px(7.0 + hx, 7.8 - heave, P.VOID);
    p.hline(5.6 + hx, 8.4 + hx, 8.8 - heave, P.SHADOW);
    p.px(5.8 + hx, 9.1 - heave, P.FOG);
    p.px(13.0 + hx, 7.8 - heave, P.CRAN);

    // Knuckle creases and coarse fur strokes.
    p.hline(3.4, 4.8, 19.4, P.CRAN);
    p.hline(19.2, 20.6, 19.4, P.CRAN);
    p.px(8.4, 11.6 - heave, P.AMBER);
    p.px(15.4, 12.2 - heave, P.RUST);
    p.px(6.2, 13.8, P.CRAN);
    p.px(18.4, 14.2, P.CRAN);
    p.px(10.8, 14.2, P.CRAN);
    p.px(9.4, 9.8, P.MOSS);

    // The stink: green motes rising and drifting.
    p.px(15.8, 5.2 - heave, P.FERN);
    p.px(17.2, 3.8 - heave, P.MOSS);
    p.px(19.4, 2.6 - heave, P.FERN);
    p.px(6.0, 4.2 - heave, P.MOSS);
    p.px(4.2, 2.8 - heave, P.FERN);
    p.px(20.8, 6.4 - heave, P.MOSS);
    p.px(3.6, 6.8 - heave, P.MOSS);
    p.px(13.8, 9.0, P.FERN);
    p.px(16.4, 16.2, P.MOSS);
  },
};

/* ---------------------------------------------------------------- */
/* Grafton Monster: a flat-topped, headless pale hulk.               */
/* ---------------------------------------------------------------- */

const GRAFTON_RAMPS: Ramps = {
  hide: { dark: P.TWILIGHT, mid: P.MIST, light: P.FOG, line: P.PINE },
  shade: { dark: P.PINE, mid: P.TWILIGHT, light: P.MIST, line: P.VOID },
  sheen: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.TWILIGHT },
};

const grafton: CreatureArt = {
  frames: 4,
  seed: 419,
  textures: { hide: 'smooth', shade: 'smooth', sheen: 'smooth' },
  ramps: GRAFTON_RAMPS,
  albino: { ...GRAFTON_RAMPS, hide: PALE_BONE, shade: PALE_BODY, sheen: PALE_BONE },
  static: { ...GRAFTON_RAMPS, hide: STORM_BONE, shade: STORM_BODY, sheen: STORM_BONE },
  draw(p, f) {
    const sh = f === 1 ? -1 : f === 2 ? 1 : 0;   // the shoulders shift

    // Sturdy legs and wide feet.
    p.use('hide');
    p.thick(10.2, 17.4, 9.6, 21.4, 2.2);
    p.thick(13.8, 17.4, 14.4, 21.4, 2.2);
    p.ellipse(9.4, 21.9, 2.4, 0.7);
    p.ellipse(14.6, 21.9, 2.4, 0.7);

    // A flat-topped torso, narrower than the arms.
    p.poly([
      [6.2, 9.0], [6.4 + sh * 0.3, 6.2], [8.4, 5.8], [15.6, 5.8],
      [17.6 + sh * 0.3, 6.2], [17.8, 9.0], [17.2, 14.8], [14.8, 17.8],
      [9.2, 17.8], [6.8, 14.8],
    ]);

    // Long, heavy arms hanging well outside the torso.
    p.thick(5.2 + sh, 8.8, 2.2 + sh * 1.2, 14.8, 2.2);
    p.thick(2.2 + sh * 1.2, 14.8, 2.6 + sh, 19.8, 2.0);
    p.thick(18.8 + sh, 8.8, 21.8 + sh * 1.2, 14.8, 2.2);
    p.thick(21.8 + sh * 1.2, 14.8, 21.4 + sh, 19.8, 2.0);
    p.ellipse(2.6 + sh, 20.4, 2.1, 1.2);
    p.ellipse(21.4 + sh, 20.4, 2.1, 1.2);


  },
  details(g, f) {
    const p = new Pen(g);
    const sh = f === 1 ? -1 : f === 2 ? 1 : 0;
    const breath = f === 1 ? 0.6 : 0;

    // The neck stump: a dark hollow cut into the flat top.
    p.ellipse(12, 6.3 - breath, 1.6, 0.6, P.PINE);
    p.px(12, 6.8 - breath, P.TWILIGHT);
    p.px(11.0, 6.1 - breath, P.TWILIGHT);
    p.px(13.0, 6.1 - breath, P.TWILIGHT);

    // A short dark seam, and cold veins.
    p.line(12, 9.0 - breath, 12 + sh * 0.3, 14.8, P.TWILIGHT);
    p.px(9.6 + sh, 10.8, P.PINE);
    p.px(9.2 + sh, 12.0, P.TWILIGHT);
    p.px(14.6 + sh, 11.6, P.MIST);
    p.px(15.2 + sh, 12.8, P.TWILIGHT);

    // Wet sheen along the shoulder tops and arms.
    p.px(8.0 + sh, 6.4, P.FOG);
    p.px(9.2, 6.0, P.LANTERN);
    p.px(14.8, 6.0, P.FOG);
    p.px(16.0 + sh, 6.4, P.MIST);
    p.px(3.2 + sh, 13.8, P.FOG);
    p.px(20.8 + sh, 13.8, P.MIST);
    p.px(11.2, 14.6 - breath, P.FOG);

    // Blunt fingers.
    p.px(1.6 + sh, 20.8, P.MIST);
    p.px(2.4 + sh, 21.0, P.MIST);
    p.px(3.2 + sh, 20.8, P.MIST);
    p.px(20.8 + sh, 20.8, P.MIST);
    p.px(21.6 + sh, 21.0, P.MIST);
    p.px(22.4 + sh, 20.8, P.MIST);

    // Fog pooling around its feet.
    p.px(6.0, 22.2, P.TWILIGHT);
    p.px(11.4, 22.4, P.MIST);
    p.px(17.8, 22.2, P.PINE);
  },
};

/* ---------------------------------------------------------------- */
/* Sasquatch (Elder): a towering dark-umber guardian.                */
/* ---------------------------------------------------------------- */

const SAS_RAMPS: Ramps = {
  fur: { dark: P.SHADOW, mid: P.PINE, light: P.RUST, line: P.VOID },
  mantle: { dark: P.VOID, mid: P.SHADOW, light: P.RUST, line: P.VOID },
  face: { dark: P.SHADOW, mid: P.CRAN, light: P.RUST, line: P.VOID },
  hand: { dark: P.VOID, mid: P.SHADOW, light: P.PINE, line: P.VOID },
};

const sasquatch: CreatureArt = {
  frames: 4,
  seed: 421,
  textures: { fur: 'fur', mantle: 'fur', hand: 'fur' },
  ramps: SAS_RAMPS,
  albino: { ...SAS_RAMPS, fur: PALE_BODY, mantle: PALE_WARM, face: PALE_WARM, hand: PALE_BONE },
  static: { ...SAS_RAMPS, fur: STORM_BODY, mantle: STORM_WARM, face: STORM_BODY, hand: STORM_BONE },
  draw(p, f) {
    const breath = f === 1 ? 0.8 : 0;   // the chest rises
    const hx = f === 2 ? 0.8 : 0;       // the head turns

    // Long legs and broad feet.
    p.use('fur');
    p.thick(10.2, 15.2, 9.6, 21.4, 2.0);
    p.thick(14.0, 15.2, 14.6, 21.4, 2.0);
    p.ellipse(9.2, 21.8, 2.3, 0.8);
    p.ellipse(15.0, 21.8, 2.3, 0.8);

    // Upright torso with a narrower waist.
    p.organic(12, 12.4 - breath * 0.4, 4.2, 4.2, 3, 0.06);

    // Long arms hanging to the knees, clear of the waist.
    p.thick(7.8, 10.0, 5.2, 15.0, 2.2);
    p.thick(5.2, 15.0, 5.6, 19.8, 2.0);
    p.thick(16.2, 10.0, 18.8, 15.0, 2.2);
    p.thick(18.8, 15.0, 18.4, 19.8, 2.0);

    // A shaggy cape over the chest and upper back, below the head.
    p.use('mantle');
    p.organic(12, 11.4 - breath, 5.6, 2.0, 7, 0.1);
    p.poly([[7.2, 11.4 - breath], [6.4, 13.4 - breath], [8.6, 12.6 - breath]]);
    p.poly([[16.8, 11.4 - breath], [17.6, 13.4 - breath], [15.4, 12.6 - breath]]);

    // Neck and a big high domed head.
    p.use('fur');
    p.thick(12, 7.8 - breath, 12 + hx * 0.4, 9.4 - breath, 1.6);
    p.organic(12 + hx, 4.6 - breath, 3.6, 3.2, 17, 0.05);
    p.organic(12 + hx, 3.0 - breath, 2.7, 1.2, 19, 0.06);

    // A broad umber face below the brow.
    p.use('face');
    p.ellipse(12 + hx, 6.2 - breath, 2.4, 1.9);

    // Hands, hanging at the thigh.
    p.use('hand');
    p.ellipse(5.6, 20.4, 1.8, 1.2);
    p.ellipse(18.4, 20.4, 1.8, 1.2);
  },
  details(g, f) {
    const p = new Pen(g);
    const breath = f === 1 ? 0.8 : 0;
    const hx = f === 2 ? 0.8 : 0;
    const closed = f === 3;

    // Amber eyes under a deep brow.
    eye(p, 10.2 + hx, 4.9 - breath, P.LANTERN, { socket: P.VOID, glint: P.AMBER, closed });
    eye(p, 13.8 + hx, 4.9 - breath, P.LANTERN, { socket: P.VOID, glint: P.AMBER, closed });
    p.hline(9.2 + hx, 14.8 + hx, 4.3 - breath, P.VOID);

    // A broad muzzle, flat nose and mouth.
    p.ellipse(12 + hx, 7.4 - breath, 1.7, 0.9, P.CRAN);
    p.px(11.4 + hx, 6.6 - breath, P.VOID);
    p.px(12.6 + hx, 6.6 - breath, P.VOID);
    p.hline(10.6 + hx, 13.4 + hx, 7.8 - breath, P.VOID);
    p.px(12.0 + hx, 8.2 - breath, P.SHADOW);
    // A pale elder's beard under the chin.
    p.px(10.4 + hx, 8.4 - breath, P.MIST);
    p.px(13.6 + hx, 8.4 - breath, P.MIST);
    p.px(11.4 + hx, 8.8 - breath, P.FOG);
    p.px(12.6 + hx, 8.8 - breath, P.FOG);
    p.px(12.0 + hx, 9.2 - breath, P.MIST);
    p.px(11.0 + hx, 9.6 - breath, P.MIST);
    p.px(13.0 + hx, 9.6 - breath, P.FOG);
    p.px(12.0 + hx, 10.2 - breath, P.FOG);

    // Elder silver threading the coat, and warm rust in the mantle.
    p.px(7.8, 10.8 - breath, P.MIST);
    p.px(8.8, 12.2, P.MIST);
    p.px(15.8, 11.2 - breath, P.FOG);
    p.px(16.8, 13.0, P.MIST);
    p.px(11.2, 13.4, P.RUST);
    p.px(9.4, 11.0 - breath, P.RUST);
    p.px(14.4, 10.4 - breath, P.RUST);
    p.px(12.6, 15.0, P.PINE);
    p.px(6.8, 13.4, P.RUST);
    p.px(17.2, 13.8, P.RUST);
    p.px(9.2, 7.0, P.MIST);
    p.px(14.8, 7.2, P.MIST);

    // Toe nails and finger creases.
    p.px(7.4, 21.9, P.CRAN);
    p.px(9.2, 22.0, P.CRAN);
    p.px(15.0, 22.0, P.CRAN);
    p.px(16.8, 21.9, P.CRAN);
    p.hline(4.6, 6.6, 20.2, P.VOID);
    p.hline(17.4, 19.4, 20.2, P.VOID);
  },
};

/* ---------------------------------------------------------------- */
/* The Weaver: a narrow hooded patriarch trailing moonlit silk.      */
/* ---------------------------------------------------------------- */

const WEAVER_RAMPS: Ramps = {
  robe: { dark: P.TWILIGHT, mid: P.VIOLET, light: P.MOON, line: P.VOID },
  deep: { dark: P.VOID, mid: P.TWILIGHT, light: P.VIOLET, line: P.VOID },
  silk: { dark: P.TWILIGHT, mid: P.MIST, light: P.FOG, line: P.TWILIGHT },
  face: { dark: P.VOID, mid: P.SHADOW, light: P.TWILIGHT, line: P.VOID },
  skin: { dark: P.TWILIGHT, mid: P.MIST, light: P.MOON, line: P.VIOLET },
  rune: { dark: P.TWILIGHT, mid: P.MOON, light: P.FOG, line: P.VIOLET },
};

const weaver: CreatureArt = {
  frames: 4,
  seed: 431,
  textures: { robe: 'smooth', deep: 'smooth', silk: 'smooth', skin: 'smooth' },
  ramps: WEAVER_RAMPS,
  albino: { ...WEAVER_RAMPS, robe: PALE_WARM, deep: PALE_BODY, silk: PALE_BONE, face: PALE_BODY, skin: PALE_BONE, rune: PALE_BONE },
  static: { ...WEAVER_RAMPS, robe: STORM_WARM, deep: STORM_BODY, silk: STORM_BONE, face: STORM_BODY, skin: STORM_BONE, rune: STORM_BONE },
  draw(p, f) {
    const sway = f === 1 ? 1 : f === 2 ? -1 : 0;  // the silk billows
    const tilt = f === 2 ? 0.6 : 0;               // the hood turns

    // Long pale shins below the hem: the Nightcrawler's blood.
    p.use('skin');
    p.thick(10.4, 17.4, 10.0, 22.0, 0.9);
    p.thick(13.6, 17.4, 14.0, 22.0, 0.9);
    p.ellipse(9.7, 22.3, 1.2, 0.5);
    p.ellipse(14.3, 22.3, 1.2, 0.5);

    // A tall, narrow robe with a torn hem.
    p.use('robe');
    p.poly([
      [9.4, 8.6], [14.6, 8.6], [15.2, 13.0], [15.8, 17.6], [14.6, 18.2],
      [13.2, 17.6], [12.0, 18.4], [10.8, 17.6], [9.4, 18.2], [8.2, 17.6],
      [8.8, 13.0],
    ]);
    p.organic(12, 9.4, 3.2, 1.8, 3, 0.06);

    // A tall pointed hood over a deep, dark face cavity.
    p.poly([[12, 1.2], [15.0, 3.8], [14.8, 8.2], [9.2, 8.2], [9.0, 3.8]]);
    p.use('deep');
    p.organic(12, 5.2, 2.9, 3.0, 7, 0.05);
    p.use('face');
    p.ellipse(12 + tilt * 0.3, 5.8, 2.4, 2.2);

    // Wide sleeves and pale hands.
    p.use('robe');
    p.thick(9.4, 9.8, 6.2, 13.2, 1.3);
    p.thick(14.6, 9.8, 17.8, 13.2, 1.3);
    p.use('skin');
    p.ellipse(6.0, 13.8, 0.9, 0.8);
    p.ellipse(18.0, 13.8, 0.9, 0.8);

    // A narrow patriarch's beard, below the face.
    p.use('silk');
    p.poly([[11.2, 8.4], [12, 12.6], [12.8, 8.4]]);

    // Silk streamers running out into the fog.
    p.curve([[8.4, 9.4], [4.2, 6.4 + sway], [1.6, 7.6], [1.2, 12.4]], 0.32);
    p.curve([[15.6, 9.4], [19.4, 6.4 - sway], [21.8, 7.6], [22.2, 12.4]], 0.32);
    p.curve([[8.4, 12.6], [3.8, 12.8], [1.6, 16.0], [2.2, 20.4]], 0.3);
    p.curve([[15.6, 12.6], [20.2, 12.8], [22.4, 16.0], [21.8, 20.4]], 0.3);
    p.curve([[13.6, 2.4], [16.8, 1.0 + sway * 0.5], [19.6, 1.8]], 0.28);
  },
  details(g, f) {
    const p = new Pen(g);
    const sway = f === 1 ? 1 : f === 2 ? -1 : 0;
    const tilt = f === 2 ? 0.6 : 0;
    const closed = f === 3;

    // Two moon-pale eyes in the hood.
    eye(p, 10.6 + tilt * 0.3, 5.4, P.MOON, { socket: P.VOID, glint: P.FOG, closed });
    eye(p, 13.4 + tilt * 0.3, 5.4, P.MOON, { socket: P.VOID, glint: P.FOG, closed });

    // Beard strands and the hood rim.
    p.px(11.8, 9.4, P.FOG);
    p.px(12.2, 10.4, P.MOON);
    p.px(11.8, 11.4, P.MIST);
    p.px(9.6, 3.6, P.MOON);
    p.px(14.4, 3.6, P.MIST);
    p.px(12.0, 1.5, P.FOG);

    // Waist sash and runes stitched down the robe.
    p.hline(9.4, 14.6, 13.0, P.TWILIGHT);
    p.px(9.4, 11.0, P.TWILIGHT);
    p.px(9.4, 11.8, P.TWILIGHT);
    p.px(10.6, 12.6, P.TWILIGHT);
    p.px(9.6, 14.4, P.TWILIGHT);
    p.px(14.6, 11.4, P.TWILIGHT);
    p.px(14.6, 12.2, P.TWILIGHT);
    p.px(13.6, 13.8, P.TWILIGHT);
    p.px(14.4, 15.0, P.TWILIGHT);
    p.px(11.4, 15.8, P.MOON);
    p.px(12.2, 16.6, P.TWILIGHT);
    p.px(15.2, 17.0, P.MOON);
    p.px(8.4, 16.4, P.TWILIGHT);

    // Silk catches the moon, and loose beads drift free.
    p.px(1.4, 10.8 + sway, P.FOG);
    p.px(22.0, 10.8 - sway, P.FOG);
    p.px(2.4, 19.2, P.MIST);
    p.px(21.4, 19.2, P.MIST);
    p.px(4.4, 7.0 + sway, P.MOON);
    p.px(19.2, 7.0 - sway, P.MOON);
    p.px(17.0, 1.4 + sway * 0.5, P.FOG);
    p.px(6.2, 15.8, P.MIST);
  },
};

/** Registry entries for batch 5, merged into CRYPTID_ART. */
export const BATCH5: Record<string, CreatureArt> = {
  bolter,
  skunk_ape: skunkApe,
  grafton,
  sasquatch,
  weaver,
};
