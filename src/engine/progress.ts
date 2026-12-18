/** Phase 3 progression state: quests, donations & milestones, blueprints, tool levels, buffs, displays, board. */
import { type Orders, loadOrders } from './mailOrder';
import { ITEMS } from '../data/items';
import type { Print } from './album';
import type { PetState } from '../data/pets';
import type { Spill, Stolen } from './risk';
import { freshArtisan, type ArtisanSave } from './artisan';
import { freshDigs, type DigSave } from './digs';
import { freshFarm, loadFarm, type FarmSave } from './farm';
import { PET_KINDS } from '../data/pets';
import { FORGE_LINES, type ForgeLine } from '../data/gear';
import { MILESTONES, Milestone, ToolLine, ALL_TOOL_LINES } from '../data/economy';
import { QUESTS, TRAILS, TrailSpec } from '../data/quests';
import { getMapDef } from '../data/maps';
import { SOLID_GROUND, WADE_GROUND, objProps } from '../data/tiles';
import type { MapId } from '../data/mapgen';
import { CRYPTIDS } from '../data/cryptids';
import { REASONS } from '../data/campaign';
import type { Reason } from '../data/campaign';
import { freshMine, loadMine } from '../data/mine';
import type { MineSave } from '../data/mine';
import { FilmState, freshFilm, loadFilm } from '../data/film';
import { freshResonance, loadResonance, type ResonanceSave } from '../data/resonance';
import { loadDrops, type GroundDrop } from './drops';

/** One species in the Angler's Catalogue. */
export interface AnglerRec { n: number; rec: number; q: number; perfect?: number }

export interface QuestState {
  stage: number;
  done: boolean;
  /** Collected trail items (sketch pages) by track index. */
  found: number[];
}

/** Valley Resonance's fields (resonancePath, resonanceScore, ...) sit at the top level of the progress save, all optional. */
export interface ProgressSave extends Partial<ResonanceSave> {
  quests: Record<string, QuestState>;
  donated: string[];
  claimed: number[];
  blueprints: string[];
  tools: Partial<Record<ToolLine, number>>;
  forge?: { line: ForgeLine; ready: number } | null;
  buffs: { stealth: number; calm: number; haul?: number; lucky?: number };
  boardDay: number;
  displays: Record<string, string>;
  archiveRead: boolean;
  // Phase 4 campaign
  act?: number;
  flags?: string[];
  pages?: number[];
  visited?: string[];
  encyclopedia?: string[];
  friends?: Record<string, { pts: number; talk: number; gift: number; claimed: number[]; known: string[] }>;
  // Narrative polish pass
  reason?: string;
  story?: Record<string, string>;
  orders?: Orders;
  conduct?: Record<string, number>;
  mail?: Record<string, number>;
  radioDay?: number;
  festRollDay?: number;
  firstFest?: number;
  // Pass B
  days?: Record<string, number>;
  // Pass C
  album?: Print[];
  sermons?: string[];
  /** The Angler's Catalogue: per species, catches, record length (inches) and best quality. */
  angler?: Record<string, AnglerRec>;
  spill?: Spill | null;
  skills?: Record<string, number>;
  artisan?: ArtisanSave;
  digs?: DigSave;
  farm?: FarmSave;
  profs?: Record<string, string>;
  stolen?: Stolen[];
  barks?: Record<string, number>;
  pet?: PetState | null;
  mine?: MineSave;
  /** Cryptid id -> last day it is still wary of you after a bolt or a forced retreat. */
  wary?: Record<string, number>;
  /** Exposed frames, the darkroom drop-off, and developed negatives (src/engine/film.ts). */
  film?: FilmState;
  /** Items set down on the ground (src/engine/drops.ts). */
  drops?: GroundDrop[];
}

export interface Track {
  x: number;
  y: number;
  kind: 'paw' | 'boot' | 'page' | 'book';
  /** Direction hint toward the next track. */
  hint: string;
}

