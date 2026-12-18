/**
 * Fishing and hunting mini-games. Both are a GBC-style timing bar:
 * press A (or tap) while the marker is inside the sweet spot.
 */
import { satchelTake } from '../engine/rail';
import { oldWorksCatch } from '../engine/mine';
import { wishToday } from '../engine/secrets';
import { conduct } from '../engine/story';
import { safeMap } from '../engine/risk';
import { prof, skillLevel, rollQuality, gainXp, QNAME } from '../engine/skills';
import type { Game } from '../engine/game';
import type { Overlay } from './overlay';
import type { Deer } from '../engine/wildlife';
import { drawText, drawTextCentered, wrapText } from '../graphics/font';
import { hex, P } from '../graphics/palette';
import { ICON, MISC } from '../graphics/sprites';
import { deerKey } from '../graphics/outdoorSprites';
import { sfx } from '../audio/sfx';
import { ITEMS } from '../data/items';
import { panel } from './panel';
import { castCtx, pickFish, waterAt, Water, WeaponDef } from '../engine/outdoors';
import { SIZE_RANK, type FishInfo, type FishSize } from '../data/fish';
import { DIR_VEC } from '../util';

/** Bouncing marker on a 0..1 bar. */
function bounce(t: number, speed: number): number {
  const u = (t * speed) % 2;
  return u < 1 ? u : 2 - u;
}

function drawBar(g: CanvasRenderingContext2D, x: number, y: number, w: number, center: number, zone: number, marker: number, zoneColor: number): void {
  g.fillStyle = hex(P.VOID); g.fillRect(x - 1, y - 1, w + 2, 9);
  g.fillStyle = hex(P.SHADOW); g.fillRect(x, y, w, 7);
  g.fillStyle = hex(zoneColor); g.fillRect(Math.round(x + (center - zone / 2) * w), y, Math.max(2, Math.round(zone * w)), 7);
  const mx = Math.round(x + marker * (w - 2));
  g.fillStyle = hex(P.LANTERN); g.fillRect(mx, y - 2, 2, 11);
}

/* ------------------------------------------------------------------ */
/* Fishing                                                             */
/* ------------------------------------------------------------------ */

/** A fish you can see in the water before you cast. */
interface Shadow {
  x: number; y: number;
  hx: number; hy: number;
  fish: FishInfo;
  phase: number;
  state: 'idle' | 'come' | 'nibble' | 'gone';
}

const SHADOW_R: Record<FishSize, [number, number]> = { small: [3, 1.5], medium: [5, 2], large: [7, 2.6], lunker: [10, 3.6] };
const SIZE_NAME: Record<FishSize, string> = { small: 'small', medium: 'medium', large: 'big', lunker: 'LUNKER' };

/** What turns up on the line now and then, by water. */
function treasureTable(water: Water): [string, number][] {
  if (water === 'bay') return [['sea_glass', 35], ['coins', 30], ['antique_tackle', 20], ['cranberry_spinner', 15]];
  if (water === 'cave') return [['coal_geode', 35], ['coins', 30], ['antique_tackle', 35]];
  return [['river_geode', 30], ['coins', 25], ['cranberry_spinner', 25], ['antique_tackle', 20]];
}

export class FishingGame implements Overlay {
  closed = false;
  private phase: 'aim' | 'fly' | 'wait' | 'nibble' | 'bite' | 'reel' | 'done' = 'aim';
  private t = 0;
  private msg = '';
  private doneT = 0;
  private readonly dir: readonly [number, number];
  private readonly px: number;
  private readonly py: number;
  private readonly maxDist: number;
  private charge = 0;
  private charging = false;
  private dist = 1;
  /** Where the bobber is (tile), once cast. */
  private bob: [number, number] = [0, 0];
  private shadows: Shadow[] = [];
  private frenzy: { x: number; y: number } | null = null;
  private hooked: Shadow | null = null;
  private waitFor = 3;
  private nibbles = 0;
  private nibT = 0;
  private dipT = 0;
  private splashT = 0;
  private ripples: { x: number; y: number; t: number }[] = [];
  /** Lure used on this cast (Master Angler rod). */
  private lure: string | null = null;
  private readonly lv: number;
  private readonly rod: number;
  // ---- the reel ----
  private fishPos = 0.5;
  private fishTarget = 0.5;
  private fishV = 0;
  private retarget = 0;
  private barPos = 0.4;
  private barV = 0;
  private barW = 0.3;
  private catchP = 0.3;
  private perfect = true;
  private ratchet = 0;
  private treasure: { at: number; pos: number; got: number; done: boolean; until: number } | null = null;
  private result: { id: string; len: number; q: number; perfect: boolean; record: boolean } | null = null;
  private banner = 0;

