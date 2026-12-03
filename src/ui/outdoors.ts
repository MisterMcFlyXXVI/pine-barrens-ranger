/**
 * Fishing and hunting mini-games. Both are a GBC-style timing bar:
 * press A (or tap) while the marker is inside the sweet spot.
 */
import { satchelTake } from '../engine/rail';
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
import { FishDef, pickFish, Water, WeaponDef } from '../engine/outdoors';
import { timeTags } from '../data/weather';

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

export class FishingGame implements Overlay {
  closed = false;
  private phase: 'cast' | 'wait' | 'bite' | 'reel' | 'done' = 'cast';
  private t = 0;
  private waitFor: number;
  private fish: FishDef;
  private center = 0.5;
  private maxMiss = 3;
  private hits = 0;
  private misses = 0;
  private msg = 'Casting...';
  private doneT = 0;
  /** Lure used on this cast (Master Angler rod). */
  private lure: string | null = null;

  constructor(game: Game, private readonly water: Water, private readonly bx: number, private readonly by: number) {
    const tags = timeTags(game.clock.minutes);
    const f = pickFish(water, tags.includes('NIGHT') || tags.includes('DUSK'));
    // Stillwater Caster: a wider green zone.
    // Master Angler: a lure on the clip (Cranberry Spinner first, else Swamp Moss) brings a better fish, faster.
    const rod = game.progress.tools.rod ?? 0;
    this.lure = rod >= 3 ? (['cranberry_spinner', 'swamp_moss'].find((id) => game.inv.count(id) > 0) ?? null) : null;
    let pick = f;
    if (this.lure) { game.inv.remove(this.lure, 1); const g2 = pickFish(water, tags.includes('NIGHT') || tags.includes('DUSK')); if (g2.hits > pick.hits) pick = g2; }
    const zoneMul = [1, 1.15, 1.3, 1.45][rod] * (prof(game, 'stillwater') ? 1.35 : 1);
    this.fish = { ...pick, zone: Math.min(0.65, pick.zone * zoneMul) };
    const lv = skillLevel(game, 'fishing');
    // Barney's fishing secrets (4 hearts): bites come twice as fast. Fishing levels 2 and 6 speed them too.
    this.waitFor = (1.5 + Math.random() * 3) * (game.progress.flags.has('barney_fishing') ? 0.5 : 1) * (lv >= 6 ? 0.7 : lv >= 2 ? 0.85 : 1) * [1, 0.85, 0.7, 0.6][rod] * (this.lure ? 0.5 : 1) * (wishToday(game, 'fish') ? 0.85 : 1);
    if (this.lure) this.msg = `Casting with a ${ITEMS[this.lure].name.toLowerCase()} on the clip...`;
    this.maxMiss = lv >= 4 ? 4 : 3;
    sfx.swing();
  }

  private ratchet = 0;
  private end(msg: string): void { this.phase = 'done'; this.msg = msg; this.doneT = 0; }

