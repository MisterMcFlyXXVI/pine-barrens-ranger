/**
 * Phase 3 list-style menus built on one scrolling, tabbed ListMenu:
 * shops, Outfitter upgrades, Workbench crafting, merchants, donations,
 * the Bulletin Board and cabin display pedestals.
 */
import { lureLine } from './hud';
import { mailOrder, onOrder } from '../engine/mailOrder';
import { CABIN_UPGRADES } from '../data/artisan';
import { upgradeBlocked, upgradeBuilt, upgradePending, orderUpgrade } from '../engine/artisan';
import { skillLevel } from '../engine/skills';
import { SKILL_NAME, type SkillId } from '../data/skills';
import { boardNote } from '../engine/gazette';
import type { Game } from '../engine/game';
import type { Overlay } from './overlay';
import { CROP_SEASONS, SEASON_NAMES, seasonsLabel } from '../data/farm';
import { drawText, drawTextCentered, drawTextRight, wrapText } from '../graphics/font';
import { hex, P } from '../graphics/palette';
import { ICON, toolIconId } from '../graphics/sprites';
import { sfx } from '../audio/sfx';
import { ITEMS, CATALOG_SEEDS, CROP_BY_ID } from '../data/items';
import { stars } from '../engine/dex';
import { CRYPTID_BY_ID } from '../data/cryptids';
import { BLUEPRINTS, MERCHANT_GOODS, MILESTONES, RECIPES, ShopEntry, TOOL_LINES, UPGRADES, Recipe, type ShopLine } from '../data/economy';
import { FORGE_LINES, FORGE_NAMES, FORGE_ITEM, FORGE_COST, FORGE_DESC } from '../data/gear';
import { handIn } from '../engine/forge';
import { HOLLER_CRYPTIDS } from '../data/cryptids';
import { inRect, panel, Rect } from './panel';
import { drawMoreTag, TextPopup } from './readMore';
import { addNeed, haveCount, listStatus, removeNeed } from '../engine/materials';

export interface Row {
  icon?: string;
  label: string;
  sub?: string;
  right?: string;
  dim?: boolean;
  desc?: string;
  act?: () => void;
  /** Secondary action (e.g. add to the materials list): a tappable pill on the selected row, or the DEX button. */
  alt?: () => void;
  altLabel?: string;
}

export abstract class ListMenu implements Overlay {
  closed = false;
  protected cursor = 0;
  protected scroll = 0;
  protected tab = 0;
  /** Where the selected row's alt pill was drawn last frame (for taps). */
  private altRect: Rect | null = null;

  abstract title(game: Game): string;
  abstract rows(game: Game): Row[];
  tabs(): string[] { return []; }
  footer(): string { return 'A: SELECT  B: CLOSE'; }
  showGold(): boolean { return true; }
  /** An optional on/off filter chip in the title row (V on the keyboard, or a tap). */
  protected filterChip(): { label: string; on: boolean; toggle: () => void } | null { return null; }

  /** Characters that fit on a row's label / sub line (rows clip; the detail box shows the rest). */
  private rowChars(w: number, row: Row): { label: number; sub: number } {
    const indent = row.icon ? 19 : 4;
    return { label: Math.floor((w - 8 - indent - 44) / 4), sub: Math.floor((w - 8 - indent - 4) / 4) };
  }

  /** Full text for the selected row: anything clipped in the list, then the description. */
  private detail(w: number, row: Row | undefined): Array<{ text: string; color: number }> {
    if (!row) return [];
    const out: Array<{ text: string; color: number }> = [];
    const c = this.rowChars(w, row);
    const tw = w - 10;
    if (row.label.length > c.label) wrapText(row.label, tw).forEach((t) => out.push({ text: t, color: P.VOID }));
    if (row.sub && row.sub.length > c.sub) wrapText(row.sub, tw).forEach((t) => out.push({ text: t, color: P.RUST }));
    if (row.desc) wrapText(row.desc, tw).forEach((t) => out.push({ text: t, color: P.CRAN }));
    return out;
  }

