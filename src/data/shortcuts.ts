/**
 * Shortcut gates in the wilds. Each old shortcut trail is blocked by one heavy
 * obstacle that needs a reworked tool (Heavy Deadfall: a Wrought-Iron Axe or
 * better; a Boulder: a Wrought-Iron Pickaxe or better), and `sealShortcuts`
 * makes sure there is no quick way around it: it plants trees across the
 * shortest bypass until walking round takes a real detour, without cutting
 * off anything that was reachable before and never on a path or the old rail
 * line. Runs last in getMapDef. Cleared gates stay cleared through the map's
 * saved `removed` list; the sealing trees are listed in `def.sealed` so an old
 * save's removals can never punch a hole in them.
 */
import { T, O, SOLID_GROUND, objProps } from './tiles';
import type { MapDef, MapId } from './mapgen';
import { STOPS } from './handcar';

export interface Gate { x: number; y: number; obj: number }

export const SHORTCUTS: Partial<Record<MapId, readonly Gate[]>> = {
  PINE_TRAIL_AND_ORCHARD: [{ x: 16, y: 31, obj: O.DEADFALL }, { x: 33, y: 18, obj: O.BOULDER }],
  OLD_GROWTH_AND_SAWMILL: [{ x: 52, y: 73, obj: O.DEADFALL }, { x: 66, y: 66, obj: O.BOULDER }],
};

/** A walk around a gate must be at least this many steps. */
export const MIN_DETOUR = 30;

const WALL: Partial<Record<MapId, readonly number[]>> = {
  PINE_TRAIL_AND_ORCHARD: [O.PINE, O.OAK, O.PINE],
  OLD_GROWTH_AND_SAWMILL: [O.HEMLOCK_TREE, O.HEMLOCK_TREE, O.PINE],
};
const TRAIL_GROUND: ReadonlySet<number> = new Set([T.PATH, T.BOARDWALK, T.BRIDGE, T.RAIL, T.PLATFORM]);
const WATERY: ReadonlySet<number> = new Set([T.WATER, T.SHALLOW, T.SPRING, T.BOG]);

/** Steps from `from` to `to` (Infinity if no way), treating `blocked` as solid. */
function walk(def: MapDef, pass: (t: number) => boolean, from: number, to: number): { dist: number; path: number[] } {
  const W = def.w, prev = new Int32Array(W * def.h).fill(-1);
  prev[from] = from;
  const q = [from];
  for (let k = 0; k < q.length; k++) {
    const t = q[k];
    if (t === to) break;
    const x = t % W, y = (t / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= def.h) continue;
      const n = ny * W + nx;
      if (prev[n] >= 0 || !pass(n)) continue;
      prev[n] = t; q.push(n);
    }
  }
  if (prev[to] < 0) return { dist: Infinity, path: [] };
  const path: number[] = [];
  for (let t = to; t !== from; t = prev[t]) path.push(t);
  return { dist: path.length, path: path.reverse() };
}

function reach(def: MapDef, pass: (t: number) => boolean): Uint8Array {
  const W = def.w, seen = new Uint8Array(W * def.h), q: number[] = [];
  for (const p of def.portals) for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) {
    if (x < 0 || y < 0 || x >= W || y >= def.h) continue;
    const t = y * W + x; if (!seen[t] && pass(t)) { seen[t] = 1; q.push(t); }
  }
  for (let k = 0; k < q.length; k++) {
    const t = q[k], x = t % W, y = (t / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= def.h) continue;
      const n = ny * W + nx;
      if (!seen[n] && pass(n)) { seen[n] = 1; q.push(n); }
    }
  }
  return seen;
}

/** What a seal did, for the audit test. */
export const SEAL_REPORT: Array<{ map: MapId; x: number; y: number; before: number; after: number; walls: number; lineLost: number; lineLen: number }> = [];