  update(game: Game, dt: number): void {
    const inp = game.input;
    this.t += dt;
    const press = inp.pressed('a') || inp.taps.length > 0;
    if (this.phase === 'done') { this.doneT += dt; if (this.doneT > 0.4 && (press || inp.pressed('b') || this.doneT > 2.2)) this.closed = true; return; }
    if (inp.pressed('b')) { sfx.cancel(); this.end('You reel in your line.'); return; }
    switch (this.phase) {
      case 'cast':
        if (this.t > 0.5) { this.phase = 'wait'; this.t = 0; this.msg = `Waiting for a bite... (${this.water === 'creek' ? 'creek' : this.water === 'deep' ? 'deep pool' : 'lake'})`; }
        return;
      case 'wait':
        if (press) { sfx.error(); this.end('Too soon! Whatever was nosing the bait spooked.'); return; }
        if (this.t > this.waitFor) { this.phase = 'bite'; this.t = 0; this.msg = '! A BITE! Press A!'; sfx.alert(); }
        return;
      case 'bite':
        if (press) { this.phase = 'reel'; this.t = 0; sfx.reel(); this.center = 0.25 + Math.random() * 0.5; this.msg = 'Reel when the marker is in the green!'; sfx.blip(); return; }
        if (this.t > 0.8) { sfx.error(); this.end('It stole the bait and got away.'); }
        return;
      case 'reel': {
        // The line runs: the ratchet clicks while the fish pulls.
        this.ratchet -= dt;
        if (this.ratchet <= 0) { this.ratchet = 0.45 + Math.random() * 0.4; sfx.reel(); }
        if (!press) return;
        const pos = bounce(this.t, this.fish.speed);
        if (Math.abs(pos - this.center) <= this.fish.zone / 2) {
          this.hits++; sfx.plant();
          this.center = 0.2 + Math.random() * 0.6;
          if (this.hits >= this.fish.hits) {
            const name = ITEMS[this.fish.id].name;
            const q = rollQuality(game, 'fish');
            if (satchelTake(game, this.fish.id, 1)) {
              gainXp(game, 'fishing', 8 + this.fish.hits * 4);
              sfx.harvest();
              this.end(`A ${name}! Into the Specimen Satchel it goes.`);
              return;
            }
            if (!game.inv.canFit(this.fish.id, q)) { sfx.error(); this.end(`A ${name}! But your bag is full, so you let it go.`); return; }
            game.inv.add(this.fish.id, 1, q);
            gainXp(game, 'fishing', 8 + this.fish.hits * 4);
            if (skillLevel(game, 'fishing') >= 9) game.stamina = Math.min(game.maxStamina, game.stamina + 3);
            const tag = q ? ` (${QNAME[q]})` : '';
            if (prof(game, 'bogfisher') && Math.random() < 0.15) {
              const loot = ['crushed_quartz', 'scrap_copper', 'iron_nail'][Math.floor(Math.random() * 3)];
              if (Math.random() < 0.35) { const c = 15 + Math.floor(Math.random() * 40); game.gold += c; game.toast(`Something else came up on the hook: a tin of old coins. +${c}g (Bog Fisher)`); }
              else { const left = game.inv.add(loot, 1); if (left) game.storage.add(loot, 1); game.toast(`Something else came up on the hook: ${ITEMS[loot].name}. (Bog Fisher)`); }
            }
            game.progress.flags.add('did_fish');
            sfx.harvest();
            game.stats.foraged++;
            this.end(this.fish.id === 'muskie' ? `A MUSKIE! The fish of ten thousand casts!${tag}` : `Caught a ${name}!${tag}`);
          }
        } else {
          this.misses++; sfx.error();
          if (this.misses >= this.maxMiss) this.end('The line goes slack. It got away.');
        }
      }
    }
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    // Bobber on the water
    const cx = game.cam.ix, cy = game.cam.iy;
    const bob = this.phase === 'bite' ? (Math.floor(this.t * 12) % 2) : Math.floor(this.t * 2) % 2;
    if (this.phase !== 'done' && this.phase !== 'cast') g.drawImage(bob ? MISC.bobber1 : MISC.bobber0, this.bx * 16 - cx, this.by * 16 - cy);
    const w = Math.min(game.w - 8, 200);
    const indent = this.phase === 'done' && this.hits >= this.fish.hits && ICON[this.fish.id] ? 22 : 6;
    // The message wraps (never cut off): the panel grows a line at a time.
    const lines = wrapText(this.msg.toUpperCase(), w - indent - 6).slice(0, 4);
    const extra = (lines.length - 1) * 8;
    const h = (this.phase === 'reel' ? 40 : 24) + extra;
    const x = Math.floor((game.w - w) / 2), y = game.h - h - 26;
    panel(g, x, y, w, h);
    if (this.phase === 'done' && this.hits >= this.fish.hits && ICON[this.fish.id]) g.drawImage(ICON[this.fish.id], x + 4, y + 4);
    lines.forEach((ln, k) => drawText(g, ln, x + indent, y + 6 + k * 8, this.phase === 'bite' ? P.LANTERN : P.FOG));
    if (this.phase === 'reel') {
      drawBar(g, x + 8, y + 18 + extra, w - 16, this.center, this.fish.zone, bounce(this.t, this.fish.speed), P.MOSS);
      drawTextCentered(g, `${'O'.repeat(this.hits)}${'.'.repeat(Math.max(0, this.fish.hits - this.hits))}   MISSES ${this.misses}/3   B: REEL IN`, x + w / 2, y + 30 + extra, P.MIST);
    } else if (this.phase !== 'done') drawText(g, 'A: HOOK IT WHEN IT BITES   B: REEL IN', x + 6, y + 14 + extra, P.MIST);
  }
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