  constructor(game: Game, private readonly water: Water, bx: number, by: number) {
    const p = game.player;
    this.px = p.tx; this.py = p.ty;
    this.dir = DIR_VEC[p.dir];
    this.rod = game.progress.tools.rod ?? 0;
    this.lv = skillLevel(game, 'fishing');
    this.maxDist = 3 + this.rod + (this.lv >= 5 ? 1 : 0);
    // A bubble frenzy now and then: bites twice as fast, better fish.
    const water0 = this.waterTiles(game);
    if (water0.length && Math.random() < 0.12 + (this.lv >= 5 ? 0.04 : 0) + (game.weatherNow() === 'RAIN' ? 0.05 : 0)) {
      const far = water0.filter(([x, y]) => this.tiles(x, y) >= 2);
      const [fx, fy] = (far.length ? far : water0)[Math.floor(Math.random() * (far.length || water0.length))];
      this.frenzy = { x: fx, y: fy };
    }
    // The fish you can see: a few shadows on the water ahead, plus a knot of them in a frenzy.
    const n = Math.min(water0.length, 2 + Math.floor(Math.random() * 3));
    const picks = [...water0].sort(() => Math.random() - 0.5).slice(0, n);
    if (!picks.length) picks.push([bx, by]);
    for (const [x, y] of picks) this.addShadow(game, x, y);
    if (this.frenzy) for (let k = 0; k < 2; k++) this.addShadow(game, this.frenzy.x + (Math.random() - 0.5) * 1.5, this.frenzy.y + (Math.random() - 0.5) * 1.5);
    this.msg = this.frenzy ? 'Bubbles! A frenzy out there. HOLD A to wind up, let go to cast.' : 'HOLD A to wind up a cast, let go to throw. Longer casts reach the bigger shadows.';
  }

  /** Tiles from the player along the cast (the line runs straight out). */
  private tiles(x: number, y: number): number { return Math.max(Math.abs(x - this.px), Math.abs(y - this.py)); }

  /** Fishable tiles of this water in a fan ahead. */
  private waterTiles(game: Game): [number, number][] {
    const out: [number, number][] = [];
    const [dx, dy] = this.dir;
    for (let d = 1; d <= this.maxDist + 1; d++) for (let s = -2; s <= 2; s++) {
      const x = this.px + dx * d + (dx ? 0 : s), y = this.py + dy * d + (dy ? 0 : s);
      if (waterAt(game.cur, x, y) === this.water) out.push([x, y]);
    }
    return out;
  }

  private pick(game: Game, x: number, y: number): FishInfo {
    const tx = Math.round(x), ty = Math.round(y);
    const near = !!this.frenzy && Math.hypot(tx - this.frenzy.x, ty - this.frenzy.y) < 2.5;
    const c = castCtx(game, tx, ty, this.tiles(tx, ty), near);
    const rare = wishToday(game, 'fish') ? 1.25 : 1;
    let f = pickFish(this.water, c, rare);
    // Master Angler: a lure on the clip brings the better of two.
    if (this.lure) { const f2 = pickFish(this.water, c, rare); if (f2.diff > f.diff) f = f2; }
    return f;
  }

  private addShadow(game: Game, x: number, y: number): Shadow {
    const s: Shadow = { x, y, hx: x, hy: y, fish: this.pick(game, x, y), phase: Math.random() * 6, state: 'idle' };
    this.shadows.push(s);
    return s;
  }

  private end(msg: string): void { this.phase = 'done'; this.msg = msg; this.doneT = 0; }

  private landCast(game: Game): void {
    const [dx, dy] = this.dir;
    // The bobber lands at the wound-up distance, or the last water short of it.
    let at: [number, number] | null = null;
    for (let d = this.dist; d >= 1; d--) {
      const x = this.px + dx * d, y = this.py + dy * d;
      if (waterAt(game.cur, x, y)) { at = [x, y]; this.dist = d; break; }
    }
    if (!at) { sfx.error(); this.phase = 'aim'; this.msg = 'The bobber lands on the bank. Try again.'; return; }
    this.bob = at;
    this.phase = 'fly'; this.t = 0;
    this.rod >= 3 && (this.lure = ['cranberry_spinner', 'swamp_moss'].find((id) => game.inv.count(id) > 0) ?? null);
    if (this.lure) game.inv.remove(this.lure, 1);
    sfx.swing();
  }