  private layout(game: Game): Rect & { rows: Rect[]; tabs: Rect[]; visible: number; rowH: number; detailLines: number; detailRect: Rect; chip: Rect | null } {
    const w = Math.min(game.w - 8, 250);
    const rowH = 18;
    const hasTabs = this.tabs().length > 0;
    const top = hasTabs ? 26 : 14;
    // The detail box is sized for the wordiest row on this tab, so the panel doesn't jump as you scroll.
    const all = this.rows(game);
    const detailLines = Math.max(2, ...all.map((r) => this.detail(w, r).length));
    const room = game.h - 8;
    const visible = Math.max(2, Math.min(7, Math.floor((room - top - 20 - detailLines * 7) / rowH)));
    const h = Math.min(room, top + visible * rowH + 20 + detailLines * 7);
    const x = Math.floor((game.w - w) / 2), y = Math.max(2, Math.floor((game.h - h) / 2) - 10);
    const rows = Array.from({ length: visible }, (_, i) => ({ x: x + 4, y: y + top + i * rowH, w: w - 8, h: rowH - 1 }));
    const tl = this.tabs();
    // Tabs share the width by label length, so long names (BLUEPRINTS) aren't clipped.
    const weight = tl.map((t) => t.length + 3), total = weight.reduce((n, k) => n + k, 0);
    let tx0 = 0;
    const tabs = tl.map((_, i) => {
      const tw = Math.floor(((w - 8) * weight[i]) / total);
      const r = { x: x + 4 + tx0, y: y + 13, w: tw - 2, h: 10 };
      tx0 += tw;
      return r;
    });
    const detailRect = { x: x + 4, y: y + h - 17 - detailLines * 7, w: w - 8, h: detailLines * 7 + 3 };
    const fc = this.filterChip();
    const goldW = this.showGold() ? `${game.gold}G`.length * 4 + 4 : 0;
    const chipW = fc ? fc.label.length * 4 + 6 : 0;
    const chip = fc ? { x: x + w - 5 - goldW - chipW, y: y + 3, w: chipW, h: 9 } : null;
    return { x, y, w, h, rows, tabs, visible, rowH, detailLines, detailRect, chip };
  }

  update(game: Game): void {
    const inp = game.input;
    const rows = this.rows(game);
    const n = Math.max(1, rows.length);
    const tl = this.tabs();
    if (tl.length && inp.repeat('left')) { this.tab = (this.tab + tl.length - 1) % tl.length; this.cursor = 0; this.scroll = 0; sfx.blip(); return; }
    if (tl.length && inp.repeat('right')) { this.tab = (this.tab + 1) % tl.length; this.cursor = 0; this.scroll = 0; sfx.blip(); return; }
    if (inp.repeat('up')) { this.cursor = (this.cursor + n - 1) % n; sfx.blip(); }
    if (inp.repeat('down')) { this.cursor = (this.cursor + 1) % n; sfx.blip(); }
    let go = inp.pressed('a');
    const L = this.layout(game);
    const fc = this.filterChip();
    if (fc && inp.pressed('split')) { fc.toggle(); this.cursor = 0; this.scroll = 0; sfx.blip(); return; }
    const curRow = rows[this.cursor];
    if (curRow?.alt && inp.pressed('dex')) { curRow.alt(); return; }
    for (const t of inp.taps) {
      if (fc && L.chip && inRect(L.chip, t.x, t.y)) { fc.toggle(); this.cursor = 0; this.scroll = 0; sfx.blip(); return; }
      if (curRow?.alt && this.altRect && inRect(this.altRect, t.x, t.y)) { curRow.alt(); return; }
      // Tap the description box: open the selected entry's full text.
      const cur = rows[this.cursor];
      if (cur && inRect(L.detailRect, t.x, t.y)) {
        const body = [{ text: cur.sub ?? '', color: P.RUST }, { text: cur.desc ?? '', color: P.SHADOW }].filter((b) => b.text);
        if (body.length) { sfx.open(); game.openOverlay(new TextPopup(cur.label, body)); return; }
      }
      const th = L.tabs.findIndex((r) => inRect(r, t.x, t.y));
      if (th >= 0) { this.tab = th; this.cursor = 0; this.scroll = 0; sfx.blip(); return; }
      const hit = L.rows.findIndex((r) => inRect(r, t.x, t.y));
      if (hit >= 0 && hit + this.scroll < rows.length) { const i = hit + this.scroll; if (i === this.cursor) go = true; this.cursor = i; sfx.blip(); }
      else if (!inRect(L, t.x, t.y)) { this.close(); return; }
    }
    if (this.cursor >= rows.length) this.cursor = Math.max(0, rows.length - 1);
    if (this.cursor < this.scroll) this.scroll = this.cursor;
    if (this.cursor >= this.scroll + L.visible) this.scroll = this.cursor - L.visible + 1;
    if (go) {
      const r = rows[this.cursor];
      if (r?.act) r.act(); else sfx.error();
    }
    if (inp.pressed('b')) this.close();
  }

