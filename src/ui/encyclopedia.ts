/**
 * The Hollow Encyclopedia screen: category pills and a scrolling list on the left
 * (locked entries show ???), the picture, where-to-find line and notes on the right.
 * Keyboard: LEFT/RIGHT change category, UP/DOWN pick, A turns the page of long notes, B closes.
 * Touch: tap a pill, a row, or the notes (next page); the list's top and bottom edges scroll.
 */
import type { Game } from '../engine/game';
import type { Overlay } from './overlay';
import { panel, inRect, type Rect } from './panel';
import { drawText, drawTextRight, drawTextCentered, wrapText, textWidth } from '../graphics/font';
import { P, hex } from '../graphics/palette';
import { sfx } from '../audio/sfx';
import { ICON } from '../graphics/sprites';
import { cryptidFrame } from '../graphics/cryptidSprites';
import { ENCYCLOPEDIA, ENC_TABS, type EncEntry, type EncTab } from '../data/encyclopedia';
import { isUnlocked, counts, unread } from '../engine/encyclopedia';

const ROW = 9;

const LOCKED_HINT: Record<EncTab, string> = {
  folklore: 'Not yet discovered. Spot this creature in the wild, or log it, to read its story.',
  food: 'Not yet discovered. Grow, forage, cook, buy or eat it once to read about it.',
  traditions: 'Not yet discovered. Be there for it: a gathering on the calendar, or a Sunday service.',
  landmarks: 'Not yet discovered. Go there, or come across it in the story.',
  artifacts: 'Not yet discovered. Dig it up, crack it from a geode, or find it in the world.',
  flora: 'Not yet discovered. Find, forage or catch it once.',
};

export class EncyclopediaMenu implements Overlay {
  closed = false;
  private tab = 0;
  private row = 0;
  private top = 0;
  private page = 0;
  private t = 0;
  private pills: Rect[] = [];
  private rows: Array<{ r: Rect; k: number }> = [];
  private list: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private detail: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private pages = 1;

  private entries(): EncEntry[] { return ENCYCLOPEDIA.filter((e) => e.tab === ENC_TABS[this.tab].id); }

  private select(game: Game, k: number): void {
    const list = this.entries();
    this.row = Math.max(0, Math.min(list.length - 1, k));
    this.page = 0;
    const e = list[this.row];
    if (e && isUnlocked(game, e)) game.progress.flags.add(`enc_read_${e.id}`);
  }

