/**
 * Festival mini-games, one per seasonal gathering. Every game works with the
 * keyboard (arrows / A / B) and with touch (the on-screen pad, or tapping the
 * playfield and its big buttons directly). Each one is played once per festival
 * day (`progress.days['mg_<id>']`) and ends in a results dialog with prizes.
 *
 *   ramp     Ramp Feed (Spring 14): 60 s foraging scramble, golden ramps, poison ivy
 *   kettle   Apple Butter Stir-Off (Fall 6): 45 s stirring rhythm + kindling heat
 *   grange   Buckwheat Festival: a 6-item display judged on quality and variety
 *   derby    Buckwheat Festival: 3-cast accuracy fishing derby with Barney
 *   quiz     Folklore Festival: 5 silhouettes / tracks / calls with Clara
 *   bells    Old Christmas: repeat the bell carol, 3 rounds of 4 notes
 */
import type { Game } from '../engine/game';
import type { Overlay } from './overlay';
import { Dialog } from './menus';
import { panel, inRect, type Rect } from './panel';
import { drawText, drawTextCentered, drawTextRight, wrapText } from '../graphics/font';
import { P, hex } from '../graphics/palette';
import { sfx } from '../audio/sfx';
import { ITEMS } from '../data/items';
import { CRYPTIDS } from '../data/cryptids';
import { ICON } from '../graphics/sprites';
import { cryptidSilhouette } from '../graphics/cryptidSprites';
import { QNAME } from '../engine/skills';
import { gainXp } from '../engine/skills';

function give(game: Game, id: string, n: number, q: 0 | 1 | 2 = 0): void {
  const left = game.inv.add(id, n, q);
  if (left) game.storage.add(id, left, q);
}
function giveOnce(game: Game, id: string): boolean {
  if (game.keepsake(id)) return false;
  give(game, id, 1);
  return true;
}

/** A big labelled button (for touch), returns its rect. */
function button(g: CanvasRenderingContext2D, r: Rect, label: string, on: boolean): void {
  g.fillStyle = hex(on ? P.AMBER : P.RUST); g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle = hex(P.CRAN); g.fillRect(r.x, r.y + r.h - 1, r.w, 1);
  drawTextCentered(g, label, r.x + r.w / 2, r.y + Math.floor(r.h / 2) - 2, P.LANTERN);
}

/* ================================================================== */
/* Spring: Wild Ramp Hunt                                             */
/* ================================================================== */

type Plant = { kind: 'ramp' | 'gold' | 'ivy' | 'none'; t: number };

export class RampHunt implements Overlay {
  closed = false;
  private readonly W = 12; private readonly H = 7;
  private cells: Plant[] = [];
  private cx = 5; private cy = 3;
  private time = 60; private score = 0; private ramps = 0; private golds = 0; private itch = 0;
  private spawnT = 0;
  private grid: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private done = false;

  constructor() { for (let i = 0; i < this.W * this.H; i++) this.cells.push({ kind: 'none', t: 0 }); for (let k = 0; k < 18; k++) this.sprout(); }

  private sprout(): void {
    const empty = this.cells.map((c, i) => [c, i] as const).filter(([c]) => c.kind === 'none');
    if (!empty.length) return;
    const [c] = empty[Math.floor(Math.random() * empty.length)];
    const r = Math.random();
    c.kind = r < 0.08 ? 'gold' : r < 0.36 ? 'ivy' : 'ramp';
    c.t = 6 + Math.random() * 8;
  }

  private dig(game: Game, i: number): void {
    const c = this.cells[i];
    if (c.kind === 'none') { sfx.bump(); return; }
    if (c.kind === 'ivy') { this.itch = 1.5; this.score = Math.max(0, this.score - 2); sfx.error(); game.shake(0.2); }
    else if (c.kind === 'gold') { this.golds++; this.score += 5; sfx.fanfare(); }
    else { this.ramps++; this.score += 1; sfx.harvest(); }
    c.kind = 'none';
  }

  update(game: Game, dt: number): void {
    const inp = game.input;
    if (this.done) return;
    this.time -= dt; this.spawnT -= dt; this.itch = Math.max(0, this.itch - dt);
    for (const c of this.cells) if (c.kind !== 'none') { c.t -= dt; if (c.t <= 0) c.kind = 'none'; }
    if (this.spawnT <= 0) { this.spawnT = 0.45; this.sprout(); }
    if (this.time <= 0) { this.finish(game); return; }
    if (this.itch > 0) return; // scratching
    if (inp.repeat('left')) this.cx = Math.max(0, this.cx - 1);
    if (inp.repeat('right')) this.cx = Math.min(this.W - 1, this.cx + 1);
    if (inp.repeat('up')) this.cy = Math.max(0, this.cy - 1);
    if (inp.repeat('down')) this.cy = Math.min(this.H - 1, this.cy + 1);
    if (inp.pressed('a')) this.dig(game, this.cy * this.W + this.cx);
    const G = this.grid, s = G.w / this.W;
    for (const t of inp.taps) if (inRect(G, t.x, t.y)) {
      this.cx = Math.floor((t.x - G.x) / s); this.cy = Math.floor((t.y - G.y) / s);
      this.dig(game, this.cy * this.W + this.cx);
    }
  }

