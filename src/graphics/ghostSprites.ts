/**
 * Art for the Rail Pass's third stop, Cinderbank in the Gorge: the company
 * store, the depot, boarded tenant houses, the water tower, tipple, coal car,
 * adit and overlook, plus bag / kit / forage icons. Same 16 colours, 2-frame
 * idle loops where a thing moves.
 */import { makeCanvas, Pen, outline, Canv } from './canvas';
import { P } from './palette';
import { ICON, STRUCT } from './sprites';

const { VOID, SHADOW, PINE, FOREST, MOSS, FERN, FOG, LANTERN, AMBER, RUST, CRAN, RED, TWILIGHT, MIST, VIOLET, MOON } = P;

/** Cinderbank scenery, keyed by name (render.ts reads GS[`prop_${key}`]). */export const GS: Record<string, Canv[]> = {};

function art(draw: (p: Pen) => void, w: number, h: number, out = true): Canv {
  const { c, g } = makeCanvas(w, h);
  const p = new Pen(g);
  draw(p);
  return out ? outline(c) : c;
}

/** A weathered board roof with curled shingles. */function roof(p: Pen, x: number, y: number, w: number, h: number, base: number, dark: number): void {
  p.rect(x, y, w, h, base);
  for (let yy = y; yy < y + h; yy += 3) {
    p.hline(x, x + w - 1, yy, dark);
    for (let xx = x + ((yy / 3) % 2 ? 2 : 0); xx < x + w; xx += 6) p.px(xx, yy + 1, SHADOW);
  }
  p.hline(x, x + w - 1, y, MIST);
}

/** 96x104 company store: false-fronted, big shop windows, boarded side door. */function store(lit: boolean): Canv {
  return art((p) => {
    p.ellipse(48, 100, 45, 4, SHADOW);
    // False-front parapet.
    p.rect(3, 4, 90, 10, CRAN); p.hline(3, 92, 4, RUST); p.hline(3, 92, 13, SHADOW);
    for (let x = 6; x < 92; x += 8) p.vline(x, 5, 12, SHADOW);
    p.rect(28, 15, 40, 5, AMBER); p.hline(28, 67, 15, LANTERN); p.hline(28, 67, 19, RUST);
    // Sign board above the porch (no readable lettering at this size; a painted border).
    p.rect(34, 6, 28, 5, PINE); p.hline(35, 60, 7, LANTERN); p.hline(35, 60, 9, LANTERN);
    // Walls: weathered clapboard.
    p.rect(5, 20, 86, 58, RUST);
    for (let y = 22; y < 78; y += 4) p.hline(6, 89, y, CRAN);
    for (const x of [5, 28, 68, 90]) p.vline(x, 20, 78, SHADOW);
    // Roof.
    roof(p, 2, 18, 92, 12, PINE, SHADOW);
    // Big shop windows, dusty and dark (or lamplit).
    for (const [x, w] of [[12, 22], [62, 22]] as const) {
      p.rect(x - 1, 38, w + 2, 26, SHADOW);
      p.rect(x, 39, w, 24, lit ? LANTERN : TWILIGHT);
      p.vline(x + (w >> 1), 39, 62, SHADOW);
      for (let yy = 42; yy < 62; yy += 7) p.hline(x + 1, x + w - 2, yy, lit ? AMBER : TWILIGHT);
      if (lit) { p.rect(x + 2, 48, 4, 10, CRAN); p.rect(x + w - 7, 44, 4, 8, PINE); }
      else { p.rect(x + 3, 46, 7, 12, SHADOW); p.px(x + w - 5, 52, MIST); }
      p.rect(x, 62, w, 2, AMBER);
    }
    // Door with a boarded panel.
    p.rect(42, 46, 14, 32, SHADOW); p.rect(43, 47, 12, 31, CRAN);
    p.rect(44, 49, 10, 10, lit ? LANTERN : TWILIGHT); p.vline(49, 47, 77, SHADOW);
    p.rect(36, 72, 26, 6, RUST); p.hline(36, 61, 72, AMBER); // porch stoop
    p.rect(38, 66, 2, 8, SHADOW); p.rect(58, 66, 2, 8, SHADOW);
    // A leaning coal-oil lamp by the store door.
    p.vline(33, 56, 78, SHADOW); p.rect(32, 51, 3, 5, lit ? LANTERN : MIST); p.rect(32, 49, 3, 2, SHADOW);
    // Papers pasted and weathered on the wall.
    p.rect(8, 30, 8, 5, MIST); p.rect(72, 30, 10, 6, FOG); p.hline(74, 80, 32, SHADOW);
    p.px(10, 32, RUST); p.px(76, 34, RUST);
  }, 96, 104);
}

