/**
 * Batch 1 of the upgraded cryptid art.
 *
 * Predator quadrupeds: Jackalope, Wampus Cat, Ozark Howler, Dwayyo, Beast of
 * Bray Road, Hodag, Pigman of Northfield, Wampahoofus.
 *
 * These are deliberately darker than the pilots: the hides sit in
 * shadow/void/pine tones with only a cold rim or a warm lantern edge, and the
 * eyes carry the light. That keeps the roster eerie at 24x24 while the
 * three-tone ramps keep the silhouettes readable in a dark encounter.
 */
import { Pen } from './canvas';
import { P } from './palette';
import { Ramp, Ramps, eye } from './cryptidPaint';
import type { CreatureArt } from './cryptidArt';

/** Variant tones shared across the batch: pale moonlight and stormcharge. */
const PALE_BODY: Ramp = { dark: P.TWILIGHT, mid: P.MOON, light: P.FOG, line: P.VIOLET };
const PALE_WARM: Ramp = { dark: P.VIOLET, mid: P.MOON, light: P.FOG, line: P.TWILIGHT };
const PALE_BONE: Ramp = { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.TWILIGHT };
const STORM_BODY: Ramp = { dark: P.VOID, mid: P.TWILIGHT, light: P.MIST, line: P.VOID };
const STORM_WARM: Ramp = { dark: P.TWILIGHT, mid: P.MIST, light: P.LANTERN, line: P.TWILIGHT };
const STORM_BONE: Ramp = { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.PINE };

/* ---------------------------------------------------------------- */
/* Jackalope: a crouched hare with pale antlers and a red eye.       */
/* ---------------------------------------------------------------- */

const JACK_RAMPS: Ramps = {
  fur: { dark: P.SHADOW, mid: P.CRAN, light: P.RUST, line: P.VOID },
  belly: { dark: P.CRAN, mid: P.RUST, light: P.AMBER, line: P.CRAN },
  antler: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.CRAN },
};

const jackalope: CreatureArt = {
  frames: 4,
  seed: 151,
  textures: {},
  ramps: JACK_RAMPS,
  albino: { ...JACK_RAMPS, fur: PALE_BODY, belly: PALE_WARM, antler: PALE_BONE },
  static: { ...JACK_RAMPS, fur: STORM_BODY, belly: STORM_WARM, antler: STORM_BONE },
  draw(p, f) {
    const b = f === 1 ? 0.6 : 0;    // alert sit-up
    const ear = f === 2 ? 1 : 0;    // ear flick

    // Big round rump: the hare's dominant mass.
    p.use('fur');
    p.organic(8.0, 16.4 - b, 5.0, 4.2, 7, 0.08);
    // Hunched back rising to the shoulder.
    p.organic(10.8, 13.0 - b, 3.6, 2.6, 11, 0.1);
    p.organic(12.8, 14.6 - b, 3.0, 3.2, 13, 0.08);
    p.use('belly');
    p.organic(11.8, 15.4 - b, 2.6, 2.4, 17, 0.1);

    // Long hind foot pointing forward, plus the far foot behind it.
    p.use('fur');
    p.thick(5.0, 20.0 - b, 10.0, 20.9 - b, 1.0);
    p.thick(4.8, 20.9 - b, 12.6, 21.8 - b, 1.15);
    p.px(13.1, 22.0 - b);
    p.px(13.4, 21.7 - b);
    p.px(12.9, 21.4 - b);

    // Puff tail.
    p.use('belly');
    p.organic(3.2, 15.4 - b, 1.3, 1.5, 5, 0.2);

    // Small forepaws tucked against the chest.
    p.ellipse(14.4, 16.2 - b, 1.0, 0.7);
    p.ellipse(13.2, 17.0 - b, 1.0, 0.7);

    // Neck and head.
    p.use('fur');
    p.thick(12.8, 11.8 - b, 14.2, 10.6 - b, 1.4);
    p.organic(15.0, 9.0 - b, 3.0, 2.8, 19, 0.05);

    // Pale hare muzzle.
    p.use('belly');
    p.ellipse(17.4, 10.2 - b, 1.7, 1.1);

    // Ears swept back over the shoulders, well clear of the antlers.
    p.use('fur');
    p.thick(12.8, 6.8 - b, 10.6, 2.6 - b - ear, 0.8);
    p.thick(14.0, 6.6 - b, 12.2, 1.0 - b - ear, 0.95);
    p.use('belly');
    p.thick(12.9, 6.2 - b, 11.0, 3.2 - b - ear, 0.35);
    p.thick(14.0, 6.0 - b, 12.5, 2.0 - b - ear, 0.4);

    // Pale antlers rising to the right: beam, brow tine, forked tine.
    p.use('antler');
    p.curve([[15.8, 6.4 - b], [17.2, 4.2 - b], [19.2, 3.2 - b]], 0.5);
    p.curve([[15.9, 5.8 - b], [15.6, 4.2 - b]], 0.35);
    p.curve([[17.4, 4.2 - b], [16.9, 2.6 - b]], 0.35);
    p.curve([[18.4, 3.7 - b], [20.0, 4.2 - b]], 0.35);
  },
  details(g, f) {
    const p = new Pen(g);
    const b = f === 1 ? 1 : 0;
    const ear = f === 2 ? 1 : 0;

    // Big lantern-red eye under a heavy brow.
    p.hline(14.6, 16.8, 7.8 - b, P.VOID);
    eye(p, 15.2, 8.2 - b, P.RED, { socket: P.VOID, glint: P.LANTERN, wide: true });
    p.px(18.7, 10.0 - b, P.VOID);

    // Pale muzzle, split lip and the hare's two incisors.
    p.hline(17.2, 18.8, 10.9 - b, P.CRAN);
    p.px(17.9, 11.0 - b, P.SHADOW);
    p.px(17.6, 11.5 - b, P.FOG);
    p.px(18.2, 11.5 - b, P.FOG);

    // Antler tips catch the moon.
    p.px(19.2, 3.1 - b, P.LANTERN);
    p.px(20.0, 4.2 - b, P.LANTERN);

    // Whiskers and two toe creases on the long hind foot.
    p.px(19.3, 10.4 - b, P.MIST);
    p.px(19.5, 11.0 - b, P.MIST);
    p.px(12.2, 21.7 - b, P.SHADOW);
    p.px(12.6, 21.9 - b, P.SHADOW);

    if (ear) p.px(12.2, 1.0 - b, P.LANTERN);
  },
};