  private finish(game: Game): void {
    this.done = true; this.closed = true;
    const ramps = Math.max(1, Math.floor(this.score / 2));
    give(game, 'wild_onion', ramps);
    const seeds = ['seed_corn', 'seed_clover', 'seed_catnip'][Math.floor(Math.random() * 3)];
    give(game, seeds, 2 + Math.floor(this.score / 10));
    const trophy = this.score >= 25 && giveOnce(game, 'golden_trowel');
    gainXp(game, 'fieldcraft', 10 + this.score);
    game.openOverlay(new Dialog([
      `RUTH: "Time! Let's see your basket." ${this.ramps} ramps and ${this.golds} golden-leaf ramp${this.golds === 1 ? '' : 's'}. Score: ${this.score}.`,
      this.score >= 25 ? 'RUTH: "Lord, that\'s a basket. You\'ve done this before." The whole park claps.' : this.score >= 12 ? 'RUTH: "Respectable! You\'ll do better next spring."' : 'RUTH: "Well, you found the poison ivy, anyhow. Calamine\'s by the pie table."',
      `(You keep ${ramps} Ramps and ${2 + Math.floor(this.score / 10)} ${ITEMS[seeds].name}.${trophy ? ' And the GOLDEN RAMP TROWEL: ramps you forage come up two at a time.' : ''})`,
    ]));
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const s = Math.min(16, Math.floor((game.w - 20) / this.W), Math.floor((game.h - 60) / this.H));
    const w = s * this.W + 12, h = s * this.H + 34;
    const x = Math.floor((game.w - w) / 2), y = Math.max(2, Math.floor((game.h - h) / 2) - 10);
    panel(g, x, y, w, h);
    drawText(g, 'WILD RAMP HUNT', x + 6, y + 5, P.LANTERN);
    drawTextRight(g, `${Math.max(0, Math.ceil(this.time))}s  SCORE ${this.score}`, x + w - 6, y + 5, P.FERN);
    this.grid = { x: x + 6, y: y + 16, w: s * this.W, h: s * this.H };
    for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) {
      const c = this.cells[j * this.W + i], px = this.grid.x + i * s, py = this.grid.y + j * s;
      g.fillStyle = hex((i + j) % 2 ? P.FOREST : P.PINE); g.fillRect(px, py, s, s);
      const mx = px + s / 2, my = py + s / 2;
      if (c.kind === 'ramp' || c.kind === 'gold') {
        const leaf = c.kind === 'gold' ? P.LANTERN : P.FERN;
        g.fillStyle = hex(leaf); g.fillRect(mx - 3, my - 4, 2, 6); g.fillRect(mx + 1, my - 5, 2, 7);
        g.fillStyle = hex(c.kind === 'gold' ? P.AMBER : P.CRAN); g.fillRect(mx - 2, my + 2, 4, 2);
        if (c.kind === 'gold' && Math.floor(game.time * 6) % 2) { g.fillStyle = hex(P.FOG); g.fillRect(mx + 3, my - 6, 1, 1); }
      } else if (c.kind === 'ivy') {
        g.fillStyle = hex(P.MOSS); g.fillRect(mx - 4, my - 2, 3, 3); g.fillRect(mx + 1, my - 2, 3, 3); g.fillRect(mx - 1, my - 5, 3, 3);
        g.fillStyle = hex(P.RED); g.fillRect(mx, my - 4, 1, 1);
      }
    }
    const kx = this.grid.x + this.cx * s, ky = this.grid.y + this.cy * s;
    g.fillStyle = hex(this.itch > 0 ? P.RED : P.LANTERN);
    g.fillRect(kx, ky, s, 1); g.fillRect(kx, ky + s - 1, s, 1); g.fillRect(kx, ky, 1, s); g.fillRect(kx + s - 1, ky, 1, s);
    drawTextCentered(g, this.itch > 0 ? 'POISON IVY! SCRATCHING...' : 'GOLD LEAF = 5. AVOID LEAVES OF THREE.', x + w / 2, y + h - 14, this.itch > 0 ? P.RED : P.MIST);
    drawTextCentered(g, 'TAP A PATCH, OR ARROWS + A', x + w / 2, y + h - 7, P.TWILIGHT);
  }
}