  protected close(): void { this.closed = true; sfx.cancel(); }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const L = this.layout(game);
    panel(g, L.x, L.y, L.w, L.h, 'paper');
    drawText(g, this.title(game), L.x + 5, L.y + 5, P.CRAN);
    if (this.showGold()) drawTextRight(g, `${game.gold}G`, L.x + L.w - 5, L.y + 5, P.RUST);
    const fc = this.filterChip();
    if (fc && L.chip) {
      g.fillStyle = hex(fc.on ? P.FOREST : P.AMBER); g.fillRect(L.chip.x, L.chip.y, L.chip.w, L.chip.h);
      drawTextCentered(g, fc.label, L.chip.x + L.chip.w / 2, L.chip.y + 2, fc.on ? P.LANTERN : P.RUST);
    }
    this.tabs().forEach((t, i) => {
      const r = L.tabs[i], sel = i === this.tab;
      g.fillStyle = hex(sel ? P.CRAN : P.AMBER); g.fillRect(r.x, r.y, r.w, r.h);
      drawTextCentered(g, t, r.x + r.w / 2, r.y + 3, sel ? P.LANTERN : P.RUST);
    });
    const rows = this.rows(game);
    this.altRect = null;
    if (!rows.length) drawText(g, 'NOTHING HERE YET.', L.x + 8, L.rows[0].y + 5, P.RUST);
    L.rows.forEach((r, k) => {
      const i = k + this.scroll;
      const row = rows[i];
      if (!row) return;
      const sel = i === this.cursor;
      if (sel) { g.fillStyle = hex(P.AMBER); g.fillRect(r.x, r.y, r.w, r.h); }
      const icon = row.icon ? ICON[row.icon] : undefined;
      if (icon) g.drawImage(icon, r.x + 1, r.y);
      const tx = r.x + (row.icon ? 19 : 4);
      const c = this.rowChars(L.w, row);
      const clip = (t: string, n: number) => (t.length > n ? t.slice(0, Math.max(1, n - 2)) + '..' : t);
      const pill = sel && row.alt ? (row.altLabel ?? '+LIST') : '';
      const pillW = pill ? pill.length * 4 + 5 : 0;
      drawText(g, clip(row.label, c.label), tx, r.y + 2, sel ? (row.dim ? P.RUST : P.VOID) : row.dim ? P.AMBER : P.CRAN);
      if (row.sub) drawText(g, clip(row.sub, c.sub - (pill ? Math.ceil((pillW + 3) / 4) : 0)), tx, r.y + 9, sel ? P.CRAN : P.RUST);
      if (pill) {
        const pr = { x: r.x + r.w - pillW - 1, y: r.y + 8, w: pillW, h: 8 };
        g.fillStyle = hex(P.FOREST); g.fillRect(pr.x, pr.y, pr.w, pr.h);
        drawText(g, pill, pr.x + 3, pr.y + 2, P.LANTERN);
        // Finger-sized hit area around the pill.
        this.altRect = { x: pr.x - 6, y: r.y - 2, w: pr.w + 8, h: r.h + 4 };
      }
      if (row.right) drawTextRight(g, row.right, r.x + r.w - 2, r.y + 2, sel ? (row.dim ? P.RUST : P.VOID) : row.dim ? P.AMBER : P.RUST);
    });
    if (rows.length > L.visible) drawTextRight(g, `${this.cursor + 1}/${rows.length}`, L.x + L.w - 5, L.y + L.h - 11, P.RUST);
    const dy = L.y + L.h - 14 - L.detailLines * 7;
    g.fillStyle = hex(P.AMBER); g.fillRect(L.x + 4, dy - 3, L.w - 8, 1);
    const lines = this.detail(L.w, rows[this.cursor]);
    lines.slice(0, L.detailLines).forEach((l, k) => drawText(g, l.text, L.x + 5, dy + k * 7, l.color));
    if (lines.length > L.detailLines) drawMoreTag(g, L.x + L.w - 5, dy + (L.detailLines - 1) * 7);
    drawText(g, this.footer(), L.x + 5, L.y + L.h - 11, P.RUST);
  }
}