/* ---------------------------------------------------------------- */
/* Wampus Cat: six-legged rust panther, low and long, lantern eyes.  */
/* ---------------------------------------------------------------- */

const WAMPUS_RAMPS: Ramps = {
  fur: { dark: P.VOID, mid: P.CRAN, light: P.RUST, line: P.VOID },
  furFar: { dark: P.VOID, mid: P.SHADOW, light: P.CRAN, line: P.VOID },
  belly: { dark: P.CRAN, mid: P.RUST, light: P.AMBER, line: P.CRAN },
};

const wampusCat: CreatureArt = {
  frames: 4,
  seed: 157,
  textures: {},
  ramps: WAMPUS_RAMPS,
  albino: { ...WAMPUS_RAMPS, fur: PALE_BODY, furFar: PALE_WARM, belly: PALE_BONE },
  static: { ...WAMPUS_RAMPS, fur: STORM_BODY, furFar: STORM_BODY, belly: STORM_WARM },
  draw(p, f) {
    const lash = f === 2 ? 1 : f === 3 ? -1 : 0;
    const knead = f === 1 ? 1.5 : 0;

    // Far legs: the second, shadow-side set of the six.
    p.use('furFar');
    for (const x of [7.8, 12.2, 16.4]) p.thick(x, 16.2, x, 21.6, 0.9);

    // Long tail, lashing behind.
    p.use('fur');
    p.curve([[3.6, 12.8], [1.8, 9.2], [2.6, 6.2 + lash]], 1.1);

    // Low body with a shoulder hump.
    p.organic(10.8, 13.4, 7.0, 3.2, 23, 0.08);
    p.organic(6.2, 13.0, 3.2, 3.2, 29, 0.08);
    p.organic(15.4, 13.2, 3.2, 3.2, 31, 0.07);
    p.thick(17.6, 11.8, 18.8, 10.8, 1.7);

    // Near legs: three, staggered so the extra pair reads.
    p.thick(5.4, 16.4, 5.2, 22.0, 1.2);
    p.thick(10.6, 16.6, 10.6, 22.0, 1.15);
    p.thick(15.0, 16.4, 15.0, 22.0 - knead, 1.2);

    // Paws.
    p.use('belly');
    p.ellipse(5.2, 22.2, 1.2, 0.8);
    p.ellipse(10.6, 22.2, 1.2, 0.8);
    p.ellipse(15.0, 22.2 - knead, 1.2, 0.9);

    // Big cat head with tall ears and a pale muzzle.
    p.use('fur');
    p.organic(19.6, 9.8, 3.6, 3.0, 37, 0.06);
    p.poly([[17.2, 6.6], [17.8, 4.2], [19.2, 6.8]]);
    p.poly([[20.2, 6.4], [21.2, 4.0], [22.0, 7.0]]);
    p.use('belly');
    p.ellipse(22.4, 10.8, 1.4, 1.0);
    p.poly([[18.4, 6.6], [18.8, 5.2], [19.4, 6.7]]);
    p.poly([[20.8, 6.4], [21.4, 5.2], [21.8, 6.8]]);
  },
  details(g, f) {
    const p = new Pen(g);
    const knead = f === 1 ? 2 : 0;
    const closed = f === 3;

    // Lantern eye: a cold glow with a hot core.
    p.hline(18.4, 20.6, 8.0, P.VOID);
    eye(p, 18.9, 8.4, P.LANTERN, { socket: P.VOID, glint: P.LANTERN, closed, wide: true });
    if (!closed) p.px(19.9, 9.0, P.RED);
    p.px(22.8, 11.2, P.VOID);

    // Black stripes break up the flank.
    p.px(5.4, 11.6, P.VOID);
    p.px(6.8, 15.0, P.VOID);
    p.px(7.6, 12.6, P.VOID);
    p.px(14.2, 11.6, P.VOID);
    p.px(12.8, 15.2, P.VOID);

    // Claws on the near paws.
    for (const x of [4.6, 10.0, 14.8]) p.px(x, 22.4, P.FOG);
    if (knead) p.px(15.4, 22.2 - knead + 2, P.FOG);

    // A pale tail tip and whisker.
    p.px(2.6, 6.0, P.LANTERN);
    p.px(22.6, 12.0, P.MIST);
  },
};

