/** Cryptid-Dex (Tab): list with silhouettes + mastery stars, detail page with Rare Variant toggles. */
import { rumorLine } from '../engine/presence';
import { speakerName } from './speaker';
import type { SpeakerId } from './speaker';

/** Who told you a jotted rumor ("MABEL", "OPA WALTER"). */
const heardBy = (id: string): string => speakerName(id as SpeakerId);
import type { Game } from '../engine/game';
import type { Overlay } from './overlay';
import { CRYPTIDS, HOLLER_CRYPTIDS, CryptidDef, Variant } from '../data/cryptids';
import { MAP_NAMES } from '../data/maps';
import { ITEMS } from '../data/items';
import { cryptidFrame, cryptidSilhouette } from '../graphics/cryptidSprites';
import { drawCryptidFx } from '../graphics/cryptidFx';
import { drawText, drawTextCentered, drawTextRight, wrapText } from '../graphics/font';
import { hex, P } from '../graphics/palette';
import { sfx } from '../audio/sfx';
import { dexTotals, stars } from '../engine/dex';
import { drawStar } from '../engine/encounter';
import { panel, inRect, Rect } from './panel';
import { JournalMenu } from './menus';
import { touchOn } from '../util';
import { LORE } from '../data/lore';
import { REGIONAL, REGIONAL_LORE, stopOfCreature } from '../data/regional';
import { dexEntry, regionalTotals, railOpen } from '../engine/rail';

const VARIANTS: Variant[] = ['normal', 'albino', 'static'];
const SHORT_MAP: Record<string, string> = {
  CABIN_YARD: 'Cabin Yard', PINE_TRAIL_AND_ORCHARD: 'Pine Trail', CRANBERRY_BOG_AND_SPRINGS: 'Cranberry Glades',
  OLD_GROWTH_AND_SAWMILL: 'Old Growth', RADIO_RIDGE_AND_CROSSROADS: 'Radio Ridge',
  BARRENS_PLATEAU: 'High Barrens', BARRENS_CRAGS: 'The Crags',
  TIDEWATER_MARSH: 'Salt Marsh', TIDEWATER_BAY: 'Tidewater Bay', TIDEWATER_GAUGE: 'Tide-Gauge House',
};

function habitat(c: CryptidDef): string {
  const maps = c.maps.map((m) => SHORT_MAP[m] ?? MAP_NAMES[m]).join(' / ');
  return c.zones ? `${maps} (${c.zones.join(', ')})` : maps;
}

function when(c: CryptidDef): string {
  const t = c.times === 'ANY' ? 'Any time' : c.times.map((x) => (x === 'WITCHING' ? 'Witching Hr' : x[0] + x.slice(1).toLowerCase())).join(', ');
  const w = c.weather === 'ANY' ? 'any weather' : c.weather.map((x) => x.toLowerCase()).join('/');
  let s = `${t}; ${w}`;
  if (c.stormAnyTime) s += ' (or any storm)';
  if (c.fullMoon) s += '; FULL MOON only';
  return s;
}

export class DexMenu implements Overlay {
  closed = false;
  private idx = 0;
  private scroll = 0;
  private mode: 'list' | 'detail' | 'lore' = 'list';
  /** Page of the lore view (long entries page with A). */
  private lorePage = 0;
  private lorePages = 1;
  /** The LORE button on the detail page (for taps). */
  private loreBtn: Rect | null = null;
  private variant = 0;
  /** HOLLER (the 37) or REGIONAL (the Rail Pass stops' creatures, kept apart). */
  private tab: 'holler' | 'regional' = 'holler';
  private tabRects: Rect[] = [];
  private list(): readonly CryptidDef[] { return this.tab === 'regional' ? REGIONAL : CRYPTIDS; }
  private regionalOn(game: Game): boolean { return railOpen(game) || REGIONAL.some((c) => game.rail.dex[c.id]?.seen); }
  private num(c: CryptidDef): string {
    if (this.tab !== 'regional') return String(c.num).padStart(2, '0');
    const stop = stopOfCreature(c);
    return `${stop === 'tidewater' ? 'C' : stop === 'ghost' ? 'G' : 'R'}${c.num}`;
  }
  private switchTab(game: Game, t: 'holler' | 'regional'): void {
    if (t === this.tab || (t === 'regional' && !this.regionalOn(game))) return;
    this.tab = t; this.idx = 0; this.scroll = 0; this.mode = 'list'; sfx.open();
  }