/* ------------------------------------------------------------------ */

function buyRow(game: Game, e: ShopEntry, note = ''): Row {
  const def = ITEMS[e.id];
  const cost = game.priceOf(e.cost);
  const crop = def.crop ? CROP_BY_ID[def.crop] : undefined;
  const home = crop ? (CROP_SEASONS[crop.id] ?? []).map((k) => SEASON_NAMES[k].slice(0, 3).toUpperCase()).join('/') : '';
  const sub = crop ? `${crop.days}D ${home}${crop.regrow ? ' REGROWS' : ''}${crop.bogOnly ? ' BOG' : ''}  OWNED ${game.inv.count(e.id)}` : `${note}OWNED ${game.inv.count(e.id)}`;
  const qty = e.qty ?? 1;
  return {
    icon: e.id, label: `${crop?.name ?? def.name}${qty > 1 ? ` x${qty}` : ''}`, sub, right: `${cost}G`, desc: crop ? `Grows best in ${seasonsLabel(CROP_SEASONS[crop.id] ?? [0, 1, 2, 3])} (half speed otherwise). ${crop.lore}${lureLine(game, crop.produce)}` : def.desc + lureLine(game, e.id),
    act: () => game.buy(e.id, cost, qty),
  };
}

/** Generic buy-only shop. */
export class ShopMenu extends ListMenu {
  constructor(private readonly name: string, private readonly stock: () => readonly ShopEntry[]) { super(); }
  title(): string { return this.name; }
  rows(game: Game): Row[] { return this.stock().map((e) => buyRow(game, e)); }
  override footer(): string { return 'A: BUY  B: CLOSE'; }
}

/** General Store counter + Outfitter upgrades (Caleb). */
export class StoreMenu extends ListMenu {
  constructor(private readonly general: readonly ShopEntry[]) { super(); }
  override tabs(): string[] { return ['GENERAL', 'OUTFITTER']; }
  title(): string { return 'GENERAL STORE & OUTFITTER'; }
  override footer(): string { return this.tab === 0 ? 'L/R: TAB  A: BUY  B: CLOSE' : 'L/R: TAB  A: UPGRADE  B: CLOSE'; }
  rows(game: Game): Row[] {
    if (this.tab === 0) return this.general.map((e) => buyRow(game, e));
    return TOOL_LINES.map((line) => {
      const lv = game.progress.tools[line];
      const tiers = UPGRADES[line];
      const cur = tiers[lv];
      const next = tiers[lv + 1];
      if (!next) return { label: cur.name, sub: 'FULLY UPGRADED', right: 'MAX', dim: true, desc: cur.desc };
      if (next.by) return { label: `${cur.name} > ${next.name}`, sub: next.by === 'barney' ? 'SOLD BY ARTIE AT THE STATION' : 'SOLD BY DR. OKAFOR', right: '--', dim: true, desc: next.desc };
      const mats = next.mats.map(([id, n]) => `${n} ${ITEMS[id].name} (${game.inv.count(id)})`).join(', ');
      return {
        label: `${cur.name} > ${next.name}`, sub: mats || 'NO MATERIALS', right: `${game.upgradePrice(next.cost)}G`,
        desc: next.desc, act: () => game.upgradeTool(line),
      };
    });
  }
}

/** Caleb's forge: hand in a tool for its next tier (ready the next morning). */
export class ForgeMenu extends ListMenu {
  title(): string { return "CALEB'S FORGE"; }
  override footer(): string { return 'A: HAND IT IN  B: CLOSE'; }
  rows(game: Game): Row[] {
    return FORGE_LINES.map((line) => {
      const lv = game.progress.tools[line] ?? 0, names = FORGE_NAMES[line], item = FORGE_ITEM[line];
      // Show the shape the tool is going to take, not the one it has on the anvil now.
      const at = (tier: number) => toolIconId(item, { [line]: Math.min(3, tier) });
      if (game.progress.forge?.line === line) return { icon: at(lv), label: `${names[lv]} > ${names[lv + 1]}`, sub: 'ON THE ANVIL', right: 'TOMORROW', dim: true, desc: FORGE_DESC[line][lv + 1] };
      if (lv >= 3) return { icon: at(lv), label: names[lv], sub: 'MASTERWORK', right: 'MAX', dim: true, desc: FORGE_DESC[line][lv] };
      const cost = FORGE_COST[lv + 1];
      const mats = cost.mats.map(([id, n]) => `${n} ${ITEMS[id].name} (${game.inv.count(id)})`).join(', ');
      return { icon: at(lv + 1), label: `${names[lv]} > ${names[lv + 1]}`, sub: mats, right: `${game.upgradePrice(cost.gold)}G`,
        desc: `${FORGE_DESC[line][lv + 1]} Bring the tool in your bag; it's ready the next morning.`, act: () => { this.closed = true; handIn(game, line); } };
    });
  }
}

