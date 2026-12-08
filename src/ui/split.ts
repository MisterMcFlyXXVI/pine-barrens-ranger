/**
 * Split a stack: a small slider over the bag, crate or sell menu that picks how many go.
 * It opens at half the stack. LEFT/RIGHT step one, UP/DOWN step a tenth, drag or tap the
 * track, tap - / +, A or OK confirms, B or CANCEL backs out.
 */
import type { Game } from '../engine/game';
import type { Overlay } from './overlay';
import { drawText, drawTextCentered, drawTextRight } from '../graphics/font';
import { hex, P } from '../graphics/palette';
import { toolIcon } from '../graphics/sprites';
import { sfx } from '../audio/sfx';
import { inRect, panel, Rect } from './panel';
import { itemName, qualityBadge } from './hud';

export interface SplitOpts {
  id: string;
  q?: number;
  /** The most that can go (usually the whole stack). */
  max: number;
  /** "SHIP", "SELL", "MOVE TO BAG", "SPLIT OFF"... shown on the title and the OK button. */
  verb: string;
  /** Coins each, to show the total (selling and buying back). */
  unit?: number;
  /** Where the coins go: '+' paid to you, '-' you pay. */
  sign?: '+' | '-';
  onPick: (n: number) => void;
}

/** Half the stack, at least one, never more than the slider allows. */
export const half = (n: number, max = n): number => Math.max(1, Math.min(max, Math.floor(n / 2)));

export class SplitPicker implements Overlay {
  closed = false;
  private n: number;
  private dragging = false;

  constructor(private readonly o: SplitOpts, start?: number) {
    this.n = Math.max(1, Math.min(o.max, start ?? half(o.max)));
  }

  private layout(game: Game): Rect & { track: Rect; minus: Rect; plus: Rect; ok: Rect; cancel: Rect } {
    const w = 168, h = 66;
    const x = Math.floor((game.w - w) / 2), y = Math.floor((game.h - h) / 2);
    const track = { x: x + 18, y: y + 32, w: w - 36, h: 8 };
    return {
      x, y, w, h, track,
      minus: { x: x + 4, y: track.y - 3, w: 12, h: 14 },
      plus: { x: x + w - 16, y: track.y - 3, w: 12, h: 14 },
      cancel: { x: x + 5, y: y + h - 15, w: 56, h: 11 },
      ok: { x: x + 66, y: y + h - 15, w: w - 71, h: 11 },
    };
  }

  private set(n: number, sound = true): void {
    const v = Math.max(1, Math.min(this.o.max, Math.round(n)));
    if (v !== this.n && sound) sfx.blip();
    this.n = v;
  }

  /** The value under a pointer x on the track. */
  private fromX(track: Rect, px: number): number {
    if (this.o.max <= 1) return 1;
    const f = Math.max(0, Math.min(1, (px - track.x) / track.w));
    return 1 + f * (this.o.max - 1);
  }

  update(game: Game): void {
    const inp = game.input;
    const L = this.layout(game);
    const step = Math.max(1, Math.round(this.o.max / 10));
    if (inp.repeat('left')) this.set(this.n - 1);
    if (inp.repeat('right')) this.set(this.n + 1);
    if (inp.repeat('up')) this.set(this.n + step);
    if (inp.repeat('down')) this.set(this.n - step);
    const grab: Rect = { x: L.track.x - 4, y: L.track.y - 6, w: L.track.w + 8, h: L.track.h + 12 };
    for (const t of inp.taps) {
      if (inRect(grab, t.x, t.y)) { this.dragging = true; this.set(this.fromX(L.track, t.x)); }
      else if (inRect(L.minus, t.x, t.y)) this.set(this.n - 1);
      else if (inRect(L.plus, t.x, t.y)) this.set(this.n + 1);
      else if (inRect(L.ok, t.x, t.y)) { this.confirm(game); return; }
      else if (inRect(L.cancel, t.x, t.y) || !inRect(L, t.x, t.y)) { this.cancel(game); return; }
    }
    // Drag the handle while the finger (or mouse button) stays down.
    if (this.dragging) {
      if (inp.pointer) this.set(this.fromX(L.track, inp.pointer.x));
      else this.dragging = false;
    }
    if (inp.pressed('a')) { this.confirm(game); return; }
    if (inp.pressed('b') || inp.pressed('split')) this.cancel(game);
  }