/* ================================================================== */
/* Fall: Apple Butter Stir-Off — Kettle Rhythm                        */
/* ================================================================== */

export class KettleRhythm implements Overlay {
  closed = false;
  private time = 45; private t = 0;
  private notes: number[] = [];
  private hits = 0; private misses = 0; private heat = 0.5; private inBand = 0;
  private stirBtn: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private fireBtn: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private flash = 0;

  constructor() {
    // A swung stirring beat: notes every 0.8-1.1 s, with a few doubles.
    let at = 1.5;
    while (at < 44) { this.notes.push(at); if (Math.random() < 0.15) this.notes.push(at + 0.35); at += 0.8 + Math.random() * 0.3; }
  }

  update(game: Game, dt: number): void {
    const inp = game.input;
    this.t += dt; this.time -= dt; this.flash = Math.max(0, this.flash - dt);
    this.heat = Math.max(0, this.heat - dt * 0.085);
    if (this.heat > 0.4 && this.heat < 0.75) this.inBand += dt;
    let stir = inp.pressed('a'), fire = inp.pressed('up') || inp.pressed('b');
    for (const tp of inp.taps) { if (inRect(this.stirBtn, tp.x, tp.y)) stir = true; else if (inRect(this.fireBtn, tp.x, tp.y)) fire = true; }
    if (fire) { this.heat = Math.min(1, this.heat + 0.16); sfx.crackle(); }
    // Missed notes drift past.
    while (this.notes.length && this.notes[0] < this.t - 0.22) { this.notes.shift(); this.misses++; }
    if (stir) {
      const n = this.notes[0];
      if (n !== undefined && Math.abs(n - this.t) <= 0.22) { this.notes.shift(); this.hits++; this.flash = 0.2; sfx.plop(); }
      else { this.misses++; sfx.bump(); }
    }
    if (this.time <= 0) this.finish(game);
  }

  private finish(game: Game): void {
    this.closed = true;
    const acc = this.hits / Math.max(1, this.hits + this.misses);
    const heat = this.inBand / 45;
    const score = Math.round(acc * 60 + heat * 40);
    const q: 0 | 1 | 2 = score >= 75 ? 2 : score >= 50 ? 1 : 0;
    give(game, 'apple_butter', 3, q);
    const trophy = score >= 80 && giveOnce(game, 'copper_ladle');
    gainXp(game, 'homestead', 10 + Math.round(score / 3));
    game.openOverlay(new Dialog([
      `MABEL: "Let's have a taste." She and Ruth each dip a spoon. Stirring ${Math.round(acc * 100)}%, heat kept right ${Math.round(heat * 100)}% of the time. Score: ${score}.`,
      score >= 80 ? 'RUTH: "Not a speck scorched. Mabel, that\'s better than yours." MABEL: "...It is. Give them the ladle."' : score >= 50 ? 'MABEL: "Smooth, dark, a little catch at the bottom. I\'d serve it."' : 'RUTH: "Honey, you let it catch. It\'ll still go on a biscuit."',
      `(You take home 3 ${q ? `${QNAME[q]} ` : ''}Spiced Apple Butter.${trophy ? ' And the COPPER LADLE TROPHY: your apple butter kettle makes one more jar a batch.' : ''})`,
    ]));
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const w = Math.min(game.w - 8, 280), h = Math.min(game.h - 10, 150);
    const x = Math.floor((game.w - w) / 2), y = Math.max(2, Math.floor((game.h - h) / 2) - 10);
    panel(g, x, y, w, h);
    drawText(g, 'KETTLE RHYTHM', x + 6, y + 5, P.LANTERN);
    drawTextRight(g, `${Math.max(0, Math.ceil(this.time))}s  ${this.hits} STIRS`, x + w - 6, y + 5, P.FERN);
    // The beat lane: notes slide left to the stir line.
    const ly = y + 22, lx = x + 30;
    g.fillStyle = hex(P.SHADOW); g.fillRect(x + 8, ly, w - 16, 14);
    g.fillStyle = hex(this.flash > 0 ? P.LANTERN : P.AMBER); g.fillRect(lx, ly - 2, 2, 18);
    for (const n of this.notes) {
      const px = lx + (n - this.t) * 60;
      if (px > x + w - 10) break;
      if (px < x + 8) continue;
      g.fillStyle = hex(P.RUST); g.fillRect(Math.round(px) - 3, ly + 3, 7, 8); g.fillStyle = hex(P.LANTERN); g.fillRect(Math.round(px) - 1, ly + 5, 3, 3);
    }
    // The kettle and the fire under it.
    const kx = x + w / 2, ky = y + 70;
    g.fillStyle = hex(P.AMBER); g.beginPath(); g.ellipse(kx, ky, 34, 16, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = hex(this.heat > 0.75 ? P.SHADOW : P.RUST); g.beginPath(); g.ellipse(kx, ky - 4, 28, 9, 0, 0, Math.PI * 2); g.fill();
    const sa = this.t * 3; g.fillStyle = hex(P.LANTERN); g.fillRect(Math.round(kx + Math.cos(sa) * 18) - 1, Math.round(ky - 4 + Math.sin(sa) * 5) - 12, 2, 14);
    for (let k = 0; k < 6; k++) { const fh = 3 + this.heat * 10 * (0.6 + 0.4 * Math.sin(game.time * 9 + k)); g.fillStyle = hex(k % 2 ? P.RED : P.AMBER); g.fillRect(kx - 18 + k * 7, ky + 18 - fh, 4, fh); }
    // Heat gauge with its green band.
    const gx = x + 10, gy = y + 46, gh = 60;
    g.fillStyle = hex(P.VOID); g.fillRect(gx, gy, 8, gh);
    g.fillStyle = hex(P.FOREST); g.fillRect(gx, gy + gh * 0.25, 8, gh * 0.35);
    g.fillStyle = hex(P.RED); g.fillRect(gx, gy + gh * (1 - this.heat) - 1, 8, 3);
    drawText(g, 'HEAT', gx - 1, gy + gh + 3, P.MIST);
    this.stirBtn = { x: x + w - 96, y: y + h - 28, w: 86, h: 18 };
    this.fireBtn = { x: x + 10, y: y + h - 28, w: 86, h: 18 };
    button(g, this.fireBtn, 'KINDLING (UP)', false);
    button(g, this.stirBtn, 'STIR (A)', this.flash > 0);
    drawTextCentered(g, 'STIR ON THE BEAT. KEEP THE FIRE IN THE GREEN.', x + w / 2, y + h - 40, P.MIST);
  }
}

/* ================================================================== */
/* Buckwheat Festival: the Grange Display                              */
/* ================================================================== */

export class GrangeDisplay implements Overlay {
  closed = false;
  private sel = new Set<number>();
  private row = 0;
  private rects: Rect[] = [];
  private submit: Rect = { x: 0, y: 0, w: 0, h: 0 };