  private box(game: Game): Rect {
    const w = Math.min(game.w - 6, 300), h = Math.min(game.h - 30, 200);
    return { x: Math.floor((game.w - w) / 2), y: Math.max(2, Math.floor((game.h - h) / 2) - 10), w, h };
  }

  private rows(game: Game): number {
    return Math.max(4, Math.floor((this.box(game).h - 30) / 13));
  }

  update(game: Game): void {
    const inp = game.input;
    const LIST = this.list();
    const n = LIST.length;
    if (inp.pressed('dex')) { this.closed = true; sfx.open(); game.openOverlay(new JournalMenu()); return; }
    if (inp.pressed('tap')) { this.switchTab(game, this.tab === 'holler' ? 'regional' : 'holler'); return; }
    for (const t of inp.taps) {
      const hit = this.tabRects.findIndex((r) => inRect(r, t.x, t.y));
      if (hit >= 0) { this.switchTab(game, hit === 0 ? 'holler' : 'regional'); return; }
    }
    if (this.mode === 'list') {
      const prev = this.idx;
      if (inp.repeat('up')) this.idx = (this.idx + n - 1) % n;
      if (inp.repeat('down')) this.idx = (this.idx + 1) % n;
      if (inp.repeat('left')) this.idx = Math.max(0, this.idx - this.rows(game));
      if (inp.repeat('right')) this.idx = Math.min(n - 1, this.idx + this.rows(game));
      if (prev !== this.idx) sfx.blip();
      let open = inp.pressed('a');
      const B = this.box(game);
      for (const t of inp.taps) {
        if (!inRect(B, t.x, t.y)) { this.closed = true; sfx.cancel(); return; }
        const row = Math.floor((t.y - (B.y + 16)) / 13);
        if (row >= 0 && row < this.rows(game)) { const i = this.scroll + row; if (i < n) { if (i === this.idx) open = true; this.idx = i; } }
      }
      if (open) { this.mode = 'detail'; this.variant = 0; sfx.confirm(); }
      if (inp.pressed('b')) { this.closed = true; sfx.cancel(); }
    } else if (this.mode === 'lore') {
      if (inp.repeat('up')) { this.idx = (this.idx + n - 1) % n; this.lorePage = 0; sfx.blip(); }
      if (inp.repeat('down')) { this.idx = (this.idx + 1) % n; this.lorePage = 0; sfx.blip(); }
      if (inp.pressed('a') || inp.taps.length || inp.repeat('right')) {
        if (this.lorePage + 1 < this.lorePages) { this.lorePage++; sfx.blip(); } else { this.mode = 'detail'; sfx.cancel(); }
      }
      if (inp.repeat('left') && this.lorePage > 0) { this.lorePage--; sfx.blip(); }
      if (inp.pressed('b')) { this.mode = 'detail'; sfx.cancel(); }
    } else {
      const openLore = () => { this.mode = 'lore'; this.lorePage = 0; sfx.open(); };
      if (inp.repeat('up')) { this.idx = (this.idx + n - 1) % n; this.variant = 0; sfx.blip(); }
      if (inp.repeat('down')) { this.idx = (this.idx + 1) % n; this.variant = 0; sfx.blip(); }
      if (inp.repeat('left')) { this.variant = (this.variant + 2) % 3; sfx.blip(); }
      if (inp.pressed('a') && dexEntry(game, LIST[this.idx].id).seen) openLore();
      else if (inp.taps.some((t) => this.loreBtn && inRect(this.loreBtn, t.x, t.y))) openLore();
      else if (inp.repeat('right') || inp.taps.length) { this.variant = (this.variant + 1) % 3; sfx.blip(); }
      if (inp.pressed('b')) { this.mode = 'list'; sfx.cancel(); }
    }
    const rows = this.rows(game);
    if (this.idx < this.scroll) this.scroll = this.idx;
    if (this.idx >= this.scroll + rows) this.scroll = this.idx - rows + 1;
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const B = this.box(game);
    panel(g, B.x, B.y, B.w, B.h, 'paper');
    const tot = dexTotals(game.dex);
    this.drawTabs(game, g, B);
    if (this.mode === 'list') this.drawList(game, g, B, tot);
    else if (this.mode === 'lore') this.drawLore(game, g, B);
    else this.drawDetail(game, g, B);
  }

