/** Overworld HUD: hotbar, clock/gold panel, energy bar, prompts, toasts, banners. */
import { drawKitTray } from './train';
import { calmActive } from '../engine/skills';
import type { Game } from '../engine/game';
import { drawText, drawTextCentered, drawTextRight, textWidth, wrapText } from '../graphics/font';
import { hex, P } from '../graphics/palette';
import { toolIcon } from '../graphics/sprites';
import { ITEMS, CROP_BY_ID } from '../data/items';
import { CRYPTID_BY_ID } from '../data/cryptids';
import { stars } from '../engine/dex';
import { dexEntry } from '../engine/rail';
import { UPGRADES } from '../data/economy';
import { FORGE_NAMES, FORGE_DESC, type ForgeLine } from '../data/gear';
import { HOTBAR_SIZE } from '../engine/inventory';
import { panel, slotBox, bar, inRect, Rect } from './panel';
import type { Weather } from '../data/weather';
import { moonPhase } from '../data/weather';

/** 8x6 pixel weather glyph. */
function weatherIcon(g: CanvasRenderingContext2D, x: number, y: number, w: Weather, night: boolean): void {
  const px = (xx: number, yy: number, c: number) => { g.fillStyle = hex(c); g.fillRect(x + xx, y + yy, 1, 1); };
  const cloud = (c: number) => { for (const [xx, yy] of [[2, 0], [3, 0], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2]]) px(xx, yy, c); };
  if (w === 'CLEAR') {
    const c = night ? P.MOON : P.LANTERN;
    for (let yy = 1; yy < 4; yy++) for (let xx = 2; xx < 5; xx++) px(xx, yy, c);
    if (!night) { px(3, 0, c); px(3, 5, c); px(0, 2, c); px(6, 2, c); } else { px(4, 1, P.SHADOW); px(4, 2, P.SHADOW); }
  } else if (w === 'FOG') {
    for (const yy of [0, 2, 4]) for (let xx = (yy % 4) ? 1 : 0; xx < 7; xx++) px(xx, yy, P.FOG);
  } else if (w === 'SNOW') {
    cloud(P.FOG); px(1, 4, P.FOG); px(4, 4, P.FOG); px(2, 5, P.MOON); px(6, 4, P.MOON);
  } else {
    cloud(w === 'STORM' ? P.MIST : P.FOG);
    if (w === 'RAIN') { px(1, 4, P.MIST); px(3, 5, P.MIST); px(5, 4, P.MIST); }
    else { px(4, 3, P.LANTERN); px(3, 4, P.LANTERN); px(4, 4, P.LANTERN); px(3, 5, P.LANTERN); }
  }
}

export const SLOT = 18;

export function hotbarRects(game: Game): Rect[] {
  const total = HOTBAR_SIZE * SLOT + (HOTBAR_SIZE - 1);
  const x0 = Math.floor((game.w - total) / 2);
  const y0 = game.h - SLOT - 3;
  return Array.from({ length: HOTBAR_SIZE }, (_, i) => ({ x: x0 + i * (SLOT + 1), y: y0, w: SLOT, h: SLOT }));
}

export function hotbarHit(game: Game, x: number, y: number): number {
  const rects = hotbarRects(game);
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    if (inRect({ x: r.x - 1, y: r.y - 3, w: r.w + 2, h: r.h + 6 }, x, y)) return i;
  }
  return -1;
}

/** A tiny star (Silver) or two (Gold) in the slot's corner. */
export function qualityBadge(g: CanvasRenderingContext2D, x: number, y: number, q: number): void {
  const c = hex(q === 2 ? P.LANTERN : P.FOG);
  for (let k = 0; k < q; k++) {
    const sx = x + k * 4;
    g.fillStyle = hex(P.VOID); g.fillRect(sx - 1, y - 1, 5, 5);
    g.fillStyle = c; g.fillRect(sx + 1, y, 1, 3); g.fillRect(sx, y + 1, 3, 1);
    if (q === 2) { g.fillStyle = hex(P.AMBER); g.fillRect(sx + 1, y + 1, 1, 1); }
  }
}