  private startWait(game: Game): void {
    this.phase = 'wait'; this.t = 0; this.hooked = null;
    const fr = this.frenzy && Math.hypot(this.bob[0] - this.frenzy.x, this.bob[1] - this.frenzy.y) < 2.5;
    // Barney's fishing secrets (4 hearts): bites come twice as fast. Fishing levels 2 and 6 speed them too.
    this.waitFor = (2 + Math.random() * 3) * (game.progress.flags.has('barney_fishing') ? 0.5 : 1) * (this.lv >= 6 ? 0.7 : this.lv >= 2 ? 0.85 : 1)
      * [1, 0.85, 0.7, 0.6][this.rod] * (this.lure ? 0.5 : 1) * (wishToday(game, 'fish') ? 0.85 : 1) * (fr ? 0.5 : 1);
    this.msg = this.lure ? `A ${ITEMS[this.lure].name.toLowerCase()} on the clip. Waiting...` : `Waiting... (${WATER_NAME[this.water]})`;
    // A shadow close by notices the bobber; a big one notices from further off.
    let best: Shadow | null = null, bd = 99;
    for (const s of this.shadows) {
      if (s.state === 'gone') continue;
      const d = Math.hypot(s.x - this.bob[0], s.y - this.bob[1]);
      const reach = 2.2 + SIZE_RANK[s.fish.size] * 0.6 + (fr ? 1 : 0);
      if (d < reach && d < bd) { best = s; bd = d; }
    }
    if (best) { best.state = 'come'; this.hooked = best; this.waitFor *= 0.4; }
  }

  update(game: Game, dt: number): void {
    const inp = game.input;
    this.t += dt;
    const press = inp.pressed('a') || inp.taps.length > 0;
    const hold = inp.held('a');
    this.banner = Math.max(0, this.banner - dt);
    this.dipT = Math.max(0, this.dipT - dt);
    this.splashT = Math.max(0, this.splashT - dt);
    for (const r of this.ripples) r.t += dt;
    this.ripples = this.ripples.filter((r) => r.t < 1);
    // Shadows idle about their spot.
    for (const s of this.shadows) {
      s.phase += dt;
      if (s.state === 'idle') { s.x = s.hx + Math.sin(s.phase * 0.7) * 0.35; s.y = s.hy + Math.cos(s.phase * 0.5) * 0.25; }
      if (s.state === 'gone') { s.x += (s.x - this.bob[0]) * dt * 2; s.y += (s.y - this.bob[1]) * dt * 2; }
    }
    if (this.phase === 'done') { this.doneT += dt; if (this.doneT > 0.5 && (press || inp.pressed('b') || this.doneT > (this.result ? 4 : 2.4))) this.closed = true; return; }
    if (inp.pressed('b')) { sfx.cancel(); this.end('You reel in your line.'); return; }
    switch (this.phase) {
      case 'aim':
        if (hold || (inp.taps.length && !this.charging)) {
          if (!this.charging) { this.charging = true; this.charge = 0; }
          // The wind-up swings up and back down, so a careful player can land it where they like.
          this.charge += dt * 0.9;
          const u = this.charge % 2;
          this.dist = 1 + Math.round((u < 1 ? u : 2 - u) * (this.maxDist - 1));
        } else if (this.charging) { this.charging = false; this.landCast(game); }
        return;
      case 'fly':
        if (this.t > 0.4) { sfx.plop(); this.splashT = 0.3; this.ripples.push({ x: this.bob[0], y: this.bob[1], t: 0 }); this.startWait(game); }
        return;
      case 'wait': {
        if (press) { sfx.error(); this.scare(); this.end('Too soon! Whatever was nosing the bait spooked.'); return; }
        const s = this.hooked;
        if (s) {
          const d = Math.hypot(s.x - this.bob[0], s.y - this.bob[1]);
          if (d > 0.25) { const v = (0.9 + SIZE_RANK[s.fish.size] * 0.15) * dt; s.x += ((this.bob[0] - s.x) / d) * v; s.y += ((this.bob[1] - s.y) / d) * v; return; }
          this.phase = 'nibble'; this.nibbles = 1 + Math.floor(Math.random() * 3); this.nibT = 0.5; s.state = 'nibble';
          this.msg = 'Something is nosing the bait... wait for it.';
          return;
        }
        if (this.t > this.waitFor) {
          // Nothing nearby: one swims in from out of sight.
          const [dx, dy] = this.dir;
          const sx = this.bob[0] + dx * 3 + (Math.random() - 0.5) * 2, sy = this.bob[1] + dy * 3 + (Math.random() - 0.5) * 2;
          const sh = this.addShadow(game, this.bob[0], this.bob[1]);
          sh.x = sx; sh.y = sy; sh.state = 'come'; this.hooked = sh;
        }
        return;
      }
      case 'nibble':
        if (press) { sfx.error(); this.scare(); this.end('Too soon! It felt the hook and spooked.'); return; }
        this.nibT -= dt;
        if (this.nibT <= 0) {
          if (this.nibbles > 0) {
            this.nibbles--; this.dipT = 0.22; this.ripples.push({ x: this.bob[0], y: this.bob[1], t: 0.4 }); sfx.skip(0);
            this.nibT = 0.6 + Math.random() * 0.6;
          } else {
            this.phase = 'bite'; this.t = 0; this.dipT = 1; this.splashT = 0.4;
            this.ripples.push({ x: this.bob[0], y: this.bob[1], t: 0 });
            sfx.plop(); sfx.alert(); sfx.trustChime();
            this.msg = '! A BITE! Press A!';
          }
        }
        return;
      case 'bite':
        this.dipT = 1;
        if (press) { this.startReel(game); return; }
        if (this.t > 0.85) { sfx.error(); this.scare(); this.end('It stole the bait and got away.'); }
        return;
      case 'reel': this.reel(game, dt, hold);
    }
  }