  private stacks(game: Game): number[] {
    return game.inv.slots.map((s, i) => [s, i] as const).filter(([s]) => s && ITEMS[s.id].price > 0 && !['tool', 'gear', 'keepsake', 'placeable', 'seed'].includes(ITEMS[s.id].kind)).map(([, i]) => i);
  }

  update(game: Game): void {
    const inp = game.input, list = this.stacks(game);
    const toggle = (i: number) => { if (this.sel.has(i)) this.sel.delete(i); else if (this.sel.size < 6) this.sel.add(i); sfx.blip(); };
    for (const t of inp.taps) {
      if (inRect(this.submit, t.x, t.y)) { this.judge(game); return; }
      const hit = this.rects.findIndex((r) => inRect(r, t.x, t.y));
      if (hit >= 0) { this.row = hit; toggle(list[hit]); }
    }
    if (inp.repeat('up')) this.row = Math.max(0, this.row - 1);
    if (inp.repeat('down')) this.row = Math.min(list.length, this.row + 1);
    if (inp.pressed('a')) { if (this.row >= list.length) { this.judge(game); return; } toggle(list[this.row]); }
    if (inp.pressed('b')) { this.closed = true; sfx.cancel(); game.toast('Come back before the judging closes tonight.'); delete game.progress.days.mg_grange; }
  }