/** Shaped Artisan save: drop malformed machines/taps/racks instead of trusting a raw shallow spread. */
function loadArtisan(d: unknown): ArtisanSave {
  const out = freshArtisan();
  if (!d || typeof d !== 'object') return out;
  const s = d as Record<string, unknown>;
  if (s.machines && typeof s.machines === 'object') {
    for (const [k, m] of Object.entries(s.machines as Record<string, unknown>)) {
      if (!m || typeof m !== 'object') continue;
      const r = m as Record<string, unknown>;
      if (typeof r.out !== 'string' || !ITEMS[r.out]) continue;
      const n = typeof r.n === 'number' && Number.isFinite(r.n) && r.n >= 1 ? Math.floor(r.n) : 1;
      const ready = typeof r.ready === 'number' && Number.isFinite(r.ready) ? Math.max(0, Math.floor(r.ready)) : 0;
      out.machines[k] = { out: r.out, n, ready };
    }
  }
  if (s.taps && typeof s.taps === 'object') {
    for (const [k, v] of Object.entries(s.taps as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v)) out.taps[k] = Math.max(0, Math.floor(v));
    }
  }
  if (s.racks && typeof s.racks === 'object') {
    for (const [k, r] of Object.entries(s.racks as Record<string, unknown>)) {
      if (!r || typeof r !== 'object') continue;
      const q = r as Record<string, unknown>;
      if (typeof q.id !== 'string' || !ITEMS[q.id]) continue;
      const qual: 0 | 1 | 2 = q.q === 1 || q.q === 2 ? q.q : 0;
      const since = typeof q.since === 'number' && Number.isFinite(q.since) ? Math.max(0, Math.floor(q.since)) : 0;
      out.racks[k] = { id: q.id, q: qual, since };
    }
  }
  return out;
}

/** Shaped Digs save: string lists, snapshot, stars and the pending-review queue. */
function loadDigs(d: unknown): DigSave {
  const out = freshDigs();
  if (!d || typeof d !== 'object') return out;
  const s = d as Record<string, unknown>;
  const strs = (v: unknown): string[] => Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  out.spots = strs(s.spots);
  out.artifacts = strs(s.artifacts);
  out.minerals = strs(s.minerals);
  out.shipped = strs(s.shipped);
  out.crafted = strs(s.crafted);
  if (s.snap && typeof s.snap === 'object') {
    const n = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
    const sn = s.snap as Record<string, unknown>;
    out.snap = { shipped: n(sn.shipped), logged: n(sn.logged), rare: n(sn.rare), museum: n(sn.museum), projects: n(sn.projects), sermons: n(sn.sermons) };
  }
  if (s.stars && typeof s.stars === 'object') {
    for (const [y, v] of Object.entries(s.stars as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v)) out.stars[y] = Math.max(0, Math.min(4, Math.floor(v)));
    }
  }
  const seen = new Set<number>();
  out.pending = Array.isArray(s.pending) ? s.pending.filter((y): y is number => typeof y === 'number' && Number.isInteger(y) && y >= 1 && !seen.has(y) && !!seen.add(y)) : [];
  return out;
}