  private confirm(game: Game): void {
    this.closed = true;
    game.input.releaseAll();
    this.o.onPick(this.n);
  }

  private cancel(game: Game): void { this.closed = true; sfx.cancel(); game.input.releaseAll(); }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const L = this.layout(game);
    const o = this.o;
    g.globalAlpha = 0.45; g.fillStyle = hex(P.VOID); g.fillRect(0, 0, game.w, game.h); g.globalAlpha = 1;
    panel(g, L.x, L.y, L.w, L.h);
    const icon = toolIcon(o.id, game.progress.tools);
    if (icon) g.drawImage(icon, L.x + 5, L.y + 5);
    if (o.q) qualityBadge(g, L.x + 5, L.y + 16, o.q as 1 | 2);
    drawText(g, `${o.verb} HOW MANY?`, L.x + 24, L.y + 5, P.LANTERN);
    drawText(g, itemName(game, o.id).toUpperCase(), L.x + 24, L.y + 13, P.MIST);
    drawTextRight(g, `${this.n} / ${o.max}`, L.x + L.w - 5, L.y + 5, P.FERN);
    if (o.unit) drawTextRight(g, `${o.sign ?? '+'}${o.unit * this.n}G`, L.x + L.w - 5, L.y + 13, o.sign === '-' ? P.RUST : P.AMBER);
    // Track, filled to the handle.
    const T = L.track;
    const f = o.max <= 1 ? 1 : (this.n - 1) / (o.max - 1);
    const hx = T.x + Math.round(f * T.w);
    g.fillStyle = hex(P.SHADOW); g.fillRect(T.x, T.y + 2, T.w, T.h - 4);
    g.fillStyle = hex(P.FOREST); g.fillRect(T.x, T.y + 2, hx - T.x, T.h - 4);
    // Half mark: where the slider opened.
    const hf = o.max <= 1 ? 1 : (half(o.max) - 1) / (o.max - 1);
    g.fillStyle = hex(P.MIST); g.fillRect(T.x + Math.round(hf * T.w), T.y + 1, 1, T.h - 2);
    g.fillStyle = hex(P.LANTERN); g.fillRect(hx - 2, T.y - 1, 5, T.h + 2);
    g.fillStyle = hex(P.AMBER); g.fillRect(hx - 1, T.y, 3, T.h);
    drawText(g, '1', T.x, T.y + T.h + 2, P.MIST);
    drawTextRight(g, String(o.max), T.x + T.w, T.y + T.h + 2, P.MIST);
    const btn = (r: Rect, label: string, hot: boolean) => {
      g.fillStyle = hex(hot ? P.FOREST : P.SHADOW); g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle = hex(hot ? P.FERN : P.PINE); g.fillRect(r.x, r.y, r.w, 1);
      drawTextCentered(g, label, r.x + r.w / 2, r.y + Math.floor((r.h - 5) / 2), hot ? P.FOG : P.MIST);
    };
    btn(L.minus, '-', false);
    btn(L.plus, '+', false);
    btn(L.cancel, 'B: CANCEL', false);
    btn(L.ok, `A: ${o.verb} ${this.n}`, true);
  }
}

/** The SPLIT button in a menu's footer corner (V on the keyboard). */
export function splitButton(panelRect: Rect): Rect {
  return { x: panelRect.x + panelRect.w - 39, y: panelRect.y + panelRect.h - 12, w: 34, h: 10 };
}

export function drawSplitButton(g: CanvasRenderingContext2D, r: Rect, on: boolean): void {
  g.fillStyle = hex(on ? P.FOREST : P.SHADOW); g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle = hex(on ? P.FERN : P.PINE); g.fillRect(r.x, r.y, r.w, 1);
  drawTextCentered(g, 'V: SPLIT', r.x + r.w / 2, r.y + 3, on ? P.FOG : P.PINE);
}