/* ---------------------------------------------------------------- */
/* Ozark Howler: black bear-cat, amber ram horns, a sonic roar.      */
/* ---------------------------------------------------------------- */

const HOWLER_RAMPS: Ramps = {
  fur: { dark: P.VOID, mid: P.SHADOW, light: P.TWILIGHT, line: P.VOID },
  mane: { dark: P.CRAN, mid: P.RUST, light: P.AMBER, line: P.VOID },
  snout: { dark: P.SHADOW, mid: P.CRAN, light: P.RUST, line: P.VOID },
  horn: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.CRAN },
};

const ozarkHowler: CreatureArt = {
  frames: 4,
  seed: 163,
  textures: {},
  ramps: HOWLER_RAMPS,
  albino: { ...HOWLER_RAMPS, fur: PALE_BODY, mane: PALE_WARM, snout: PALE_WARM, horn: PALE_BONE },
  static: { ...HOWLER_RAMPS, fur: STORM_BODY, mane: STORM_WARM, snout: STORM_WARM, horn: STORM_BONE },
  draw(p, f) {
    const b = f === 1 ? 1 : 0;
    const roar = f === 1 || f === 3;

    // Thick planted legs with broad paws.
    p.use('fur');
    p.thick(6.4, 16.6, 6.0, 22.0, 1.7);
    p.thick(8.8, 16.8, 8.4, 22.0, 1.5);
    p.thick(15.4, 16.6, 15.2, 22.0, 1.7);
    p.thick(18.4, 16.4, 18.8, 22.0, 1.5);
    p.ellipse(6.0, 22.2, 1.6, 0.9);
    p.ellipse(8.4, 22.2, 1.4, 0.8);
    p.ellipse(15.2, 22.2, 1.6, 0.9);
    p.ellipse(18.8, 22.2, 1.4, 0.8);

    // Big barrel body with a heavy shoulder hump.
    p.organic(10.4, 14.2 - b * 0.4, 6.8, 4.4, 33, 0.08);
    p.organic(5.6, 14.8, 3.2, 3.6, 37, 0.07);
    p.organic(14.8, 12.4 - b * 0.4, 4.2, 3.8, 41, 0.07);

    // Big head raised clear of the shoulders.
    p.use('fur');
    p.organic(17.6, 8.6 - b, 4.2, 3.6, 43, 0.06);
    p.use('snout');
    p.ellipse(20.9, 9.9 - b, 2.1, 1.4);
    if (roar) p.ellipse(21.4, 11.2 - b, 1.5, 0.8);

    // Rust ruff at the throat, below the head.
    p.use('mane');
    p.organic(13.8, 11.8 - b, 3.0, 2.6, 47, 0.12);

    // Ram curls hug the skull, C-framing the face instead of towering over it.
    p.use('horn');
    p.curve([[16.6, 6.2 - b], [18.8, 5.6 - b], [20.8, 6.8 - b], [20.6, 9.0 - b], [18.8, 9.6 - b]], 0.75);
    p.curve([[15.4, 6.2 - b], [13.6, 6.8 - b], [13.2, 8.4 - b], [14.6, 9.4 - b]], 0.7);
  },
  details(g, f) {
    const p = new Pen(g);
    const b = f === 1 ? 1 : 0;
    const roar = f === 1 || f === 3;
    const closed = f === 2;

    // Lantern eye inside the horn curl.
    p.hline(15.6, 17.2, 8.0 - b, P.VOID);
    eye(p, 16.1, 8.4 - b, P.LANTERN, { socket: P.VOID, glint: P.RED, closed });
    p.px(22.9, 10.4 - b, P.VOID);

    if (roar) {
      // Open jaw, teeth and a wet red throat.
      p.hline(19.2, 22.8, 11.6 - b, P.VOID);
      for (const x of [19.6, 20.6, 21.6]) p.px(x, 11.4 - b, P.FOG);
      p.px(22.2, 12.0 - b, P.RED);
      // Sonic pressure bleeding off the muzzle.
      p.px(22.7, 8.4 - b, P.VIOLET);
      p.px(23.2, 9.2 - b, P.VIOLET);
      p.px(22.9, 13.2 - b, P.VIOLET);
    } else {
      p.hline(19.8, 22.4, 11.6 - b, P.SHADOW);
    }

    // Horn ridge highlights.
    p.px(20.0, 6.6 - b, P.LANTERN);
    p.px(13.8, 7.6 - b, P.AMBER);
    p.px(19.8, 8.8 - b, P.RUST);

    // Mane tufts and paw claws.
    p.px(12.0, 10.0 - b, P.AMBER);
    p.px(13.2, 12.8 - b, P.CRAN);
    p.px(18.0, 22.4, P.AMBER);
    p.px(19.2, 22.4, P.AMBER);
    p.px(5.6, 22.4, P.AMBER);
  },
};

