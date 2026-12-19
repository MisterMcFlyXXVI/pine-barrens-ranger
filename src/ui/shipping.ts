/**
 * Selling: the cabin's Shipping Bin and Caleb's counter share one menu. Your bag is on top;
 * below it is what you've sold today. Tap a bag stack (or press A) to sell the whole stack;
 * tap a sold stack to take it back. SPLIT (V) opens a slider for part of a stack, starting at half.
 *  - The bin: paid at dawn, so anything in it can be taken back free until you sleep.
 *  - Caleb: pays on the spot, at the same price; today's sales can be bought back for what he paid.
 */
import { qualityBadge, itemDesc, itemName } from './hud';
import type { Game } from '../engine/game';
import type { Overlay } from './overlay';
import type { Stack } from '../engine/inventory';
import { drawText, drawTextRight } from '../graphics/font';
import { hex, P } from '../graphics/palette';
import { toolIcon } from '../graphics/sprites';
import { sfx } from '../audio/sfx';
import { inRect, panel, slotBox, Rect } from './panel';
import { drawClipped, More, tapMore } from './readMore';
import { ITEMS } from '../data/items';
import { sellPrice, QNAME } from '../engine/skills';
import { noteShipped } from '../engine/digs';
import { REGIONAL_ITEM_IDS } from '../data/regional';
import { SplitPicker, drawSplitButton, splitButton } from './split';

const COLS = 9, S = 18, GAP = 1;

/** A stack sold to Caleb today, with what he paid apiece. */
export interface Sale { id: string; n: number; q: number; unit: number }

/** What a stack fetches apiece (0 = nobody buys it). */
export function unitPrice(game: Game, id: string, q: number): number {
  const def = ITEMS[id];
  if (!def || def.price <= 0 || def.kind === 'keepsake' || def.kind === 'tool') return 0;
  return sellPrice(game, id, def.price, q as 0 | 1 | 2, def.kind);
}

/** Caleb's buyback list for today (it clears when the day turns). */
export function gideonSales(game: Game): Sale[] {
  if (game.sales.day !== game.clock.day) game.sales = { day: game.clock.day, items: [] };
  return game.sales.items;
}

export class SellMenu implements Overlay {
  closed = false;
  /** 0 = your bag, 1 = today's sales. */
  private side = 0;
  private cursor = 0;
  private scroll = 0;
  private mores: Array<More | null> = [];

  constructor(private readonly mode: 'bin' | 'gideon') {}

  /** Today's sold stacks, as the bottom grid shows them. */
  private sold(game: Game): Array<Stack | Sale> { return this.mode === 'bin' ? game.shipped : gideonSales(game); }

  private layout(game: Game): Rect & { bag: Rect[]; sold: Rect[]; bagRows: number; soldTop: number; bagTop: number } {
    const w = COLS * (S + GAP) - GAP + 10;
    const x = Math.floor((game.w - w) / 2);
    const bagTotal = Math.ceil(game.inv.slots.length / COLS);
    const avail = Math.max(3 * (S + GAP), game.h - 8 - 12 - 18 - 26 - 10 - 2 * (S + GAP));
    const bagRows = Math.min(bagTotal, Math.max(2, Math.floor(avail / (S + GAP))));
    const h = 12 + 9 + bagRows * (S + GAP) + 9 + 2 * (S + GAP) + 26 + 10;
    const y = Math.max(2, Math.floor((game.h - h) / 2) - 6);
    const bagTop = y + 21;
    const bag: Rect[] = [];
    for (let i = 0; i < bagRows * COLS; i++) bag.push({ x: x + 5 + (i % COLS) * (S + GAP), y: bagTop + Math.floor(i / COLS) * (S + GAP), w: S, h: S });
    const soldTop = bagTop + bagRows * (S + GAP) + 9;
    const sold: Rect[] = [];
    for (let i = 0; i < 2 * COLS; i++) sold.push({ x: x + 5 + (i % COLS) * (S + GAP), y: soldTop + Math.floor(i / COLS) * (S + GAP), w: S, h: S });
    return { x, y, w, h, bag, sold, bagRows, soldTop, bagTop };
  }

  private sell(game: Game, i: number, count?: number): void {
    const slot = game.inv.slots[i];
    if (!slot) { sfx.error(); return; }
    // Copy it first: removing from the bag changes the slot's stack in place.
    const id = slot.id, n = Math.min(slot.n, count ?? slot.n), q = slot.q ?? 0, unit = unitPrice(game, id, q);
    if (REGIONAL_ITEM_IDS.has(id)) { sfx.error(); game.toast('High Barrens goods sell on the train, not here.'); return; }
    if (!unit) { sfx.error(); game.toast(this.mode === 'bin' ? `${ITEMS[id].name} can't be shipped.` : `Caleb shakes his head: "Keep that one."`); return; }
    game.inv.removeAt(i, n);
    noteShipped(game, id);
    const name = `${q ? `${QNAME[q]} ` : ''}${ITEMS[id].name}`;
    if (this.mode === 'bin') {
      const ex = game.shipped.find((s) => s.id === id && (s.q ?? 0) === q);
      if (ex) ex.n += n; else game.shipped.push(q ? { id, n, q: q as 0 | 1 | 2 } : { id, n });
      game.progress.flags.add('did_ship');
      sfx.coin();
      game.toast(`Shipped ${n} ${name} (+${unit * n}g at dawn).`);
    } else {
      const sales = gideonSales(game);
      const ex = sales.find((s) => s.id === id && s.q === q && s.unit === unit);
      if (ex) ex.n += n; else sales.push({ id, n, q, unit });
      game.gold += unit * n;
      game.stats.shippedGold += unit * n;
      sfx.coin();
      game.toast(`Sold ${n} ${name} to Caleb for ${unit * n}g.`);
    }
  }