/** Gear sold by Amara (camera) or Artie (boots, rod): the next tier of each line they handle. */
export class GearMenu extends ListMenu {
  constructor(private readonly by: 'clara' | 'barney') { super(); }
  title(): string { return this.by === 'clara' ? "DR. OKAFOR'S CAMERA BENCH" : "ARTIE'S TRACK SHED"; }
  override footer(): string { return 'A: BUY  B: CLOSE'; }
  rows(game: Game): Row[] {
    const lines: ShopLine[] = this.by === 'clara' ? ['camera'] : ['boots', 'rod'];
    return lines.map((line) => {
      const lv = game.progress.tools[line], tiers = UPGRADES[line], cur = tiers[lv], next = tiers[lv + 1];
      if (!next) return { label: cur.name, sub: 'FULLY UPGRADED', right: 'MAX', dim: true, desc: cur.desc };
      if (next.by !== this.by) return { label: `${cur.name} > ${next.name}`, sub: next.by === 'clara' ? 'SEE DR. OKAFOR' : next.by === 'barney' ? 'SEE ARTIE' : 'AT THE OUTFITTER FIRST', right: '--', dim: true, desc: next.desc };
      const mats = next.mats.map(([id, n]) => `${n} ${ITEMS[id].name} (${game.inv.count(id)})`).join(', ');
      return { label: `${cur.name} > ${next.name}`, sub: mats || 'NO MATERIALS', right: `${game.upgradePrice(next.cost)}G`, desc: next.desc, act: () => game.upgradeTool(line) };
    });
  }
}