  /** HOLLER / REGIONAL pills above the panel. */
  private drawTabs(game: Game, g: CanvasRenderingContext2D, B: Rect): void {
    this.tabRects = [];
    if (!this.regionalOn(game)) return;
    const tabs: Array<['holler' | 'regional', string]> = [['holler', 'HOLLER DEX'], ['regional', 'REGIONAL DEX']];
    let x = B.x + 4;
    for (const [id, label] of tabs) {
      const w = label.length * 4 + 8, r = { x, y: Math.max(0, B.y - 9), w, h: 9 };
      this.tabRects.push(r);
      g.fillStyle = hex(id === this.tab ? P.CRAN : P.RUST); g.fillRect(r.x, r.y, r.w, r.h);
      drawText(g, label, r.x + 4, r.y + 2, id === this.tab ? P.LANTERN : P.AMBER);
      x += w + 2;
    }
  }

  private drawList(game: Game, g: CanvasRenderingContext2D, B: Rect, tot: ReturnType<typeof dexTotals>): void {
    const LIST = this.list();
    if (this.tab === 'regional') {
      const rt = regionalTotals(game);
      drawText(g, 'REGIONAL DEX: R BARRENS / C TIDEWATER / G CINDERBANK', B.x + 5, B.y + 5, P.CRAN);
      drawTextRight(g, `LOGGED ${rt.logged}/${LIST.length}  RARE ${rt.rare}/${LIST.length}`, B.x + B.w - 5, B.y + 5, P.RUST);
    } else {
      drawText(g, 'CRYPTID-DEX', B.x + 5, B.y + 5, P.CRAN);
      drawTextRight(g, `LOGGED ${tot.logged}/${HOLLER_CRYPTIDS.length}  RARE ${tot.rare}/${HOLLER_CRYPTIDS.length}  ${tot.entries}/${HOLLER_CRYPTIDS.length * 2}`, B.x + B.w - 5, B.y + 5, P.RUST);
    }
    const rows = this.rows(game);
    for (let r = 0; r < rows; r++) {
      const i = this.scroll + r;
      if (i >= LIST.length) break;
      const c = LIST[i];
      const e = dexEntry(game, c.id);
      const y = B.y + 16 + r * 13;
      const sel = i === this.idx;
      if (sel) { g.fillStyle = hex(P.AMBER); g.fillRect(B.x + 3, y - 1, B.w - 6, 13); }
      const spr = e.logged ? cryptidFrame(c.id, 'normal', Math.floor(game.time * 2) % 2) : e.seen ? cryptidSilhouette(c.id) : null;
      if (spr) g.drawImage(spr, B.x + 5, y - 1, 12, 12);
      else { g.fillStyle = hex(P.RUST); g.fillRect(B.x + 7, y + 1, 8, 8); drawText(g, '?', B.x + 10, y + 2, P.LANTERN); }
      drawText(g, this.num(c), B.x + 20, y + 3, sel ? P.VOID : P.RUST);
      drawText(g, e.seen ? c.name : e.rumor ? '(RUMORED)' : '?????', B.x + 32, y + 3, sel ? P.VOID : e.logged ? P.CRAN : P.RUST);
      const st = stars(e);
      for (let k = 0; k < 3; k++) drawStar(g, B.x + B.w - 46 + k * 7, y + 3, k < st, P.RED, sel ? P.LANTERN : P.AMBER);
      if (e.albino) { g.fillStyle = hex(P.FOG); g.fillRect(B.x + B.w - 22, y + 3, 4, 5); }
      if (e.static) { g.fillStyle = hex(P.MIST); g.fillRect(B.x + B.w - 16, y + 3, 4, 5); }
      drawText(g, `T${c.tier}`, B.x + B.w - 11, y + 3, P.VIOLET);
    }
    // scrollbar
    const track = rows * 13, th = Math.min(track, Math.max(6, Math.floor((track * rows) / LIST.length)));
    g.fillStyle = hex(P.RUST);
    g.fillRect(B.x + B.w - 3, B.y + 16 + Math.floor(((track - th) * this.scroll) / Math.max(1, LIST.length - rows)), 1, th);
    const tabHint = this.regionalOn(game) && !touchOn() ? '  T: TAB' : '';
    drawText(g, touchOn() ? 'A: DETAILS  L/R: PAGE  DEX: JOURNAL  B: CLOSE' : `A: DETAILS  L/R: PAGE  TAB: JOURNAL${tabHint}  B: CLOSE`, B.x + 5, B.y + B.h - 9, P.RUST);
  }