  update(game: Game, dt: number): void {
    this.t += dt;
    const inp = game.input;
    const n = this.entries().length;
    const setTab = (k: number) => { this.tab = (k + ENC_TABS.length) % ENC_TABS.length; this.top = 0; this.select(game, 0); sfx.blip(); };
    if (inp.repeat('left')) setTab(this.tab - 1);
    if (inp.repeat('right')) setTab(this.tab + 1);
    if (inp.repeat('up') && n) { this.select(game, (this.row + n - 1) % n); sfx.blip(); }
    if (inp.repeat('down') && n) { this.select(game, (this.row + 1) % n); sfx.blip(); }
    if (inp.pressed('a') && this.pages > 1) { this.page = (this.page + 1) % this.pages; sfx.blip(); }
    for (const tp of inp.taps) {
      const pi = this.pills.findIndex((r) => inRect(r, tp.x, tp.y));
      if (pi >= 0) { setTab(pi); continue; }
      const hit = this.rows.find((x) => inRect(x.r, tp.x, tp.y));
      if (hit) { this.select(game, hit.k); sfx.blip(); continue; }
      if (inRect(this.list, tp.x, tp.y)) {
        const visible = Math.floor(this.list.h / ROW);
        this.top = tp.y < this.list.y + this.list.h / 2 ? Math.max(0, this.top - visible + 1) : Math.min(Math.max(0, n - visible), this.top + visible - 1);
        sfx.blip(); continue;
      }
      if (inRect(this.detail, tp.x, tp.y)) { if (this.pages > 1) { this.page = (this.page + 1) % this.pages; sfx.blip(); } continue; }
      if (this.t > 0.2) { this.closed = true; sfx.cancel(); }
    }
    if ((inp.pressed('b') || inp.pressed('dex')) && this.t > 0.1) { this.closed = true; sfx.cancel(); }
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    g.globalAlpha = 0.55; g.fillStyle = hex(P.VOID); g.fillRect(0, 0, game.w, game.h); g.globalAlpha = 1;
    const W = Math.min(game.w - 6, 320), H = Math.min(game.h - 8, 196);
    const x = Math.floor((game.w - W) / 2), y = Math.max(2, Math.floor((game.h - H) / 2) - 6);
    panel(g, x, y, W, H, 'paper');
    const all = counts(game);
    drawText(g, 'HOLLOW ENCYCLOPEDIA', x + 5, y + 5, P.CRAN);
    drawTextRight(g, `${all.got} / ${all.all} DISCOVERED`, x + W - 5, y + 5, P.RUST);

    // Category pills.
    const pw = Math.floor((W - 8) / ENC_TABS.length);
    this.pills = ENC_TABS.map((t, k) => {
      const r: Rect = { x: x + 4 + k * pw, y: y + 14, w: pw - 2, h: 10 };
      const on = k === this.tab;
      g.fillStyle = hex(on ? P.RUST : P.LANTERN); g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle = hex(on ? P.CRAN : P.AMBER); g.fillRect(r.x, r.y + r.h - 1, r.w, 1);
      // Narrow screens: trim a label that would spill past its pill.
      let label = t.short;
      while (label.length > 3 && textWidth(label) > r.w - 3) label = label.slice(0, -1);
      drawTextCentered(g, label, r.x + r.w / 2, r.y + 2, on ? P.LANTERN : P.RUST);
      if (ENCYCLOPEDIA.some((e) => e.tab === t.id && unread(game, e))) { g.fillStyle = hex(P.RED); g.fillRect(r.x + r.w - 3, r.y + 1, 2, 2); }
      return r;
    });
    const tab = ENC_TABS[this.tab], tc = counts(game, tab.id);
    drawText(g, tab.name.toUpperCase(), x + 5, y + 27, P.SHADOW);
    drawTextRight(g, `${tc.got}/${tc.all}`, x + W - 5, y + 27, P.RUST);

    // List.
    const list = this.entries();
    const lw = Math.max(70, Math.floor(W * 0.38));
    this.list = { x: x + 4, y: y + 36, w: lw, h: H - 40 };
    g.fillStyle = hex(P.FOG); g.fillRect(this.list.x, this.list.y, this.list.w, this.list.h);
    const visible = Math.floor(this.list.h / ROW);
    if (this.row < this.top) this.top = this.row;
    if (this.row >= this.top + visible) this.top = this.row - visible + 1;
    const chars = Math.floor((lw - 8) / 4);
    this.rows = [];
    for (let k = this.top; k < Math.min(list.length, this.top + visible); k++) {
      const e = list[k], ry = this.list.y + (k - this.top) * ROW, on = k === this.row, open = isUnlocked(game, e);
      const r: Rect = { x: this.list.x, y: ry, w: lw, h: ROW };
      this.rows.push({ r, k });
      if (on) { g.fillStyle = hex(P.AMBER); g.fillRect(r.x, r.y, r.w, r.h); }
      const label = open ? e.title.toUpperCase() : '???';
      drawText(g, label.length > chars ? `${label.slice(0, chars - 1)}.` : label, r.x + 3, ry + 2, open ? (on ? P.VOID : P.SHADOW) : P.MIST);
      if (unread(game, e)) { g.fillStyle = hex(P.RED); g.fillRect(r.x + lw - 4, ry + 3, 2, 2); }
    }
    if (this.top > 0) drawTextRight(g, '^', this.list.x + lw - 2, this.list.y - 8, P.RUST);
    if (this.top + visible < list.length) drawTextRight(g, 'v', this.list.x + lw - 2, this.list.y + this.list.h - 7, P.RUST);

    // Detail.
    const dx = x + lw + 9, dw = x + W - 5 - dx;
    this.detail = { x: dx, y: y + 36, w: dw, h: H - 40 };
    const e = list[this.row];
    if (!e) return;
    const open = isUnlocked(game, e);
    // Picture.
    g.fillStyle = hex(P.FOG); g.fillRect(dx, y + 36, 30, 30);
    if (open) {
      const img = e.icon?.startsWith('cryptid:') ? cryptidFrame(e.icon.slice(8), 'normal', Math.floor(game.time * 2) % 2) : e.icon ? ICON[e.icon] : null;
      g.imageSmoothingEnabled = false;
      if (img) g.drawImage(img, dx + 1, y + 37, 28, 28);
      else { g.fillStyle = hex(P.RUST); g.fillRect(dx + 8, y + 42, 14, 18); g.fillStyle = hex(P.LANTERN); g.fillRect(dx + 10, y + 44, 10, 14); g.fillStyle = hex(P.CRAN); g.fillRect(dx + 14, y + 42, 2, 18); }
    } else drawTextCentered(g, '?', dx + 15, y + 48, P.MIST);
    const tl = wrapText(open ? e.title.toUpperCase() : '???', dw - 36);
    tl.slice(0, 2).forEach((l, k) => drawText(g, l, dx + 34, y + 38 + k * 8, P.CRAN));
    if (open) wrapText(e.where, dw - 36).slice(0, 2).forEach((l, k) => drawText(g, l, dx + 34, y + 38 + (tl.length > 1 ? 16 : 8) + k * 7, P.RUST));
    // Notes, paged.
    const body = wrapText(open ? e.text : LOCKED_HINT[e.tab], dw - 2);
    const by = y + 70, rowsPer = Math.max(3, Math.floor((y + H - 14 - by) / 7));
    this.pages = Math.max(1, Math.ceil(body.length / rowsPer));
    if (this.page >= this.pages) this.page = 0;
    body.slice(this.page * rowsPer, (this.page + 1) * rowsPer).forEach((l, k) => drawText(g, l, dx, by + k * 7, open ? P.SHADOW : P.MIST));
    drawTextRight(g, this.pages > 1 ? `A / TAP: MORE ${this.page + 1}/${this.pages}` : 'B: CLOSE', x + W - 5, y + H - 10, P.RUST);
  }
}