export function drawItemSlot(game: Game, g: CanvasRenderingContext2D, r: Rect, idx: number, selected: boolean, label?: string): void {
  slotBox(g, r.x, r.y, r.w, selected, game.time);
  const st = game.inv.slots[idx];
  if (st) {
    const icon = toolIcon(st.id, game.progress.tools);
    const bob = selected ? Math.round(Math.sin(game.time * 6) * 0.6) : 0;
    if (icon) g.drawImage(icon, r.x + 1, r.y + 1 + bob);
    if (st.n > 1) drawTextRight(g, String(st.n), r.x + r.w - 1, r.y + r.h - 6, P.FOG, P.VOID);
    if (st.q) qualityBadge(g, r.x + 1, r.y + r.h - 5, st.q);
    if (ITEMS[st.id].tool === 'can') bar(g, r.x + 2, r.y + r.h - 4, r.w - 4, 3, game.water / game.maxWater, P.MIST);
  }
  if (label) drawText(g, label, r.x + 1, r.y + 1, P.MIST);
}

/** Tools Gideon reworks: their names change with the tier (a machete becomes a scythe, then a brush hook). */
const FORGE_ITEM_LINE: Record<string, ForgeLine> = {
  hoe: 'hoe', watering_can: 'can', felling_axe: 'axe', pickaxe: 'pick', machete: 'machete',
};

/** The name a tool goes by at the tier it is on. */
export function itemName(game: Game, id: string): string {
  const line = FORGE_ITEM_LINE[id];
  if (line) return FORGE_NAMES[line][game.progress.tools[line] ?? 0] ?? ITEMS[id].name;
  if (id === 'fishing_rod') return UPGRADES.rod[game.progress.tools.rod]?.name ?? ITEMS[id].name;
  return ITEMS[id].name;
}

/** Its current tier's description, so the bag explains what the rework bought. */
export function itemDesc(game: Game, id: string): string {
  const line = FORGE_ITEM_LINE[id];
  if (line) return FORGE_DESC[line][game.progress.tools[line] ?? 0] ?? ITEMS[id].desc;
  if (id === 'fishing_rod') return UPGRADES.rod[game.progress.tools.rod]?.desc ?? ITEMS[id].desc;
  return ITEMS[id].desc + lureLine(game, id);
}

/**
 * Item text never names the cryptids a lure draws; once the Dex has
 * learned a creature's favourite bait (2 stars), its name is added here.
 */
export function lureLine(game: Game, id: string): string {
  const crop = ITEMS[id]?.crop;
  const lure = crop ? CROP_BY_ID[crop]?.produce ?? id : id;
  const known = Object.values(CRYPTID_BY_ID).filter((c) => c.lures.includes(lure) && stars(dexEntry(game, c.id)) >= 2).map((c) => c.name);
  return known.length ? ` Known to draw: ${known.join(', ')}.` : '';
}

