/**
 * Followed at night. Out in the wilds after dark, away from any light, dread
 * builds. First you hear footsteps that stop a beat after you stop. Then a
 * growl, and eyes at the edge of your lantern. Reach light (a lantern post, a
 * fire, a torch, a handcar stop, the cabin yard or town) and it fades. Stay
 * in the dark too long and it catches you: a knockout (see risk.ts).
 *
 * A brighter lantern slows it. Gentle risk turns it off; Wild makes it quicker.
 * It hunts once a night at most.
 */
import { prof, skillLevel } from './skills';
import type { Game } from './game';
import { O } from '../data/tiles';
import { sfx } from '../audio/sfx';
import { settings } from './settings';
import { knockout, safeMap, stalkerFor } from './risk';

const LIGHTS = new Set<number>([O.LAMP, O.LANTERN_POST, O.FIRE_PIT, O.TORCH, O.PYLON, O.HANDCAR]);

export class Stalker {
  /** 0..1: how close it is. */
  dread = 0;
  private stepT = 0;
  private lagT = 0;
  private growlT = 6;
  private lightT = 0;
  private lit = false;
  private warned = 0;
  /** Where its eyes are, relative to the player, in pixels (null = not showing). */
  eyes: { dx: number; dy: number; t: number } | null = null;

  private active(game: Game): boolean {
    const ph = game.clock.phase();
    const p = game.progress;
    return settings().risk !== 'gentle' && (ph === 'night' || ph === 'witching') && !safeMap(game)
      && p.flags.has('tut_clue_done') && game.clock.day >= 4 && p.days.stalked !== game.clock.day && !game.cur.id.startsWith('MINE');
  }

  private nearLight(game: Game): boolean {
    const m = game.cur, px = game.player.tx, py = game.player.ty;
    for (let y = py - 4; y <= py + 4; y++) for (let x = px - 4; x <= px + 4; x++) if (m.inBounds(x, y) && LIGHTS.has(m.obj(x, y))) return true;
    return false;
  }

  update(game: Game, dt: number): void {
    if (!this.active(game)) { this.dread = Math.max(0, this.dread - dt / 4); this.eyes = null; if (this.dread === 0) this.warned = 0; return; }
    this.lightT -= dt;
    if (this.lightT <= 0) { this.lightT = 0.5; this.lit = this.nearLight(game); }
    if (this.lit) {
      if (this.dread > 0.3 && this.warned < 9) { this.warned = 9; game.toast('In the light, the footsteps hang back. Then they are gone.'); }
      this.dread = Math.max(0, this.dread - dt / 6);
      this.eyes = null;
      return;
    }
    if (this.warned === 9) this.warned = 2;
    const wild = settings().risk === 'wild';
    const lantern = game.progress.tools.lantern;
    const witching = game.clock.phase() === 'witching';
    const rate = (wild ? 1 / 75 : 1 / 120) * Math.max(0.45, 1 - 0.18 * lantern) * (witching ? 1.3 : 1) * (game.player.moving ? 1 : 0.7) * (prof(game, 'nightwalker') ? 0.65 : 1) * (skillLevel(game, 'tracking') >= 7 ? 0.9 : 1);
    this.dread = Math.min(1, this.dread + dt * rate);

    // Footsteps: keeping pace, then stopping a beat after you stop.
    if (this.dread > 0.22) {
      if (game.player.moving) this.lagT = 0.45; else this.lagT -= dt;
      this.stepT -= dt;
      if (this.stepT <= 0 && this.lagT > 0) {
        this.stepT = 0.5 + Math.random() * 0.08;
        const pan = Math.sin(game.time * 0.3) * 0.7;
        sfx.spatial(pan, 0.25 + this.dread * 0.6, () => sfx.stalkStep());
      }
      if (this.warned < 1) { this.warned = 1; game.toast('Footsteps, somewhere behind you. They stop when you stop.'); }
    }
    if (this.dread > 0.55) {
      this.growlT -= dt;
      if (this.growlT <= 0) {
        this.growlT = 7 + Math.random() * 6;
        sfx.spatial(Math.random() < 0.5 ? -0.8 : 0.8, 0.5, () => (Math.random() < 0.5 ? sfx.growl() : sfx.brush()));
      }
      if (this.warned < 2) { this.warned = 2; game.toast('Get to a light: a lantern post, a fire, a handcar stop, or home.'); }
      // Eyes at the edge of your lantern, behind you.
      if (!this.eyes || this.eyes.t <= 0) {
        const a = Math.random() * Math.PI * 2, r = 54 + game.lanternBonus();
        this.eyes = Math.random() < 0.5 ? { dx: Math.cos(a) * r, dy: Math.sin(a) * r * 0.7, t: 1.5 + Math.random() } : { dx: 0, dy: 0, t: -(2 + Math.random() * 3) };
      }
      this.eyes.t += this.eyes.t > 0 ? -dt : dt;
    } else this.eyes = null;

    if (this.dread >= 1) {
      this.dread = 0; this.eyes = null; this.warned = 0;
      game.progress.days.stalked = game.clock.day;
      knockout(game, stalkerFor(game), 'stalker');
    }
  }

  /** Eyes to draw this frame (screen-relative to the player), if any. */
  eyesNow(): { dx: number; dy: number } | null {
    return this.eyes && this.eyes.t > 0 ? this.eyes : null;
  }
}
