/**
 * Upgraded cryptid art, built on the shared Paint pipeline.
 *
 * The pilot species (Wendigo, Sheepsquatch, Snarly Yow) and batch 1 (the
 * predator quadrupeds) are authored as layered material volumes with
 * three-tone ramps, textured coats, expressive eyes and four idle frames. The
 * rest of the roster keeps its original art until each batch is rewritten.
 */
import { Pen } from './canvas';
import { P } from './palette';
import { Paint, Ramps, Texture, eye } from './cryptidPaint';
import { BATCH1 } from './cryptidArtBatch1';
import { BATCH2 } from './cryptidArtBatch2';
import { BATCH3 } from './cryptidArtBatch3';
import { BATCH4 } from './cryptidArtBatch4';
import type { Variant } from '../data/cryptids';

export interface CreatureArt {
  frames: number;
  textures: Record<string, Texture>;
  seed: number;
  ramps: Ramps;
  albino?: Ramps;
  static?: Ramps;
  draw(p: Paint, f: number): void;
  details(g: CanvasRenderingContext2D, f: number, variant: Variant): void;
}

/* ---------------------------------------------------------------- */
/* Sheepsquatch: a bear-sized hunched fleece, ram curls, dark muzzle. */
/* ---------------------------------------------------------------- */

const SHEEP_RAMPS: Ramps = {
  wool: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.PINE },
  woolDark: { dark: P.PINE, mid: P.MIST, light: P.FOG, line: P.PINE },
  belly: { dark: P.MIST, mid: P.LANTERN, light: P.FOG, line: P.PINE },
  face: { dark: P.SHADOW, mid: P.PINE, light: P.FOREST, line: P.VOID },
  snout: { dark: P.SHADOW, mid: P.FOREST, light: P.MOSS, line: P.VOID },
  horn: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.RUST },
  hoof: { dark: P.VOID, mid: P.SHADOW, light: P.PINE, line: P.VOID },
};

const SHEEP_ALBINO: Ramps = {
  wool: { dark: P.VIOLET, mid: P.MOON, light: P.FOG, line: P.TWILIGHT },
  woolDark: { dark: P.PINE, mid: P.VIOLET, light: P.MOON, line: P.TWILIGHT },
  belly: { dark: P.VIOLET, mid: P.MOON, light: P.FOG, line: P.TWILIGHT },
  face: { dark: P.VIOLET, mid: P.TWILIGHT, light: P.MIST, line: P.VOID },
  snout: { dark: P.VIOLET, mid: P.MIST, light: P.MOON, line: P.VIOLET },
  horn: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.TWILIGHT },
  hoof: SHEEP_RAMPS.hoof,
};

const SHEEP_STATIC: Ramps = {
  wool: { dark: P.TWILIGHT, mid: P.FOG, light: P.MIST, line: P.PINE },
  woolDark: { dark: P.TWILIGHT, mid: P.PINE, light: P.MIST, line: P.PINE },
  belly: { dark: P.TWILIGHT, mid: P.LANTERN, light: P.FOG, line: P.PINE },
  face: { dark: P.VOID, mid: P.SHADOW, light: P.TWILIGHT, line: P.VOID },
  snout: { dark: P.SHADOW, mid: P.PINE, light: P.TWILIGHT, line: P.VOID },
  horn: SHEEP_RAMPS.horn,
  hoof: SHEEP_RAMPS.hoof,
};