  private takeBack(game: Game, i: number, count?: number): void {
    const list = this.sold(game);
    const st = list[i];
    if (!st) { sfx.error(); return; }
    const q = st.q ?? 0;
    const want = Math.min(st.n, count ?? st.n);
    const cost = this.mode === 'gideon' ? (st as Sale).unit * want : 0;
    if (cost > game.gold) { sfx.error(); game.toast(`Buying it back costs ${cost}g.`); return; }
    const left = game.inv.add(st.id, want, q as 0 | 1 | 2);
    const got = want - left;
    if (!got) { sfx.error(); game.toast('Your bag is full.'); return; }
    const paid = this.mode === 'gideon' ? (st as Sale).unit * got : 0;
    game.gold -= paid;
    if (this.mode === 'gideon') game.stats.shippedGold = Math.max(0, game.stats.shippedGold - paid);
    st.n -= got;
    if (st.n <= 0) list.splice(i, 1);
    sfx.plant();
    game.toast(this.mode === 'bin' ? `Took ${got} ${ITEMS[st.id].name} back out of the bin.` : `Bought back ${got} ${ITEMS[st.id].name} for ${paid}g.`);
  }

  /** Part of a stack: the slider opens at half, then sells or takes back that many. */
  private split(game: Game): void {
    const bin = this.mode === 'bin';
    if (this.side === 0) {
      const st = game.inv.slots[this.cursor];
      if (!st) { sfx.error(); return; }
      const unit = unitPrice(game, st.id, st.q ?? 0);
      if (!unit || st.n < 2) { this.sell(game, this.cursor); return; }
      const i = this.cursor;
      sfx.open();
      game.openOverlay(new SplitPicker({ id: st.id, q: st.q, max: st.n, verb: bin ? 'SHIP' : 'SELL', unit, onPick: (n) => this.sell(game, i, n) }));
    } else {
      const st = this.sold(game)[this.cursor];
      if (!st) { sfx.error(); return; }
      if (st.n < 2) { this.takeBack(game, this.cursor); return; }
      const i = this.cursor;
      sfx.open();
      game.openOverlay(new SplitPicker({
        id: st.id, q: st.q, max: st.n, verb: bin ? 'TAKE BACK' : 'BUY BACK',
        unit: bin ? undefined : (st as Sale).unit, sign: '-', onPick: (n) => this.takeBack(game, i, n),
      }));
    }
  }

  update(game: Game): void {
    const inp = game.input;
    const L = this.layout(game);
    const n = this.side === 0 ? game.inv.slots.length : 2 * COLS;
    let moved = false;
    if (inp.repeat('left')) { this.cursor = (this.cursor + n - 1) % n; moved = true; }
    if (inp.repeat('right')) { this.cursor = (this.cursor + 1) % n; moved = true; }
    if (inp.repeat('up')) {
      if (this.cursor >= COLS) this.cursor -= COLS;
      else { this.side ^= 1; const m = this.side === 0 ? game.inv.slots.length : 2 * COLS; this.cursor = Math.min(m - 1, (Math.ceil(m / COLS) - 1) * COLS + (this.cursor % COLS)); }
      moved = true;
    }
    if (inp.repeat('down')) {
      if (this.cursor + COLS < n) this.cursor += COLS;
      else { this.side ^= 1; this.cursor = this.cursor % COLS; }
      moved = true;
    }
    if (moved) {
      sfx.blip();
      if (this.side === 0) {
        const row = Math.floor(this.cursor / COLS);
        if (row < this.scroll) this.scroll = row;
        if (row >= this.scroll + L.bagRows) this.scroll = row - L.bagRows + 1;
      }
    }
    let act = inp.pressed('a');
    if (inp.pressed('split')) { this.split(game); return; }
    for (const t of inp.taps) {
      if (tapMore(game, this.mores, t)) return;
      if (inRect(splitButton(L), t.x, t.y)) { this.split(game); return; }
      let hit = false;
      // One tap picks the stack (its name and price show below); a second tap on it ships, sells or takes it back.
      const pick = (side: number, idx: number) => { if (this.side === side && this.cursor === idx) act = true; else sfx.blip(); this.side = side; this.cursor = idx; hit = true; };
      L.bag.forEach((r, j) => { const idx = j + this.scroll * COLS; if (!hit && inRect(r, t.x, t.y) && idx < game.inv.slots.length) pick(0, idx); });
      L.sold.forEach((r, j) => { if (!hit && inRect(r, t.x, t.y)) pick(1, j); });
      if (!hit && !inRect(L, t.x, t.y)) { this.close(game); return; }
    }
    if (act) { if (this.side === 0) this.sell(game, this.cursor); else this.takeBack(game, this.cursor); }
    if (inp.pressed('b')) this.close(game);
  }