export class Progress {
  quests: Record<string, QuestState> = {};
  donated = new Set<string>();
  claimed = new Set<number>();
  blueprints = new Set<string>();
  tools: Record<ToolLine, number> = { machete: 0, waders: 0, lantern: 0, camera: 0, pack: 0, pockets: 0, boots: 0, rod: 0, hoe: 0, can: 0, axe: 0, pick: 0 };
  /** A tool at Caleb's forge: which line, and the morning it's ready. */
  forge: { line: ForgeLine; ready: number } | null = null;
  buffs = { stealth: 0, calm: 0, haul: 0, lucky: 0 };
  boardDay = 0;
  /** "MAP:tileIndex" -> displayed specimen item id (cabin pedestals). */
  displays: Record<string, string> = {};
  archiveRead = false;
  /** Campaign act (1-4, 5 = epilogue / post-game). */
  act = 1;
  /** Story flags: journal, agnes, festival, mine, finale... */
  flags = new Set<string>();
  /** Recovered Vance journal pages (0 = the burned journal itself). */
  pages = new Set<number>([0]);
  visited = new Set<string>();
  /** Hollow Encyclopedia entries unlocked (data/encyclopedia.ts). */
  encyclopedia = new Set<string>();
  /** Townsfolk friendships (see src/engine/friends.ts). */
  friends: Record<string, { pts: number; talk: number; gift: number; claimed: number[]; known: string[] }> = {};
  /** Why you took the fire-watch job (chosen on the drive up). */
  reason: Reason | null = null;
  /** Story choices and their dates: key -> value (engine/story.ts). 'past' = what you lost or left. */
  story: Record<string, string> = {};
  /** Mail-order seeds: ordered today, waiting on the porch, or for Caleb to hand over (engine/mailOrder.ts). */
  orders: Orders = { pending: [], porch: [], hand: [], standing: [] };
  /** How you have treated the wild, counted quietly (engine/story.ts regard()). */
  conduct: Record<string, number> = {};
  /** Story letters: id -> the day they arrive in the cabin mailbox. Read ones get a `read_<id>` flag. */
  mail: Record<string, number> = {};
  /** Last night you checked in on the porch radio. */
  radioDay = 0;
  /** Last festival night you had a campfire pepperoni roll. */
  festRollDay = 0;
  /** The day of the first Folklore Festival (the Act II climax). */
  firstFest = 0;
  /**
   * Day markers for once-a-day things: 'scene' (last heart scene), 'visit_<cryptid>'
   * (homestead visits), 'rescue' (kids lost at the sawmill), 'foresight', 'porchMusic'.
   */
  days: Record<string, number> = {};
  /** Field Photo Album prints. */
  album: Print[] = [];
  /** Sermon titles heard, in order (the Ranger's Record reads this). */
  sermons: string[] = [];
  /** The Angler's Catalogue (fish id -> catches, record length, best quality). */
  angler: Record<string, AnglerRec> = {};
  /** Your pack, spilled where a cryptid knocked you down (one at a time). */
  spill: Spill | null = null;
  /** Things a trickster took, and the day they turn up again. */
  stolen: Stolen[] = [];
  /** Skill XP by skill id (data/skills.ts). */
  skills: Record<string, number> = {};
  /** Machines running, taps in trees, jars on the cellar racks (engine/artisan.ts). */
  artisan: ArtisanSave = freshArtisan();
  /** Dig spots, the museum's new wings, completion tallies and Caleb's year-end stars (engine/digs.ts). */
  digs: DigSave = freshDigs();
  /** Fruit trees, berry canes, the barn's loft and animals (engine/farm.ts). */
  farm: FarmSave = freshFarm();
  /** Professions taken: '<skill>5' / '<skill>10' -> profession id. */
  profs: Record<string, string> = {};
  /** Reaction lines already said: "npc:bark" -> day. */
  barks: Record<string, number> = {};
  /** Your cabin companion (null = none yet). */
  pet: PetState | null = null;
  /** The Deep Seam (post-epilogue mine expansion). */
  mine: MineSave = freshMine();
  /** Cryptid id -> last day it keeps its distance after you spooked it. */
  wary: Record<string, number> = {};
  /** Film: exposed frames, Amara's darkroom, and the negatives waiting at the diner. */
  film: FilmState = freshFilm();
  /** Valley Resonance: the three paths, the Choir, the altars (engine/resonance.ts). */
  resonance: ResonanceSave = freshResonance();
  /** Items set down from the bag, lying where you left them (engine/drops.ts). */
  drops: GroundDrop[] = [];
  private trailCache = new Map<string, Track[]>();

  constructor() {
    for (const q of QUESTS) this.quests[q.id] = { stage: 0, done: false, found: [] };
  }