const sheepsquatch: CreatureArt = {
  frames: 4,
  seed: 301,
  textures: { wool: 'wool', belly: 'wool', face: 'fur', snout: 'fur', horn: 'smooth' },
  ramps: SHEEP_RAMPS,
  albino: SHEEP_ALBINO,
  static: SHEEP_STATIC,
  draw(p, f) {
    const b = f === 1 ? 1 : 0;       // the fleece and shoulders lift on the inhale
    const tilt = f === 2 ? 1 : 0;    // the head swings on the exhale

    // Planted hide legs, wrapped in fleece.
    p.use('wool');
    p.thick(9.0, 17.4, 8.6, 22.2, 1.9);
    p.thick(15.0, 17.4, 15.4, 22.2, 1.9);
    p.use('hoof');
    p.rect(7.4, 22.2, 2.8, 1.0);
    p.rect(14.2, 22.2, 2.8, 1.0);

    // Barrel chest and shaggy mantle.
    p.use('wool');
    p.organic(12, 13.2 - b, 6.2, 5.4, 3, 0.10);
    p.organic(8.4, 14.4 - b, 3.8, 3.4, 7, 0.12);
    p.organic(15.6, 14.2 - b, 3.8, 3.4, 11, 0.10);
    p.organic(12, 10.4 - b, 5.4, 3.0, 19, 0.12);
    p.organic(12, 16.6 - b, 4.6, 2.2, 23, 0.12);

    // A warm cream belly under the fleece.
    p.use('belly');
    p.organic(12, 15.6 - b, 4.0, 2.6, 29, 0.10);

    // Heavy arms hanging from the mantle, ending in dark paws.
    p.use('wool');
    p.thick(6.6, 10.4 - b, 4.8, 14.6 - b, 1.9);
    p.thick(4.8, 14.6 - b, 5.0, 18.4 - b, 1.7);
    p.thick(17.4, 10.4 - b, 19.2, 14.6 - b, 1.9);
    p.thick(19.2, 14.6 - b, 19.0, 18.4 - b, 1.7);
    p.use('hoof');
    p.ellipse(5.0, 19.0 - b, 1.5, 1.1);
    p.ellipse(19.0, 19.0 - b, 1.5, 1.1);

    // A woolly mane frames the dark face.
    p.use('wool');
    p.organic(12, 7.0 - b, 5.4, 4.2, 31, 0.12);
    p.organic(12, 4.9 - b, 4.4, 2.2, 37, 0.14);

    // Head: dark mask, forester-green snout, a heavy brow.
    p.use('face');
    p.organic(12 + tilt, 7.4 - b, 3.8, 3.2, 13, 0.06);
    p.use('snout');
    p.ellipse(12 + tilt, 9.0 - b, 2.0, 1.4);

    // Ram horns curling out and down from the temples, with an open center.
    p.use('horn');
    p.curve([[9.4 + tilt, 5.4 - b], [7.4 + tilt, 4.6 - b], [5.9 + tilt, 6.0 - b], [6.4 + tilt, 8.4 - b], [8.4 + tilt, 9.2 - b]], 0.85);
    p.curve([[14.6 + tilt, 5.4 - b], [16.6 + tilt, 4.6 - b], [18.1 + tilt, 6.0 - b], [17.6 + tilt, 8.4 - b], [15.6 + tilt, 9.2 - b]], 0.85);
  },
  details(g, f, variant) {
    const p = new Pen(g);
    const b = f === 1 ? 1 : 0;
    const closed = f === 3;
    const tilt = f === 2 ? 1 : 0;
    const glint = variant === 'albino' ? P.MOON : P.LANTERN;

    // Two ember eyes under a heavy brow.
    eye(p, 9.6 + tilt, 6.8 - b, P.RED, { socket: P.VOID, glint, closed });
    eye(p, 13.0 + tilt, 6.8 - b, P.RED, { socket: P.VOID, glint, closed });
    p.px(9.2 + tilt, 5.7 - b, P.RUST);
    p.px(13.8 + tilt, 5.7 - b, P.RUST);

    // Nostrils, a broad mouth and one bone tusk.
    p.px(11.3 + tilt, 9.3 - b, P.VOID);
    p.px(12.7 + tilt, 9.3 - b, P.VOID);
    p.hline(10.8 + tilt, 13.2 + tilt, 9.9 - b, P.SHADOW);
    p.px(11.9 + tilt, 10.1 - b, P.FOG);

    // Horn ridges, so the curls read as ribbed horn.
    p.px(6.6 + tilt, 6.4 - b, P.RUST);
    p.px(7.4 + tilt, 5.0 - b, P.CRAN);
    p.px(17.4 + tilt, 6.4 - b, P.RUST);
    p.px(16.6 + tilt, 5.0 - b, P.CRAN);

    // Sulfur wisps lifting off the fleece, drifting with the idle.
    const d = f === 1 ? 1 : f === 3 ? -1 : 0;
    p.px(19, 5 - d, P.LANTERN);
    p.px(19, 4 - d, P.FERN);
    p.px(18, 3 - d, P.MIST);
    p.px(5, 6 + d, P.LANTERN);
  },
};