  private scare(): void { for (const s of this.shadows) if (Math.hypot(s.x - this.bob[0], s.y - this.bob[1]) < 3) s.state = 'gone'; }

  /** How hard this fish is with your rod and skill (0..1). */
  private diff(): number {
    const f = this.hooked!.fish;
    return Math.max(0.05, f.diff * (1 - this.lv * 0.04) * [1, 0.92, 0.84, 0.76][this.rod]);
  }

  private startReel(game: Game): void {
    const f = this.hooked!.fish;
    this.phase = 'reel'; this.t = 0;
    sfx.reel(); sfx.blip();
    // Stillwater Caster: a wider catch bar. Rod tiers widen it too; hard fish narrow it.
    this.barW = Math.max(0.14, Math.min(0.6, 0.3 * [1, 1.15, 1.3, 1.45][this.rod] * (prof(game, 'stillwater') ? 1.35 : 1) * (1 - f.diff * 0.3)));
    this.barPos = 0.5 - this.barW / 2; this.barV = 0;
    this.fishPos = 0.5; this.fishTarget = 0.5; this.retarget = 0.4;
    this.catchP = 0.35; this.perfect = true;
    if (Math.random() < (prof(game, 'bogfisher') ? 0.3 : 0.16)) this.treasure = { at: 1.2 + Math.random() * 2.5, pos: 0.1 + Math.random() * 0.8, got: 0, done: false, until: 0 };
    this.msg = `HOLD A to raise the bar, let go and it sinks. Keep the ${SIZE_NAME[f.size]} fish in it!`;
  }

  private reel(game: Game, dt: number, hold: boolean): void {
    const f = this.hooked!.fish, d = this.diff();
    // The line runs: the ratchet clicks while the fish pulls.
    this.ratchet -= dt;
    if (this.ratchet <= 0) { this.ratchet = 0.45 + Math.random() * 0.4; sfx.reel(); }
    // The fish moves by its nature.
    this.retarget -= dt;
    const r = Math.random();
    if (this.retarget <= 0) {
      switch (f.behavior) {
        case 'smooth': this.fishTarget = 0.1 + r * 0.8; this.retarget = 1.2 + Math.random() * 0.9; break;
        case 'darting': this.fishTarget = Math.random() < 0.5 ? r * 0.4 : 0.6 + r * 0.4; this.retarget = 0.45 + Math.random() * 0.55 - d * 0.2; break;
        case 'sinker': this.fishTarget = Math.random() < 0.25 ? 0.4 + r * 0.5 : r * r * 0.45; this.retarget = 0.9 + Math.random() * 0.9; break;
        case 'floater': this.fishTarget = Math.random() < 0.25 ? r * 0.5 : 1 - r * r * 0.45; this.retarget = 0.9 + Math.random() * 0.9; break;
        case 'erratic': this.fishTarget = Math.random(); this.retarget = 0.15 + Math.random() * 0.5; break;
      }
    }
    const speed = { smooth: 0.35, darting: 0.9, sinker: 0.5, floater: 0.5, erratic: 0.8 }[f.behavior] * (0.6 + d * 1.4);
    const want = (this.fishTarget - this.fishPos) * 4;
    this.fishV += (Math.max(-speed, Math.min(speed, want)) - this.fishV) * Math.min(1, dt * (f.behavior === 'darting' || f.behavior === 'erratic' ? 10 : 4));
    if (f.behavior === 'erratic') this.fishV += (Math.random() - 0.5) * d * 6 * dt;
    this.fishPos = Math.max(0, Math.min(1, this.fishPos + this.fishV * dt));
    // Your bar: lift while you hold, sink when you let go.
    this.barV += (hold ? 2.4 : -2.0) * dt;
    this.barV = Math.max(-1.4, Math.min(1.4, this.barV));
    this.barPos += this.barV * dt;
    if (this.barPos < 0) { this.barPos = 0; this.barV = Math.abs(this.barV) * 0.25; }
    if (this.barPos > 1 - this.barW) { this.barPos = 1 - this.barW; this.barV = -Math.abs(this.barV) * 0.25; }
    const inBar = (x: number) => x >= this.barPos - 0.02 && x <= this.barPos + this.barW + 0.02;
    if (inBar(this.fishPos)) this.catchP += dt * 0.3 * (1 + this.lv * 0.02);
    else {
      this.catchP -= dt * 0.18 * (this.lv >= 4 ? 0.75 : 1) * (0.8 + d * 0.4);
      if (this.t > 0.6) this.perfect = false;
    }
    // Treasure drifts in the track: hold the bar over it to bring it up.
    const tr = this.treasure;
    if (tr && !tr.done && this.t > tr.at) {
      if (!tr.until) tr.until = this.t + 6;
      if (inBar(tr.pos)) { tr.got += dt; if (tr.got >= 1.3) { tr.done = true; sfx.coin(); } }
      if (this.t > tr.until && !tr.done) tr.done = true, tr.got = -1;
    }
    if (this.catchP <= 0) { sfx.error(); this.end('The line goes slack. It got away.'); return; }
    if (this.catchP >= 1) this.land(game);
  }