/** 96x108 depot: long low roof, ticket window, chimney stovepipe, signal lamp. */function depot(lit: boolean): Canv {
  return art((p) => {
    p.ellipse(48, 104, 44, 4, SHADOW);
    // Station building.
    p.rect(4, 36, 88, 60, RUST);
    for (let y = 38; y < 96; y += 4) p.hline(5, 91, y, CRAN);
    p.rect(4, 36, 88, 8, AMBER); p.hline(4, 91, 36, LANTERN); p.hline(4, 91, 43, RUST);
    // Long low hip roof.
    roof(p, 0, 26, 96, 14, PINE, SHADOW);
    p.rect(28, 30, 40, 5, SHADOW); p.hline(29, 66, 32, LANTERN);
    // Chimney pipe.
    p.rect(74, 14, 6, 18, SHADOW); p.rect(73, 12, 8, 3, VOID); p.px(75, 18, RUST); p.vline(78, 16, 30, MIST);
    // Ticket window with the brass grille; lit from inside.
    p.rect(10, 48, 22, 18, SHADOW); p.rect(11, 49, 20, 16, lit ? LANTERN : TWILIGHT);
    for (let x = 13; x < 31; x += 4) p.vline(x, 49, 64, SHADOW);
    p.rect(8, 66, 26, 3, AMBER); p.rect(12, 68, 18, 2, RUST);
    // Waiting-room windows.
    for (const x of [58, 74]) {
      p.rect(x, 48, 12, 16, SHADOW); p.rect(x + 1, 49, 10, 14, lit ? LANTERN : TWILIGHT);
      p.vline(x + 6, 49, 62, SHADOW); p.hline(x + 1, x + 10, 56, SHADOW);
    }
    // Door.
    p.rect(38, 56, 14, 40, SHADOW); p.rect(39, 57, 12, 39, CRAN);
    p.rect(41, 59, 8, 12, lit ? LANTERN : TWILIGHT); p.px(49, 78, LANTERN); p.hline(39, 50, 95, SHADOW);
    // Bench.
    p.rect(56, 82, 28, 3, AMBER); p.rect(56, 85, 2, 8, SHADOW); p.rect(82, 85, 2, 8, SHADOW);
    // Signal lamp on a post at the platform end.
    p.vline(92, 40, 94, SHADOW); p.rect(90, 31, 5, 8, SHADOW); p.rect(91, 32, 3, 6, lit ? LANTERN : CRAN); p.px(92, 29, SHADOW);
  }, 96, 108);
}

/** 80x88 boarded tenant house, one window still catching light. */function tenement(): Canv {
  return art((p) => {
    p.ellipse(40, 84, 37, 4, SHADOW);
    // Gable roof.
    for (let y = 6; y < 34; y++) {
      const half = 6 + (y - 6) * 0.95;
      p.hline(Math.round(40 - half), Math.round(40 + half), y, y % 4 === 0 ? SHADOW : PINE);
    }
    p.hline(6, 73, 33, RUST);
    // Clapboard walls.
    p.rect(8, 34, 64, 48, RUST);
    for (let y = 37; y < 82; y += 4) p.hline(9, 70, y, CRAN);
    // Chimney.
    p.rect(56, 2, 8, 18, SHADOW); p.hline(55, 64, 2, VOID);
    // Sagging porch roof.
    p.rect(4, 56, 72, 5, PINE); p.hline(4, 75, 56, MIST); p.hline(5, 74, 60, SHADOW);
    for (const x of [6, 20, 54, 68]) p.vline(x, 60, 82, SHADOW);
    // Boarded windows: crossed planks.
    for (const x of [15, 48]) {
      p.rect(x, 38, 16, 14, SHADOW); p.rect(x + 1, 39, 14, 12, TWILIGHT);
      p.line(x + 1, 40, x + 14, 51, AMBER); p.line(x + 14, 40, x + 1, 51, AMBER);
      p.line(x + 1, 46, x + 14, 45, RUST);
    }
    // Door.
    p.rect(33, 50, 14, 32, SHADOW); p.rect(34, 51, 12, 31, CRAN);
    p.line(34, 54, 45, 76, AMBER); p.line(45, 54, 34, 76, AMBER); p.px(43, 68, LANTERN);
    // Weeds at the foot.
    for (const [x, y] of [[10, 80], [22, 81], [62, 80], [70, 81], [30, 82]]) { p.px(x, y, FOREST); p.px(x + 1, y - 2, MOSS); p.px(x - 1, y - 1, PINE); }
  }, 80, 88);
}