  private close(game: Game): void { this.closed = true; sfx.cancel(); game.input.releaseAll(); }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const L = this.layout(game);
    const bin = this.mode === 'bin';
    panel(g, L.x, L.y, L.w, L.h);
    drawText(g, bin ? 'SHIPPING BIN' : "CALEB'S COUNTER: SELL", L.x + 5, L.y + 4, P.LANTERN);
    drawTextRight(g, `${game.gold}G`, L.x + L.w - 5, L.y + 4, P.AMBER);
    drawText(g, 'YOUR BAG', L.x + 5, L.bagTop - 8, this.side === 0 ? P.FERN : P.MIST);
    const sold = this.sold(game);
    const total = sold.reduce((a, s) => a + unitPrice(game, s.id, s.q ?? 0) * s.n, 0);
    drawText(g, bin ? `IN THE BIN TODAY (${total}G AT DAWN)` : 'BUYBACK: SOLD TODAY', L.x + 5, L.soldTop - 8, this.side === 1 ? P.FERN : P.MIST);
    L.bag.forEach((r, j) => {
      const idx = j + this.scroll * COLS;
      if (idx >= game.inv.slots.length) return;
      slotBox(g, r.x, r.y, r.w, this.side === 0 && idx === this.cursor, game.time);
      const st = game.inv.slots[idx];
      if (!st) return;
      const icon = toolIcon(st.id, game.progress.tools);
      if (icon) { if (!unitPrice(game, st.id, st.q ?? 0)) g.globalAlpha = 0.35; g.drawImage(icon, r.x + 1, r.y + 1); g.globalAlpha = 1; }
      if (st.n > 1) drawTextRight(g, String(st.n), r.x + r.w - 1, r.y + r.h - 6, P.FOG, P.VOID);
      if (st.q) qualityBadge(g, r.x + 1, r.y + r.h - 5, st.q);
    });
    L.sold.forEach((r, j) => {
      slotBox(g, r.x, r.y, r.w, this.side === 1 && j === this.cursor, game.time);
      const st = sold[j];
      if (!st) return;
      const icon = toolIcon(st.id, game.progress.tools);
      if (icon) g.drawImage(icon, r.x + 1, r.y + 1);
      if (st.n > 1) drawTextRight(g, String(st.n), r.x + r.w - 1, r.y + r.h - 6, P.FOG, P.VOID);
      if (st.q) qualityBadge(g, r.x + 1, r.y + r.h - 5, st.q);
    });
    const iy = L.y + L.h - 36;
    g.fillStyle = hex(P.PINE); g.fillRect(L.x + 4, iy - 2, L.w - 8, 1);
    const st = this.side === 0 ? game.inv.slots[this.cursor] : sold[this.cursor];
    if (st) {
      const q = st.q ?? 0;
      const unit = this.side === 1 && !bin ? (st as Sale).unit : unitPrice(game, st.id, q);
      drawText(g, `${itemName(game, st.id)}${st.n > 1 ? ` x${st.n}` : ''}`, L.x + 5, iy + 1, P.LANTERN);
      drawTextRight(g, unit ? `${unit}G EA = ${unit * st.n}G` : "WON'T SELL", L.x + L.w - 5, iy + 1, unit ? P.AMBER : P.RED);
      this.mores = [drawClipped(g, itemDesc(game, st.id), L.x + 5, iy + 9, L.w - 10, 2, 7, P.MIST, itemName(game, st.id), [P.FOREST, P.LANTERN])];
    } else {
      this.mores = [];
      drawText(g, bin ? 'PAYMENT ARRIVES AT DAWN.' : 'CALEB PAYS ON THE SPOT.', L.x + 5, iy + 1, P.MIST);
      drawText(g, bin ? 'TAKE THINGS BACK OUT ANY TIME TODAY.' : 'BUY IT BACK TODAY FOR WHAT HE PAID.', L.x + 5, iy + 9, P.MIST);
    }
    drawText(g, this.side === 0 ? (bin ? 'A / TAP TWICE: SHIP  B: CLOSE' : 'A / TAP TWICE: SELL  B: CLOSE') : (bin ? 'A / TAP TWICE: TAKE BACK' : 'A / TAP TWICE: BUY BACK'), L.x + 5, L.y + L.h - 9, P.MIST);
    drawSplitButton(g, splitButton(L), !!st && st.n > 1);
  }
}
