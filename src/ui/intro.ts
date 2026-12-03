/**
 * Firewatch-style story panels: a skippable 4-panel GBC pixel-art sequence
 * used for the New Game intro and the campaign epilogue, plus the act card.
 */
import { textRate } from '../engine/settings';
import { fillName } from '../data/appearance';
import type { Game } from '../engine/game';
import type { Overlay } from './overlay';
import { hex, P } from '../graphics/palette';
import { drawText, drawTextCentered, wrapText } from '../graphics/font';
import { STRUCT } from '../graphics/sprites';
import { cryptidFrame } from '../graphics/cryptidSprites';
import { playerFrame, personFrame } from '../graphics/playerSprite';
import { NPCS_BY_ID } from '../data/npcs';
import { EPILOGUE_RIDGE, EPILOGUE_TEXT } from '../data/campaign';
import { EPILOGUE_CHOIR, EPILOGUE_COMMERCIAL } from '../data/resonance';
import { RS } from '../graphics/choirSprites';
import { recolor } from '../graphics/canvas';
import type { Canv } from '../graphics/canvas';
import { sfx } from '../audio/sfx';
import { panel } from './panel';
import { DriveIntro } from './driveIntro';
import { hash2 } from '../util';

/** Art painter for one panel: draws into the frame rect (already clipped). */
type Art = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number) => void;

