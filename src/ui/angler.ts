/**
 * The Angler's Catalogue (Journal): every fish in two sections, VALLEY (Pine Hollow's
 * waters and the Old Works) and REGIONAL (the Rail Pass stops). Uncaught fish show as a
 * dark silhouette with a hint of where and when; caught ones show how many, the record
 * length, the best quality and how they fight.
 * Keyboard: LEFT/RIGHT section, UP/DOWN pick, B closes. Touch: tap a pill or a row.
 */
import type { Game } from '../engine/game';
import type { Overlay } from './overlay';
import { panel, inRect, type Rect } from './panel';
import { drawText, drawTextRight, drawTextCentered, wrapText } from '../graphics/font';
import { P, hex } from '../graphics/palette';
import { sfx } from '../audio/sfx';
import { ICON } from '../graphics/sprites';
import { makeCanvas, type Canv } from '../graphics/canvas';
import { ITEMS } from '../data/items';
import { FISHES, type FishInfo } from '../data/fish';

const ROW = 9;
const SECTIONS = [
  { id: 'valley', name: 'VALLEY WATERS', list: () => FISHES.filter((f) => f.region === 'valley') },
  { id: 'regional', name: 'REGIONAL (RAIL PASS)', list: () => FISHES.filter((f) => f.region !== 'valley') },
] as const;
const REGION_NAME: Record<FishInfo['region'], string> = { valley: 'Pine Hollow', barrens: 'The High Barrens', tidewater: 'Tidewater' };
const SIZE_LABEL = { small: 'Small', medium: 'Medium', large: 'Large', lunker: 'Lunker' } as const;
const FIGHT = { smooth: 'Smooth: drifts slowly, easy to follow.', darting: 'Darting: quick jumps end to end.', sinker: 'Sinker: dives for the bottom of the bar.', floater: 'Floater: rides up to the top of the bar.', erratic: 'Erratic: twitchy, sudden reversals.' } as const;

const shadows = new Map<string, Canv>();
function silhouette(id: string): Canv | null {
  const src = ICON[id];
  if (!src) return null;
  let s = shadows.get(id);
  if (!s) {
    const { c, g } = makeCanvas(src.width, src.height);
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = hex(P.SHADOW); g.fillRect(0, 0, src.width, src.height);
    s = c; shadows.set(id, s);
  }
  return s;
}

/** Species caught / all (for the Journal page and the Record). */
export function anglerCounts(game: Game, region?: 'valley' | 'regional'): { got: number; all: number } {
  const list = FISHES.filter((f) => !region || (region === 'valley' ? f.region === 'valley' : f.region !== 'valley'));
  return { got: list.filter((f) => (game.progress.angler[f.id]?.n ?? 0) > 0).length, all: list.length };
}

export class AnglerMenu implements Overlay {
  closed = false;
  private tab = 0;
  private row = 0;
  private top = 0;
  private t = 0;
  private pills: Rect[] = [];
  private rows: Array<{ r: Rect; k: number }> = [];