/* ---------------------------------------------------------------- */
/* Dwayyo: tall, gaunt upright wolf with a rust mane.                */
/* ---------------------------------------------------------------- */

const DWAYYO_RAMPS: Ramps = {
  fur: { dark: P.VOID, mid: P.SHADOW, light: P.CRAN, line: P.VOID },
  mane: { dark: P.CRAN, mid: P.RUST, light: P.AMBER, line: P.VOID },
  snout: { dark: P.SHADOW, mid: P.TWILIGHT, light: P.MIST, line: P.VOID },
  claw: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.CRAN },
  fang: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.PINE },
};

const dwayyo: CreatureArt = {
  frames: 4,
  seed: 167,
  textures: {},
  ramps: DWAYYO_RAMPS,
  albino: { ...DWAYYO_RAMPS, fur: PALE_BODY, mane: PALE_WARM, snout: PALE_WARM, claw: PALE_BONE, fang: PALE_BONE },
  static: { ...DWAYYO_RAMPS, fur: STORM_BODY, mane: STORM_WARM, snout: STORM_WARM, claw: STORM_BONE, fang: STORM_BONE },
  draw(p, f) {
    const b = f === 1 ? 1 : 0;
    const sniff = f === 1 ? 1 : 0;
    const flex = f === 2 ? 1 : 0;

    // Digitigrade legs, set wide enough to read as two.
    p.use('fur');
    p.thick(10.0, 15.8, 9.0, 19.4, 1.25);
    p.thick(9.0, 19.4, 9.2, 22.4, 0.85);
    p.thick(14.2, 15.8, 15.0, 19.4, 1.25);
    p.thick(15.0, 19.4, 14.6, 22.4, 0.85);
    p.ellipse(9.2, 22.4, 1.2, 0.7);
    p.ellipse(14.6, 22.4, 1.2, 0.7);

    // Pelvis and narrow torso.
    p.ellipse(12, 15.4, 3.2, 2.0);
    p.organic(12, 11.6 - b * 0.3, 3.4, 4.4, 53, 0.07);
    p.ellipse(10.4, 8.6 - b, 1.9, 1.8);
    p.ellipse(14.0, 8.6 - b, 1.9, 1.8);

    // Rust mane at the throat and nape.
    p.use('mane');
    p.organic(12.6, 9.2 - b, 2.4, 2.6, 59, 0.12);
    p.organic(11.6, 6.6 - b, 2.2, 1.6, 61, 0.12);

    // Long arms with hanging claws.
    p.use('fur');
    p.curve([[14.2, 9.2 - b], [16.2, 13.0 - b], [16.6, 16.2 - b + flex]], 1.1);
    p.curve([[10.0, 9.2 - b], [8.0, 12.8 - b], [7.6, 16.0 - b + flex]], 1.1);
    p.use('claw');
    p.px(17.0, 16.8 - b + flex);
    p.px(16.0, 17.2 - b + flex);
    p.px(7.2, 16.6 - b + flex);
    p.px(8.2, 17.0 - b + flex);

    // Head, pale muzzle and bigger backswept ears.
    p.use('fur');
    p.organic(15.9, 5.9 - b - sniff * 0.8, 3.5, 3.0, 67, 0.05);
    p.poly([[13.8, 3.4 - b], [14.2, 1.2 - b], [15.6, 3.7 - b]]);
    p.poly([[16.8, 3.2 - b], [17.8, 1.4 - b], [18.4, 3.8 - b]]);
    p.use('snout');
    p.ellipse(19.0, 7.2 - b - sniff * 0.8, 2.4, 1.2);

    // Tail hanging behind.
    p.use('fur');
    p.curve([[9.0, 15.2], [6.8, 17.6], [5.8, 20.4]], 1.0);
  },
  details(g, f) {
    const p = new Pen(g);
    const b = f === 1 ? 1 : 0;
    const sniff = f === 1 ? 1 : 0;
    const closed = f === 3;

    // Lantern eye, black socket, red glint.
    p.hline(15.2, 17.2, 4.6 - b - sniff, P.VOID);
    eye(p, 16.0, 5.0 - b - sniff, P.LANTERN, { socket: P.VOID, glint: P.RED, closed });
    p.px(20.8, 7.0 - b - sniff, P.VOID);

    // Long jaw with a pale fang.
    p.hline(17.4, 21.0, 8.2 - b - sniff, P.SHADOW);
    p.px(18.8, 8.4 - b - sniff, P.FOG);
    if (f === 1) p.px(20.4, 8.6 - b - sniff, P.FOG);

    // Mane highlights.
    p.px(11.8, 7.8 - b, P.AMBER);
    p.px(13.6, 10.4 - b, P.CRAN);
    p.px(11.4, 11.6 - b, P.CRAN);

    p.px(16.4, 16.2 - b, P.LANTERN);
  },
};

/* ---------------------------------------------------------------- */
/* Beast of Bray Road: hulking wolf-man, blue-grey hide, snarl.      */
/* ---------------------------------------------------------------- */