/** Porch Workbench (crafting; seeds are SeedCatalogMenu) or, with station 'stove', the cabin stove (cooking). */
export class CraftMenu extends ListMenu {
  /** "Can make now" filter; remembered between visits to either station this session. */
  private static makeableOnly = false;
  constructor(private readonly station: 'workbench' | 'stove' = 'workbench', private readonly kitchen = false) { super(); }
  override tabs(): string[] { return this.station === 'stove' ? ['COOK', 'LIST'] : ['CRAFT', 'HOME', 'BLUEPRINTS', 'LIST']; }
  protected override filterChip() {
    return { label: 'V: CAN MAKE', on: CraftMenu.makeableOnly, toggle: () => { CraftMenu.makeableOnly = !CraftMenu.makeableOnly; } };
  }
  title(): string { return this.station === 'stove' ? 'CABIN STOVE' : 'PORCH WORKBENCH'; }
  private tabName(): string { return this.tabs()[this.tab] ?? ''; }
  override footer(): string {
    const verb = this.station === 'stove' ? 'COOK' : 'CRAFT';
    if (this.tabName() === 'LIST') return `A: ${verb}  DEX: REMOVE  B: CLOSE`;
    return `A: ${verb}  DEX: +LIST  B: CLOSE`;
  }
  private recipeRow(game: Game, r: Recipe): Row {
    const out = ITEMS[r.out];
    const can = r.inputs.every(([id, n]) => haveCount(game, id) >= n);
    const owned = out.kind === 'gear' && game.inv.count(r.out) > 0;
    // Counts include the cabin Storage Crate, which the workbench can craft from.
    const sub = r.inputs.map(([id, n]) => `${n} ${ITEMS[id]?.name ?? id} (${haveCount(game, id)})`).join(' + ');
    const listed = game.needs.find((x) => x.recipe === r.id)?.qty ?? 0;
    return {
      icon: r.out, label: listed ? `${out.name} [LIST x${listed}]` : out.name, sub, right: owned ? 'OWNED' : can ? (r.station === 'stove' ? 'COOK' : 'CRAFT') : '--', dim: !can || owned,
      desc: out.desc, act: () => game.craft(r),
      alt: () => { const q = addNeed(game, r.id); sfx.confirm(); game.toast(`Added ${out.name} to your materials list${q > 1 ? ` (x${q})` : ''}.`); },
    };
  }
  private listRows(game: Game): Row[] {
    const list = listStatus(game);
    if (!list.length) {
      return [{ label: 'YOUR LIST IS EMPTY', sub: 'PICK A RECIPE, THEN TAP +LIST', dim: true,
        desc: 'Select a recipe at the Porch Workbench or the cabin stove and tap +LIST (or press DEX). Its materials are tracked here and in your Journal, counting your bag and the Storage Crate.' }];
    }
    return list.map((st) => ({
      icon: st.recipe.out,
      label: `${st.name}${st.need.qty > 1 ? ` x${st.need.qty}` : ''}`,
      sub: st.parts.map((p) => `${p.name} ${Math.min(p.have, p.need)}/${p.need}`).join(' + '),
      right: st.ready ? ((st.recipe.station ?? 'workbench') === this.station ? 'READY' : st.recipe.station === 'stove' ? 'STOVE' : 'BENCH') : `${st.missing} LEFT`,
      dim: !st.ready,
      desc: st.parts.map((p) => `${p.name}: ${p.have >= p.need ? 'got' : 'need'} ${p.need} (bag ${p.bag}, crate ${p.crate})`).join('. ') + '.',
      act: () => {
        if (st.project) { sfx.blip(); game.toast('Fund it from the Restoration Ledger: the Historical Society lectern, or the copy over the Porch Workbench.'); return; }
        if ((st.recipe.station ?? 'workbench') !== this.station) { sfx.error(); game.toast(st.recipe.station === 'stove' ? 'Cook this at the cabin stove.' : 'Craft this at the Porch Workbench.'); return; }
        game.craft(st.recipe);
      },
      alt: () => { removeNeed(game, st.recipe.id); sfx.cancel(); game.toast(`Removed ${st.name} from your list.`); },
      altLabel: 'REMOVE',
    }));
  }
  rows(game: Game): Row[] {
    const all = this.allRows(game);
    if (!CraftMenu.makeableOnly) return all;
    // Every dimmed row is one you can't make right now: missing materials, locked, owned, built or blocked.
    const can = all.filter((r) => !r.dim);
    if (can.length) return can;
    const list = this.tabName() === 'LIST' && !listStatus(game).length;
    if (list) return all;
    return [{ label: 'NOTHING YOU CAN MAKE YET', sub: 'GATHER MORE, OR TURN OFF CAN MAKE', dim: true,
      desc: 'Nothing on this tab is ready with what is in your bag, the Storage Crate and the pantry. Press V (or tap CAN MAKE) to see every recipe again.' }];
  }
  private allRows(game: Game): Row[] {
    if (this.tabName() === 'LIST') return this.listRows(game);
    const taughtRow = (r: Recipe): Row => game.progress.flags.has(r.taught!.flag) ? this.recipeRow(game, r)
      : { icon: r.out, label: `??? ${ITEMS[r.out].name}`, sub: `TAUGHT BY ${r.taught!.by}`, right: 'LOCKED', dim: true, desc: `A folk recipe. Get to know ${r.taught!.by.split(' ').map((w) => w[0] + w.slice(1).toLowerCase()).join(' ')} and you might be shown how.` };
    const skillRow = (r: Recipe): Row => skillLevel(game, r.skill![0] as SkillId) >= r.skill![1] ? this.recipeRow(game, r)
      : { icon: r.out, label: `??? ${ITEMS[r.out].name}`, sub: `${SKILL_NAME[r.skill![0] as SkillId]} LEVEL ${r.skill![1]}`, right: 'LOCKED', dim: true, desc: 'A recipe that comes with experience. Keep at it.' };
    const kitchenRow = (r: Recipe): Row => this.kitchen ? this.recipeRow(game, r)
      : { icon: r.out, label: `??? ${ITEMS[r.out].name}`, sub: 'NEEDS THE FULL KITCHEN', right: 'LOCKED', dim: true, desc: 'A long recipe for the big six-lid range. Build the Full Kitchen from the Workbench HOME tab.' };
    if (this.station === 'stove') return RECIPES.filter((r) => r.station === 'stove').map((r) => r.taught ? taughtRow(r) : r.skill ? skillRow(r) : r.kitchen ? kitchenRow(r) : this.recipeRow(game, r));
    const tab = this.tabName();
    if (tab === 'CRAFT') return RECIPES.filter((r) => !r.blueprint && !r.station && !r.taught && !r.homestead).map((r) => r.skill ? skillRow(r) : this.recipeRow(game, r));
    if (tab === 'HOME') return [...CABIN_UPGRADES.map((u): Row => {
      const why = upgradeBlocked(game, u.id);
      return { icon: 'timber', label: `BUILD: ${u.name.toUpperCase()}`, sub: why ?? `${u.gold}G + ${u.mats.map(([iid, n]) => `${n} ${ITEMS[iid].name}`).join(', ')}`.slice(0, 44),
        right: upgradeBuilt(game, u.id) ? 'BUILT' : upgradePending(game, u.id) ? 'TOMORROW' : `${u.gold}G`, dim: !!why, desc: u.desc, act: why ? undefined : () => orderUpgrade(game, u.id) };
    }), ...RECIPES.filter((r) => r.homestead).map((r) => {
      if (r.dex && !(game.dex[r.dex] && stars(game.dex[r.dex]) >= 3)) {
        const who = CRYPTID_BY_ID[r.dex]?.name ?? r.dex;
        return { icon: r.out, label: `??? ${ITEMS[r.out].name}`, sub: `NEEDS 3-STAR ${who.toUpperCase()}`, right: 'LOCKED', dim: true, desc: `A chainsaw carving. Get a 3-star ${who} entry in your Cryptid-Dex (Gold Photo and specimen) and you'll know it well enough to carve it.` };
      }
      return r.skill ? skillRow(r) : this.recipeRow(game, r);
    })];
    if (tab === 'BLUEPRINTS') {
      return [...RECIPES.filter((r) => r.taught && !r.station).map(taughtRow), ...RECIPES.filter((r) => r.blueprint).map((r) => {
        if (game.progress.blueprints.has(r.blueprint!)) return this.recipeRow(game, r);
        const bp = BLUEPRINTS.find((b) => b.id === r.blueprint)!;
        return { icon: r.out, label: `??? ${bp.name}`, sub: `BLUEPRINT: ${bp.merchant === 'ezri' ? 'OLD EZRI' : 'PROF. PIKE'}`, right: 'LOCKED', dim: true, desc: 'Traveling Merchants sell this blueprint on foggy nights and during the Folklore Festival.' };
      })];
    }
    return [];
  }
}

