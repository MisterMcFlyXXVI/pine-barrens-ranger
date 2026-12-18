/**
 * The Rail Pass on screen: the depot's ticket board, the ride up (and down) the
 * Spruce Knob branch, the trip summary card, the Kaeserei's counter and the
 * regional kit tray (a strip of icons under the energy bar while you're away;
 * T or a tap opens it).
 */
import type { Game } from '../engine/game';
import type { Overlay } from './overlay';
import { panel, inRect, Rect } from './panel';
import { drawText, drawTextCentered, drawTextRight, wrapText } from '../graphics/font';
import { hex, P } from '../graphics/palette';
import { ICON } from '../graphics/sprites';
import { sfx } from '../audio/sfx';
import { ITEMS } from '../data/items';
import { SHOP_RATE } from '../data/regional';
import { foghornBlow, tideTableLine } from '../engine/tidewater';
import { signalLantern } from '../engine/ghost';
import type { StopId } from '../engine/rail';
import { Dialog } from './menus';
import { hash2 } from '../util';
import { stopOpen, fareFor, beginDeparture, alphornBlow, hasKit, satchelCount, railOpen, kitDefsNow } from '../engine/rail';

type G = CanvasRenderingContext2D;
const fill = (g: G, c: number, x: number, y: number, w: number, h: number) => { g.fillStyle = hex(c); g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

/* ------------------------------------------------------------------ */
/* The ticket board at Barney's depot                                  */
/* ------------------------------------------------------------------ */

interface Row { label: string; sub: string; open: boolean; go?: () => void }

export class TicketBoard implements Overlay {
  closed = false;
  private idx = 0;
  private rects: Rect[] = [];

  private rows(game: Game): Row[] {
    const barrens = stopOpen(game, 'barrens');
    return [
      { label: 'STOP 1: THE HIGH BARRENS', sub: barrens ? `Spruce Knob branch, 11 mi. ${fareFor(game, 'barrens')}G (Hutte incl.)` : 'Opa Walter has been asking about the line...', open: barrens, go: () => beginDeparture(game, 'barrens') },
      stopOpen(game, 'tidewater')
        ? { label: 'STOP 2: TIDEWATER', sub: `Chesapeake terminus. ${fareFor(game, 'tidewater')}G (boarding house incl.)`, open: true, go: () => beginDeparture(game, 'tidewater') }
        : { label: 'STOP 2: TIDEWATER', sub: 'Line east closed. Barney is looking into it.', open: false },
      stopOpen(game, 'ghost')
        ? { label: 'STOP 3: CINDERBANK IN THE GORGE', sub: `Old coal gorge, one transfer. ${fareFor(game, 'ghost')}G (depot cot incl.)`, open: true, go: () => beginDeparture(game, 'ghost') }
        : { label: 'STOP 3: CINDERBANK IN THE GORGE', sub: 'Gorge branch closed. Ada Redfern is waiting to hear from Barney.', open: false },
    ];
  }

  update(game: Game): void {
    const inp = game.input, rows = this.rows(game);
    if (inp.repeat('up')) { this.idx = (this.idx + rows.length - 1) % rows.length; sfx.blip(); }
    if (inp.repeat('down')) { this.idx = (this.idx + 1) % rows.length; sfx.blip(); }
    let go = inp.pressed('a');
    for (const t of inp.taps) {
      const hit = this.rects.findIndex((r) => inRect(r, t.x, t.y));
      if (hit >= 0) { if (hit === this.idx) go = true; this.idx = hit; }
      else { this.closed = true; sfx.cancel(); return; }
    }
    if (go) {
      const r = rows[this.idx];
      if (!r.open || !r.go) { sfx.error(); return; }
      this.closed = true;
      sfx.confirm();
      r.go();
      return;
    }
    if (inp.pressed('b')) { this.closed = true; sfx.cancel(); }
  }

  draw(game: Game, g: G): void {
    const w = Math.min(game.w - 8, 230), h = 118;
    const x = Math.floor((game.w - w) / 2), y = Math.floor((game.h - h) / 2) - 10;
    // A slate departure board under a shingled header.
    fill(g, P.CRAN, x - 2, y - 8, w + 4, 9); fill(g, P.RUST, x - 2, y - 8, w + 4, 2);
    drawTextCentered(g, 'C&O RY. -- PINE HOLLOW -- DEPARTURES', x + w / 2, y - 5, P.LANTERN);
    panel(g, x, y, w, h);
    fill(g, P.PINE, x + 3, y + 3, w - 6, h - 6);
    const rows = this.rows(game);
    this.rects = [];
    rows.forEach((r, i) => {
      const ry = y + 8 + i * 26, rr = { x: x + 4, y: ry - 2, w: w - 8, h: 24 };
      this.rects.push(rr);
      if (i === this.idx) fill(g, P.SHADOW, rr.x, rr.y, rr.w, rr.h);
      drawText(g, (i === this.idx ? '> ' : '  ') + r.label, x + 8, ry + 2, r.open ? P.LANTERN : P.MIST);
      drawText(g, r.sub, x + 16, ry + 11, r.open ? P.FOG : P.TWILIGHT);
      if (!r.open) drawTextRight(g, 'CLOSED', x + w - 8, ry + 2, P.RED);
    });
    drawText(g, 'TRAINS 7 AM - 5 PM.  A: BUY TICKET  B: CLOSE', x + 6, y + h - 10, P.AMBER);
  }
}

/* ------------------------------------------------------------------ */
/* The ride                                                            */
/* ------------------------------------------------------------------ */

const RIDE = 8.2;

/** A Shay engine and the cranberry-red rail car, climbing the Spruce Knob branch (or rolling back down). */
export class TrainRide implements Overlay {
  closed = false;
  private t = 0;
  private clackT = 0;
  constructor(private dir: 'up' | 'down', private stop: StopId, private walter: boolean, private done: () => void) {}

  update(game: Game, dt: number): void {
    const inp = game.input;
    this.t += dt * (inp.held('a') ? 2.5 : 1);
    this.clackT -= dt;
    if (this.t > 1.6 && this.t < RIDE - 0.8 && this.clackT <= 0) { this.clackT = 0.36; sfx.clack(); }
    if (inp.pressed('b')) this.t = RIDE;
    if (this.t >= RIDE) { this.closed = true; this.done(); }
  }

  draw(game: Game, g: G): void {
    const W = game.w, H = game.h, t = this.t, up = this.dir === 'up';
    const bar = Math.round(H * 0.12);
    const k = t / RIDE;
    // Sky: day blue into high-country cloud (up), or the reverse going home.
    const sky = up ? (k < 0.5 ? P.MIST : P.FOG) : (k < 0.5 ? P.FOG : P.MIST);
    fill(g, sky, 0, 0, W, H);
    fill(g, P.MOON, 0, bar, W, Math.round(H * 0.18));
    const drift = t * 40 * (up ? 1 : -1);
    // Eastbound to Tidewater: the hollows flatten into salt marsh, and the bay opens at the end.
    const sm = Math.max(0, Math.min(1, (k - 0.25) / 0.5));
    const coast = this.stop === 'tidewater' ? (up ? sm : 1 - sm) : 0;
    const gorge = this.stop === 'ghost' ? (up ? sm : 1 - sm) : 0;
    // Far ridges, then near ridges, then the spruce belt, parallax.
    const ridge = (amp: number, base: number, col: number, speed: number, seed: number) => {
      g.fillStyle = hex(col);
      for (let x = 0; x < W; x += 2) {
        const wx = x + drift * speed;
        const hgt = (Math.sin(wx * 0.013 + seed) * 0.55 + Math.sin(wx * 0.031 + seed * 2) * 0.3 + Math.sin(wx * 0.07 + seed * 3) * 0.15) * amp;
        g.fillRect(x, Math.round(base - hgt), 2, H);
      }
    };
    ridge(22 * (1 - coast) + 2, H * 0.48 + coast * H * 0.06, P.TWILIGHT, 0.15, 1);
    if (coast > 0.25) {
      // The bay on the horizon, and the black lines of the coal piers running out into it.
      g.globalAlpha = Math.min(1, (coast - 0.25) * 2);
      fill(g, P.MIST, 0, H * 0.5, W, H * 0.1); fill(g, P.TWILIGHT, 0, H * 0.555, W, 2);
      for (let i = 0; i < 4; i++) {
        const pxx = ((((i * 97) - t * 12 * (up ? 1 : -1)) % (W + 80)) + W + 80) % (W + 80) - 40;
        fill(g, P.SHADOW, pxx, H * 0.53, 40, 3);
        for (let q = 0; q < 40; q += 6) fill(g, P.VOID, pxx + q, H * 0.53, 1, 7);
        if (i % 2 === 0) { fill(g, P.SHADOW, pxx + 30, H * 0.47, 6, 9); fill(g, P.RUST, pxx + 31, H * 0.49, 4, 3); }
      }
      g.globalAlpha = 1;
    }
    ridge(18 * (1 - coast) + 1, H * 0.58 + coast * H * 0.04, coast > 0.5 ? P.MOSS : P.FOREST, 0.35, 4);
    if (gorge > 0.2) {
      // The gorge river, a pale band of mist moving against the track.
      g.globalAlpha = Math.min(1, (gorge - 0.2) * 1.6);
      fill(g, P.MIST, 0, H * 0.61, W, 3); fill(g, P.TWILIGHT, 0, H * 0.655, W, 2);
      g.globalAlpha = 1;
    }
    // The grade: a slope the train climbs (rises to the right going up); flat by the sea.
    const slope = 0.12 * (1 - coast);
    const railY = (x: number) => H * 0.78 - (x - W / 2) * slope;
    g.fillStyle = hex(coast > 0.5 ? P.FOREST : P.PINE);
    for (let x = 0; x < W; x += 2) g.fillRect(x, Math.round(railY(x)) + 4, 2, H);
    // Spruce flashing past behind the track.
    for (let i = 0; i < 18; i++) {
      if (hash2(i, 7, 9) < coast) continue; // the pines thin out to marsh
      const sp = 140 + hash2(i, 3, 9) * 60;
      const sx = ((((i * 53) - t * sp * (up ? 1 : -1)) % (W + 40)) + W + 40) % (W + 40) - 20;
      const s = 14 + hash2(i, 5, 9) * 14, base = railY(sx) - 2;
      g.fillStyle = hex(i % 3 ? P.SHADOW : P.PINE);
      for (let r = 0; r < s; r++) { const half = Math.floor(r * 0.3); g.fillRect(Math.round(sx - half), Math.round(base - s + r), half * 2 + 1, 1); }
    }
    // Ties and rails.
    for (let x = -((t * 120) % 8) * (up ? 1 : -1); x < W; x += 8) fill(g, P.RUST, x, railY(x) + 1, 4, 3);
    g.fillStyle = hex(P.MIST);
    for (let x = 0; x < W; x++) g.fillRect(x, Math.round(railY(x)), 1, 1);
    // The train, rocking a little: engine in front (to the right going up, to the left going down).
    const cx = W / 2 + (k < 0.15 ? (0.15 - k) * W * (up ? -1 : 1) * 3 : k > 0.88 ? (k - 0.88) * W * (up ? 1 : -1) * 4 : 0);
    const rock = Math.sin(t * 9) * 0.8;
    const drawCar = (x: number, len: number) => {
      const y = railY(x) - 15 + rock;
      fill(g, P.VOID, x - len / 2, y + 12, len, 3);
      fill(g, P.CRAN, x - len / 2, y, len, 12); fill(g, P.RED, x - len / 2, y, len, 2);
      fill(g, P.SHADOW, x - len / 2 - 1, y - 2, len + 2, 2);
      for (let wx = x - len / 2 + 4; wx < x + len / 2 - 6; wx += 8) fill(g, P.LANTERN, wx, y + 4, 5, 4);
      fill(g, P.SHADOW, x - len / 2 + 3, y + 14, 4, 3); fill(g, P.SHADOW, x + len / 2 - 7, y + 14, 4, 3);
      if (this.walter) { fill(g, P.FOG, x - len / 2 + 13, y + 5, 2, 2); fill(g, P.FOREST, x - len / 2 + 12, y + 4, 4, 1); }
    };
    const eng = up ? 1 : -1;
    drawCar(cx - eng * 18, 40);
    // The Shay: a stubby geared engine with a fat stack and a cab.
    const ex = cx + eng * 22, ey = railY(ex) - 16 + rock;
    fill(g, P.SHADOW, ex - 12, ey + 4, 24, 10); fill(g, P.PINE, ex - 12, ey + 4, 24, 2);
    fill(g, P.VOID, ex - eng * 10 - 4, ey - 2, 8, 16);
    fill(g, P.LANTERN, ex - eng * 10 - 2, ey + 1, 4, 3);
    fill(g, P.VOID, ex + eng * 6 - 2, ey - 6, 4, 10);
    for (let wx = -9; wx <= 9; wx += 6) fill(g, P.TWILIGHT, ex + wx - 2, ey + 14, 4, 3);
    // Smoke puffing back along the train.
    for (let i = 0; i < 7; i++) {
      const age = ((t * 2 + i * 0.37) % 2.6);
      const px = ex + eng * 6 - eng * age * 26, py = ey - 8 - age * 10;
      g.fillStyle = hex(i % 2 ? P.FOG : P.MOON);
      const r = 2 + age * 2;
      g.fillRect(Math.round(px - r), Math.round(py - r * 0.7), Math.round(r * 2), Math.round(r * 1.4));
    }
    // Letterbox + captions.
    fill(g, P.VOID, 0, 0, W, bar); fill(g, P.VOID, 0, H - bar, W, bar);
    const caps = this.stop === 'tidewater'
      ? (up ? ['PINE HOLLOW, C&O RY. EASTBOUND.', 'DOWN THE HOLLOWS, ALONG THE NEW RIVER', 'TIDEWATER: SALT MARSH AND COAL PIERS', 'THE CHESAPEAKE. END OF THE LINE.']
        : ['TIDEWATER', 'WEST ACROSS THE MARSHES', 'UP INTO THE HOLLOWS', 'PINE HOLLOW. HOME.'])
      : this.stop === 'ghost'
      ? (up ? ['PINE HOLLOW, C&O RY. GORGE BRANCH.', 'DOWN THROUGH THE HEMLOCKS AND THE RIVER BEND', 'PAST THE OLD COAL CAMP', 'CINDERBANK. END OF THE BRANCH.']
        : ['CINDERBANK', 'UP OUT OF THE GORGE', 'ALONG THE RIVER AND THE OLD GRADE', 'PINE HOLLOW. HOME.'])
      : up
      ? ['PINE HOLLOW, C&O RY.', 'THE SPRUCE KNOB BRANCH', 'PAST THE HIGH BALD, INTO THE RED SPRUCE', 'THE HIGH BARRENS. END OF THE LINE.']
      : ['THE HIGH BARRENS', 'DOWN THE SPRUCE KNOB BRANCH', 'PAST THE HIGH BALD', 'PINE HOLLOW. HOME.'];
    const ci = Math.min(caps.length - 1, Math.floor(k * caps.length));
    drawTextCentered(g, caps[ci], W / 2, H - bar + Math.round(bar / 2) - 3, P.LANTERN);
    if (this.walter && k > 0.3 && k < 0.7) drawTextCentered(g, 'OPA WALTER HAS HIS NOSE TO THE WINDOW THE WHOLE WAY UP.', W / 2, Math.round(bar / 2) - 3, P.FOG);
    else drawTextCentered(g, 'HOLD A: FASTER   B: SKIP', W / 2, Math.round(bar / 2) - 3, P.TWILIGHT);
    // Fade in and out.
    const a = t < 0.6 ? 1 - t / 0.6 : t > RIDE - 0.6 ? (t - (RIDE - 0.6)) / 0.6 : 0;
    if (a > 0) { g.globalAlpha = Math.min(1, a); fill(g, P.VOID, 0, 0, W, H); g.globalAlpha = 1; }
  }
}

/* ------------------------------------------------------------------ */
/* Trip summary                                                        */
/* ------------------------------------------------------------------ */

export class TripSummary implements Overlay {
  closed = false;
  private t = 0;
  constructor(private title: string, private lines: string[]) {}
  update(game: Game, dt: number): void {
    this.t += dt;
    const inp = game.input;
    if (this.t > 0.4 && (inp.pressed('a') || inp.pressed('b') || inp.taps.length)) { this.closed = true; sfx.confirm(); }
  }
  draw(game: Game, g: G): void {
    const w = Math.min(game.w - 10, 240);
    const body = this.lines.flatMap((l) => wrapText(l, w - 16));
    const h = 34 + body.length * 7 + 12;
    const x = Math.floor((game.w - w) / 2), y = Math.max(4, Math.floor((game.h - h) / 2) - 8);
    panel(g, x, y, w, h, 'paper');
    fill(g, P.CRAN, x + 3, y + 3, w - 6, 12);
    drawTextCentered(g, 'TRIP SUMMARY & REWARDS', x + w / 2, y + 6, P.LANTERN);
    drawTextCentered(g, this.title, x + w / 2, y + 19, P.CRAN);
    body.forEach((l, i) => drawText(g, l, x + 8, y + 30 + i * 7, P.SHADOW));
    // A Rail Pass stamp in the corner.
    const sx = x + w - 30, sy = y + h - 28;
    g.strokeStyle = hex(P.RED); g.lineWidth = 1; g.strokeRect(sx + 0.5, sy + 0.5, 24, 16);
    drawTextCentered(g, 'C&O', sx + 12, sy + 3, P.RED); drawTextCentered(g, 'PAID', sx + 12, sy + 10, P.RED);
    drawText(g, 'A: CONTINUE', x + 8, y + h - 9, P.RUST);
  }
}

/* ------------------------------------------------------------------ */
/* The Kaeserei counter                                                 */
/* ------------------------------------------------------------------ */

interface ShopRow { id: string; label: string; price: number; kind: 'sell' | 'buy' }

export class KaesereiMenu implements Overlay {
  protected title = 'KAESEREI & BAECKEREI';
  closed = false;
  private idx = 0;
  private rects: Rect[] = [];
  private greeted = false;

  /** What the counter sells. */
  protected buys(): ShopRow[] {
    return [
      { id: 'deco_postcard', label: 'BUY Framed Dolly Sods Postcard', price: 40, kind: 'buy' },
      { id: 'rosti_egg', label: 'BUY Roesti & Fried Egg (a plate)', price: 45, kind: 'buy' },
    ];
  }

  private rows(game: Game): ShopRow[] {
    const sat = game.rail.kit?.satchel ?? {};
    const out: ShopRow[] = Object.entries(sat).filter(([, n]) => n > 0).map(([id, n]) => ({ id, label: `SELL ${ITEMS[id]?.name ?? id} x${n}`, price: Math.floor((ITEMS[id]?.price ?? 0) * SHOP_RATE) * n, kind: 'sell' as const }));
    return [...out, ...this.buys()];
  }

  /** The first visit's welcome (a recipe); true if it opened a dialog. */
  protected greet(game: Game): boolean {
    const f = game.progress.flags;
    if (f.has('taught_kuchen')) return false;
    f.add('taught_kuchen');
    game.rail.trip?.earned.push('Spiced Blueberry Kuchen (stove recipe)');
    game.openOverlay(new Dialog([
      'The baker, flour to the elbows, slides a slab of blueberry cake across the counter on a square of paper. "First time up? Then you eat Kuchen. That is the rule."',
      '"Yeast dough, blueberries, a crumb with cinnamon and a little cardamom. Your Omi Liesl down the mountain will have the dried berries, if she has any sense." She writes it on the paper. (New stove recipe: Spiced Blueberry Kuchen. Liesl sells Dried Barrens Blueberries.)',
    ]));
    return true;
  }

  update(game: Game): void {
    if (!this.greeted) {
      this.greeted = true;
      if (this.greet(game)) return;
    }
    const inp = game.input, rows = this.rows(game);
    if (inp.repeat('up')) { this.idx = (this.idx + rows.length - 1) % rows.length; sfx.blip(); }
    if (inp.repeat('down')) { this.idx = (this.idx + 1) % rows.length; sfx.blip(); }
    let go = inp.pressed('a');
    for (const t of inp.taps) {
      const hit = this.rects.findIndex((r) => inRect(r, t.x, t.y));
      if (hit >= 0) { if (hit === this.idx) go = true; this.idx = hit; }
      else { this.closed = true; sfx.cancel(); return; }
    }
    this.idx = Math.min(this.idx, rows.length - 1);
    if (go) {
      const r = rows[this.idx];
      if (r.kind === 'sell') {
        const k = game.rail.kit;
        if (k) { delete k.satchel[r.id]; game.gold += r.price; if (game.rail.trip) game.rail.trip.sold += r.price; sfx.coin(); }
      } else if (game.gold < r.price) sfx.error();
      else if (!game.inv.canFit(r.id, 0)) { sfx.error(); game.notice('Your bag is full.'); }
      else { game.gold -= r.price; game.inv.add(r.id, 1); sfx.coin(); }
    }
    if (inp.pressed('b')) { this.closed = true; sfx.cancel(); }
  }

  draw(game: Game, g: G): void {
    const rows = this.rows(game);
    const w = Math.min(game.w - 8, 240), h = 30 + rows.length * 11 + 12;
    const x = Math.floor((game.w - w) / 2), y = Math.max(4, Math.floor((game.h - h) / 2) - 10);
    panel(g, x, y, w, h, 'paper');
    drawText(g, this.title, x + 6, y + 6, P.CRAN);
    drawTextRight(g, `${game.gold}G`, x + w - 6, y + 6, P.RUST);
    drawText(g, `SATCHEL: ${satchelCount(game)} FINDS. WE PAY FULL PRICE.`, x + 6, y + 15, P.RUST);
    this.rects = [];
    rows.forEach((r, i) => {
      const ry = y + 26 + i * 11, rr = { x: x + 3, y: ry - 2, w: w - 6, h: 11 };
      this.rects.push(rr);
      if (i === this.idx) fill(g, P.AMBER, rr.x, rr.y, rr.w, rr.h);
      const icon = ICON[r.id];
      if (icon) g.drawImage(icon, 0, 0, 16, 16, x + 5, ry - 1, 8, 8);
      drawText(g, r.label, x + 16, ry, r.kind === 'sell' ? P.SHADOW : P.CRAN);
      drawTextRight(g, `${r.kind === 'sell' ? '+' : ''}${r.price}G`, x + w - 6, ry, P.RUST);
    });
    drawText(g, 'A: SELL / BUY  B: CLOSE', x + 6, y + h - 9, P.RUST);
  }
}

/* ------------------------------------------------------------------ */
/* The kit tray                                                        */
/* ------------------------------------------------------------------ */

let trayRect: Rect | null = null;

/** The tray under the energy bar while you're away (HUD). */
export function drawKitTray(game: Game, g: G, x: number, y: number): void {
  const k = game.rail.kit;
  trayRect = null;
  if (!k) return;
  const items = kitDefsNow(game).filter((d) => k.items.includes(d.id));
  const w = items.length * 13 + 4;
  panel(g, x, y, w, 16);
  items.forEach((d, i) => { const ic = ICON[d.id]; if (ic) g.drawImage(ic, x + 2 + i * 13, y + 2, 12, 12); });
  trayRect = { x, y, w, h: 16 };
  drawText(g, 'T: KIT', x, y + 18, P.MIST, P.VOID);
  // The Mariner's Tide Table, under the tray at the bay.
  const tl = tideTableLine(game);
  if (tl) drawTextRight(g, tl, game.w - 3, y + 26, P.FOG, P.VOID);
}

export function kitTrayHit(x: number, y: number): boolean { return !!trayRect && inRect(trayRect, x, y); }

export class KitMenu implements Overlay {
  closed = false;
  private idx = 0;
  private rects: Rect[] = [];

  update(game: Game): void {
    const k = game.rail.kit;
    if (!k) { this.closed = true; return; }
    const items = kitDefsNow(game).filter((d) => k.items.includes(d.id));
    const inp = game.input;
    if (inp.repeat('up')) { this.idx = (this.idx + items.length - 1) % items.length; sfx.blip(); }
    if (inp.repeat('down')) { this.idx = (this.idx + 1) % items.length; sfx.blip(); }
    let go = inp.pressed('a');
    for (const t of inp.taps) {
      const hit = this.rects.findIndex((r) => inRect(r, t.x, t.y));
      if (hit >= 0) { if (hit === this.idx) go = true; this.idx = hit; }
      else { this.closed = true; sfx.cancel(); return; }
    }
    if (go) {
      const d = items[this.idx];
      if (d.id === 'kit_alphorn') { this.closed = true; alphornBlow(game); return; }
      if (d.id === 'kit_foghorn') { this.closed = true; foghornBlow(game); return; }
      if (d.id === 'kit_ghost_lantern') { this.closed = true; signalLantern(game); return; }
      if (d.id === 'kit_satchel' || d.id === 'kit_basket' || d.id === 'kit_ghost_satchel') {
        const sat = Object.entries(k.satchel).filter(([, n]) => n > 0);
        const name = d.id === 'kit_basket' ? 'BUSHEL BASKET' : d.id === 'kit_ghost_satchel' ? 'DEPOT CANVAS SATCHEL' : 'SPECIMEN SATCHEL';
        const empty = d.id === 'kit_basket'
          ? 'BUSHEL BASKET: empty. Oysters, crabs, fish, glasswort and sea glass go in here.'
          : d.id === 'kit_ghost_satchel'
          ? 'DEPOT CANVAS SATCHEL: empty. Ramps, serviceberries, pawpaws, black walnuts, river glass and old railroad spikes go in here.'
          : 'SPECIMEN SATCHEL: empty. Blueberries on the heath, peat in the bogs, gentian and edelweiss up high, trout and char in the brook and the pools.';
        const shop = d.id === 'kit_basket' ? 'The chandlery on the waterfront pays full price.' : d.id === 'kit_ghost_satchel' ? 'The company store across the lane at Cinderbank pays full price.' : 'The Kaeserei on the green pays full price.';
        sfx.open();
        game.openOverlay(new Dialog([sat.length ? `${name}: ${sat.map(([id, n]) => `${ITEMS[id]?.name ?? id} x${n}`).join(', ')}.` : empty, `${shop} On the train home, the conductor buys what\'s left for a little less. None of it goes home in your bag.`]));
        return;
      }
      sfx.blip();
    }
    if (inp.pressed('b') || inp.pressed('tap')) { this.closed = true; sfx.cancel(); }
  }

  draw(game: Game, g: G): void {
    const k = game.rail.kit;
    if (!k) return;
    const items = kitDefsNow(game).filter((d) => k.items.includes(d.id));
    const w = Math.min(game.w - 8, 236);
    const sel = items[Math.min(this.idx, items.length - 1)];
    const desc = sel ? wrapText(sel.desc, w - 12) : [];
    const h = 18 + items.length * 14 + desc.length * 7 + 18;
    const x = Math.floor((game.w - w) / 2), y = Math.max(4, Math.floor((game.h - h) / 2) - 10);
    panel(g, x, y, w, h, 'paper');
    const stop = game.rail.trip?.stop;
    drawText(g, `REGIONAL KIT: ${stop === 'tidewater' ? 'TIDEWATER' : stop === 'ghost' ? 'CINDERBANK IN THE GORGE' : 'THE HIGH BARRENS'}`, x + 6, y + 6, P.CRAN);
    this.rects = [];
    items.forEach((d, i) => {
      const ry = y + 17 + i * 14, rr = { x: x + 3, y: ry - 1, w: w - 6, h: 14 };
      this.rects.push(rr);
      if (i === this.idx) fill(g, P.AMBER, rr.x, rr.y, rr.w, rr.h);
      const ic = ICON[d.id];
      if (ic) g.drawImage(ic, x + 5, ry, 12, 12);
      const extra = d.id === 'kit_satchel' || d.id === 'kit_basket' || d.id === 'kit_ghost_satchel' ? ` (${satchelCount(game)})`
        : d.id === 'kit_alphorn' || d.id === 'kit_foghorn' || d.id === 'kit_ghost_lantern' ? ' -- A: USE'
        : d.id === 'kit_fasnacht_mask' ? ' -- COSTUME (STAYS HERE)' : '';
      drawText(g, d.name + extra, x + 20, ry + 3, P.SHADOW);
    });
    desc.forEach((l, i) => drawText(g, l, x + 6, y + 19 + items.length * 14 + i * 7, P.RUST));
    const foot = stop === 'tidewater' ? 'THE KIT STAYS AT THE BAY.  B: CLOSE'
      : stop === 'ghost' ? 'THE KIT STAYS IN THE GORGE.  B: CLOSE'
      : stop === 'barrens' && hasKit(game, 'kit_fasnacht_mask') ? 'FASNACHT COSTUME STAYS WITH THE KIT.  B: CLOSE'
      : hasKit(game, 'kit_cape') ? 'THE KIT STAYS ON THE MOUNTAIN.  B: CLOSE' : 'WALTER HAS A CAPE AT HIS HUT.  B: CLOSE';
    drawText(g, foot, x + 6, y + h - 9, P.RUST);
  }
}

/** The Cinderbank Company Store: buys the depot satchel at full price, sells a hot bowl of soup beans. */
export class CompanyStoreMenu extends KaesereiMenu {
  protected override title = 'CINDERBANK COMPANY STORE';
  protected override buys(): ShopRow[] {
    return [
      { id: 'soup_beans', label: 'BUY Soup Beans & Cornbread (a bowl)', price: 35, kind: 'buy' },
    ];
  }
  protected override greet(game: Game): boolean {
    const f = game.progress.flags;
    if (f.has('taught_ghostbeans')) return false;
    f.add('taught_ghostbeans');
    game.rail.trip?.earned.push('A bowl of Ada\'s soup beans');
    game.openOverlay(new Dialog([
      'The company store counter is scrubbed pale, the brass bell polished. A card in Ada\'s neat hand: "RING IF YOU NEED ME. WE BUY WHAT THE GORGE GIVES YOU: RAMPS, SERVICE BERRIES, PAWPAWS, WALNUTS, RIVER GLASS, OLD SPIKES. FULL PRICE, NO HAGGLE."',
      'A pot of soup beans is still warm on the back of the stove, with a skillet of cornbread under a cloth. A bowl and a spoon sit beside it with a scrap of paper: "FOR RAIL TRAVELERS. LEAVE 35G IN THE TIN."',
      '(The counter buys whatever is in your Depot Canvas Satchel at full price. There is a darkroom in the back room.)',
    ]));
    return true;
  }
}

/** For the Journal / NEXT STEPS: is the depot selling tickets? */
export const ticketsOn = (game: Game): boolean => railOpen(game) && stopOpen(game, 'barrens');

/** The oyster shanty & chandlery at Tidewater: buys the basket at full price, sells the lighthouse print and a hot meal. */
export class ChandleryMenu extends KaesereiMenu {
  protected override title = 'OYSTER SHANTY & CHANDLERY';
  protected override buys(): ShopRow[] {
    return [
      { id: 'deco_lighthouse_print', label: 'BUY Framed Tidewater Lighthouse Print', price: 45, kind: 'buy' },
      { id: 'corn_cakes', label: 'BUY Corn Cakes (a plate)', price: 40, kind: 'buy' },
      { id: 'tide_cheese', label: 'BUY Tidewater Cheese', price: 220, kind: 'buy' },
      { id: 'tide_butter', label: 'BUY Tidewater Butter', price: 140, kind: 'buy' },
    ];
  }
  protected override greet(game: Game): boolean {
    const f = game.progress.flags;
    if (f.has('taught_hardtack')) return false;
    f.add('taught_hardtack');
    game.rail.trip?.earned.push('Sailor\'s Hardtack & Apple Compote (stove recipe)');
    game.openOverlay(new Dialog([
      'The chandler, a broad man with a pencil behind each ear, pushes a tin across the counter: square crackers, hard as roof slate, and a jar of stewed apples. "Hardtack. Every boat on this bay has carried it since the Revolution."',
      '"Flour, water, salt, baked twice and then forgot about. You soak it in the apples, or you break a tooth. Up your mountain they\'ll have flour and apples, sure." He writes it on the back of a tide table. (New stove recipe: Sailor\'s Hardtack & Apple Compote. The Outfitter sells flour.)',
    ]));
    return true;
  }
}