/* ---------------------------------------------------------------- */
/* Wendigo: gaunt skeletal frame, pale ribs, branched antlers.      */
/* ---------------------------------------------------------------- */

const WENDIGO_RAMPS: Ramps = {
  hide: { dark: P.VOID, mid: P.SHADOW, light: P.TWILIGHT, line: P.VOID },
  bone: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.PINE },
  antler: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.RUST },
  hoof: { dark: P.VOID, mid: P.SHADOW, light: P.PINE, line: P.VOID },
};

const WENDIGO_ALBINO: Ramps = {
  hide: { dark: P.TWILIGHT, mid: P.VIOLET, light: P.MIST, line: P.VOID },
  bone: { dark: P.MIST, mid: P.MOON, light: P.FOG, line: P.VIOLET },
  antler: { dark: P.VIOLET, mid: P.MOON, light: P.FOG, line: P.TWILIGHT },
  hoof: WENDIGO_RAMPS.hoof,
};

const WENDIGO_STATIC: Ramps = {
  hide: { dark: P.TWILIGHT, mid: P.SHADOW, light: P.MIST, line: P.VOID },
  bone: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.PINE },
  antler: { dark: P.RUST, mid: P.AMBER, light: P.FERN, line: P.CRAN },
  hoof: WENDIGO_RAMPS.hoof,
};

const wendigo: CreatureArt = {
  frames: 4,
  seed: 701,
  textures: { hide: 'fur', bone: 'smooth', antler: 'smooth' },
  ramps: WENDIGO_RAMPS,
  albino: WENDIGO_ALBINO,
  static: WENDIGO_STATIC,
  draw(p, f) {
    const breath = f === 1 ? 1 : 0;
    const hx = f === 2 ? 1 : 0;   // the head snap

    // Long, stilt-like legs with knotted knees.
    p.use('hide');
    p.thick(10.4, 16.2, 9.2, 19.8, 1.1);
    p.thick(9.2, 19.8, 8.8, 22.2, 0.9);
    p.thick(13.6, 16.2, 15.0, 19.8, 1.1);
    p.thick(15.0, 19.8, 15.4, 22.2, 0.9);
    p.use('hoof');
    p.rect(8.0, 22.2, 1.8, 1.0);
    p.rect(15.0, 22.2, 1.8, 1.0);

    // Pelvis, pinched waist, broader chest and knotted shoulders.
    p.use('hide');
    p.ellipse(12, 16.7, 3.3, 1.7);
    p.organic(12, 14.8, 2.6, 2.3, 23, 0.10);
    p.ellipse(12, 12.5 - breath * 0.3, 4.0, 2.7);
    p.ellipse(8.9, 10.0, 2.0, 1.8);
    p.ellipse(15.1, 10.0, 2.0, 1.8);

    // Long arms, hanging past the knees, with clawed hands.
    p.curve([[9.0, 10.4], [6.6, 14.4], [5.6, 19.0]], 1.0);
    p.curve([[15.0, 10.4], [17.4, 14.2], [18.4, 18.8]], 1.0);
    p.use('hoof');
    p.px(4.8, 19.6); p.px(5.8, 20.0);
    p.px(17.8, 19.4); p.px(18.8, 19.8);

    // Neck and skull, carried low and thrust forward.
    p.use('hide');
    p.thick(12, 10.2, 12 + hx, 8.4, 1.3);
    p.use('bone');
    p.ellipse(11.3 + hx, 6.0, 3.0, 2.6);
    p.ellipse(8.9 + hx, 6.8, 2.2, 1.3);
    // A jutting lower jaw in shadow, with one bone fang.
    p.use('hide');
    p.ellipse(9.2 + hx, 7.7, 2.1, 0.75);
    p.px(7.9 + hx, 7.5);
    p.use('bone');
    p.px(8.1 + hx, 7.5);

    // Pale ribs, curving down from the spine with hide showing between.
    p.use('bone');
    for (const [y, w] of [[11.0, 2.0], [13.0, 2.2], [15.0, 1.8]] as const) {
      p.thick(12 - w, y + 0.7, 12, y, 0.4);
      p.thick(12, y, 12 + w, y + 0.7, 0.4);
    }

    // Asymmetric antlers: one beam thrown high, one forked and low.
    p.use('antler');
    p.curve([[10.9 + hx, 4.0], [9.6, 2.6], [7.9, 1.5]], 0.95);
    p.curve([[9.6, 2.7], [9.2, 1.0]], 0.7);
    p.curve([[8.7, 2.1], [7.0, 1.8]], 0.65);
    p.curve([[13.1 + hx, 4.0], [14.4, 2.6], [16.3, 1.6]], 0.95);
    p.curve([[14.5, 2.7], [15.3, 1.0]], 0.7);
    p.curve([[15.4, 2.2], [17.6, 2.5]], 0.65);
  },
  details(g, f, variant) {
    const p = new Pen(g);
    const hx = f === 2 ? 1 : 0;
    const flare = f === 3;

    // Deep sockets, then the coal-red eyes.
    p.rect(9.7 + hx, 5.2, 1.7, 1.3, P.VOID);
    p.rect(12.1 + hx, 5.2, 1.7, 1.3, P.VOID);
    p.rect(9.9 + hx, 5.5, 1, 1, flare ? P.LANTERN : P.RED);
    p.rect(12.3 + hx, 5.5, 1, 1, flare ? P.LANTERN : P.RED);
    if (flare) {
      p.px(9.5 + hx, 5.3, P.RED); p.px(14.0 + hx, 5.3, P.RED);
    }

    // Nostril, cheek hollow and the line between the jaws.
    p.px(7.4 + hx, 6.6, P.VOID);
    p.px(8.0 + hx, 7.9, P.SHADOW);
    p.hline(6.6 + hx, 10.2 + hx, 8.0, P.VOID);

    // Frost breath curling from the muzzle.
    if (f === 1 || f === 3) {
      p.px(6.8 + hx, 7.0, P.MIST);
      p.px(6.0 + hx, 6.8, P.FOG);
      p.px(5.2 + hx, 7.4, P.MIST);
    }
    if (variant === 'static' && (f === 1 || f === 3)) p.px(6.4 + hx, 6.2, P.LANTERN);
  },
};