  private judge(game: Game): void {
    if (this.sel.size < 1) { sfx.error(); game.toast('Pick at least one thing to show.'); return; }
    this.closed = true;
    const items = [...this.sel].map((i) => game.inv.slots[i]!).filter(Boolean);
    const quality = items.reduce((a, s) => a + (s.q ?? 0), 0) / items.length; // 0..2
    const kinds = new Set(items.map((s) => ITEMS[s.id].kind)).size;
    const variety = new Set(items.map((s) => s.id)).size;
    const value = items.reduce((a, s) => a + ITEMS[s.id].price, 0) / items.length;
    const score = Math.round(quality * 18 + kinds * 6 + variety * 4 + Math.min(20, value / 8) + (items.length === 6 ? 6 : 0));
    const place = score >= 70 ? 1 : score >= 50 ? 2 : score >= 32 ? 3 : 0;
    const gold = [100, 600, 300, 150][place];
    game.gold += gold;
    const ribbon = place === 1 && giveOnce(game, 'grange_ribbon');
    gainXp(game, 'homestead', 15 + score / 4);
    game.openOverlay(new Dialog([
      `The judges walk your table: ${items.map((s) => `${s.q ? `${QNAME[s.q]} ` : ''}${ITEMS[s.id].name}`).join(', ')}.`,
      `AGNES: "${variety >= 5 ? 'A real cross-section of the valley. I want to photograph it.' : 'Neat, but a little samey.'}" GIDEON: "${quality >= 1.2 ? 'That\'s quality. You can see it from the door.' : 'Plain, honest goods.'}" MABEL: "${value >= 100 ? 'I\'d pay good money for half this table.' : 'Homely. I like homely.'}"`,
      `SCORE ${score}. ${place ? `${['', 'FIRST', 'SECOND', 'THIRD'][place]} PLACE.` : 'Honorable mention.'} (+${gold}g${ribbon ? ', and the BLUE RIBBON' : ''}. Your display goes home with you.)`,
    ]));
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const list = this.stacks(game);
    const w = Math.min(game.w - 8, 240), rows = Math.min(list.length, Math.floor((game.h - 70) / 10)), h = 40 + rows * 10 + 16;
    const x = Math.floor((game.w - w) / 2), y = Math.max(2, Math.floor((game.h - h) / 2) - 10);
    panel(g, x, y, w, h);
    drawText(g, 'GRANGE DISPLAY: PICK UP TO 6', x + 6, y + 5, P.LANTERN);
    drawTextRight(g, `${this.sel.size}/6`, x + w - 6, y + 5, P.FERN);
    const top = Math.max(0, Math.min(this.row - rows + 1, list.length - rows));
    this.rects = list.map(() => ({ x: 0, y: -99, w: 0, h: 0 }));
    for (let k = 0; k < rows; k++) {
      const li = top + k, i = list[li], s = game.inv.slots[i]!, ry = y + 17 + k * 10;
      const r: Rect = { x: x + 4, y: ry - 1, w: w - 8, h: 10 }; this.rects[li] = r;
      if (li === this.row) { g.fillStyle = hex(P.SHADOW); g.fillRect(r.x, r.y, r.w, r.h); }
      if (ICON[s.id]) g.drawImage(ICON[s.id], x + 6, ry - 1, 8, 8);
      drawText(g, `${s.q ? `${QNAME[s.q].toUpperCase()} ` : ''}${ITEMS[s.id].name}`, x + 17, ry, this.sel.has(i) ? P.LANTERN : P.MIST);
      if (this.sel.has(i)) drawTextRight(g, 'SHOWING', x + w - 8, ry, P.FERN);
    }
    this.submit = { x: x + 6, y: y + h - 15, w: w - 12, h: 11 };
    button(g, this.submit, this.row >= list.length ? '> SUBMIT FOR JUDGING' : 'SUBMIT FOR JUDGING', this.row >= list.length);
  }
}

/* ================================================================== */
/* Buckwheat Festival: the Fishing Derby                               */
/* ================================================================== */

export class FishingDerby implements Overlay {
  closed = false;
  private cast = 0; private t = 0; private target = 0.5;
  private scores: number[] = [];
  private msg = 'Barney marks a buoy. Stop the meter on the line!';
  private waitT = 0;

  constructor() { this.target = 0.25 + Math.random() * 0.6; }

  update(game: Game, dt: number): void {
    this.t += dt;
    if (this.waitT > 0) { this.waitT -= dt; if (this.waitT <= 0) { if (this.cast >= 3) this.finish(game); else { this.target = 0.2 + Math.random() * 0.7; this.t = 0; } } return; }
    if (game.input.pressed('a') || game.input.taps.length) {
      const pos = this.power();
      const pts = Math.max(0, Math.round(100 - Math.abs(pos - this.target) * 320));
      this.scores.push(pts); this.cast++;
      sfx.swing(); sfx.plop();
      this.msg = pts >= 90 ? `Right on the buoy! ${pts} points.` : pts >= 60 ? `Close. ${pts} points.` : `Wide of the mark. ${pts} points.`;
      this.waitT = 1.2;
    }
  }

  private power(): number { const k = (this.t * (0.9 + this.cast * 0.25)) % 2; return k > 1 ? 2 - k : k; }

