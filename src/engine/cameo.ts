/**
 * Overworld cameos: a handful of times a season, a cryptid simply crosses the
 * country ahead of you — a shape over the treeline, a walker in the gap, eyes
 * at the orchard edge. Pure atmosphere: it is never interactable, is not a
 * sighting clue, and never touches the Dex, the album or an encounter.
 *
 * The schedule is deterministic per day and map (hash2), so nothing needs
 * saving; reloading a day does not reroll it into existence.
 */
import type { Game } from './game';
import { CRYPTIDS } from '../data/cryptids';
import type { CryptidDef } from '../data/cryptids';
import { timeTags } from '../data/weather';
import { isMineMap } from '../data/mine';
import { hash2 } from '../util';
import { cryptidFrame, cryptidSilhouette } from '../graphics/cryptidSprites';
import { P } from '../graphics/palette';
import { sfx } from '../audio/sfx';

/** Odds a given day on a given map has one crossing at all. */
const CHANCE = 0.22;
/** Leave the player a moment after arriving before anything crosses. */
const MIN_DWELL = 5;
/** Flyers pass overhead; everything else walks a gap or a treeline. */
const FLYERS = new Set(['mothman', 'jersey_devil', 'thunderbird', 'snallygaster', 'awful', 'flatwoods', 'hopkinsville_goblin']);
/** One quiet line, once, when it starts. */
const LINES: Record<string, string> = {
  mothman: 'A shape crosses the moon. It does not flap.',
  thunderbird: 'The clouds flicker. Something enormous is up there.',
  awful: 'A shadow sweeps the cliff face, wide as the cliff.',
  jersey_devil: 'Something shrieks far off, half horse, half hawk.',
  nightcrawler: 'Two pale legs cross the trail ahead, unhurried.',
  flatwoods: 'A light drifts between the trees and goes out.',
};
const FLY_LINE = 'Something crosses above the treeline, too big for any bird.';
const WALK_LINE = 'Something crosses the gap ahead, in no hurry at all.';

interface Crossing {
  key: string;
  id: string;
  t: number;
  dur: number;
  dir: 1 | -1;
  fly: boolean;
}

function salt(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (Math.imul(h, 31) + id.charCodeAt(i)) | 0;
  return h;
}

/** Which cryptids could plausibly be out on this map, at this hour, in this weather. */
function pool(game: Game): CryptidDef[] {
  const tags = timeTags(game.clock.minutes), w = game.weatherNow();
  return CRYPTIDS.filter((c) =>
    c.maps.includes(game.cur.id)
    && !c.deep
    && !c.summon
    && c.tier >= 2
    && (c.times === 'ANY' || c.times.some((t) => tags.includes(t)))
    && (c.weather === 'ANY' || c.weather.includes(w)));
}

export class Cameo {
  /** The crossing on screen right now. */
  private flight: Crossing | null = null;
  /** A crossing that has been rolled for, waiting for its moment. */
  private pending: Crossing | null = null;
  /** Day:map keys already used (or ruled out) this session. */
  private readonly seen = new Set<string>();

  update(game: Game, dt: number): void {
    // A crossing belongs to the map and the day it was rolled for.
    const key = `${game.clock.day}:${game.cur?.id ?? ''}`;
    if (this.flight && this.flight.key !== key) this.flight = null;
    if (this.pending && this.pending.key !== key) this.pending = null;
    if (this.flight) {
      // A menu opening mid-crossing pauses it rather than losing it.
      if (game.mode === 'play' && !game.overlays.length) this.flight.t += dt;
      if (this.flight.t >= this.flight.dur) this.flight = null;
      return;
    }
    if (game.mode !== 'play' || game.overlays.length || !game.cur || game.cur.def.indoor) return;
    if (isMineMap(game.cur.id)) return;
    if (game.time - game.enteredAt < MIN_DWELL) return;

    if (this.pending) {
      if (game.time < this.pending.t) return;
      this.flight = { ...this.pending, t: 0 };
      this.pending = null;
      sfx.creature(FLYERS.has(this.flight.id) ? 'spectral' : 'territorial');
      game.toast(LINES[this.flight.id] ?? (this.flight.fly ? FLY_LINE : WALK_LINE));
      return;
    }

    if (this.seen.has(key)) return;
    if (hash2(game.clock.day, salt(game.cur.id), 9173) >= CHANCE) { this.seen.add(key); return; }

    // Conditions have to be right *now*; if they aren't, keep checking today.
    const who = pool(game);
    if (!who.length) return;
    const c = who[Math.floor(hash2(game.clock.day, salt(game.cur.id) + 7, 4421) * who.length)];
    const fly = FLYERS.has(c.id);
    this.seen.add(key);
    this.pending = {
      key, id: c.id, dir: hash2(game.clock.day, salt(game.cur.id) + 11, 61) < 0.5 ? 1 : -1,
      fly, dur: fly ? 4.6 : 3.8, t: game.time + 2 + hash2(game.clock.day, salt(game.cur.id) + 13, 89) * 9,
    };
  }

  /** Drawn in world screen space, above the world but under the lighting tint. */
  draw(game: Game, g: CanvasRenderingContext2D, _cx: number, cy: number): void {
    const c = this.flight;
    if (!c || game.overlays.length || !game.cur || game.cur.def.indoor) return;
    const p = Math.max(0, Math.min(1, c.t / c.dur));
    // 1px steps across the visible area, so it never sub-pixel shimmers.
    const span = game.w + 64;
    const x = Math.round(c.dir > 0 ? -32 + p * span : game.w + 32 - p * span);
    const py = Math.round(game.player.y - cy);
    const y = Math.round(c.fly
      ? Math.max(4, Math.min(game.h - 34, py - 66 + Math.sin(p * 7) * 2))
      : Math.max(4, Math.min(game.h - 30, py + 22)));
    const phase = game.clock.phase();
    const dark = phase !== 'day';
    // In the dark it is only a silhouette with two lit eyes; by day, the creature itself.
    const spr = dark ? cryptidSilhouette(c.id, P.VOID, true) : cryptidFrame(c.id, 'normal', Math.floor(game.time * 3) % 2);
    g.save();
    g.globalAlpha = 0.92 * Math.min(1, c.t * 2, (c.dur - c.t) * 2);
    const sx = c.dir > 0 ? x : x + 24;
    g.translate(sx, y);
    if (c.dir < 0) g.scale(-1, 1);
    g.drawImage(spr, -12, -12);
    g.restore();
  }
}

/** Hook for renderWorld: keeps the draw call a single line. */
export function drawCameo(game: Game, g: CanvasRenderingContext2D, cx: number, cy: number): void {
  game.cameo.draw(game, g, cx, cy);
}