/** The old water tower: a banded tank on a timber frame, a little rust at the seams. */function watertower(): Canv {
  return art((p) => {
    p.ellipse(16, 56, 14, 2.5, SHADOW);
    // Legs and cross-bracing.
    for (const x of [4, 9, 22, 27]) { p.rect(x, 28, 3, 27, SHADOW); p.vline(x, 29, 54, RUST); }
    p.line(5, 29, 26, 48, SHADOW); p.line(26, 29, 5, 48, SHADOW); p.hline(5, 27, 42, RUST);
    // Tank.
    p.rect(3, 8, 26, 21, PINE); p.rect(3, 8, 26, 3, SHADOW);
    for (let y = 11; y < 29; y += 4) p.hline(4, 27, y, MOSS);
    for (const x of [6, 12, 19, 25]) p.vline(x, 9, 28, SHADOW);
    p.hline(3, 28, 15, RUST); // rusty seam
    // Conical cap.
    for (let y = 2; y < 8; y++) { const half = 2 + (y - 2) * 1.8; p.hline(Math.round(16 - half), Math.round(16 + half), y, y % 2 ? SHADOW : PINE); }
    p.px(16, 1, LANTERN);
    // Ladder.
    for (let y = 12; y < 55; y += 3) p.hline(29, 31, y, AMBER);
    p.vline(29, 10, 54, RUST); p.vline(31, 10, 54, RUST);
  }, 34, 60);
}

/** A rusted coal hopper car abandoned on the spur. */function coalcar(): Canv {
  return art((p) => {
    p.ellipse(20, 22, 18, 2.5, SHADOW);
    // Hopper body.
    p.rect(3, 6, 34, 12, SHADOW); p.rect(4, 7, 32, 10, RUST);
    for (let x = 6; x < 36; x += 5) p.vline(x, 7, 16, SHADOW);
    p.hline(4, 35, 7, AMBER);
    // Coal still heaped inside.
    for (let x = 6; x < 34; x++) { const h2 = 2 + Math.round(Math.sin(x * 0.7) * 0.8); p.vline(x, 7 - h2, 7, VOID); if (x % 4 === 0) p.px(x, 5 - h2, TWILIGHT); }
    // Sloped bottom and wheels.
    p.line(6, 18, 12, 21, SHADOW); p.line(34, 18, 28, 21, SHADOW);
    p.rect(4, 21, 32, 2, SHADOW);
    for (const x of [7, 13, 27, 33]) { p.rect(x - 2, 21, 5, 4, VOID); p.px(x, 22, MIST); }
    // Rust streaks and a stencilled C&O hint.
    p.vline(9, 10, 16, CRAN); p.vline(27, 11, 16, CRAN); p.px(20, 12, LANTERN); p.px(21, 12, LANTERN);
  }, 40, 26);
}

/** The tipple: a many-legged timber tower with chutes, a rusty screen house and a wheel. */function tipple(): Canv {
  return art((p) => {
    p.ellipse(16, 46, 14, 2.5, SHADOW);
    // Legs.
    for (const x of [3, 8, 14, 22, 28]) { p.rect(x, 18 + (x % 3), 2, 27, SHADOW); p.vline(x, 18, 45, RUST); }
    for (const y of [24, 33, 41]) p.hline(3, 29, y, SHADOW);
    p.line(5, 20, 23, 44, RUST); p.line(23, 20, 5, 44, RUST);
    // Screen house.
    p.rect(4, 8, 24, 14, PINE); for (let y = 10; y < 22; y += 4) p.hline(5, 27, y, SHADOW);
    roof(p, 2, 5, 28, 5, CRAN, SHADOW);
    // Lit slot window in the screen house (one last lamp left burning).
    p.rect(9, 12, 5, 4, LANTERN); p.px(10, 13, MOON);
    // Chute angling down to the car side.
    p.line(26, 18, 32, 38, SHADOW); p.line(25, 19, 31, 39, RUST); p.line(27, 19, 33, 39, AMBER);
    p.rect(29, 35, 5, 5, SHADOW); p.rect(30, 36, 3, 3, RUST);
    // Head wheel and cable.
    p.ellipse(16, 4, 3, 3, SHADOW); p.ellipse(16, 4, 1.5, 1.5, RUST); p.vline(16, 1, 8, SHADOW);
    // A few dark lumps spilled under the chute.
    for (const [x, y] of [[27, 44], [29, 45], [31, 44]]) p.px(x, y, VOID);
  }, 34, 50);
}