export function drawHud(game: Game, g: CanvasRenderingContext2D): void {
  const W = game.w;

  // ---- Hotbar ----
  const rects = hotbarRects(game);
  const bx = rects[0].x - 2, by = rects[0].y - 2;
  panel(g, bx, by, rects[8].x + SLOT + 2 - bx, SLOT + 4);
  rects.forEach((r, i) => drawItemSlot(game, g, r, i, i === game.sel, String(i + 1)));

  // ---- Clock / gold panel (top-right) ----
  const pw = 62, ph = 32;
  const px = W - pw - 3, py = 3;
  panel(g, px, py, pw, ph);
  const c = game.clock;
  drawText(g, `${c.season.slice(0, 3)} ${c.dayOfSeason} ${c.weekday}`, px + 4, py + 4, P.FOG);
  const night = c.minutes >= 1140;
  weatherIcon(g, px + pw - 12, py + 4, game.weatherNow(), night);
  const phase = c.phase();
  const iconC = phase === 'day' ? P.LANTERN : phase === 'dusk' ? P.AMBER : phase === 'night' ? P.MOON : P.RED;
  g.fillStyle = hex(iconC);
  g.fillRect(px + 4, py + 12, 4, 4);
  if (phase !== 'day') { g.fillStyle = hex(P.SHADOW); g.fillRect(px + 6, py + 12, 2, 2); }
  drawText(g, c.timeLabel(), px + 11, py + 12, P.LANTERN);
  drawText(g, '}', px + 4, py + 21, P.AMBER);
  drawText(g, `${game.gold}G`, px + 10, py + 21, P.LANTERN);

  // Energy bar
  const ey = py + ph + 2;
  panel(g, px, ey, pw, 11);
  drawText(g, '{', px + 4, ey + 3, P.RED);
  const frac = game.stamina / game.maxStamina;
  bar(g, px + 10, ey + 3, pw - 14, 5, frac, frac > 0.5 ? P.FERN : frac > 0.25 ? P.AMBER : P.RED);
  const moon = moonPhase(c.day);
  const tag = c.phaseLabel() + (night && moon.full ? ' FULL MOON' : '');
  drawText(g, tag, px, ey + 13, phase === 'witching' ? P.RED : moon.full && night ? P.MOON : P.MIST, P.VOID);
  const extras: Array<[string, number]> = [];
  if (game.isFestival()) extras.push(['FESTIVAL!', P.AMBER]);
  if (game.progress.buffs.stealth === c.day) extras.push(['STEALTH', P.FERN]);
  if (calmActive(game)) extras.push(['NERVES', P.LANTERN]);
  extras.forEach(([t, col], k) => drawText(g, t, px, ey + 21 + k * 7, col, P.VOID));
  // The Rail Pass regional kit tray (only while you're away from the Holler).
  if (game.rail.kit) drawKitTray(game, g, px, ey + 21 + extras.length * 7 + 2);

  // ---- Location banner ----
  if (game.banner.t > 0) {
    const a = Math.min(1, game.banner.t);
    g.globalAlpha = a;
    const tw = textWidth(game.banner.text) + 12;
    const bx2 = Math.floor((W - tw) / 2);
    panel(g, bx2, 30, tw, 12);
    drawTextCentered(g, game.banner.text, W / 2, 34, P.LANTERN);
    g.globalAlpha = 1;
  }

  // ---- Selected item name / prompt ----
  const above = by - 10;
  const st = game.selected;
  if (game.selFlash > 0 && st) {
    g.globalAlpha = Math.min(1, game.selFlash * 2);
    drawTextCentered(g, itemName(game, st.id), W / 2, above, P.LANTERN, P.VOID);
    g.globalAlpha = 1;
  } else if (game.prompt) {
    const label = `A: ${game.prompt}`;
    const tw = textWidth(label) + 8;
    panel(g, Math.floor((W - tw) / 2), above - 3, tw, 11);
    drawTextCentered(g, label, W / 2, above, P.FERN);
  }

  // ---- Toasts ----
  let ty = above - 14;
  for (let i = game.toasts.length - 1; i >= 0; i--) {
    const t = game.toasts[i];
    const lines = wrapText(t.text, Math.min(W - 20, 220));
    const tw = Math.max(...lines.map((l) => textWidth(l))) + 10;
    const th = lines.length * 7 + 5;
    ty -= th;
    g.globalAlpha = Math.min(1, t.t * 2);
    panel(g, Math.floor((W - tw) / 2), ty, tw, th);
    lines.forEach((l, k) => drawTextCentered(g, l, W / 2, ty + 3 + k * 7, P.FOG));
    g.globalAlpha = 1;
    ty -= 2;
  }
}