const BRAY_RAMPS: Ramps = {
  fur: { dark: P.VOID, mid: P.SHADOW, light: P.TWILIGHT, line: P.VOID },
  hide: { dark: P.TWILIGHT, mid: P.MIST, light: P.MOON, line: P.VIOLET },
  snout: { dark: P.SHADOW, mid: P.TWILIGHT, light: P.MIST, line: P.VOID },
  mane: { dark: P.VOID, mid: P.CRAN, light: P.RUST, line: P.VOID },
  claw: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.CRAN },
  fang: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.PINE },
};

const brayRoad: CreatureArt = {
  frames: 4,
  seed: 173,
  textures: {},
  ramps: BRAY_RAMPS,
  albino: { ...BRAY_RAMPS, fur: PALE_BODY, hide: PALE_BONE, snout: PALE_BONE, mane: PALE_WARM, claw: PALE_BONE, fang: PALE_BONE },
  static: { ...BRAY_RAMPS, fur: STORM_BODY, hide: STORM_BONE, snout: STORM_BONE, mane: STORM_WARM, claw: STORM_BONE, fang: STORM_BONE },
  draw(p, f) {
    const b = f === 1 ? 1 : 0;
    const tilt = f === 2 ? 1 : 0;

    // Thick legs.
    p.use('fur');
    p.thick(9.0, 16.4, 8.6, 22.4, 1.7);
    p.thick(15.0, 16.4, 15.4, 22.4, 1.7);
    p.ellipse(8.4, 22.4, 1.5, 0.8);
    p.ellipse(15.6, 22.4, 1.5, 0.8);

    // Broad hunched torso and shoulders.
    p.organic(12, 12.8 - b * 0.3, 5.2, 4.4, 71, 0.08);
    p.ellipse(8.8, 9.4 - b, 2.4, 2.2);
    p.ellipse(15.2, 9.4 - b, 2.4, 2.2);

    // Pale chest patch.
    p.use('hide');
    p.organic(12, 13.8 - b * 0.3, 3.0, 3.2, 73, 0.1);

    // Ragged mane over the shoulders.
    p.use('mane');
    p.organic(10.2, 9.6 - b, 4.2, 2.4, 79, 0.12);
    p.organic(14.0, 7.8 - b, 2.2, 1.8, 83, 0.12);

    // Long arms, spread wide and low.
    p.use('fur');
    p.curve([[7.2, 10.6 - b], [4.8, 14.0 - b], [4.6, 17.4 - b]], 1.5);
    p.curve([[16.8, 10.6 - b], [19.0, 14.0 - b], [19.2, 17.4 - b]], 1.5);
    p.use('claw');
    for (const x of [3.8, 5.0]) p.px(x, 18.2 - b);
    for (const x of [18.8, 19.8]) p.px(x, 18.2 - b);

    // Big head low between the shoulders, pale muzzle jutting left.
    p.use('fur');
    p.organic(9.8 + tilt, 7.0 - b, 3.8, 3.4, 89, 0.05);
    p.poly([[7.2 + tilt, 3.8 - b], [7.8 + tilt, 1.6 - b], [9.5 + tilt, 4.0 - b]]);
    p.poly([[11.0 + tilt, 3.6 - b], [12.0 + tilt, 1.6 - b], [13.0 + tilt, 4.2 - b]]);
    p.use('snout');
    p.ellipse(6.4 + tilt, 8.4 - b, 2.1, 1.2);

    // Short tail.
    p.curve([[16.6, 15.4], [18.8, 17.0], [19.4, 19.0]], 1.0);
  },
  details(g, f) {
    const p = new Pen(g);
    const b = f === 1 ? 1 : 0;
    const tilt = f === 2 ? 1 : 0;
    const snarl = f === 1 || f === 3;

    // Two lantern eyes, close-set under a heavy brow.
    p.hline(7.4 + tilt, 12.6 + tilt, 5.2 - b, P.VOID);
    eye(p, 7.9 + tilt, 5.6 - b, P.LANTERN, { socket: P.SHADOW, glint: P.RED, closed: f === 2 });
    eye(p, 10.9 + tilt, 5.6 - b, P.LANTERN, { socket: P.SHADOW, glint: P.RED, closed: f === 2 });
    p.px(4.4 + tilt, 8.2 - b, P.VOID);

    if (snarl) {
      p.hline(4.4 + tilt, 8.2 + tilt, 9.6 - b, P.VOID);
      for (const x of [4.9, 6.1, 7.3]) p.px(x + tilt, 9.4 - b, P.FOG);
      p.px(3.9 + tilt, 9.8 - b, P.FOG);
    } else {
      p.hline(4.6 + tilt, 7.8 + tilt, 9.6 - b, P.SHADOW);
    }

    // Chest fur catchlights.
    p.px(10.8, 12.6 - b, P.MOON);
    p.px(12.8, 14.2 - b, P.MIST);
    p.px(10.2, 15.2 - b, P.TWILIGHT);

    p.px(3.6, 18.0 - b, P.LANTERN);
    p.px(19.8, 18.0 - b, P.LANTERN);
  },
};