/** The Porch Workbench's mail-order seed catalog, its own choice at the bench. */
export class SeedCatalogMenu extends ListMenu {
  title(): string { return 'MAIL-ORDER SEED CATALOG'; }
  override footer(): string { return 'A: ORDER (COMES TOMORROW)  B: CLOSE'; }
  rows(game: Game): Row[] {
    return CATALOG_SEEDS.map((id) => {
      const row = buyRow(game, { id, cost: CROP_BY_ID[ITEMS[id].crop ?? '']?.seedPrice ?? 0 }, 'MAIL-ORDER ');
      const cost = game.priceOf(CROP_BY_ID[ITEMS[id].crop ?? '']?.seedPrice ?? 0), coming = onOrder(game, id);
      return { ...row, sub: coming ? `${row.sub}  COMING ${coming}` : row.sub, act: () => mailOrder(game, id, cost) };
    });
  }
}

/** Traveling merchant: exclusive blueprints + rare goods. */
export class MerchantMenu extends ListMenu {
  constructor(private readonly who: 'ezri' | 'pike') { super(); }
  override tabs(): string[] { return ['BLUEPRINTS', 'GOODS']; }
  title(): string { return this.who === 'ezri' ? "OLD EZRI'S APOTHECARY" : "PROF. PIKE'S ANOMALIES"; }
  override footer(): string { return 'L/R: TAB  A: BUY  B: CLOSE'; }
  rows(game: Game): Row[] {
    if (this.tab === 1) return MERCHANT_GOODS[this.who].map((e) => buyRow(game, e));
    return BLUEPRINTS.filter((b) => b.merchant === this.who).map((b) => {
      const owned = game.progress.blueprints.has(b.id);
      const r = RECIPES.find((x) => x.blueprint === b.id)!;
      return {
        icon: r.out, label: `${b.name} Blueprint`, sub: owned ? 'LEARNED' : r.inputs.map(([id, n]) => `${n} ${ITEMS[id].name}`).join(' + '),
        right: owned ? 'OWNED' : `${game.priceOf(b.price)}G`, dim: owned, desc: b.desc,
        act: owned ? undefined : () => game.buyBlueprint(b.id, game.priceOf(b.price)),
      };
    });
  }
}