  private finish(game: Game): void {
    this.closed = true;
    const total = this.scores.reduce((a, b) => a + b, 0);
    const field: Array<[string, number]> = [['Toby', 170], ['Gideon', 205], ['Barney', 245]];
    const place = 1 + field.filter(([, s]) => s > total).length;
    const gold = [0, 400, 200, 100, 40][place];
    game.gold += gold;
    if (place === 1) giveOnce(game, 'derby_ribbon');
    give(game, 'smoked_fish', place === 1 ? 3 : 1);
    gainXp(game, 'fishing', 20 + total / 10);
    game.openOverlay(new Dialog([
      `Casts: ${this.scores.join(', ')}. Total ${total}. ${field.map(([n, s]) => `${n} ${s}`).join(', ')}.`,
      place === 1 ? 'BARNEY: "Well, I\'ll be. Thirty-seven years I held that title. Here. Take the ribbon before I change my mind."' : place === 2 ? 'BARNEY: "Second! Only an old man with nothing else to do beat you."' : 'BARNEY: "Wind was against you. That\'s what I always say, anyhow."',
      `(${['', '1st', '2nd', '3rd', '4th'][place]} place: +${gold}g${place === 1 ? ', the DERBY RIBBON' : ''} and smoked fish from the fry.)`,
    ]));
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const w = Math.min(game.w - 8, 260), h = 96;
    const x = Math.floor((game.w - w) / 2), y = Math.max(2, Math.floor((game.h - h) / 2) - 10);
    panel(g, x, y, w, h);
    drawText(g, `FISHING DERBY  CAST ${Math.min(3, this.cast + 1)}/3`, x + 6, y + 5, P.LANTERN);
    drawTextRight(g, `TOTAL ${this.scores.reduce((a, b) => a + b, 0)}`, x + w - 6, y + 5, P.FERN);
    const bx = x + 10, by = y + 30, bw = w - 20;
    g.fillStyle = hex(P.TWILIGHT); g.fillRect(bx, by, bw, 12);
    g.fillStyle = hex(P.RED); g.fillRect(Math.round(bx + this.target * bw) - 1, by - 4, 3, 20);
    g.fillStyle = hex(P.FOG); g.fillRect(Math.round(bx + this.target * bw) - 3, by - 7, 7, 3);
    g.fillStyle = hex(P.LANTERN); g.fillRect(Math.round(bx + this.power() * bw) - 1, by + 1, 2, 10);
    for (let k = 0; k < this.scores.length; k++) drawText(g, `${this.scores[k]}`, bx + k * 30, by + 18, P.MIST);
    const lines = wrapText(this.msg, w - 12);
    lines.forEach((l, k) => drawText(g, l, x + 6, y + 64 + k * 7, P.FOG));
    drawTextCentered(g, 'A OR TAP: CAST', x + w / 2, y + h - 10, P.MIST);
  }
}

/* ================================================================== */
/* Folklore Festival: Track & Call Quiz                                */
/* ================================================================== */

type Q = { kind: 'silhouette' | 'track' | 'call'; answer: string; options: string[] };

const TRACKS: Record<string, string> = {
  jackalope: 'Small hopping prints, two big and two small, and a scrape where antlers caught the brush.',
  nightcrawler: 'Two prints a full yard apart, perfectly round, and nothing between them.',
  sheepsquatch: 'Huge cloven prints, a hank of white fleece on a branch, and the smell of a struck match.',
  wampus_cat: 'Cat prints, but six of them in every stride.',
  snarly_yow: 'Hound prints that stop dead in the middle of a field.',
  mothman: 'No prints at all. A grey feather as long as your forearm.',
  hoop_snake: 'A single groove that runs downhill in a perfect line, as if something rolled.',
  skunk_ape: 'Barefoot human-shaped prints, too wide, and a smell that hangs for an hour.',
  bessie: 'A long trough in the canal mud and fish scales on the bank.',
  pukwudgie: 'Tiny barefoot prints, and porcupine quills arranged in a neat circle.',
};

export class TrackQuiz implements Overlay {
  closed = false;
  private qs: Q[] = [];
  private i = 0; private pick = 0; private right = 0;
  private rects: Rect[] = [];
  private result = ''; private resultT = 0;

  constructor(game: Game) {
    const seen = CRYPTIDS.filter((c) => game.dex[c.id]?.seen);
    const pool = (seen.length >= 6 ? seen : CRYPTIDS).map((c) => c.id);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    for (let k = 0; k < 5; k++) {
      const kind: Q['kind'] = k % 3 === 0 ? 'silhouette' : k % 3 === 1 && Object.keys(TRACKS).length ? 'track' : 'call';
      let answer = shuffled[k % shuffled.length];
      if (kind === 'track') { const t = Object.keys(TRACKS).filter((id) => !this.qs.some((q) => q.answer === id)); answer = t[Math.floor(Math.random() * t.length)]; }
      const wrong = CRYPTIDS.map((c) => c.id).filter((id) => id !== answer).sort(() => Math.random() - 0.5).slice(0, 3);
      this.qs.push({ kind, answer, options: [answer, ...wrong].sort(() => Math.random() - 0.5) });
    }
  }

  private name(id: string): string { return CRYPTIDS.find((c) => c.id === id)!.name; }