const fill = (g: CanvasRenderingContext2D, c: number, x: number, y: number, w: number, h: number) => { g.fillStyle = hex(c); g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

function treeline(g: CanvasRenderingContext2D, x: number, base: number, w: number, color: number, seed: number, hgt = 26): void {
  g.fillStyle = hex(color);
  for (let i = -4; i < w + 8; i += 7) {
    const th = hgt * 0.6 + hash2(i, seed, 9) * hgt * 0.5;
    for (let k = 0; k < th; k++) {
      const half = Math.floor((k / th) * 5) + 1;
      g.fillRect(Math.round(x + i - half), Math.round(base - th + k), half * 2, 1);
    }
  }
  g.fillRect(x, base, w, 20);
}

function fogBands(g: CanvasRenderingContext2D, x: number, y: number, w: number, t: number, n = 4): void {
  g.fillStyle = hex(P.FOG);
  for (let i = 0; i < n; i++) {
    g.globalAlpha = 0.18;
    const fx = ((t * (6 + i * 3) + i * 47) % (w + 80)) - 60;
    g.fillRect(Math.round(x + fx), Math.round(y + i * 5), 70, 4);
    g.fillRect(Math.round(x + fx - w - 80), Math.round(y + i * 5), 70, 4);
  }
  g.globalAlpha = 1;
}

/* ---------------- epilogue art ---------------- */

/** Dawn at the C&O station: rails running into mist, and Elias walking the ties with the carving. */
const dawnArt: Art = (g, x, y, w, h, t) => {
  const bands = [P.VIOLET, P.CRAN, P.AMBER, P.LANTERN];
  bands.forEach((c, i) => fill(g, c, x, y + (i * h * 0.5) / 4, w, h * 0.5 / 4 + 1));
  treeline(g, x, y + h * 0.58, w, P.PINE, 4);
  fill(g, P.RUST, x, y + h * 0.58, w, h);
  // platform on the left, rails converging into the mist
  fill(g, P.AMBER, x, y + h * 0.62, w * 0.28, h);
  for (let k = 0; k < 6; k++) fill(g, P.RUST, x, y + h * 0.62 + k * 6, w * 0.28, 1);
  const vx = x + w * 0.6;
  for (let yy = 0; yy < h * 0.42; yy += 3) { const sp = 4 + yy * 0.5; fill(g, P.SHADOW, vx - sp - 2, y + h * 0.58 + yy, sp * 2 + 4, 1); }
  for (let yy = 0; yy < h * 0.42; yy++) { const sp = 2 + yy * 0.35; fill(g, P.MIST, vx - sp, y + h * 0.58 + yy, 1, 1); fill(g, P.MIST, vx + sp, y + h * 0.58 + yy, 1, 1); }
  const walk = Math.min(1, t / 6);
  const v = personFrame(NPCS_BY_ID.vance.body, NPCS_BY_ID.vance.look, 'down', Math.floor(t * 3) % 3, 'walk');
  const vy = y + h * 0.5 + walk * h * 0.2, vs = 1 + walk * 0.5;
  g.drawImage(v, Math.round(vx - 12 * vs), Math.round(vy - 8 * vs), Math.round(24 * vs), Math.round(24 * vs));
  g.drawImage(carvingSprite(), Math.round(vx - 6 * vs), Math.round(vy + 2 * vs), Math.round(12 * vs), Math.round(12 * vs));
  fogBands(g, x, y + h * 0.5, w, t, 5);
};

/** The carving itself on the platform boards. */
const carvingArt: Art = (g, x, y, w, h, t) => {
  fill(g, P.LANTERN, x, y, w, h * 0.45);
  fill(g, P.AMBER, x, y + h * 0.45, w, h);
  for (let k = 0; k < 8; k++) fill(g, P.RUST, x, y + h * 0.45 + k * 8, w, 1);
  const s = Math.max(2, Math.floor(Math.min(w, h) / 30));
  g.globalAlpha = 0.3; fill(g, P.RUST, x + w / 2 - 12 * s, y + h * 0.82, 24 * s, 3 * s); g.globalAlpha = 1;
  g.drawImage(carvingSprite(), Math.round(x + w / 2 - 12 * s), Math.round(y + h * 0.84 - 24 * s), 24 * s, 24 * s);
  // morning light glints
  if (Math.floor(t * 2) % 3 === 0) fill(g, P.FOG, x + w / 2 + 4 * s, y + h * 0.84 - 18 * s, 2, 2);
};

/** Agnes coming down the platform; Barney at the whistle; the ranger holding a brass key. */
const reunionArt: Art = (g, x, y, w, h, t) => {
  const bands = [P.CRAN, P.AMBER, P.LANTERN, P.LANTERN];
  bands.forEach((c, i) => fill(g, c, x, y + (i * h * 0.5) / 4, w, h * 0.5 / 4 + 1));
  treeline(g, x, y + h * 0.55, w, P.FOREST, 7);
  fill(g, P.AMBER, x, y + h * 0.62, w, h);
  for (let k = 0; k < 6; k++) fill(g, P.RUST, x, y + h * 0.62 + k * 7, w, 1);
  const base = y + h * 0.62 - 6;
  const pos: Array<[string, number, 'left' | 'right']> = [['barnaby', 0.12, 'right'], ['vance', 0.58, 'left'], ['agnes', 0.82 - Math.min(0.14, t * 0.03), 'left']];
  for (const [id, fx, dir] of pos) g.drawImage(personFrame(NPCS_BY_ID[id as 'vance'].body, NPCS_BY_ID[id as 'vance'].look, dir, id === 'agnes' ? Math.floor(t * 6) % 3 : 0, 'walk'), Math.round(x + w * fx - 12), Math.round(base));
  g.drawImage(playerFrame({ outfit: 'ranger_jacket', hat: 'ranger_cap' }, 'right', 0, 'walk'), Math.round(x + w * 0.36 - 12), Math.round(base));
  fill(g, P.LANTERN, x + w * 0.36 + 6, base + 13, 3, 2); // the key
  // whistle steam
  for (let k = 0; k < 4; k++) { g.globalAlpha = 0.5 - k * 0.1; fill(g, P.FOG, x + w * 0.12 + 4 + k * 3, base - 6 - k * 5 - (t * 6) % 5, 5 + k, 4); }
  g.globalAlpha = 1;
};

const mineArt: Art = (g, x, y, w, h, t) => {
  fill(g, P.VOID, x, y, w, h);
  const mine = STRUCT.mineOpen?.[0] ?? STRUCT.mine[0];
  g.drawImage(mine, Math.round(x + w / 2 - mine.width / 2), Math.round(y + h - mine.height));
  if (Math.floor(t * 0.8) % 3 !== 0) { fill(g, P.RED, x + w / 2 - 4, y + h - 34, 2, 1); fill(g, P.RED, x + w / 2 + 2, y + h - 34, 2, 1); }
  g.globalAlpha = 0.5 + Math.sin(t * 3) * 0.2; fill(g, P.LANTERN, x + w / 2 - 1, y + h - 20, 2, 2); g.globalAlpha = 1;
};

export const EPILOGUE_ARTS: readonly Art[] = [dawnArt, carvingArt, reunionArt, mineArt];

/* ---------------- the other dawn: up the ridge ---------------- */

/** The warden cabin on the ridge, drawn small: log walls, a tin roof, one lit window. */
function wardenCabin(g: CanvasRenderingContext2D, cx: number, by: number, s: number, lit: boolean, open: number): void {
  fill(g, P.SHADOW, cx - 14 * s, by - 16 * s, 28 * s, 16 * s);
  for (let k = 0; k < 4; k++) fill(g, P.RUST, cx - 14 * s, by - 15 * s + k * 4 * s, 28 * s, s);
  fill(g, P.MIST, cx - 17 * s, by - 22 * s, 34 * s, 6 * s);
  fill(g, P.TWILIGHT, cx - 15 * s, by - 24 * s, 30 * s, 2 * s);
  fill(g, lit ? P.LANTERN : P.VOID, cx + 5 * s, by - 12 * s, 5 * s, 4 * s);
  fill(g, P.VOID, cx - 6 * s, by - 11 * s, 6 * s, 11 * s);
  if (open > 0) fill(g, P.LANTERN, cx - 6 * s, by - 11 * s, Math.round(6 * s * open), 11 * s);
  fill(g, P.RUST, cx - 8 * s, by, 10 * s, s);
}

/** First light on the switchbacks: Agnes and the ranger climbing. */
const ridgeDawnArt: Art = (g, x, y, w, h, t) => {
  [P.VIOLET, P.CRAN, P.AMBER, P.LANTERN].forEach((c, i) => fill(g, c, x, y + (i * h * 0.45) / 4, w, h * 0.45 / 4 + 1));
  treeline(g, x, y + h * 0.5, w, P.TWILIGHT, 3);
  fill(g, P.FOREST, x, y + h * 0.5, w, h);
  for (let k = 0; k < 5; k++) fill(g, P.AMBER, x + w * (0.1 + (k % 2) * 0.45), y + h * (0.56 + k * 0.08), w * 0.45, 2);
  const climb = Math.min(1, t / 7);
  const px = x + w * (0.25 + climb * 0.35), py = y + h * (0.86 - climb * 0.22);
  g.drawImage(personFrame(NPCS_BY_ID.agnes.body, NPCS_BY_ID.agnes.look, 'right', Math.floor(t * 4) % 3, 'walk'), Math.round(px - 12), Math.round(py - 20));
  g.drawImage(playerFrame({ outfit: 'ranger_jacket', hat: 'ranger_cap' }, 'right', Math.floor(t * 4) % 3, 'walk'), Math.round(px - 26), Math.round(py - 18));
  wardenCabin(g, x + w * 0.82, y + h * 0.5, 1, true, 0);
  fogBands(g, x, y + h * 0.62, w, t, 4);
};

/** Agnes at the shut door; the bolt; the door opening on lamplight. */
const ridgeDoorArt: Art = (g, x, y, w, h, t) => {
  fill(g, P.AMBER, x, y, w, h * 0.5);
  fill(g, P.FOREST, x, y + h * 0.5, w, h);
  const s = Math.max(2, Math.floor(Math.min(w, h) / 40));
  wardenCabin(g, x + w / 2, y + h * 0.78, s, true, Math.max(0, Math.min(1, (t - 3) / 2)));
  g.drawImage(personFrame(NPCS_BY_ID.agnes.body, NPCS_BY_ID.agnes.look, 'up', 0, 'walk'), Math.round(x + w / 2 - 18 * s), Math.round(y + h * 0.78 - 12 * s), 12 * s, 12 * s);
};

/** On the cabin step: Elias, Agnes, and the ranger with a brass key. */
const ridgeReunionArt: Art = (g, x, y, w, h, t) => {
  [P.CRAN, P.AMBER, P.LANTERN, P.LANTERN].forEach((c, i) => fill(g, c, x, y + (i * h * 0.5) / 4, w, h * 0.5 / 4 + 1));
  treeline(g, x, y + h * 0.55, w, P.PINE, 5);
  fill(g, P.FOREST, x, y + h * 0.62, w, h);
  wardenCabin(g, x + w * 0.5, y + h * 0.66, 1, false, 1);
  const base = y + h * 0.66 - 6;
  for (const [id, fx, dir] of [['vance', 0.44, 'right'], ['agnes', 0.56, 'left']] as Array<['vance' | 'agnes', number, 'left' | 'right']>) g.drawImage(personFrame(NPCS_BY_ID[id].body, NPCS_BY_ID[id].look, dir, 0, 'walk'), Math.round(x + w * fx - 12), Math.round(base));
  g.drawImage(playerFrame({ outfit: 'ranger_jacket', hat: 'ranger_cap' }, 'left', 0, 'walk'), Math.round(x + w * 0.72 - 12), Math.round(base));
  if (Math.floor(t * 2) % 2) fill(g, P.LANTERN, x + w * 0.72 - 6, base + 13, 3, 2);
};

export class StoryPanels implements Overlay {
  closed = false;
  private idx = 0;
  private t = 0;
  private shown = 0;
  private blip = 0;

  constructor(
    private readonly texts: readonly string[],
    private readonly arts: readonly Art[],
    private readonly onDone: () => void,
    private readonly skippable = true,
  ) {}

  private finish(): void {
    this.closed = true;
    this.onDone();
  }

  update(game: Game, dt: number): void {
    this.t += dt;
    const inp = game.input;
    const text = fillName(this.texts[this.idx]);
    if (this.skippable && inp.pressed('b')) { sfx.cancel(); this.finish(); return; }
    if (this.shown < text.length) {
      this.shown = Math.min(text.length, this.shown + dt * textRate(45));
      this.blip += dt;
      if (this.blip > 0.07) { this.blip = 0; sfx.type(); }
      if ((inp.pressed('a') || inp.taps.length) && this.t > 0.25) this.shown = text.length;
      return;
    }
    if (inp.pressed('a') || inp.taps.length) {
      sfx.blip();
      if (this.idx >= this.texts.length - 1) { this.finish(); return; }
      this.idx++; this.shown = 0; this.t = 0;
    }
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const W = game.w, H = game.h;
    fill(g, P.VOID, 0, 0, W, H);
    const lines = wrapText(fillName(this.texts[this.idx]), Math.min(W - 16, 260) - 10);
    const boxH = Math.max(4, lines.length) * 8 + 10;
    const fw = Math.min(W - 16, 260), fh = Math.max(60, Math.min(H - boxH - 30, 150));
    const fx = Math.floor((W - fw) / 2), fy = Math.max(6, Math.floor((H - fh - boxH - 14) / 2));
    // framed art panel
    fill(g, P.FOG, fx - 3, fy - 3, fw + 6, fh + 6);
    fill(g, P.VOID, fx - 1, fy - 1, fw + 2, fh + 2);
    g.save();
    g.beginPath(); g.rect(fx, fy, fw, fh); g.clip();
    this.arts[this.idx](g, fx, fy, fw, fh, this.t);
    g.restore();
    // text box
    const by = fy + fh + 8;
    panel(g, fx - 3, by, fw + 6, boxH);
    let left = Math.floor(this.shown);
    lines.forEach((l, k) => { if (left > 0) drawText(g, l.slice(0, left), fx + 3, by + 5 + k * 8, P.FOG); left -= l.length + 1; });
    // pager dots + hints
    for (let i = 0; i < this.texts.length; i++) fill(g, i === this.idx ? P.LANTERN : P.PINE, W / 2 - this.texts.length * 4 + i * 8, by + boxH + 4, 4, 2);
    if (this.skippable) drawText(g, 'B: SKIP', 4, H - 8, P.PINE);
    if (this.shown >= fillName(this.texts[this.idx]).length && Math.floor(game.time * 3) % 2 === 0) drawText(g, 'A >', W - 16, H - 8, P.LANTERN);
  }
}

/** Big act-title card ("ACT II / RESTORING PINE HOLLOW"). */
export class ActCard implements Overlay {
  closed = false;
  private t = 0;

  constructor(private readonly num: string, private readonly title: string) {}

  update(game: Game, dt: number): void {
    this.t += dt;
    if (this.t > 0.6 && (game.input.pressed('a') || game.input.pressed('b') || game.input.taps.length)) this.closed = true;
    if (this.t > 4) this.closed = true;
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const W = game.w, H = game.h;
    const k = Math.min(1, this.t * 3);
    g.globalAlpha = 0.7 * k; fill(g, P.VOID, 0, 0, W, H); g.globalAlpha = 1;
    const bh = 44, by = Math.floor(H / 2 - bh / 2);
    const bw = Math.round(W * k);
    fill(g, P.SHADOW, (W - bw) / 2, by, bw, bh);
    fill(g, P.AMBER, (W - bw) / 2, by, bw, 2); fill(g, P.AMBER, (W - bw) / 2, by + bh - 2, bw, 2);
    if (k >= 1) {
      drawTextCentered(g, this.num, W / 2, by + 8, P.AMBER, P.VOID, 2);
      drawTextCentered(g, this.title.toUpperCase(), W / 2, by + 26, P.LANTERN, P.VOID);
    }
  }
}

/** The drive up (src/ui/driveIntro.ts): one animated cinematic, with Barney's question in the truck. */
export function playIntro(game: Game, onDone: () => void): void {
  game.openOverlay(new DriveIntro(game, onDone));
}

let carvingCache: Canv | null = null;
/** Elias's hand-carved Sheepsquatch: the cryptid's own sprite, in ridge white oak. */
export function carvingSprite(): Canv {
  if (!carvingCache) {
    carvingCache = recolor(cryptidFrame('sheepsquatch', 'normal', 0), [
      [P.FOG, P.LANTERN], [P.MOON, P.LANTERN], [P.LANTERN, P.AMBER], [P.AMBER, P.RUST], [P.SHADOW, P.RUST], [P.RED, P.CRAN],
      [P.MIST, P.AMBER], [P.TWILIGHT, P.RUST], [P.VIOLET, P.AMBER], [P.PINE, P.RUST], [P.FOREST, P.RUST], [P.MOSS, P.AMBER], [P.FERN, P.LANTERN],
    ]);
  }
  return carvingCache;
}

/* ---------------- the path dawns (Valley Resonance) ---------------- */

/** The square at dusk: the fountain shrine, violet-green lamps, a Jackalope on the bench. */
const shrineArt: Art = (g, x, y, w, h, t) => {
  [P.TWILIGHT, P.VIOLET, P.MIST, P.MOON].forEach((c, i) => fill(g, c, x, y + (i * h * 0.5) / 4, w, h * 0.5 / 4 + 1));
  treeline(g, x, y + h * 0.5, w, P.PINE, 11);
  fill(g, P.SHADOW, x, y + h * 0.6, w, h);
  for (let k = 0; k < 4; k++) fill(g, P.TWILIGHT, x, y + h * 0.6 + k * 8, w, 1);
  const sh = RS.shrine?.[Math.floor(t * 1.2) % 2];
  const base = y + h * 0.86;
  if (sh) g.drawImage(sh, Math.round(x + w / 2 - sh.width / 2), Math.round(base - sh.height));
  for (const fx of [0.14, 0.86]) {
    fill(g, P.VOID, x + w * fx, base - 30, 2, 30);
    g.globalAlpha = 0.55 + Math.sin(t * 2 + fx * 9) * 0.25; fill(g, Math.floor(t + fx * 3) % 2 ? P.FERN : P.VIOLET, x + w * fx - 2, base - 34, 6, 5); g.globalAlpha = 1;
  }
  const j = cryptidFrame('jackalope', 'normal', Math.floor(t * 2) % 2);
  g.drawImage(j, Math.round(x + w * 0.26 - 12), Math.round(base - 22));
  g.globalAlpha = 0.6; g.drawImage(cryptidFrame('mothman', 'normal', Math.floor(t * 1.5) % 2), Math.round(x + w * 0.72 - 12), Math.round(base - 34)); g.globalAlpha = 1;
  fogBands(g, x, y + h * 0.7, w, t, 3);
};

/** Main Street at dawn: news vans, a satellite mast, a line outside the diner. */
const vansArt: Art = (g, x, y, w, h, t) => {
  [P.CRAN, P.AMBER, P.LANTERN, P.FOG].forEach((c, i) => fill(g, c, x, y + (i * h * 0.5) / 4, w, h * 0.5 / 4 + 1));
  treeline(g, x, y + h * 0.52, w, P.FOREST, 13);
  fill(g, P.MIST, x, y + h * 0.66, w, h);
  fill(g, P.TWILIGHT, x, y + h * 0.66, w, 2);
  const base = y + h * 0.84;
  for (let k = 0; k < 3; k++) {
    const vx = x + w * (0.08 + k * 0.3) + Math.sin(t + k) * 0.5;
    fill(g, P.FOG, vx, base - 14, 30, 12); fill(g, P.TWILIGHT, vx + 20, base - 12, 8, 5); fill(g, P.RED, vx, base - 8, 30, 2);
    fill(g, P.VOID, vx + 4, base - 2, 5, 3); fill(g, P.VOID, vx + 21, base - 2, 5, 3);
    fill(g, P.SHADOW, vx + 10, base - 24, 1, 10); fill(g, P.MIST, vx + 6, base - 27, 9, 3);
    if (Math.floor(t * 2 + k) % 2) fill(g, P.RED, vx + 10, base - 25, 1, 1);
  }
  for (let k = 0; k < 7; k++) { const d = NPCS_BY_ID[(['carver', 'voss', 'marsh', 'inspector', 'carver', 'marsh', 'voss'] as const)[k]]; g.drawImage(personFrame(d.body, d.look, 'right', 0, 'walk'), Math.round(x + w * 0.05 + k * 14), Math.round(y + h * 0.66 - 18), 16, 16); }
};

export function playEpilogue(game: Game, ending: 'platform' | 'ridge' | 'choir' | 'commercial', onDone: () => void): void {
  if (ending === 'choir') { game.openOverlay(new StoryPanels(EPILOGUE_CHOIR, [ridgeDawnArt, mineArt, shrineArt, ridgeDoorArt, shrineArt], onDone, false)); return; }
  if (ending === 'commercial') { game.openOverlay(new StoryPanels(EPILOGUE_COMMERCIAL, [vansArt, dawnArt, reunionArt, carvingArt, ridgeDawnArt], onDone, false)); return; }
  if (ending === 'ridge') game.openOverlay(new StoryPanels(EPILOGUE_RIDGE, [ridgeDawnArt, ridgeDoorArt, ridgeReunionArt, mineArt], onDone, false));
  else game.openOverlay(new StoryPanels(EPILOGUE_TEXT, EPILOGUE_ARTS, onDone, false));
}