  private land(game: Game): void {
    const f = this.hooked!.fish;
    const name = ITEMS[f.id].name;
    const fr = !!this.frenzy && Math.hypot(this.bob[0] - this.frenzy.x, this.bob[1] - this.frenzy.y) < 2.5;
    // Size: most fish sit in the low half of their range; now and then a trophy tops it.
    const big = Math.random() < 0.04 + (SIZE_RANK[f.size] >= 2 ? 0.03 : 0);
    const len = Math.round((f.len[0] + (f.len[1] - f.len[0]) * (big ? 0.9 + Math.random() * 0.22 : Math.random() ** 1.4)) * 2) / 2;
    let q = rollQuality(game, 'fish') as number;
    if (fr && q < 2 && Math.random() < 0.35) q++;
    if (this.perfect && q < 2) q++;
    const rec = recordCatch(game, f.id, len, q, this.perfect);
    this.result = { id: f.id, len, q, perfect: this.perfect, record: rec };
    if (this.perfect) { this.banner = 2.2; sfx.levelUp(); }
    const xp = Math.round((10 + f.diff * 16) * (this.perfect ? 1.25 : 1));
    game.progress.flags.add('did_fish');
    game.progress.flags.add(`fish_${f.id}`);
    oldWorksCatch(game, f.id);
    const loot = this.treasure?.done && this.treasure.got > 0 ? this.giveTreasure(game) : '';
    const lenTxt = `${len}"${rec ? ' NEW RECORD!' : ''}`;
    if (f.release) {
      gainXp(game, 'fishing', xp + 10);
      sfx.harvest();
      this.end(`A ${name}! ${lenTxt} Endangered: you snap a look at it and let it slip back into the riffle.${loot}`);
      return;
    }
    if (satchelTake(game, f.id, 1)) {
      gainXp(game, 'fishing', xp);
      sfx.harvest();
      const holder = game.rail.trip?.stop === 'tidewater' ? 'bushel basket' : game.rail.trip?.stop === 'ghost' ? 'depot canvas satchel' : 'Specimen Satchel';
      this.end(`A ${name}! ${lenTxt} Into the ${holder} it goes.${loot}`);
      return;
    }
    const qq = q as 0 | 1 | 2;
    if (!game.inv.canFit(f.id, qq)) { sfx.error(); gainXp(game, 'fishing', Math.round(xp / 2)); this.end(`A ${name}! ${lenTxt} But your bag is full, so you let it go.${loot}`); return; }
    game.inv.add(f.id, 1, qq);
    gainXp(game, 'fishing', xp);
    if (this.lv >= 9) game.stamina = Math.min(game.maxStamina, game.stamina + 3);
    if (prof(game, 'bogfisher') && Math.random() < 0.15) {
      const loot2 = ['crushed_quartz', 'scrap_copper', 'iron_nail'][Math.floor(Math.random() * 3)];
      if (Math.random() < 0.35) { const c = 15 + Math.floor(Math.random() * 40); game.gold += c; game.toast(`Something else came up on the hook: a tin of old coins. +${c}g (Bog Fisher)`); }
      else { const left = game.inv.add(loot2, 1); if (left) game.storage.add(loot2, 1); game.toast(`Something else came up on the hook: ${ITEMS[loot2].name}. (Bog Fisher)`); }
    }
    sfx.harvest();
    game.stats.foraged++;
    const tag = q ? ` (${QNAME[q]})` : '';
    this.end(`${f.id === 'muskie' ? 'A MUSKIE! The fish of ten thousand casts!' : `Caught a ${name}!`}${tag} ${lenTxt}${loot}`);
  }