/* ---------------------------------------------------------------- */
/* Hodag: squat spined lizard-bulldog, pale horns, nostril steam.    */
/* ---------------------------------------------------------------- */

const HODAG_RAMPS: Ramps = {
  hide: { dark: P.VOID, mid: P.PINE, light: P.FOREST, line: P.VOID },
  belly: { dark: P.PINE, mid: P.MOSS, light: P.FERN, line: P.VOID },
  spike: { dark: P.PINE, mid: P.FOREST, light: P.MOSS, line: P.VOID },
  horn: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.PINE },
};

const hodag: CreatureArt = {
  frames: 4,
  seed: 179,
  textures: {},
  ramps: HODAG_RAMPS,
  albino: { ...HODAG_RAMPS, hide: PALE_BODY, belly: PALE_WARM, spike: PALE_BONE, horn: PALE_BONE },
  static: { ...HODAG_RAMPS, hide: STORM_BODY, belly: STORM_WARM, spike: STORM_BONE, horn: STORM_BONE },
  draw(p, f) {
    const b = f === 1 ? 1 : 0;
    const sway = f === 2 ? 1 : 0;

    // Squat legs.
    p.use('hide');
    p.thick(6.2, 18.0, 5.8, 22.2, 1.4);
    p.thick(9.4, 18.0, 9.4, 22.2, 1.3);
    p.thick(15.2, 18.0, 15.2, 22.2, 1.4);
    p.thick(18.2, 18.0, 18.6, 22.2, 1.3);

    // Thick tail.
    p.thick(3.2, 15.4, 1.6, 17.6, 1.2);

    // Low, wide body.
    p.organic(9.8, 15.0 - b * 0.3, 6.6, 4.0, 97, 0.08);
    p.organic(5.6, 15.6, 3.0, 3.0, 101, 0.1);

    // Lighter underbelly.
    p.use('belly');
    p.organic(10.2, 17.0 - b * 0.3, 5.0, 1.9, 103, 0.1);

    // Heavy bulldog head raised on the shoulder, blunt snout, lighter jaw.
    p.use('hide');
    p.organic(17.2 + sway, 13.2 - b * 0.3, 4.6, 3.9, 107, 0.07);
    p.ellipse(21.4 + sway, 14.4 - b * 0.3, 2.2, 1.5);
    p.use('belly');
    p.ellipse(21.2 + sway, 15.7 - b * 0.3, 2.1, 0.9);

    // A ridge of tall dorsal spikes, kept on the back.
    p.use('spike');
    for (let i = 0; i < 5; i++) {
      const x = 4.2 + i * 2.0;
      p.poly([[x - 1.2, 12.4 - b * 0.3], [x, 7.8 - b * 0.3 - (i % 2)], [x + 1.2, 12.2 - b * 0.3]]);
    }

    // Pale horns over the brow.
    p.use('horn');
    p.curve([[15.4 + sway, 9.8 - b], [14.4 + sway, 7.4 - b], [15.6 + sway, 6.2 - b]], 0.9);
    p.curve([[17.8 + sway, 9.6 - b], [18.6 + sway, 7.2 - b], [19.8 + sway, 6.6 - b]], 0.9);
  },
  details(g, f) {
    const p = new Pen(g);
    const b = f === 1 ? 1 : 0;
    const sway = f === 2 ? 1 : 0;
    const steam = f === 1 || f === 3;

    // Big hot eye in a heavy socket.
    p.hline(14.8 + sway, 17.2 + sway, 11.6 - b, P.VOID);
    p.px(15.4 + sway, 12.0 - b, P.RED);
    p.px(16.0 + sway, 12.0 - b, P.RED);
    p.px(15.4 + sway, 12.6 - b, P.RED);
    p.px(16.0 + sway, 12.6 - b, P.RED);
    p.px(15.4 + sway, 12.0 - b, P.LANTERN);
    p.px(22.9 + sway, 14.4 - b, P.SHADOW);

    // Underbite jaw with two upturned teeth, confined to the snout.
    p.hline(19.4 + sway, 22.8 + sway, 15.7 - b * 0.3, P.VOID);
    p.px(19.8 + sway, 15.3 - b * 0.3, P.FOG);
    p.px(21.4 + sway, 15.3 - b * 0.3, P.FOG);

    // Steam curling off the nostrils.
    if (steam) {
      p.px(22.4 + sway, 13.2 - b, P.MIST);
      p.px(23.0 + sway, 12.2 - b, P.MIST);
      p.px(23.0 + sway, 11.4 - b, P.FOG);
    }

    // Horn and spike glints.
    p.px(15.4 + sway, 5.8 - b, P.LANTERN);
    p.px(19.4 + sway, 6.4 - b, P.LANTERN);
    p.px(9.4, 8.2, P.MOSS);

    for (const x of [5.0, 9.0, 15.2, 19.0]) p.px(x, 22.4, P.FOG);
  },
};

/* ---------------------------------------------------------------- */
/* Pigman of Northfield: hulking overalls, pale porcine head.        */
/* ---------------------------------------------------------------- */