  update(game: Game, dt: number): void {
    const inp = game.input;
    if (this.resultT > 0) { this.resultT -= dt; if (this.resultT <= 0) { this.i++; this.pick = 0; this.result = ''; if (this.i >= 5) this.finish(game); else this.cue(); } return; }
    if (this.i === 0 && this.pick === 0 && !this.cued) this.cue();
    let choose = -1;
    for (const t of inp.taps) { const hit = this.rects.findIndex((r) => inRect(r, t.x, t.y)); if (hit >= 0) choose = hit; }
    if (inp.repeat('up')) { this.pick = (this.pick + 3) % 4; sfx.blip(); }
    if (inp.repeat('down')) { this.pick = (this.pick + 1) % 4; sfx.blip(); }
    if (inp.pressed('a')) choose = this.pick;
    if (inp.pressed('b') && this.qs[this.i].kind === 'call') this.cue();
    if (choose >= 0) {
      const q = this.qs[this.i], ok = q.options[choose] === q.answer;
      if (ok) { this.right++; sfx.trustChime(); } else sfx.error();
      this.result = ok ? 'CLARA: "Yes! Exactly."' : `CLARA: "Close! That was the ${this.name(q.answer)}."`;
      this.resultT = 1.6;
    }
  }

  private cued = false;
  /** Play the call (or just a page rustle) for the question. */
  private cue(): void {
    this.cued = true;
    const q = this.qs[this.i];
    if (q.kind === 'call') { const c = CRYPTIDS.find((x) => x.id === q.answer)!; sfx.creature(c.temperament); }
    else sfx.blip();
  }

  private finish(game: Game): void {
    this.closed = true;
    const lures = this.right >= 5 ? 2 : this.right >= 3 ? 1 : 0;
    if (lures) give(game, 'rare_lure', lures);
    else give(game, 'hot_cider', 1);
    gainXp(game, 'folklore', 10 + this.right * 6);
    game.openOverlay(new Dialog([
      `CLARA: "${this.right} out of 5! ${this.right === 5 ? 'Perfect. I\'m putting you on the air next week.' : this.right >= 3 ? 'You know your woods.' : 'You\'ll get them next year. Everybody misses the Snarly Yow.'}"`,
      lures ? `(You win ${lures} Rare Variant Lure${lures > 1 ? 's' : ''}: uncork one from your hotbar and rare variants are three times as likely until morning.)` : '(A cup of hot cider for trying.)',
    ]));
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const w = Math.min(game.w - 8, 260), h = Math.min(game.h - 10, 150);
    const x = Math.floor((game.w - w) / 2), y = Math.max(2, Math.floor((game.h - h) / 2) - 10);
    panel(g, x, y, w, h);
    const q = this.qs[Math.min(this.i, 4)];
    drawText(g, `TRACK & CALL QUIZ  ${Math.min(5, this.i + 1)}/5`, x + 6, y + 5, P.LANTERN);
    drawTextRight(g, `${this.right} RIGHT`, x + w - 6, y + 5, P.FERN);
    const prompt = q.kind === 'silhouette' ? 'WHOSE SHAPE IS THIS?' : q.kind === 'track' ? 'WHAT LEFT THESE SIGNS?' : 'WHAT MAKES THIS CALL? (B: HEAR IT AGAIN)';
    drawText(g, prompt, x + 6, y + 15, P.MIST);
    if (q.kind === 'silhouette') { g.fillStyle = hex(P.FOG); g.fillRect(x + w - 68, y + 22, 56, 56); g.fillStyle = hex(P.MIST); g.fillRect(x + w - 68, y + 74, 56, 4); }
    if (q.kind === 'silhouette') g.drawImage(cryptidSilhouette(q.answer, P.VOID, false), x + w - 64, y + 26, 48, 48);
    else if (q.kind === 'track') wrapText(TRACKS[q.answer], w - 80).forEach((l, k) => drawText(g, l, x + 6, y + 26 + k * 7, P.FOG));
    else { for (let k = 0; k < 5; k++) { const hh = 4 + Math.abs(Math.sin(game.time * 6 + k)) * 12; g.fillStyle = hex(P.FERN); g.fillRect(x + w - 60 + k * 8, y + 50 - hh / 2, 4, hh); } }
    this.rects = q.options.map((o, k) => {
      const r: Rect = { x: x + 6, y: y + 78 + k * 15, w: w - 80, h: 13 };
      button(g, r, this.name(o).toUpperCase(), k === this.pick);
      return r;
    });
    if (this.result) drawText(g, this.result, x + 6, y + h - 10, P.LANTERN);
  }
}

/* ================================================================== */
/* Old Christmas: Chapel Bell Carols                                   */
/* ================================================================== */

const BELL_KEYS = ['up', 'left', 'right', 'down'] as const;

export class BellCarols implements Overlay {
  closed = false;
  private round = 0; private seq: number[] = []; private input: number[] = [];
  private phase: 'show' | 'play' | 'between' = 'show';
  private t = 0; private lit = -1; private correct = 0; private total = 0;
  private bells: Rect[] = [];