  /* ---- persistence ---- */
  toSave(): ProgressSave {
    return {
      quests: this.quests, donated: [...this.donated], claimed: [...this.claimed], blueprints: [...this.blueprints],
      tools: { ...this.tools }, buffs: { ...this.buffs }, boardDay: this.boardDay, displays: { ...this.displays }, archiveRead: this.archiveRead,
      act: this.act, flags: [...this.flags], pages: [...this.pages], visited: [...this.visited], encyclopedia: [...this.encyclopedia], friends: JSON.parse(JSON.stringify(this.friends)),
      reason: this.reason ?? undefined, story: { ...this.story }, orders: JSON.parse(JSON.stringify(this.orders)) as Orders, conduct: { ...this.conduct }, mail: { ...this.mail }, radioDay: this.radioDay, festRollDay: this.festRollDay, firstFest: this.firstFest,
      days: { ...this.days },
      album: this.album.map((p) => ({ ...p })), sermons: [...this.sermons], angler: JSON.parse(JSON.stringify(this.angler)) as Record<string, AnglerRec>, spill: this.spill ? { ...this.spill, items: this.spill.items.map((i) => [...i] as [string, number]) } : null, stolen: this.stolen.map((s) => ({ ...s })), skills: { ...this.skills }, artisan: JSON.parse(JSON.stringify(this.artisan)) as ArtisanSave, digs: JSON.parse(JSON.stringify(this.digs)) as DigSave, forge: this.forge ? { ...this.forge } : null, farm: JSON.parse(JSON.stringify(this.farm)) as FarmSave, profs: { ...this.profs }, barks: { ...this.barks }, pet: this.pet ? { ...this.pet } : null,
      mine: JSON.parse(JSON.stringify(this.mine)), wary: { ...this.wary },
      film: { ...this.film, frames: this.film.frames.map((f) => ({ ...f })), hunches: this.film.hunches.map((h) => ({ ...h })), stakeouts: this.film.stakeouts.map((s) => ({ ...s })) },
      drops: this.drops.map((d) => ({ ...d })),
      ...this.resonance, convertedNpcs: [...this.resonance.convertedNpcs], altarBoons: { ...this.resonance.altarBoons }, altarsAwake: [...this.resonance.altarsAwake],
    };
  }