/** The sealed adit: a timbered mouth in the hillside, rock, and a small lamp on the post. */function adit(): Canv {
  return art((p) => {
    p.ellipse(16, 29, 15, 2.5, SHADOW);
    // Hillside and timber portal.
    for (let y = 2; y < 28; y++) {
      const half = 6 + (y - 2) * 0.4;
      p.hline(Math.round(16 - half), Math.round(16 + half), y, y % 4 === 0 ? SHADOW : PINE);
    }
    p.rect(9, 6, 3, 23, RUST); p.rect(20, 6, 3, 23, RUST); p.rect(8, 4, 16, 3, AMBER);
    // Dark mouth and rock fall.
    p.rect(12, 8, 8, 21, VOID);
    for (const [x, y] of [[13, 24], [15, 25], [17, 23], [14, 20], [18, 21], [16, 17], [17, 14], [14, 12], [16, 10]]) p.px(x, y, SHADOW);
    for (let y = 27; y < 30; y++) p.hline(12, 19, y, RUST);
    // Lamp on a crooked post.
    p.vline(26, 16, 29, SHADOW); p.rect(25, 13, 3, 4, LANTERN); p.px(25, 12, SHADOW); p.px(27, 17, AMBER);
    p.px(24, 11, AMBER); p.px(28, 11, AMBER); // faint glow
  }, 32, 32);
}

/** The overlook: a split-rail fence, a mossy bench, and a view marker. */function overlook(): Canv {
  return art((p) => {
    p.ellipse(12, 19, 10, 2, SHADOW);
    // Rail fence.
    for (const x of [2, 11, 20]) p.rect(x, 10, 2, 9, SHADOW);
    p.line(2, 12, 21, 11, AMBER); p.line(2, 15, 21, 14, RUST);
    p.hline(2, 21, 12, LANTERN); p.hline(2, 21, 15, AMBER);
    // Bench facing out.
    p.rect(6, 17, 12, 2, RUST); p.vline(7, 17, 20, SHADOW); p.vline(16, 17, 20, SHADOW);
    // Little brass sighting post with a ring.
    p.vline(18, 4, 13, SHADOW); p.ellipse(18, 3, 2, 2, LANTERN); p.px(18, 3, VOID);
    // Wildflowers in the grass.
    p.px(4, 18, FOG); p.px(20, 17, LANTERN); p.px(13, 19, MOSS);
  }, 24, 22);
}

/** A trestle marker / old bridge timber at the river crossing. */function trestle(): Canv {
  return art((p) => {
    p.rect(2, 10, 2, 12, SHADOW); p.rect(12, 10, 2, 12, SHADOW);
    p.rect(0, 9, 16, 2, RUST); p.hline(0, 15, 9, AMBER);
    p.line(3, 11, 12, 20, SHADOW); p.line(12, 11, 3, 20, RUST);
    p.px(7, 8, LANTERN); p.px(8, 8, LANTERN);
  }, 16, 24);
}

/* ---- Icons (16x16, not outlined so they read in the tray) ---- */
function icon(draw: (p: Pen) => void): Canv {
  return art(draw, 16, 16, false);
}