  private giveTreasure(game: Game): string {
    const table = treasureTable(this.water);
    let r = Math.random() * table.reduce((a, [, w]) => a + w, 0);
    let id = table[0][0];
    for (const [k, w] of table) { r -= w; if (r <= 0) { id = k; break; } }
    if (id === 'coins') { const c = 20 + Math.floor(Math.random() * 60); game.gold += c; return ` And a sunken tin of coins: +${c}g!`; }
    const n = id === 'cranberry_spinner' ? 2 : 1;
    if (!satchelTake(game, id, n)) { const left = game.inv.add(id, n); if (left) game.storage.add(id, left); }
    return ` And treasure: ${ITEMS[id].name}${n > 1 ? ` x${n}` : ''}!`;
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const cx = game.cam.ix, cy = game.cam.iy;
    const wx = (x: number) => Math.round(x * 16 + 8 - cx), wy = (y: number) => Math.round(y * 16 + 9 - cy);
    // Frenzy bubbles.
    if (this.frenzy) {
      g.fillStyle = hex(P.FOG);
      for (let k = 0; k < 7; k++) {
        const a = k * 2.4 + this.t * 1.3, rr = (k % 3) * 4 + 2 + ((this.t * 3 + k) % 3);
        if (Math.floor(this.t * 5 + k) % 3 === 0) continue;
        g.fillRect(wx(this.frenzy.x) + Math.round(Math.cos(a) * rr), wy(this.frenzy.y) + Math.round(Math.sin(a) * rr * 0.6), 1, 1);
      }
    }
    // Fish shadows under the surface.
    g.save();
    for (const s of this.shadows) {
      if (s.state === 'gone' && Math.hypot(s.x - this.bob[0], s.y - this.bob[1]) > 6) continue;
      const [rx, ry] = SHADOW_R[s.fish.size];
      g.globalAlpha = s.state === 'gone' ? 0.3 : 0.55;
      g.fillStyle = hex(P.VOID);
      const sx = wx(s.x), sy = wy(s.y);
      g.beginPath(); g.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2); g.fill();
      // A flick of tail.
      const tail = Math.sin(s.phase * 6) > 0 ? 1 : 0;
      g.fillRect(sx - rx - 2, sy - 1 + tail, 2, 2);
    }
    g.restore();
    // Ripples.
    g.fillStyle = hex(P.FOG);
    for (const r of this.ripples) {
      const rad = 2 + r.t * 9, n = 14;
      g.globalAlpha = Math.max(0, 1 - r.t);
      for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; g.fillRect(wx(r.x) + Math.round(Math.cos(a) * rad), wy(r.y) + Math.round(Math.sin(a) * rad * 0.5), 1, 1); }
    }
    g.globalAlpha = 1;
    // Aim: the landing marker walks out as you wind up.
    if (this.phase === 'aim') {
      const [dx, dy] = this.dir;
      const tx = this.px + dx * this.dist, ty = this.py + dy * this.dist;
      const ok = !!waterAt(game.cur, tx, ty);
      if (this.charging) {
        g.fillStyle = hex(ok ? P.LANTERN : P.RED);
        for (let d = 1; d < this.dist; d++) g.fillRect(wx(this.px + dx * d), wy(this.py + dy * d), 1, 1);
        const bx = wx(tx), by = wy(ty);
        g.strokeStyle = hex(ok ? P.LANTERN : P.RED); g.lineWidth = 1;
        g.strokeRect(bx - 4.5, by - 3.5, 9, 7);
        // Wind-up gauge over the ranger's head.
        const hx = wx(this.px) - 10, hy = wy(this.py) - 26;
        g.fillStyle = hex(P.VOID); g.fillRect(hx - 1, hy - 1, 22, 5);
        g.fillStyle = hex(P.SHADOW); g.fillRect(hx, hy, 20, 3);
        g.fillStyle = hex(P.MOSS); g.fillRect(hx, hy, Math.round(20 * (this.dist / this.maxDist)), 3);
      }
    }
    // The bobber (an arc while it flies).
    if (this.phase !== 'aim' && this.phase !== 'done') {
      let bxp = this.bob[0] * 16 - cx, byp = this.bob[1] * 16 - cy;
      if (this.phase === 'fly') {
        const u = Math.min(1, this.t / 0.4);
        bxp = (this.px + (this.bob[0] - this.px) * u) * 16 - cx;
        byp = (this.py + (this.bob[1] - this.py) * u) * 16 - cy - Math.sin(u * Math.PI) * 18;
      }
      const sunk = this.dipT > 0;
      if (this.phase === 'bite') { g.drawImage(MISC.bobber1, Math.round(bxp), Math.round(byp) + 3); }
      else g.drawImage(sunk ? MISC.bobber1 : (Math.floor(this.t * 2) % 2 ? MISC.bobber1 : MISC.bobber0), Math.round(bxp), Math.round(byp) + (sunk ? 1 : 0));
      if (this.splashT > 0) {
        g.fillStyle = hex(P.FOG);
        const s = (0.4 - this.splashT) * 20;
        for (const [ox, oy] of [[-3, -2], [3, -3], [-1, -4], [2, -1], [-4, 0]]) g.fillRect(Math.round(bxp + 8 + ox * (1 + s * 0.2)), Math.round(byp + 8 + oy * (1 + s * 0.2) - s * 0.3), 1, 1);
      }
    }
    // The panel.
    const w = Math.min(game.w - 8, 200);
    const showIcon = this.phase === 'done' && this.result && ICON[this.result.id];
    const indent = showIcon ? 22 : 6;
    const lines = wrapText(this.msg.toUpperCase(), w - indent - 6).slice(0, 5);
    const extra = (lines.length - 1) * 8;
    const h = (this.phase === 'reel' ? 46 : 24) + extra;
    const x = Math.floor((game.w - w) / 2), y = game.h - h - 26;
    panel(g, x, y, w, h);
    if (showIcon) g.drawImage(ICON[this.result!.id], x + 4, y + 4);
    lines.forEach((ln, k) => drawText(g, ln, x + indent, y + 6 + k * 8, this.phase === 'bite' ? P.LANTERN : P.FOG));
    if (this.phase === 'reel') this.drawReel(g, x + 8, y + 18 + extra, w - 16);
    else if (this.phase === 'aim') drawText(g, `HOLD A: WIND UP (${this.dist}/${this.maxDist})   B: PUT IT AWAY`, x + 6, y + 14 + extra, P.MIST);
    else if (this.phase !== 'done') drawText(g, 'A: HOOK IT WHEN IT BITES   B: REEL IN', x + 6, y + 14 + extra, P.MIST);
    // Perfect Catch!
    if (this.banner > 0 && Math.floor(this.banner * 8) % 4 !== 0) {
      const bw = 112, bx = Math.floor((game.w - bw) / 2), by = y - 22;
      panel(g, bx, by, bw, 16);
      drawTextCentered(g, 'PERFECT CATCH!', bx + bw / 2, by + 5, P.LANTERN);
    }
  }

  private drawReel(g: CanvasRenderingContext2D, x: number, y: number, w: number): void {
    const f = this.hooked!.fish;
    g.fillStyle = hex(P.VOID); g.fillRect(x - 1, y - 1, w + 2, 12);
    g.fillStyle = hex(P.TWILIGHT); g.fillRect(x, y, w, 10);
    // Your catch bar.
    g.fillStyle = hex(P.MOSS); g.fillRect(Math.round(x + this.barPos * w), y, Math.max(3, Math.round(this.barW * w)), 10);
    g.fillStyle = hex(P.FERN); g.fillRect(Math.round(x + this.barPos * w), y, Math.max(3, Math.round(this.barW * w)), 1);
    // Treasure: a little crate (a shell on the coast) bobbing in the track.
    const tr = this.treasure;
    if (tr && this.t > tr.at && !tr.done) {
      const tx = Math.round(x + tr.pos * (w - 6));
      g.fillStyle = hex(this.water === 'bay' ? P.MOON : P.AMBER); g.fillRect(tx, y + 2, 6, 5);
      g.fillStyle = hex(this.water === 'bay' ? P.MIST : P.RUST); g.fillRect(tx, y + 4, 6, 1);
      g.fillStyle = hex(P.LANTERN); g.fillRect(tx, y - 3, Math.round(6 * Math.min(1, tr.got / 1.3)), 2);
    }
    // The fish.
    const fx = Math.round(x + this.fishPos * (w - 8));
    const wig = Math.floor(this.t * 8) % 2;
    g.fillStyle = hex(P.LANTERN); g.fillRect(fx + 1, y + 3, 5, 4); g.fillRect(fx + 6, y + 2 + wig, 2, 2); g.fillRect(fx + 6, y + 6 - wig, 2, 2);
    g.fillStyle = hex(P.VOID); g.fillRect(fx + 2, y + 4, 1, 1);
    // Catch meter.
    g.fillStyle = hex(P.VOID); g.fillRect(x - 1, y + 13, w + 2, 5);
    g.fillStyle = hex(P.SHADOW); g.fillRect(x, y + 14, w, 3);
    g.fillStyle = hex(this.catchP > 0.25 ? P.FERN : P.RED); g.fillRect(x, y + 14, Math.round(w * Math.max(0, Math.min(1, this.catchP))), 3);
    drawText(g, `${f.behavior.toUpperCase()}  ${SIZE_NAME[f.size].toUpperCase()}${this.perfect ? '  * PERFECT SO FAR' : ''}`, x, y + 21, P.MIST);
  }
}