const PIG_RAMPS: Ramps = {
  cloth: { dark: P.VOID, mid: P.PINE, light: P.FOREST, line: P.VOID },
  bib: { dark: P.PINE, mid: P.FOREST, light: P.MOSS, line: P.VOID },
  skin: { dark: P.PINE, mid: P.MIST, light: P.FOG, line: P.VOID },
  snout: { dark: P.MIST, mid: P.MOON, light: P.FOG, line: P.VIOLET },
  hoof: { dark: P.VOID, mid: P.SHADOW, light: P.PINE, line: P.VOID },
};

const pigman: CreatureArt = {
  frames: 4,
  seed: 181,
  textures: {},
  ramps: PIG_RAMPS,
  albino: { ...PIG_RAMPS, skin: PALE_BONE, snout: PALE_BONE, bib: PALE_BODY },
  static: { ...PIG_RAMPS, skin: STORM_BONE, snout: STORM_BONE, bib: STORM_BODY },
  draw(p, f) {
    const b = f === 1 ? 1 : 0;
    const twitch = f === 2 ? 1 : 0;

    // Boots and legs.
    p.use('cloth');
    p.thick(9.2, 17.4, 8.8, 22.4, 1.8);
    p.thick(14.8, 17.4, 15.2, 22.4, 1.8);
    p.use('hoof');
    p.rect(7.4, 22.4, 2.8, 0.9);
    p.rect(13.8, 22.4, 2.8, 0.9);

    // Heavy torso in overalls, with a belly.
    p.use('cloth');
    p.organic(12, 14.0 - b * 0.3, 5.4, 4.8, 109, 0.08);
    p.ellipse(12, 15.6 - b * 0.3, 4.4, 3.0);
    p.use('bib');
    p.ellipse(12, 12.6 - b * 0.3, 2.9, 2.6);
    p.use('cloth');
    p.rect(9.0, 10.2 - b * 0.3, 1.4, 3.2);
    p.rect(13.6, 10.2 - b * 0.3, 1.4, 3.2);

    // Bare arms hanging wide.
    p.use('skin');
    p.thick(6.8, 10.6 - b * 0.3, 5.2, 15.2 - b * 0.3, 1.6);
    p.thick(5.2, 15.2 - b * 0.3, 5.8, 19.2 - b * 0.3, 1.4);
    p.thick(17.2, 10.6 - b * 0.3, 18.8, 15.2 - b * 0.3, 1.6);
    p.thick(18.8, 15.2 - b * 0.3, 18.2, 19.2 - b * 0.3, 1.4);
    p.ellipse(5.8, 19.6 - b * 0.3, 1.2, 1.0);
    p.ellipse(18.2, 19.6 - b * 0.3, 1.2, 1.0);

    // Broad pale head with jowls, big ears and a flat pig snout.
    p.use('skin');
    p.organic(12, 7.2 - b, 4.2, 3.8, 113, 0.06);
    p.organic(9.8, 8.8 - b, 1.5, 1.2, 127, 0.1);
    p.organic(14.2, 8.8 - b, 1.5, 1.2, 131, 0.1);
    p.poly([[8.4, 5.6 - b], [7.0, 3.2 - b], [9.4, 4.6 - b]]);
    p.poly([[15.6, 5.6 - b], [17.0, 3.2 - b], [14.6, 4.6 - b]]);
    p.use('snout');
    p.ellipse(12 + twitch, 10.2 - b, 2.9, 1.9);
  },
  details(g, f) {
    const p = new Pen(g);
    const b = f === 1 ? 1 : 0;
    const twitch = f === 2 ? 1 : 0;
    const closed = f === 3;

    // Two small red eyes over a heavy snout.
    p.hline(9.2, 14.8, 5.4 - b, P.VOID);
    eye(p, 9.6, 5.8 - b, P.RED, { socket: P.SHADOW, glint: P.LANTERN, closed });
    eye(p, 12.8, 5.8 - b, P.RED, { socket: P.SHADOW, glint: P.LANTERN, closed });

    // Nostrils and a mouth under the snout.
    p.px(10.8 + twitch, 10.2 - b, P.SHADOW);
    p.px(13.2 + twitch, 10.2 - b, P.SHADOW);
    p.hline(10.2 + twitch, 13.8 + twitch, 11.6 - b, P.SHADOW);

    // Tusks.
    p.px(14.8 + twitch, 11.0 - b, P.FOG);
    p.px(9.2 + twitch, 11.0 - b, P.FOG);

    // Overalls: strap buckles and a torn hem.
    p.px(9.6, 11.8 - b, P.AMBER);
    p.px(14.6, 11.8 - b, P.AMBER);
    p.px(7.8, 16.2 - b, P.SHADOW);
    p.px(9.2, 17.2 - b, P.SHADOW);
    p.px(14.8, 16.4 - b, P.SHADOW);

    p.px(5.4, 19.4 - b, P.PINE);
    p.px(18.6, 19.4 - b, P.PINE);
  },
};

/* ---------------------------------------------------------------- */
/* Wampahoofus: slope-walker deer-boar, mismatched legs, antlers.    */
/* ---------------------------------------------------------------- */