  private drawDetail(game: Game, g: CanvasRenderingContext2D, B: Rect): void {
    const c = this.list()[this.idx];
    const e = dexEntry(game, c.id);
    const st = stars(e);
    const v = VARIANTS[this.variant];
    const loggedV = v === 'normal' ? e.logged : e[v];
    drawText(g, `NO.${this.num(c)} ${e.seen ? c.name : '?????'}`, B.x + 5, B.y + 5, P.CRAN);
    drawTextRight(g, `TIER ${c.tier}`, B.x + B.w - 5, B.y + 5, P.VIOLET);
    // Portrait frame
    const s = B.h >= 170 ? 3 : 2;
    const fw = 24 * s + 8;
    g.fillStyle = hex(P.RUST); g.fillRect(B.x + 5, B.y + 15, fw, fw);
    g.fillStyle = hex(v === 'albino' ? P.TWILIGHT : v === 'static' ? P.SHADOW : P.FOG); g.fillRect(B.x + 6, B.y + 16, fw - 2, fw - 2);
    const spr = loggedV ? cryptidFrame(c.id, v, Math.floor(game.time * 2.4)) : e.seen ? cryptidSilhouette(c.id) : null;
    if (spr) g.drawImage(spr, B.x + 9, B.y + 19, 24 * s, 24 * s);
    if (loggedV) drawCryptidFx(g, v, { x: B.x + 9, y: B.y + 19, w: 24 * s, h: 24 * s, scale: s, time: game.time, seed: c.num });
    else drawTextCentered(g, '?', B.x + 5 + fw / 2, B.y + 15 + fw / 2 - 2, P.RUST, undefined, 2);
    const vy = B.y + 17 + fw;
    ['NORMAL', 'ALBINO', 'STATIC'].forEach((label, i) => {
      const have = i === 0 ? e.logged : i === 1 ? e.albino : e.static;
      const sel = i === this.variant;
      drawText(g, (sel ? '>' : ' ') + label, B.x + 5, vy + i * 8, sel ? P.CRAN : have ? P.RUST : P.AMBER);
      if (have) { g.fillStyle = hex(P.FOREST); g.fillRect(B.x + 35, vy + i * 8 + 1, 3, 3); }
    });
    for (let k = 0; k < 3; k++) drawStar(g, B.x + 5 + k * 7, vy + 26, k < st, P.RED, P.AMBER);
    drawText(g, ['UNSEEN', 'SIGHTING', 'BEHAVIOR', 'GOLD'][st], B.x + 28, vy + 26, P.RUST);

    // Notes column
    const nx = B.x + fw + 10, nw = B.x + B.w - 5 - nx;
    let ny = B.y + 16;
    const para = (label: string, text: string, color: number = P.RUST) => {
      const lines = wrapText(`${label}${text}`, nw);
      for (const l of lines) { if (ny > B.y + B.h - 18) return; drawText(g, l, nx, ny, color); ny += 7; }
      ny += 2;
    };
    const archived = game.progress.archiveRead && c.tier === 4 && this.tab === 'holler';
    if (!e.seen && this.tab === 'regional') {
      para('', stopOfCreature(c) === 'tidewater' ? 'Not seen yet. Down at Tidewater: the bay, the bars at low water, the marsh, at different hours and tides. The foghorn calls the coastal ones in.'
        : stopOfCreature(c) === 'ghost' ? 'Not seen yet. Down in the gorge at Cinderbank: the river trail, the old tipple, the hemlock slopes and the overlook, at different hours. Ada Redfern knows more than she lets on, and the Signal Lantern draws the ghost-town ones out.'
        : 'Not seen yet. Up the Spruce Knob branch: the heath, the spruce, the bogs, the Crags, at different hours. Opa Walter and the village know more than they let on, and the Alphorn Call draws the shy ones out.');
    } else if (!e.seen) {
      if (e.rumor || archived) {
        para('RUMOR: ', `Townsfolk speak of something ${habitat(c).toLowerCase()} way.`, P.CRAN);
        para('ACTIVE: ', when(c));
        for (const h of e.heard ?? []) para(`${heardBy(h.by)}: `, h.note, P.FOREST);
        if (archived) para('ARCHIVE: ', c.summon ? `Summoned via ${c.summon === 'totems' ? '3 Lure Totems at dusk' : c.summon === 'chime' ? 'a Bone & Antler Chime' : 'a Copper Lightning Rod in storms'}.` : c.notes);
      } else if (rumorLine(c.id) && game.progress.donated.size >= 1) para('ON THE RADIO: ', rumorLine(c.id)!, P.RUST);
      else para('', 'No sighting yet. Explore tall grass, bog reeds, ferns, shallow water and fog at different times and weather. Townsfolk rumors help.');
    } else {
      para('', c.look, P.CRAN);
      para('HABITAT: ', habitat(c));
      para('ACTIVE: ', c.summon && st < 2 && !archived ? '??? (a summoning ritual -- see the Archive)' : when(c));
      const last = e.heard?.[e.heard.length - 1];
      para('LURE: ', st >= 2 ? c.lures.map((l) => ITEMS[l]?.name ?? l).join(', ') : last ? `??? (${heardBy(last.by)} heard: ${last.note})` : '??? (observe its behavior)');
      para('STANCES: ', st >= 2 ? c.stances.join(', ') : '???');
      para('NOTES: ', st >= 2 ? c.notes : 'Earn a 2-Star entry (favorite bait, a stance counter, or a Plaster Cast) to learn more.');
      if (e.logged) para(this.tab === 'regional' ? 'SOUVENIR: ' : 'SPECIMEN: ', c.drop.name, P.FOREST);
      para('ENCOUNTERS: ', String(e.encounters), P.AMBER);
    }
    // LORE button (A), once you've seen it.
    this.loreBtn = null;
    if (e.seen) {
      const bw = 30, bx = B.x + B.w - bw - 5, by = B.y + B.h - 12;
      this.loreBtn = { x: bx, y: by - 1, w: bw, h: 10 };
      g.fillStyle = hex(P.RUST); g.fillRect(bx, by - 1, bw, 10);
      drawTextCentered(g, 'LORE', bx + bw / 2, by + 1, P.LANTERN);
    }
    drawText(g, e.seen ? 'A: LORE  L/R: VARIANT  U/D: NEXT' : 'L/R: VARIANT  U/D: NEXT  B: LIST', B.x + 5, B.y + B.h - 9, P.RUST);
  }