const WATER_NAME: Record<Water, string> = { creek: 'creek', lake: 'still water', deep: 'deep pool', cave: 'the black lake', alpine: 'mountain water', bay: 'salt water' };

/** Log a catch in the Angler's Catalogue; true if it's a new record length. */
export function recordCatch(game: Game, id: string, len: number, q: number, perfect: boolean): boolean {
  const a = game.progress.angler;
  const r = a[id] ?? (a[id] = { n: 0, rec: 0, q: 0, perfect: 0 });
  const isRec = r.n > 0 && len > r.rec;
  r.n++; r.rec = Math.max(r.rec, len); r.q = Math.max(r.q, q);
  if (perfect) r.perfect = (r.perfect ?? 0) + 1;
  if (isRec) game.toast(`New record ${ITEMS[id].name}: ${len}"!`);
  return isRec;
}

/* ------------------------------------------------------------------ */
/* Hunting                                                             */
/* ------------------------------------------------------------------ */

export class AimGame implements Overlay {
  closed = false;
  private t = 0;
  private done = false;
  private doneT = 0;
  private msg = '';
  private hit = false;
  private readonly zone: number;
  private readonly center = 0.3 + Math.random() * 0.4;
  private readonly speed: number;

  constructor(private readonly game: Game, private readonly deer: Deer, private readonly weapon: WeaponDef, private readonly weaponKind: 'bow' | 'rifle', dist: number) {
    // Farther = smaller sweet spot. The rifle's is wider and slower.
    this.zone = Math.max(0.09, weapon.zone * (1 - 0.07 * (dist - 1)));
    this.speed = weaponKind === 'rifle' ? 0.9 : 1.25;
  }