/** Nora Vance's donation desk + milestone list. */
export class DonateMenu extends ListMenu {
  override tabs(): string[] { return ['DONATE', 'MILESTONES']; }
  title(game: Game): string { return `HISTORICAL SOCIETY  ${game.progress.donations}/${HOLLER_CRYPTIDS.length}`; }
  override showGold(): boolean { return false; }
  override footer(): string { return this.tab === 0 ? 'L/R: TAB  A: DONATE  B: CLOSE' : 'L/R: TAB  B: CLOSE'; }
  rows(game: Game): Row[] {
    if (this.tab === 1) {
      return MILESTONES.map((m) => {
        const got = game.progress.donations >= m.count;
        return { label: `${m.count}: ${m.title}`, sub: got ? 'UNLOCKED' : `${m.count - game.progress.donations} MORE`, right: got ? 'OK' : '', dim: !got, desc: m.desc };
      });
    }
    const out: Row[] = [];
    for (const c of HOLLER_CRYPTIDS) {
      if (game.progress.donated.has(c.id)) continue;
      const have = game.inv.count(c.drop.id);
      if (have <= 0) continue;
      out.push({ icon: c.drop.id, label: c.drop.name, sub: `NO.${String(c.num).padStart(2, '0')} ${c.name}`, right: `x${have}`, desc: c.drop.desc, act: () => game.donate(c.id) });
    }
    return out;
  }
}

/** Town Square Bulletin Board. */
export class BoardMenu extends ListMenu {
  title(): string { return 'PINE HOLLOW BULLETIN BOARD'; }
  override showGold(): boolean { return true; }
  override footer(): string { return 'A: READ / DELIVER  B: CLOSE'; }
  rows(game: Game): Row[] {
    const out: Row[] = [];
    const req = game.boardRequest();
    const def = ITEMS[req.id];
    const doneToday = game.progress.boardDay === game.clock.day;
    out.push({
      icon: req.id, label: `REQUEST: ${req.qty} ${def.name}`, sub: doneToday ? 'COMPLETED TODAY' : `HAVE ${game.inv.count(req.id)}`, right: doneToday ? 'DONE' : `${req.reward}G`,
      dim: doneToday, desc: `Daily town request. Deliver ${req.qty} ${def.name} for ${req.reward}g. A new request is posted every morning.`,
      act: doneToday ? undefined : () => game.deliverBoard(),
    });
    const report = game.sightingReport();
    if (report) out.push({ label: 'TELEGRAPH: SIGHTING REPORT', sub: report.slice(0, 40), desc: report, act: () => { sfx.blip(); game.toast(report); } });
    const [nt, nx] = boardNote(game);
    out.push({ label: nt, sub: nx.slice(0, 40), desc: nx, act: () => { sfx.blip(); game.toast(nx.slice(0, 120)); } });
    for (const n of game.boardNotices()) out.push({ label: n.title, sub: n.sub, desc: n.text, act: () => { sfx.blip(); game.toast(n.text.slice(0, 90)); } });
    return out;
  }
}

/** Cabin display pedestal: show or take back a specimen. */
export class PedestalMenu extends ListMenu {
  constructor(private readonly key: string) { super(); }
  title(): string { return 'DISPLAY PEDESTAL'; }
  override showGold(): boolean { return false; }
  override footer(): string { return 'A: DISPLAY / TAKE  B: CLOSE'; }
  rows(game: Game): Row[] {
    const out: Row[] = [];
    const cur = game.progress.displays[this.key];
    if (cur) out.push({ icon: cur, label: `TAKE BACK ${ITEMS[cur].name}`, sub: 'CURRENTLY ON DISPLAY', act: () => { game.setDisplay(this.key, null); this.closed = true; } });
    const seen = new Set<string>();
    for (const s of game.inv.slots) {
      if (!s || seen.has(s.id) || ITEMS[s.id].kind !== 'specimen') continue;
      seen.add(s.id);
      out.push({ icon: s.id, label: ITEMS[s.id].name, sub: `x${s.n} IN BAG`, desc: ITEMS[s.id].desc, act: () => { game.setDisplay(this.key, s.id); this.closed = true; } });
    }
    return out;
  }
}
