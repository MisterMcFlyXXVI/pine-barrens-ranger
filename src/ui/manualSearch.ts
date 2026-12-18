/** Field Manual search: an HTML text field (phones get their keyboard) over a live list of matching pages. */
import type { Game } from '../engine/game';
import type { Overlay } from './overlay';
import { MANUAL } from '../data/manual';
import type { ManualEntry } from '../data/manual';
import { panel, inRect } from './panel';
import type { Rect } from './panel';
import { drawText, drawTextCentered, drawTextRight, wrapText } from '../graphics/font';
import { P, hex } from '../graphics/palette';
import { sfx } from '../audio/sfx';

export class ManualSearch implements Overlay {
  closed = false;
  private field: HTMLInputElement | null = null;
  private t = 0;
  private row = 0;
  private scroll = 0;
  private rects: Rect[] = [];

  constructor(private readonly onPick: (e: ManualEntry) => void, initial = '') {
    this.query = initial;
  }

  private query: string;

  private results(game: Game): ManualEntry[] {
    const tokens = this.query.toLowerCase().split(/\s+/).filter(Boolean);
    return MANUAL
      .filter((e) => !e.show || e.show(game))
      .filter((e) => {
        if (!tokens.length) return true;
        const hay = `${e.title} ${e.body.join(' ')}`.toLowerCase();
        return tokens.every((tk) => hay.includes(tk));
      })
      .sort((a, b) => a.title.localeCompare(b.title));
  }

  private box(game: Game): Rect {
    const w = Math.min(game.w - 8, 224), h = Math.min(game.h - 16, 136);
    return { x: Math.floor((game.w - w) / 2), y: Math.max(4, Math.floor((game.h - h) / 2) - 6), w, h };
  }

  private openField(): void {
    if (this.field) return;
    const f = document.createElement('input');
    f.type = 'text'; f.maxLength = 32; f.value = this.query; f.placeholder = 'TYPE TO SEARCH...';
    f.autocomplete = 'off'; f.spellcheck = false;
    f.setAttribute('autocapitalize', 'none'); f.setAttribute('aria-label', 'Search the Field Manual');
    Object.assign(f.style, {
      position: 'fixed', zIndex: '20', boxSizing: 'border-box', padding: '0 4px', margin: '0', border: `2px solid ${hex(P.AMBER)}`,
      borderRadius: '2px', background: hex(P.VOID), color: hex(P.LANTERN), fontFamily: 'monospace', fontWeight: 'bold',
      outline: 'none', textTransform: 'uppercase',
    } as Partial<CSSStyleDeclaration>);
    f.addEventListener('input', () => { this.query = f.value; this.row = 0; this.scroll = 0; });
    f.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); if (this.active) { const list = this.results(this.active); const e0 = list[this.row]; if (e0) this.pick(e0); } return; }
      if (e.key === 'Escape') { e.preventDefault(); this.closeField(); this.closed = true; sfx.cancel(); return; }
      e.stopPropagation();
    });
    document.body.appendChild(f);
    this.field = f;
  }

  private active: Game | null = null;

  private closeField(): void { this.field?.remove(); this.field = null; }

  private pick(e: ManualEntry): void {
    this.closeField();
    this.closed = true;
    sfx.open();
    this.onPick(e);
  }

  update(game: Game, dt: number): void {
    this.t += dt;
    this.active = game;
    if (!this.field) this.openField();
    const inp = game.input;
    const list = this.results(game);
    const B = this.box(game);
    for (const t of inp.taps) {
      const i = this.rects.findIndex((r) => r && inRect(r, t.x, t.y));
      if (i >= 0 && list[i]) { this.pick(list[i]); return; }
      // Taps outside the header/input area close (the HTML field handles its own taps).
      if (this.t > 0.15 && !inRect(B, t.x, t.y)) { this.closeField(); this.closed = true; sfx.cancel(); return; }
    }
    if (document.activeElement !== this.field) {
      if (inp.repeat('down')) { this.row = Math.min(Math.max(0, list.length - 1), this.row + 1); sfx.blip(); }
      if (inp.repeat('up')) { this.row = Math.max(0, this.row - 1); sfx.blip(); }
      if (inp.pressed('a') && list[this.row]) { this.pick(list[this.row]); return; }
      if (inp.pressed('b') && this.t > 0.15) { this.closeField(); this.closed = true; sfx.cancel(); return; }
    }
    if (this.row >= list.length) this.row = Math.max(0, list.length - 1);
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    this.active = game;
    g.globalAlpha = 0.55;
    g.fillStyle = hex(P.VOID);
    g.fillRect(0, 0, game.w, game.h);
    g.globalAlpha = 1;
    const B = this.box(game);
    panel(g, B.x, B.y, B.w, B.h);
    drawTextCentered(g, 'SEARCH THE FIELD MANUAL', B.x + B.w / 2, B.y + 5, P.LANTERN);
    const fx = B.x + 6, fy = B.y + 15, fw = B.w - 12;
    g.fillStyle = hex(P.VOID); g.fillRect(fx, fy, fw, 11);
    g.fillStyle = hex(P.AMBER); g.fillRect(fx, fy + 11, fw, 1);
    const f = this.field;
    if (f) {
      const r = game.canvas.getBoundingClientRect(), s = r.width / game.w;
      f.style.left = `${r.left + fx * s}px`; f.style.top = `${r.top + fy * s}px`; f.style.width = `${fw * s}px`;
      f.style.height = `${11 * s}px`; f.style.fontSize = `${Math.max(12, Math.round(6 * s))}px`;
    }
    const list = this.results(game);
    const top = fy + 16;
    const rowH = 9;
    const visible = Math.max(1, Math.floor((B.y + B.h - 14 - top) / rowH));
    if (this.row < this.scroll) this.scroll = this.row;
    if (this.row >= this.scroll + visible) this.scroll = this.row - visible + 1;
    this.rects = [];
    let ly = top;
    if (!list.length) {
      wrapText(this.query.trim() ? `No page matches "${this.query.trim()}". Try a shorter word, like water, bait, smoke or clock.` : 'Type to find a page.', B.w - 12)
        .forEach((l) => { drawText(g, l, B.x + 6, ly, P.RUST); ly += 8; });
    } else {
      for (let i = this.scroll; i < Math.min(list.length, this.scroll + visible); i++) {
        const e = list[i];
        const sel = i === this.row;
        const unread = !game.progress.flags.has(`manual_read_${e.id}`);
        const label = `${sel ? '>' : ' '} ${unread ? '*' : ' '} ${e.title}`;
        drawText(g, label.slice(0, Math.floor((B.w - 12) / 4)), B.x + 6, ly, sel ? P.CRAN : unread ? P.AMBER : P.FOREST);
        this.rects[i] = { x: B.x + 4, y: ly - 2, w: B.w - 8, h: rowH };
        ly += rowH;
      }
    }
    const count = list.length ? `${this.row + 1}/${list.length}` : '0';
    drawText(g, `${count}  U/D: PICK  ENTER: READ`, B.x + 5, B.y + B.h - 10, P.RUST);
    drawTextRight(g, 'ESC: CLOSE', B.x + B.w - 5, B.y + B.h - 10, P.RUST);
  }
}