export function sealShortcuts(def: MapDef): void {
  // The Crossroads stone circle is a landmark, not a rock pile: no pick moves it.
  if (def.id === 'RADIO_RIDGE_AND_CROSSROADS') {
    const s = def.sealed ?? (def.sealed = new Set<number>());
    for (let a = 0; a < 16; a++) {
      const x = Math.round(40 + Math.cos((a / 16) * Math.PI * 2) * 6), y = Math.round(72 + Math.sin((a / 16) * Math.PI * 2) * 5);
      if (def.objects[y * def.w + x] === O.BOULDER) s.add(y * def.w + x);
    }
  }
  const gates = SHORTCUTS[def.id];
  if (!gates?.length) return;
  const W = def.w;
  const route = STOPS.get(def.id)?.route;
  const sealed = def.sealed ?? (def.sealed = new Set<number>());
  const pass = (t: number) => !SOLID_GROUND.has(def.ground[t]) && !objProps(def.objects[t]).solid;
  const walls = WALL[def.id] ?? [O.PINE];
  for (const gate of gates) {
    const gi = gate.y * W + gate.x;
    // One heavy gate in place of the old briar patch.
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const t = (gate.y + dy) * W + gate.x + dx;
      if (def.objects[t] === O.BRIAR) def.objects[t] = O.NONE;
    }
    def.objects[gi] = route?.has(gi) ? O.DEADFALL : gate.obj; // (rail repair clears boulders off the grade, never deadfall)
    // The trail on either side of the gate.
    const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => (gate.y + dy) * W + gate.x + dx).filter((t) => TRAIL_GROUND.has(def.ground[t]) && pass(t));
    if (sides.length < 2) continue;
    const [a, b] = sides;
    const base = reach(def, pass);
    const before = walk(def, pass, a, b).dist;
    let n = 0, lineLost = 0, lineLen = 0;
    const plantable = (t: number) => {
      const gnd = def.ground[t];
      return !WATERY.has(gnd) && !route?.has(t) && !def.anchors.has(t) && !def.structAt.has(t) && !def.signs.has(t)
        && !objProps(def.objects[t]).interact && !def.portals.some((p) => t % W >= p.x - 1 && t % W < p.x + p.w + 1 && ((t / W) | 0) >= p.y - 1 && ((t / W) | 0) < p.y + p.h + 1);
    };
    // A treeline across the meadow, square to the shortcut, out to the forest or the main trails on both sides.
    {
      const vx = Math.sign((b % W) - (a % W)), vy = Math.sign(((b / W) | 0) - ((a / W) | 0));
      const [px, py] = [-vy, vx];
      const line: number[] = [];
      const extra: number[] = [], extraWas: number[] = [];
      for (const s of [1, -1]) {
        let solidRun = 0;
        for (let k = 1; k <= 40; k++) {
          const x = gate.x + px * k * s, y = gate.y + py * k * s;
          if (x < 1 || y < 1 || x >= W - 1 || y >= def.h - 1) break;
          const t = y * W + x;
          // A lone tree is no wall: keep going until three solid tiles in a row (real forest, rock or deep water).
          if (!pass(t)) { if (++solidRun >= 3) break; continue; }
          solidRun = 0;
          if (TRAIL_GROUND.has(def.ground[t])) break; // a main trail: that is the long way round
          // The old rail grade: a second trunk fallen across it, needing the same tool as the gate.
          if (route?.has(t)) { extraWas.push(def.objects[t]); def.objects[t] = O.DEADFALL; extra.push(t); continue; }
          if (!plantable(t)) break;
          line.push(t);
        }
      }
      const was = line.map((t) => def.objects[t]);
      line.forEach((t) => { def.objects[t] = walls[(t * 7) % walls.length]; });
      const after = reach(def, pass);
      // Ground the line cuts off must be plain (it becomes a copse); trails, signs and things to use must stay reachable.
      let lostBig = 0;
      for (let k = 0; k < base.length; k++) {
        if (!base[k] || after[k] || line.includes(k)) continue;
        // (A boxed-in scrap of the old rail grade counts as plain: it is left as it is.)
        const plain = (route?.has(k) || (!TRAIL_GROUND.has(def.ground[k]) && !WATERY.has(def.ground[k]))) && !def.signs.has(k) && !def.anchors.has(k) && !def.structAt.has(k) && !objProps(def.objects[k]).interact;
        lostBig += plain ? 1 : 1000;
      }
      lineLost = lostBig; lineLen = line.length + extra.length;
      if (lostBig > 40) { line.forEach((t, k) => { def.objects[t] = was[k]; }); extra.forEach((t, k) => { def.objects[t] = extraWas[k]; }); }
      else { line.forEach((t) => sealed.add(t)); n += line.length; for (let k = 0; k < base.length; k++) if (base[k] && !after[k] && !line.includes(k) && !route?.has(k)) { def.objects[k] = walls[(k * 7) % walls.length]; sealed.add(k); } }
    }
    for (let guard = 0; guard < 300; guard++) {
      const { dist, path } = walk(def, pass, a, b);
      if (dist >= MIN_DETOUR) break;
      // Block the bypass tile nearest the gate that can take a tree without stranding anything.
      const gx = gate.x, gy = gate.y;
      const cands = path.filter((t) => {
        const gnd = def.ground[t];
        return !TRAIL_GROUND.has(gnd) && !WATERY.has(gnd) && !route?.has(t) && !def.anchors.has(t) && !def.structAt.has(t)
          && !def.signs.has(t) && !objProps(def.objects[t]).interact && !def.portals.some((p) => t % W >= p.x - 1 && t % W < p.x + p.w + 1 && ((t / W) | 0) >= p.y - 1 && ((t / W) | 0) < p.y + p.h + 1);
      }).sort((p, q) => Math.hypot(p % W - gx, ((p / W) | 0) - gy) - Math.hypot(q % W - gx, ((q / W) | 0) - gy));
      let placed = false;
      for (const t of cands) {
        const was = def.objects[t];
        def.objects[t] = walls[(t * 7) % walls.length];
        const after = reach(def, pass);
        // Anything this cuts off must be a small pocket of plain ground; it gets filled in too.
        const lost: number[] = [];
        let ok = true;
        for (let k = 0; k < base.length && ok; k++) {
          if (!base[k] || after[k] || k === t) continue;
          const plain = !TRAIL_GROUND.has(def.ground[k]) && !WATERY.has(def.ground[k]) && !def.signs.has(k) && !def.anchors.has(k) && !def.structAt.has(k)
            && !objProps(def.objects[k]).interact && !route?.has(k);
          // A pocket of up to 40 plain tiles may be filled in (same budget as the treeline above), so a wide
          // meadow loop cannot stop the seal short of MIN_DETOUR.
          if (!plain || lost.length >= 40) ok = false; else lost.push(k);
        }
        if (ok) {
          sealed.add(t);
          for (const k of lost) { def.objects[k] = walls[(k * 7) % walls.length]; sealed.add(k); }
          placed = true; n++; break;
        }
        def.objects[t] = was;
      }
      if (!placed) break;
    }
    SEAL_REPORT.push({ map: def.id, x: gate.x, y: gate.y, before, after: walk(def, pass, a, b).dist, walls: n, lineLost, lineLen });
  }
}