  update(game: Game, dt: number): void {
    this.t += dt;
    const inp = game.input;
    const n = SECTIONS[this.tab].list().length;
    const setTab = (k: number) => { this.tab = (k + SECTIONS.length) % SECTIONS.length; this.top = 0; this.row = 0; sfx.blip(); };
    if (inp.repeat('left')) setTab(this.tab - 1);
    if (inp.repeat('right')) setTab(this.tab + 1);
    if (inp.repeat('up') && n) { this.row = (this.row + n - 1) % n; sfx.blip(); }
    if (inp.repeat('down') && n) { this.row = (this.row + 1) % n; sfx.blip(); }
    for (const tp of inp.taps) {
      const pi = this.pills.findIndex((r) => inRect(r, tp.x, tp.y));
      if (pi >= 0) { setTab(pi); continue; }
      const hit = this.rows.find((x) => inRect(x.r, tp.x, tp.y));
      if (hit) { this.row = hit.k; sfx.blip(); continue; }
      if (this.t > 0.2) { this.closed = true; sfx.cancel(); }
    }
    if ((inp.pressed('b') || inp.pressed('dex')) && this.t > 0.1) { this.closed = true; sfx.cancel(); }
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    g.globalAlpha = 0.55; g.fillStyle = hex(P.VOID); g.fillRect(0, 0, game.w, game.h); g.globalAlpha = 1;
    const W = Math.min(game.w - 6, 320), H = Math.min(game.h - 8, 196);
    const x = Math.floor((game.w - W) / 2), y = Math.max(2, Math.floor((game.h - H) / 2) - 6);
    panel(g, x, y, W, H, 'paper');
    const all = anglerCounts(game);
    drawText(g, "THE ANGLER'S CATALOGUE", x + 5, y + 5, P.CRAN);
    drawTextRight(g, `${all.got} / ${all.all} CAUGHT`, x + W - 5, y + 5, P.RUST);
    const pw = Math.floor((W - 8) / SECTIONS.length);
    this.pills = SECTIONS.map((s, k) => {
      const r: Rect = { x: x + 4 + k * pw, y: y + 14, w: pw - 2, h: 10 };
      const on = k === this.tab;
      g.fillStyle = hex(on ? P.RUST : P.LANTERN); g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle = hex(on ? P.CRAN : P.AMBER); g.fillRect(r.x, r.y + r.h - 1, r.w, 1);
      const c = anglerCounts(game, s.id);
      drawTextCentered(g, `${s.name.split(' ')[0]} ${c.got}/${c.all}`, r.x + r.w / 2, r.y + 2, on ? P.LANTERN : P.RUST);
      return r;
    });
    const list = SECTIONS[this.tab].list();
    const lw = Math.max(70, Math.floor(W * 0.38));
    const L: Rect = { x: x + 4, y: y + 28, w: lw, h: H - 32 };
    g.fillStyle = hex(P.FOG); g.fillRect(L.x, L.y, L.w, L.h);
    const visible = Math.floor(L.h / ROW);
    if (this.row < this.top) this.top = this.row;
    if (this.row >= this.top + visible) this.top = this.row - visible + 1;
    const chars = Math.floor((lw - 14) / 4);
    this.rows = [];
    for (let k = this.top; k < Math.min(list.length, this.top + visible); k++) {
      const f = list[k], rec = game.progress.angler[f.id], got = (rec?.n ?? 0) > 0;
      const ry = L.y + (k - this.top) * ROW, on = k === this.row;
      const r: Rect = { x: L.x, y: ry, w: lw, h: ROW };
      this.rows.push({ r, k });
      if (on) { g.fillStyle = hex(P.AMBER); g.fillRect(r.x, r.y, r.w, r.h); }
      const label = got ? ITEMS[f.id].name.toUpperCase() : '???';
      drawText(g, label.length > chars ? `${label.slice(0, chars - 1)}.` : label, r.x + 3, ry + 2, got ? (on ? P.VOID : P.SHADOW) : P.MIST);
      if (got && rec.q) { g.fillStyle = hex(rec.q === 2 ? P.LANTERN : P.MOON); g.fillRect(r.x + lw - 7, ry + 3, 3, 3); }
      if (f.rare) drawTextRight(g, '*', r.x + lw - 1, ry + 2, P.CRAN);
    }
    if (this.top > 0) drawTextRight(g, '^', L.x + lw - 2, L.y - 8, P.RUST);
    if (this.top + visible < list.length) drawTextRight(g, 'v', L.x + lw - 2, L.y + L.h - 7, P.RUST);

    // Detail.
    const f = list[this.row];
    if (!f) return;
    const rec = game.progress.angler[f.id], got = (rec?.n ?? 0) > 0;
    const dx = x + lw + 9, dw = x + W - 5 - dx;
    let dy = y + 28;
    g.fillStyle = hex(P.FOG); g.fillRect(dx, dy, 30, 30);
    const img = got ? ICON[f.id] : silhouette(f.id);
    g.imageSmoothingEnabled = false;
    if (img) g.drawImage(img, dx + 1, dy + 1, 28, 28);
    const tl = wrapText(got ? ITEMS[f.id].name.toUpperCase() : '???', dw - 36);
    tl.slice(0, 2).forEach((l, k) => drawText(g, l, dx + 34, dy + 2 + k * 8, P.CRAN));
    drawText(g, `${REGION_NAME[f.region]}  ${SIZE_LABEL[f.size].toUpperCase()}${f.rare ? '  RARE' : ''}`, dx + 34, dy + (tl.length > 1 ? 19 : 11), P.RUST);
    dy += 34;
    const line = (s: string, c: number) => { for (const l of wrapText(s, dw - 2)) { if (dy > y + H - 16) return; drawText(g, l, dx, dy, c); dy += 7; } };
    if (got) {
      line(`CAUGHT ${rec.n}   RECORD ${rec.rec}"`, P.SHADOW);
      line(`BEST: ${['PLAIN', 'SILVER', 'GOLD'][rec.q]}${rec.perfect ? `   PERFECT CATCHES ${rec.perfect}` : ''}`, rec.q === 2 ? P.AMBER : P.SHADOW);
      line(FIGHT[f.behavior], P.FOREST);
      if (f.release) line('Endangered: logged and let go, never kept.', P.CRAN);
    } else line('Not caught yet.', P.MIST);
    dy += 2;
    line(`WHERE & WHEN: ${f.hint}`, P.RUST);
    if (f.region === 'tidewater') line('Lunkers cruise the deep channels on a high or rising tide.', P.MIST);
    drawTextRight(g, 'B: CLOSE', x + W - 5, y + H - 10, P.RUST);
  }
}