  static load(d: Partial<ProgressSave> | undefined): Progress {
    const p = new Progress();
    if (!d) return p;
    for (const [id, q] of Object.entries(d.quests ?? {})) if (p.quests[id]) p.quests[id] = { stage: q.stage ?? 0, done: !!q.done, found: q.found ?? [] };
    p.donated = new Set((d.donated ?? []).filter((id) => CRYPTIDS.some((c) => c.id === id)));
    p.claimed = new Set(d.claimed ?? []);
    p.blueprints = new Set(d.blueprints ?? []);
    for (const t of ALL_TOOL_LINES) p.tools[t] = Math.max(0, Math.min(3, d.tools?.[t] ?? 0));
    p.forge = d.forge && (FORGE_LINES as readonly string[]).includes(d.forge.line) ? { line: d.forge.line, ready: d.forge.ready | 0 } : null;
    p.buffs = { stealth: d.buffs?.stealth ?? 0, calm: d.buffs?.calm ?? 0, haul: d.buffs?.haul ?? 0, lucky: d.buffs?.lucky ?? 0 };
    p.boardDay = d.boardDay ?? 0;
    p.displays = { ...(d.displays ?? {}) };
    p.archiveRead = !!d.archiveRead;
    p.act = Math.min(5, Math.max(1, d.act ?? 1));
    p.flags = new Set(d.flags ?? []);
    p.pages = new Set([0, ...(d.pages ?? [])]);
    p.visited = new Set(d.visited ?? []);
    p.encyclopedia = new Set((d.encyclopedia ?? []).filter((x) => typeof x === "string"));
    p.friends = JSON.parse(JSON.stringify(d.friends ?? {}));
    p.reason = REASONS.includes(d.reason as Reason) ? d.reason as Reason : null;
    p.story = {}; for (const [k, v] of Object.entries(d.story ?? {})) if (typeof v === 'string') p.story[k] = v;
    p.orders = loadOrders(d.orders);
    p.conduct = {}; for (const [k, v] of Object.entries(d.conduct ?? {})) if (typeof v === 'number' && isFinite(v)) p.conduct[k] = v;
    p.mail = { ...(d.mail ?? {}) };
    p.radioDay = d.radioDay ?? 0;
    p.festRollDay = d.festRollDay ?? 0;
    p.firstFest = d.firstFest ?? 0;
    p.days = { ...(d.days ?? {}) };
    p.album = (d.album ?? []).map((x) => ({ ...x }));
    p.spill = d.spill && Array.isArray(d.spill.items) ? { ...d.spill, items: d.spill.items.map((i) => [i[0], i[1]] as [string, number]) } : null;
    p.artisan = loadArtisan(d.artisan);
    p.farm = loadFarm(d.farm);
    p.digs = loadDigs(d.digs);
    // Old saves where Rowan was missed (or warned off) still have the mentor flag: treat him as gone.
    if (p.story.rowan === 'alone' || p.story.rowan === 'warned') p.flags.add('rowan_gone');
    p.skills = {}; for (const [k, v] of Object.entries(d.skills ?? {})) if (typeof v === 'number' && isFinite(v)) p.skills[k] = Math.max(0, v);
    p.profs = {}; for (const [k, v] of Object.entries(d.profs ?? {})) if (typeof v === 'string') p.profs[k] = v;
    p.stolen = Array.isArray(d.stolen) ? d.stolen.map((x) => ({ ...x })) : [];
    p.sermons = Array.isArray(d.sermons) ? d.sermons.filter((s) => typeof s === 'string').slice(-200) : [];
    p.barks = { ...(d.barks ?? {}) };
    p.angler = {};
    for (const [k, v] of Object.entries(d.angler ?? {})) if (v && typeof v === 'object' && typeof v.n === 'number') p.angler[k] = { n: Math.max(0, v.n | 0), rec: typeof v.rec === 'number' && isFinite(v.rec) ? v.rec : 0, q: typeof v.q === 'number' ? Math.max(0, Math.min(2, v.q | 0)) : 0, perfect: typeof v.perfect === 'number' ? v.perfect | 0 : 0 };
    p.pet = d.pet && PET_KINDS.includes(d.pet.kind) ? { ...d.pet } : null;
    p.mine = loadMine(d.mine);
    p.wary = { ...(d.wary ?? {}) };
    p.film = loadFilm(d.film);
    p.drops = loadDrops(d.drops);
    p.resonance = loadResonance(d);
    // The Archive Basement now opens at 6 donations (was 8): don't announce it twice to older saves.
    if (p.claimed.has(8)) p.claimed.add(6);
    return p;
  }

  /* ---- quests ---- */
  stage(id: string): number { return this.quests[id]?.stage ?? 0; }
  done(id: string): boolean { return !!this.quests[id]?.done; }
  active(id: string): boolean { const q = this.quests[id]; return !!q && q.stage > 0 && !q.done; }
  setStage(id: string, stage: number): void { this.quests[id].stage = stage; }
  complete(id: string): void { this.quests[id].done = true; }

  /* ---- donations & milestones ---- */
  get donations(): number { return this.donated.size; }
  has(flag: NonNullable<Milestone['flag']>): boolean {
    const m = MILESTONES.find((x) => x.flag === flag);
    return !!m && this.donations >= m.count;
  }
  /** The last day this cryptid is still wary of you (0 = not wary). */
  waryUntil(id: string): number { return this.wary[id] ?? 0; }
  markWary(id: string, untilDay: number): void { this.wary[id] = untilDay; }

  /** Milestones reached but not yet announced. */
  newlyReached(): Milestone[] {
    const out = MILESTONES.filter((m) => this.donations >= m.count && !this.claimed.has(m.count));
    for (const m of out) this.claimed.add(m.count);
    return out;
  }