/* ---------------------------------------------------------------- */
/* Snarly Yow: a long spectral hound with a mist-torn mane.         */
/* ---------------------------------------------------------------- */

const YOW_RAMPS: Ramps = {
  fur: { dark: P.VOID, mid: P.SHADOW, light: P.MIST, line: P.VOID },
  mist: { dark: P.TWILIGHT, mid: P.MIST, light: P.MOON, line: P.TWILIGHT },
  paw: { dark: P.VOID, mid: P.SHADOW, light: P.TWILIGHT, line: P.VOID },
};

const YOW_ALBINO: Ramps = {
  fur: { dark: P.TWILIGHT, mid: P.MOON, light: P.FOG, line: P.VIOLET },
  mist: { dark: P.VIOLET, mid: P.MOON, light: P.FOG, line: P.TWILIGHT },
  paw: { dark: P.VIOLET, mid: P.TWILIGHT, light: P.MIST, line: P.VOID },
};

const YOW_STATIC: Ramps = {
  fur: { dark: P.VOID, mid: P.TWILIGHT, light: P.MIST, line: P.VOID },
  mist: { dark: P.TWILIGHT, mid: P.LANTERN, light: P.FOG, line: P.TWILIGHT },
  paw: YOW_RAMPS.paw,
};

const snarlyYow: CreatureArt = {
  frames: 4,
  seed: 1103,
  textures: { fur: 'fur', mist: 'smooth' },
  ramps: YOW_RAMPS,
  albino: YOW_ALBINO,
  static: YOW_STATIC,
  draw(p, f) {
    const breath = f === 1 ? 1 : 0;
    const flick = f === 2 ? 1 : f === 3 ? -1 : 0;
    const open = f === 1 || f === 3;

    // Torn mist tail.
    p.use('mist');
    p.curve([[3.6, 11.8], [2.0, 8.6], [2.6, 5.8 + flick]], 1.0);
    p.px(4.2, 9.6); p.px(3.4, 6.8 + flick);

    // Far legs.
    p.use('fur');
    p.thick(7.4, 16.0, 7.0, 21.6, 1.0);
    p.thick(18.8, 16.4, 19.0, 21.6, 1.0);
    p.use('paw');
    p.rect(6.2, 21.6, 2, 1.2);
    p.rect(18.4, 21.6, 2, 1.2);

    // Heavy body: haunch, barrel, deep chest.
    p.use('fur');
    p.organic(10.0, 13.6 - breath * 0.4, 7.0, 4.0, 31, 0.08);
    p.organic(15.4, 14.0, 3.4, 3.6, 37, 0.06);
    p.organic(5.6, 12.8, 3.6, 3.6, 41, 0.07);
    p.thick(17.2, 12.8, 18.8, 11.4, 1.6);

    // Near legs, long and stiff.
    p.thick(5.0, 16.2, 4.6, 21.8, 1.15);
    p.thick(16.6, 16.6, 16.4, 21.8, 1.15);
    p.use('paw');
    p.rect(3.8, 21.8, 2.2, 1.0);
    p.rect(15.4, 21.8, 2.2, 1.0);

    // Head low and thrust forward, jaws slightly apart.
    p.use('fur');
    p.organic(18.9, 10.9, 3.0, 2.6, 43, 0.05);
    if (open) { p.ellipse(21.4, 12.1, 1.5, 1.1); p.ellipse(21.5, 11.0, 1.4, 0.8); }
    else { p.ellipse(21.2, 11.5, 1.4, 1.0); }

    // Backswept ears.
    p.poly([[16.9, 9.2], [17.3, 6.0], [18.8, 8.8]]);
    p.poly([[20.0, 8.7], [21.2, 5.9], [22.2, 9.0]]);

    // Ragged mist hackles instead of a continuous fin.
    p.use('mist');
    p.thick(9.4, 9.6, 10.2, 8.6, 0.5);
    p.thick(11.8, 9.4, 12.6, 8.4, 0.45);
    p.thick(14.4, 9.7, 15.2, 8.8, 0.4);
    p.px(13.2, 8.2);
  },
  details(g, f, variant) {
    const p = new Pen(g);
    const open = f === 1 || f === 3;
    const flare = f === 3;

    // Burning eye with a hard socket; the far shoulder catches moonlight.
    eye(p, 18.5, 10.2, flare ? P.LANTERN : P.RED, { socket: P.VOID, glint: flare ? P.RED : P.LANTERN });
    p.px(17.9, 9.3, P.MIST);
    p.px(22.3, 11.3, P.VOID); // nose

    // Jaw and fangs.
    if (open) {
      p.hline(20.4, 22.4, 12.2, P.VOID);
      p.px(20.8, 12.4, P.FOG); p.px(21.9, 12.5, P.FOG);
    } else {
      p.hline(20.6, 22.2, 12.1, P.SHADOW);
    }

    // Spectral rim along the spine and tail.
    p.px(8.8, 9.5, P.MIST);
    p.px(11.4, 9.1, P.MIST);
    p.px(2.2, 7.0, variant === 'static' ? P.LANTERN : P.MOON);
  },
};

export const CRYPTID_ART: Record<string, CreatureArt> = {
  wendigo,
  sheepsquatch,
  snarly_yow: snarlyYow,
  ...BATCH1,
  ...BATCH2,
  ...BATCH3,
  ...BATCH4,
};

export function hasUpgradedArt(id: string): boolean {
  return !!CRYPTID_ART[id];
}

/** The ramp table for a creature in a given variant (normal falls through). */
export function artRamps(art: CreatureArt, variant: Variant): Ramps {
  if (variant === 'albino') return art.albino ?? art.ramps;
  if (variant === 'static') return art.static ?? art.ramps;
  return art.ramps;
}