const WAMPA_RAMPS: Ramps = {
  fur: { dark: P.SHADOW, mid: P.CRAN, light: P.RUST, line: P.VOID },
  belly: { dark: P.CRAN, mid: P.RUST, light: P.AMBER, line: P.CRAN },
  antler: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.CRAN },
  hoof: { dark: P.VOID, mid: P.SHADOW, light: P.RUST, line: P.VOID },
};

const wampahoofus: CreatureArt = {
  frames: 4,
  seed: 191,
  textures: {},
  ramps: WAMPA_RAMPS,
  albino: { ...WAMPA_RAMPS, fur: PALE_BODY, belly: PALE_WARM, antler: PALE_BONE, hoof: PALE_BONE },
  static: { ...WAMPA_RAMPS, fur: STORM_BODY, belly: STORM_WARM, antler: STORM_BONE, hoof: STORM_BONE },
  draw(p, f) {
    const b = f === 1 ? 1 : 0;
    const tilt = f === 2 ? 1 : 0;

    // The short, hillside-side legs stop well above the ground.
    p.use('fur');
    p.thick(6.2, 16.4 - b, 6.6, 19.6, 1.1);
    p.thick(9.4, 16.4 - b, 9.8, 19.8, 1.1);

    // Barrel body, rump and shoulder.
    p.organic(10.4, 13.0 - b * 0.3, 6.2, 4.2, 127, 0.08);
    p.organic(5.6, 13.4 - b * 0.3, 3.4, 3.4, 131, 0.1);
    p.organic(14.8, 11.8 - b * 0.3, 3.4, 3.4, 137, 0.08);
    p.use('belly');
    p.organic(11.0, 15.6 - b * 0.3, 4.6, 1.8, 139, 0.1);

    // The long, downhill legs.
    p.use('fur');
    p.thick(15.4, 16.2 - b, 15.8, 22.4, 1.3);
    p.thick(18.0, 16.2 - b, 18.4, 22.2, 1.3);
    p.use('hoof');
    p.rect(15.0, 22.4, 1.8, 0.9);
    p.rect(17.6, 22.2, 1.8, 0.9);
    p.rect(6.2, 19.6, 1.6, 0.8);
    p.rect(9.4, 19.8, 1.6, 0.8);

    // Deer head with a warm boar snout.
    p.use('fur');
    p.organic(18.8 + tilt, 9.2 - b, 3.6, 3.3, 149, 0.06);
    p.poly([[16.8 + tilt, 7.8 - b], [16.0 + tilt, 5.8 - b], [17.8 + tilt, 6.8 - b]]);
    p.use('belly');
    p.ellipse(22.0 + tilt, 10.6 - b, 2.0, 1.4);

    // Pale antlers: two beams, two tines, palmate tips.
    p.use('antler');
    p.curve([[17.8 + tilt, 7.8 - b], [16.4 + tilt, 5.0 - b], [15.0 + tilt, 3.4 - b]], 0.7);
    p.curve([[16.6 + tilt, 5.4 - b], [15.6 + tilt, 3.6 - b]], 0.5);
    p.ellipse(14.8 + tilt, 3.0 - b, 1.2, 1.0);
    p.curve([[19.6 + tilt, 7.6 - b], [20.8 + tilt, 4.8 - b], [22.2 + tilt, 3.6 - b]], 0.7);
    p.ellipse(22.5 + tilt, 3.2 - b, 1.0, 0.9);

    // Stub tail.
    p.use('fur');
    p.organic(2.4, 12.0, 1.4, 1.8, 157, 0.2);
  },
  details(g, f) {
    const p = new Pen(g);
    const b = f === 1 ? 1 : 0;
    const tilt = f === 2 ? 1 : 0;
    const closed = f === 3;

    // Red eye in the deer skull.
    p.hline(17.2 + tilt, 19.0 + tilt, 8.2 - b, P.VOID);
    eye(p, 17.9 + tilt, 8.6 - b, P.RED, { socket: P.VOID, glint: P.LANTERN, closed });
    p.px(22.9 + tilt, 10.2 - b, P.VOID);

    // Boar tusks under the snout.
    p.px(22.2 + tilt, 11.8 - b, P.FOG);
    p.px(21.4 + tilt, 12.0 - b, P.FOG);

    // Antler tips.
    p.px(14.4 + tilt, 2.6 - b, P.LANTERN);
    p.px(22.9 + tilt, 3.0 - b, P.LANTERN);

    // Cloven hoof split and pale fetlocks.
    p.px(15.8, 22.9, P.VOID);
    p.px(18.4, 22.7, P.VOID);
    p.px(15.4, 19.8 - b, P.LANTERN);
    p.px(18.0, 19.8 - b, P.LANTERN);

    // Bristles along the spine.
    p.px(8.0, 9.0 - b, P.CRAN);
    p.px(10.4, 8.4 - b, P.CRAN);
    p.px(12.8, 8.8 - b, P.CRAN);
  },
};

/** Registry entries for batch 1, merged into CRYPTID_ART. */
export const BATCH1: Record<string, CreatureArt> = {
  jackalope,
  wampus_cat: wampusCat,
  ozark_howler: ozarkHowler,
  dwayyo,
  bray_road: brayRoad,
  hodag,
  pigman,
  wampahoofus,
};