export function bakeGhost(): void {
  // Houses 30-32 (the store, the depot and the boarded tenant house).
  STRUCT.house30 = [store(false), store(true)];
  STRUCT.house31 = [depot(false), depot(true)];
  STRUCT.house32 = [tenement()];

  GS.prop_watertower = [watertower()];
  GS.prop_coalcar = [coalcar()];
  GS.prop_tipple = [tipple()];
  GS.prop_adit = [adit()];
  GS.prop_overlook = [overlook()];
  GS.prop_trestle = [trestle()];
  GS.prop_signal = [art((p) => {
    p.rect(5, 22, 6, 2, SHADOW); p.vline(7, 8, 22, SHADOW);
    p.rect(4, 2, 8, 7, SHADOW); p.rect(5, 3, 6, 5, CRAN); p.rect(6, 4, 4, 3, LANTERN); p.px(7, 1, SHADOW);
  }, 16, 24)];

  const icons: Record<string, Canv> = {
    gorge_ramp: icon((p) => {
      // Two broad green leaves and a pale bulb, like a wild ramp.
      p.ellipse(6, 7, 3, 5, FOREST); p.line(6, 3, 5, 12, MOSS); p.line(5, 5, 2, 4, FOREST); p.line(7, 5, 10, 4, FOREST);
      p.ellipse(11, 10, 2.5, 4, PINE); p.line(11, 6, 12, 14, MOSS); p.rect(5, 13, 4, 2, FOG); p.px(6, 14, MIST); p.px(7, 14, MIST);
    }),
    gorge_serviceberry: icon((p) => {
      p.line(3, 12, 7, 5, RUST); p.line(12, 12, 8, 6, RUST);
      for (const [x, y] of [[7, 10], [9, 10], [8, 12], [6, 8], [10, 8], [8, 6]]) { p.ellipse(x, y, 2, 2, VIOLET); p.px(x - 1, y - 1, MOON); p.px(x, y + 1, CRAN); }
    }),
    gorge_pawpaw: icon((p) => {
      p.ellipse(8, 9, 5, 4.5, AMBER); p.ellipse(8, 8, 4, 3, LANTERN); p.px(6, 7, MOON); p.rect(7, 3, 2, 3, PINE); p.line(8, 4, 11, 2, FOREST); p.px(9, 12, RUST);
    }),
    gorge_walnut: icon((p) => {
      p.ellipse(8, 8, 5, 5.5, RUST); p.ellipse(8, 8, 3.5, 4, AMBER); p.line(8, 3, 8, 13, SHADOW); p.line(4, 8, 12, 8, SHADOW); p.px(6, 6, LANTERN);
    }),
    gorge_glass: icon((p) => {
      for (const [x, y, c] of [[5, 11, MOSS], [10, 6, TWILIGHT], [11, 11, FERN]] as const) {
        p.ellipse(x, y, 2.5, 1.6, c); p.px(x - 1, y, FOG); p.px(x + 1, y + 1, SHADOW);
      }
      p.px(3, 13, MIST); p.px(13, 9, MIST);
    }),
    gorge_spike: icon((p) => {
      p.line(3, 13, 12, 3, SHADOW); p.line(4, 13, 13, 3, RUST); p.line(5, 13, 14, 3, AMBER);
      p.rect(2, 12, 4, 2, SHADOW); p.ellipse(12, 4, 2.5, 1.8, SHADOW); p.px(11, 3, MIST);
    }),
    wintergreen_berry: icon((p) => {
      p.ellipse(8, 11, 5, 2.5, PINE); p.px(4, 10, FOREST); p.px(11, 12, FOREST); p.line(8, 9, 8, 4, FOREST);
      for (const [x, y] of [[6, 7], [10, 6], [8, 5], [12, 9]]) { p.ellipse(x, y, 1.5, 1.5, RED); p.px(x - 1, y - 1, LANTERN); }
    }),
    kit_ghost_satchel: icon((p) => {
      p.rect(3, 6, 10, 8, RUST); p.rect(4, 7, 8, 6, AMBER); p.hline(3, 12, 9, SHADOW); p.rect(7, 9, 2, 2, LANTERN);
      p.line(4, 6, 6, 2, RUST); p.line(11, 6, 9, 2, RUST); p.line(6, 3, 9, 3, RUST); p.px(4, 13, CRAN); p.px(11, 13, CRAN);
    }),
    kit_ghost_lantern: icon((p) => {
      p.rect(5, 6, 6, 8, SHADOW); p.rect(6, 7, 4, 6, LANTERN); p.rect(7, 8, 2, 4, MOON);
      p.rect(5, 4, 6, 2, RUST); p.rect(6, 2, 4, 2, AMBER); p.line(8, 2, 8, 1, SHADOW);
      p.rect(4, 14, 8, 1, SHADOW); p.px(3, 9, AMBER); p.px(12, 9, AMBER);
    }),
    kit_fasnacht_mask: icon((p) => {
      // A paper-mache Fasnacht mask with a hooked nose and painted cheeks.
      p.ellipse(8, 8, 5, 5.5, FOG); p.ellipse(8, 8, 4, 4.5, LANTERN);
      p.px(5, 6, CRAN); p.px(6, 6, RED); p.px(10, 6, CRAN); p.px(11, 6, RED);
      p.line(8, 6, 10, 10, RUST); p.px(10, 11, RUST); p.line(6, 11, 9, 12, CRAN);
      p.line(3, 8, 1, 7, RED); p.line(13, 8, 15, 7, RED); p.px(3, 8, CRAN); p.px(13, 8, CRAN);
    }),
  };
  for (const [id, c] of Object.entries(icons)) ICON[id] = c;
}