  /** The legend (2 stars) and what Pine Holler says about it (3 stars), paged if long. */
  private drawLore(game: Game, g: CanvasRenderingContext2D, B: Rect): void {
    const c = this.list()[this.idx];
    const e = dexEntry(game, c.id);
    const st = stars(e);
    const lore = this.tab === 'regional' ? REGIONAL_LORE[c.id] : LORE[c.id];
    drawText(g, `NO.${this.num(c)} ${e.seen ? c.name.toUpperCase() : '?????'}: LORE`, B.x + 5, B.y + 5, P.CRAN);
    for (let k = 0; k < 3; k++) drawStar(g, B.x + B.w - 26 + k * 7, B.y + 5, k < st, P.RED, P.AMBER);
    const w = B.w - 12;
    const lines: Array<[string, number]> = [];
    const section = (title: string, text: string, color: number) => {
      if (lines.length) lines.push(['', P.RUST]);
      lines.push([title, P.CRAN]);
      for (const l of wrapText(text, w)) lines.push([l, color]);
    };
    if (!e.seen) section('UNKNOWN', 'You haven\'t seen it yet.', P.RUST);
    else {
      section('FIELD SKETCH', c.look, P.SHADOW);
      section('THE LEGEND', st >= 2 && lore ? lore.legend : 'Earn a 2-Star entry (favorite bait, a stance counter, or a Plaster Cast) to piece together the legend.', st >= 2 ? P.SHADOW : P.RUST);
      let local = lore?.local ?? '';
      if (c.id === 'sheepsquatch' && game.progress.flags.has('carving')) local = local.replace(/Its case in the museum waits for the carving he never finished\./, 'Since he came home, his finished carving stands in its museum case.');
      section(this.tab === 'regional' ? (stopOfCreature(c) === 'tidewater' ? 'ON THE BAY' : stopOfCreature(c) === 'ghost' ? 'IN THE GORGE' : 'ON THE BARRENS') : 'IN PINE HOLLER', st >= 3 && lore ? local : 'Earn a Gold entry (photo + specimen) to hear what the town says about it.', st >= 3 ? P.FOREST : P.RUST);
    }
    const per = Math.max(4, Math.floor((B.h - 30) / 7));
    this.lorePages = Math.max(1, Math.ceil(lines.length / per));
    this.lorePage = Math.min(this.lorePage, this.lorePages - 1);
    lines.slice(this.lorePage * per, (this.lorePage + 1) * per).forEach(([l, col], k) => drawText(g, l, B.x + 6, B.y + 16 + k * 7, col));
    const more = this.lorePage + 1 < this.lorePages;
    drawText(g, more ? `A: MORE (${this.lorePage + 1}/${this.lorePages})  U/D: NEXT  B: BACK` : `A/B: BACK  U/D: NEXT${this.lorePages > 1 ? `  (${this.lorePage + 1}/${this.lorePages})` : ''}`, B.x + 5, B.y + B.h - 9, P.RUST);
  }
}