  constructor() { this.newRound(); }

  private newRound(): void {
    // Round 3 is the opening of a hymn the town knows; the first two are the reverend's own changes.
    this.seq = this.round === 2 ? [0, 2, 3, 2] : Array.from({ length: 4 }, () => Math.floor(Math.random() * 4));
    this.input = []; this.phase = 'show'; this.t = -0.6;
  }

  update(game: Game, dt: number): void {
    this.t += dt;
    if (this.phase === 'show') {
      const k = Math.floor(this.t / 0.7);
      const nowLit = this.t >= 0 && k < 4 && (this.t % 0.7) < 0.45 ? this.seq[k] : -1;
      if (nowLit !== this.lit && nowLit >= 0) sfx.bellNote(nowLit);
      this.lit = nowLit;
      if (k >= 4) { this.phase = 'play'; this.lit = -1; }
      return;
    }
    if (this.phase === 'between') { if (this.t > 1.1) { this.round++; if (this.round >= 3) this.finish(game); else this.newRound(); } return; }
    let hit = -1;
    BELL_KEYS.forEach((k, i) => { if (game.input.pressed(k)) hit = i; });
    for (const tp of game.input.taps) { const b = this.bells.findIndex((r) => inRect(r, tp.x, tp.y)); if (b >= 0) hit = b; }
    if (hit < 0) return;
    sfx.bellNote(hit); this.lit = hit; this.t = 0;
    const want = this.seq[this.input.length];
    this.input.push(hit); this.total++;
    if (hit === want) this.correct++;
    if (this.input.length >= 4) { this.phase = 'between'; this.t = 0; }
  }

  private finish(game: Game): void {
    this.closed = true;
    const perfect = this.correct === 12;
    give(game, 'hot_cider', perfect ? 3 : 2);
    game.progress.buffs.calm = game.clock.day;
    const bell = perfect && giveOnce(game, 'pewter_bell');
    gainXp(game, 'folklore', 10 + this.correct * 2);
    game.openOverlay(new Dialog([
      `REVEREND GARRETT: "${perfect ? 'Every note. The whole hollow heard that, and I expect the hills did too.' : this.correct >= 8 ? 'A fine carol. One or two of those bells were enthusiastic.' : 'Joyful noise. The Lord counts the joy, not the notes.'}" (${this.correct}/12 notes)`,
      `(Hot cider all round, and the calm of the evening stays with you: cryptids are easier to approach today.${bell ? ' And the PEWTER HAND BELL: ring the chapel bell rope and that calm comes with it.' : ''})`,
    ]));
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const w = Math.min(game.w - 8, 240), h = 128;
    const x = Math.floor((game.w - w) / 2), y = Math.max(2, Math.floor((game.h - h) / 2) - 10);
    panel(g, x, y, w, h);
    drawText(g, `CHAPEL BELL CAROL  ROUND ${Math.min(3, this.round + 1)}/3`, x + 6, y + 5, P.LANTERN);
    drawTextRight(g, `${this.correct}/12`, x + w - 6, y + 5, P.FERN);
    const names = ['UP', 'LEFT', 'RIGHT', 'DOWN'], colors = [P.LANTERN, P.AMBER, P.MIST, P.RUST];
    const cx = x + w / 2, cy = y + 64;
    const pos: Array<[number, number]> = [[0, -32], [-46, 0], [46, 0], [0, 32]];
    this.bells = pos.map(([dx, dy], i) => {
      const r: Rect = { x: Math.round(cx + dx - 18), y: Math.round(cy + dy - 13), w: 36, h: 26 };
      const on = this.lit === i;
      g.fillStyle = hex(on ? P.FOG : P.SHADOW); g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle = hex(colors[i]);
      g.beginPath(); g.moveTo(r.x + 10, r.y + 20); g.quadraticCurveTo(r.x + 18, r.y - 2, r.x + 26, r.y + 20); g.fill();
      g.fillRect(r.x + 16, r.y + 20, 4, 3);
      drawTextCentered(g, names[i], r.x + r.w / 2, r.y + r.h + 1, P.MIST);
      return r;
    });
    drawTextCentered(g, this.phase === 'show' ? 'LISTEN...' : this.phase === 'play' ? `YOUR TURN: ${this.input.length}/4` : 'GOOD.', x + w / 2, y + h - 10, P.FOG);
  }
}

/** A short "rules" page before each game starts. */
export function startGame(game: Game, intro: string[], make: () => Overlay): void {
  game.openOverlay(new Dialog(intro, [
    { label: 'Ready!', fn: () => { sfx.open(); game.openOverlay(make()); } },
    { label: 'Not yet', fn: () => undefined },
  ]));
}