  /* ---- quest trails ---- */
  trail(spec: TrailSpec): Track[] {
    const key = `${spec.quest}:${spec.stage}`;
    let t = this.trailCache.get(key);
    if (t) return t;
    t = layTrail(spec);
    this.trailCache.set(key, t);
    return t;
  }

  /** Tracks visible on a map right now. */
  tracksOn(map: MapId): Array<{ spec: TrailSpec; tracks: Track[] }> {
    const out: Array<{ spec: TrailSpec; tracks: Track[] }> = [];
    for (const spec of TRAILS) if (spec.map === map && this.stage(spec.quest) === spec.stage && !this.done(spec.quest)) out.push({ spec, tracks: this.trail(spec) });
    return out;
  }

  trailEnd(quest: string): [number, number] | null {
    const spec = TRAILS.find((s) => s.quest === quest);
    if (!spec) return null;
    const t = this.trail(spec);
    const last = t[t.length - 1];
    return last ? [last.x, last.y] : null;
  }
}

/** BFS the generated map (no briars, optional wading) and drop tracks along the path. */
export function layTrail(spec: TrailSpec): Track[] {
  const d = getMapDef(spec.map);
  const W = d.w, Hh = d.h;
  const ok = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= W || y >= Hh) return false;
    const i = y * W + x, g = d.ground[i];
    if (SOLID_GROUND.has(g)) return false;
    if (!spec.waders && WADE_GROUND.has(g)) return false;
    return !objProps(d.objects[i]).solid && !d.portals.some((p) => x >= p.x && y >= p.y && x < p.x + p.w && y < p.y + p.h);
  };
  const start = spec.from;
  const prev = new Int32Array(W * Hh).fill(-2);
  const q: number[] = [start[1] * W + start[0]];
  prev[q[0]] = -1;
  let best = q[0], bestD = Infinity;
  for (let h = 0; h < q.length; h++) {
    const cur = q[h], cx = cur % W, cy = Math.floor(cur / W);
    const dd = Math.abs(cx - spec.to[0]) + Math.abs(cy - spec.to[1]);
    if (dd < bestD) { bestD = dd; best = cur; if (dd === 0) break; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy, ni = ny * W + nx;
      if (ok(nx, ny) && prev[ni] === -2) { prev[ni] = cur; q.push(ni); }
    }
  }
  const path: number[] = [];
  for (let c = best; c !== -1; c = prev[c]) path.push(c);
  path.reverse();
  const pts = path.map((i) => [i % W, Math.floor(i / W)] as [number, number]);
  const dirWord = (a: [number, number], b: [number, number]) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const ns = dy < -1 ? 'north' : dy > 1 ? 'south' : '';
    const ew = dx < -1 ? 'west' : dx > 1 ? 'east' : '';
    return ns && ew ? `${ns}-${ew}` : ns || ew || 'onward';
  };
  const out: Track[] = [];
  if (spec.kind === 'page') {
    const n = pts.length;
    for (const f of [0.3, 0.55, 0.8]) { const p = pts[Math.floor(n * f)]; out.push({ x: p[0], y: p[1], kind: 'page', hint: '' }); }
    const end = pts[n - 1];
    out.push({ x: end[0], y: end[1], kind: 'book', hint: '' });
    return out;
  }
  const step = 4;
  const idx: number[] = [];
  for (let i = 3; i < pts.length - 2; i += step) idx.push(i);
  idx.forEach((pi, k) => {
    const nextI = k + 1 < idx.length ? idx[k + 1] : pts.length - 1;
    out.push({ x: pts[pi][0], y: pts[pi][1], kind: spec.kind as 'paw' | 'boot', hint: dirWord(pts[pi], pts[nextI]) });
  });
  const end = pts[pts.length - 1];
  out.push({ x: end[0], y: end[1], kind: spec.kind as 'paw' | 'boot', hint: 'here' });
  return out;
}