  update(game: Game, dt: number): void {
    const inp = game.input;
    this.t += dt;
    const press = inp.pressed('a') || inp.taps.length > 0;
    if (this.done) { this.doneT += dt; if (this.doneT > 0.5 && (press || inp.pressed('b') || this.doneT > 2.5)) this.closed = true; return; }
    if (inp.pressed('b')) { sfx.cancel(); this.finish(false, 'You lower your weapon.', false); return; }
    if (this.t > 5) { this.finish(false, 'The deer catches your scent and bolts!', false); return; }
    if (press) {
      const pos = bounce(this.t, this.speed);
      this.finish(Math.abs(pos - this.center) <= this.zone / 2, '', true);
    }
  }

  private finish(hit: boolean, msg: string, fired: boolean): void {
    const g = this.game;
    this.done = true; this.hit = hit;
    if (fired) {
      g.inv.remove(this.weapon.ammo, 1);
      if (this.weaponKind === 'rifle') { sfx.thunder(); g.gunshot(); if (!safeMap(g)) conduct(g, 'rifle'); }
      else sfx.swing();
      // Arrows can often be recovered.
      if (this.weapon.recover > 0 && Math.random() < (hit ? this.weapon.recover : this.weapon.recover * 0.55)) g.inv.add(this.weapon.ammo, 1);
    }
    if (hit) {
      g.wildlife.remove(this.deer);
      const meat = this.deer.buck ? 3 : 2;
      const cx = this.deer.tx * 16 + 8, cy = this.deer.ty * 16 + 8;
      g.give('raw_venison', meat, cx, cy);
      g.give('deer_hide', 1, cx, cy);
      if (this.deer.buck) g.give('whitetail_antler', 1, cx, cy);
      sfx.harvest();
      this.msg = `Clean shot. ${meat} Raw Venison and a Deer Hide${this.deer.buck ? ', plus the antlers' : ''}.`;
    } else {
      g.wildlife.scatter(g);
      this.msg = msg || 'Missed! The deer bounds off, white tail flagging.';
    }
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const w = Math.min(game.w - 8, 200), h = 74;
    const x = Math.floor((game.w - w) / 2), y = Math.max(4, Math.floor((game.h - h) / 2) - 10);
    panel(g, x, y, w, h);
    drawText(g, this.weapon.name.toUpperCase(), x + 6, y + 5, P.LANTERN);
    const ammo = game.inv.count(this.weapon.ammo);
    drawText(g, `${ammo} ${this.weaponKind === 'rifle' ? 'CARTRIDGES' : 'ARROWS'}`, x + w - 6 - (`${ammo} ${this.weaponKind === 'rifle' ? 'CARTRIDGES' : 'ARROWS'}`.length * 4), y + 5, P.MIST);
    // Scope view
    const vx = x + 6, vy = y + 13, vw = w - 12, vh = 34;
    g.fillStyle = hex(P.FOREST); g.fillRect(vx, vy, vw, vh);
    g.fillStyle = hex(P.MOSS); g.fillRect(vx, vy + vh - 8, vw, 8);
    if (!(this.done && this.hit)) {
      const img = MISC[deerKey(this.deer.buck, false, !this.done, Math.floor(this.t * 2) % 2)];
      const dx = this.done ? vx + vw - 30 + Math.min(40, this.doneT * 60) : vx + vw / 2 - 12;
      g.save(); g.beginPath(); g.rect(vx, vy, vw, vh); g.clip();
      g.drawImage(img, Math.round(dx), vy + vh - 22);
      g.restore();
    }
    if (!this.done) {
      drawBar(g, x + 8, y + 52, w - 16, this.center, this.zone, bounce(this.t, this.speed), P.RED);
      drawText(g, 'A: SHOOT IN THE RED   B: LOWER', x + 6, y + 64, P.MIST);
    } else {
      const lines = this.msg.toUpperCase().match(new RegExp(`.{1,${Math.floor((w - 12) / 4)}}(\\s|$)`, 'g')) ?? [this.msg];
      lines.slice(0, 3).forEach((l, i) => drawText(g, l.trim(), x + 6, y + 50 + i * 7, this.hit ? P.FERN : P.AMBER));
    }
  }
}
