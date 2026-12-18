/** Modal menus: dialog boxes, bag, seed catalog, wardrobe, journal/dex, sleep summary. */
import { ACADIAN_FLAG } from '../data/tobacco';
import { resonancePageLines, trackerVisible } from '../engine/resonance';
import { railPassLines } from '../engine/rail';
import { EncyclopediaMenu } from './encyclopedia';
import { JukeboxMenu } from './jukebox';
import { AnglerMenu, anglerCounts } from './angler';
import { counts as encCounts } from '../engine/encyclopedia';
import { ENC_TABS } from '../data/encyclopedia';
import { completion, plaqueStars } from '../engine/digs';
import { allSkills, xpProgress, profName, pendingChoice, QNAME, sellPrice, skillLevel } from '../engine/skills';
import { SKILL_NAME } from '../data/skills';
import { SkillsMenu } from './skillsMenu';
import { unexplained } from '../engine/presence';
import { voice } from '../data/voice';
import { oriSummary } from '../engine/orientation';
import { storyThreads } from '../engine/storyThreads';
import { PhotoAlbum } from './album';
import { goldCount } from '../engine/album';
import { SettingsMenu } from './settingsMenu';
import { EVENTS } from '../data/calendar';
import { LEDGER, MINERS, ALMANAC } from '../data/mine';
import { seasonIndex, dayOfSeason, eventOn, birthdaysOn, friendName } from '../engine/calendar';
import { PETS } from '../data/pets';
import { bondWord } from '../engine/pet';
import { textRate, textScale } from '../engine/settings';
import { speakerOf, speakerSprite, speakerName, voiceOf, stripLabel, expressionOf, stripExpression, type Expression } from './speaker';
import type { SpeakerId } from './speaker';
import { fillName } from '../data/appearance';
import { RecordCard } from './recordCard';
import { ManualSearch } from './manualSearch';
import type { ManualEntry } from '../data/manual';
import { foresightText, bondsMade } from '../engine/bonds';
import { HEART_SCENES } from '../data/heartScenes';
import type { Game } from '../engine/game';
import { CRYPTIDS, HOLLER_CRYPTIDS } from '../data/cryptids';
import type { Overlay } from './overlay';
import { SECRETS } from '../data/secrets';
import { found, foundCount, secretPage } from '../engine/secrets';
import { drawText, drawTextCentered, drawTextRight, textWidth, wrapText } from '../graphics/font';
import { hex, P } from '../graphics/palette';
import { ICON } from '../graphics/sprites';
import { playerFrame } from '../graphics/playerSprite';
import { sfx } from '../audio/sfx';
import { ITEMS, CATALOG, CROP_BY_ID } from '../data/items';
import { moonPhase, WEATHER_LABEL } from '../data/weather';
import { dexTotals, stars } from '../engine/dex';
import { moveName } from '../engine/encounter';
import { QUESTS } from '../data/quests';
import { ACT_TITLES, JOURNAL_PAGES } from '../data/campaign';
import { WEEK_STEPS, weekComplete, weekDone } from '../data/firstweek';
import { objectives } from '../engine/campaign';
import { OUTFIT_PERKS } from '../data/outfits';
import { OUTFITS, HATS, outfitById, hatById } from '../data/outfits';
import { MANUAL } from '../data/manual';
import { leads } from '../engine/hints';
import { HOTBAR_SIZE } from '../engine/inventory';
import { panel, slotBox, inRect, Rect } from './panel';
import { drawItemSlot, itemDesc, itemName, lureLine } from './hud';
import type { Dir } from '../util';
import { touchOn } from '../util';
import { accountEmail } from '../engine/account';
import { drawClipped, More, tapMore, TextPopup } from './readMore';
import { SplitPicker, drawSplitButton, half, splitButton } from './split';
import { dropItem } from '../engine/drops';
import { listStatus } from '../engine/materials';
import { friendState, giftedToday, hearts, taste } from '../engine/friends';
import { FRIENDS, FriendId, MAX_HEARTS, POINTS_PER_HEART } from '../data/friends';
import { UPGRADES } from '../data/economy';

function anyConfirm(game: Game): boolean {
  return game.input.pressed('a') || game.input.taps.length > 0;
}

/** The DROP button in the bag's footer, left of SPLIT (O on the keyboard). */
function dropButton(panelRect: Rect): Rect {
  return { x: panelRect.x + panelRect.w - 76, y: panelRect.y + panelRect.h - 12, w: 34, h: 10 };
}

function drawDropButton(g: CanvasRenderingContext2D, r: Rect, on: boolean): void {
  g.fillStyle = hex(on ? P.FOREST : P.SHADOW); g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle = hex(on ? P.FERN : P.PINE); g.fillRect(r.x, r.y, r.w, 1);
  drawTextCentered(g, 'O: DROP', r.x + r.w / 2, r.y + 3, on ? P.FOG : P.PINE);
}

/* ------------------------------------------------------------------ */
/* Dialog                                                              */
/* ------------------------------------------------------------------ */

export interface Choice {
  label: string;
  fn: () => void;
}

/** Portrait box size (px): the head and shoulders of a 24x24 sprite at 2x. */
const PORTRAIT = 26;

/** The skin tone just under a sprite's eyes (so an expression can close an eye), read once per sprite. */
const skinCache = new WeakMap<CanvasImageSource, string>();
function skinOf(spr: HTMLCanvasElement): string {
  let c = skinCache.get(spr);
  if (!c) {
    const d = spr.getContext('2d')?.getImageData(12, 8, 1, 1).data;
    c = d && d[3] ? `rgb(${d[0]},${d[1]},${d[2]})` : hex(P.AMBER);
    skinCache.set(spr, c);
  }
  return c;
}

/**
 * A pixel-sized change of face on a person's portrait. The crop doubles the sprite, so one sprite pixel is
 * 2x2 here and these marks work at half-pixel detail: eyes sit at sprite (10,7) and (13,7), brows a row
 * up, the mouth two rows down. (ox, oy) is where sprite pixel (5,0) lands.
 */
function drawExpression(g: CanvasRenderingContext2D, e: Expression, spr: HTMLCanvasElement, ox: number, oy: number, frame = 0): void {
  const X = (sx: number) => ox + (sx - 5) * 2, Y = (sy: number) => oy + sy * 2;
  const dark = hex(P.VOID), skin = skinOf(spr);
  const dot = (x: number, y: number, c = dark, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const eyes = [X(10), X(13)], ey = Y(7), my = Y(9);
  const mx = X(11) + 1; // the mouth's left end (the face's middle two pixels are 11-12)
  const f = frame & 1; // two frames per mood, synced to the dialogue beat
  switch (e) {
    case 'happy':
      // Eyes squeezed into little arcs, a warm cheek, a smile that lifts a pixel on the beat.
      for (const ex of eyes) { dot(ex, ey, skin, 2, 2); dot(ex - 1, ey + 1); dot(ex, ey); dot(ex + 1, ey); dot(ex + 2, ey + 1); }
      dot(eyes[0] - 2, ey + 3, hex(P.RUST), 2, 1); dot(eyes[1] + 2, ey + 3, hex(P.RUST), 2, 1);
      dot(mx - 1, my - f); dot(mx, my + 1, dark, 2, 1); dot(mx + 2, my - f);
      break;
    case 'surprised':
      // Eyes wide with a catchlight, brows jumped up, a little round "oh".
      for (const ex of eyes) { dot(ex, ey - 1, dark, 2, 3); dot(ex, ey - 1, hex(P.FOG)); dot(ex - 1, ey - 4 - f, dark, 3, 1); }
      dot(mx + f, my, dark, f ? 1 : 2, 2);
      break;
    case 'stern':
      // Brows angled down to the nose, eyes narrowed, mouth a flat line that shifts on the beat.
      const lift = f;
      dot(eyes[0] - 1, ey - 3 + lift, dark, 2, 1); dot(eyes[0] + 1, ey - 2 + lift, dark, 2, 1);
      dot(eyes[1] - 1, ey - 2 + lift, dark, 2, 1); dot(eyes[1] + 1, ey - 3 + lift, dark, 2, 1);
      for (const ex of eyes) dot(ex, ey, skin, 2, 1);
      dot(mx - 1 + f, my + 1, dark, f ? 3 : 4, 1);
      break;
    case 'sad':
      // Brows lifted in the middle, eyes cast down, a frown and a tear that slips one pixel on the beat.
      dot(eyes[0] - 1, ey - 2, dark, 2, 1); dot(eyes[0] + 1, ey - 3, dark, 2, 1);
      dot(eyes[1] - 1, ey - 3, dark, 2, 1); dot(eyes[1] + 1, ey - 2, dark, 2, 1);
      for (const ex of eyes) dot(ex, ey, skin, 2, 1);
      dot(mx, my + f, dark, 2, 1); dot(mx - 1, my + 1 + f); dot(mx + 2, my + 1 + f);
      dot(X(15) + 2, Y(4) + f, hex(P.FOG)); dot(X(15) + 1, Y(4) + 1 + f, hex(P.MIST), 2, 2);
      break;
    case 'smirk':
      // One lid lowered, one corner of the mouth up, higher on the beat.
      dot(eyes[0], ey, skin, 2, 1); dot(eyes[0] - 1, ey - 1, dark, 3, 1);
      dot(mx - 1, my + 1, dark, 3, 1); dot(mx + 2, my - f); dot(mx + 3, my - 1 - f);
      break;
  }
}

/** The speaker's face in a frame, with a name plate; their head bobs and their mood moves on the beat. */
function drawPortrait(game: Game, g: CanvasRenderingContext2D, who: SpeakerId, x: number, y: number, talking: boolean, expr: Expression | null = null, beat = 0): void {
  const spr = speakerSprite(game, who, Math.floor(game.time * 2) % 2);
  if (!spr) return;
  g.fillStyle = hex(P.VOID); g.fillRect(x - 1, y - 1, PORTRAIT + 2, PORTRAIT + 2);
  g.fillStyle = hex(who === 'indrid' ? P.PINE : who === 'buster' ? P.FOREST : P.TWILIGHT); g.fillRect(x, y, PORTRAIT, PORTRAIT);
  g.fillStyle = hex(P.MIST); g.fillRect(x, y + PORTRAIT - 6, PORTRAIT, 6);
  const bob = talking && Math.floor(game.time * 8) % 2 ? 1 : 0;
  g.save();
  g.beginPath(); g.rect(x, y, PORTRAIT, PORTRAIT); g.clip();
  // Head and shoulders: a 13x13 window of the sprite, doubled (Indrid is taller: show more of him).
  if (who === 'indrid') g.drawImage(spr, 2, 0, 20, 20, x - 2, y + bob, 30, 30);
  // Buster's 20x16 sprite faces right: a 14x13 window round his head and ears, his jowls in the frame.
  else if (who === 'buster') g.drawImage(spr, 8, 0, 14, 13, x - 3, y + 2 + bob, 28, 26);
  else {
    g.drawImage(spr, 5, 0, 14, 13, x - 1, y + 1 + bob, 28, 26);
    if (expr) drawExpression(g, expr, spr, x - 1, y + 1 + bob, beat);
  }
  g.restore();
  const name = speakerName(who);
  const nw = textWidth(name) + 6;
  g.fillStyle = hex(P.VOID); g.fillRect(x - 1, y - 10, nw + 2, 9);
  g.fillStyle = hex(P.SHADOW); g.fillRect(x, y - 9, nw, 7);
  drawText(g, name, x + 3, y - 8, P.LANTERN);
}

export class Dialog implements Overlay {
  closed = false;
  private page = 0;
  private shown = 0;
  private choice = 0;
  private blipAcc = 0;

  private pages: string[];
  private readonly choices?: Choice[];

  constructor(pages: string[], choices?: Choice[]) {
    // Dialogue can say {name}: the player's name, or "Ranger" if they never gave one.
    const filled = pages.map(fillName);
    this.choices = choices?.map((c) => ({ ...c, label: fillName(c.label) }));
    this.rawSpeakers = filled.map(speakerOf);
    // "[happy]" and the like set the portrait's face for that page; the tag itself is never shown.
    this.rawExprs = filled.map(expressionOf);
    this.raw = filled.map((pg, i) => (this.rawSpeakers[i] ? stripLabel(pg) : stripExpression(pg)));
    this.pages = [...this.raw];
    this.speakers = [...this.rawSpeakers];
    this.exprs = [...this.rawExprs];
  }
  /** Who says each page (null = narration). */
  private speakers: Array<SpeakerId | null>;
  /** The face they make on each page (null = their usual one). */
  private exprs: Array<Expression | null>;
  /** The whole pages, before enlarged text cuts them into screen-sized pages. */
  private raw: string[];
  private rawSpeakers: Array<SpeakerId | null>;
  private rawExprs: Array<Expression | null>;
  private layoutKey = '';

  /**
   * Enlarged text (1.5x or 2x): bigger glyphs, so long pages are cut into several short ones (same speaker
   * and face). Cut at the real box width for the current screen, so a narrow phone wraps cleanly.
   */
  private reflow(game: Game): void {
    const sc = textScale();
    const key = sc <= 1 ? '1x' : `${game.w}x${game.h}:${sc}`;
    if (this.layoutKey === key) return;
    const first = !this.layoutKey;
    this.layoutKey = key;
    if (sc <= 1) {
      this.pages = [...this.raw];
      this.speakers = [...this.rawSpeakers];
      this.exprs = [...this.rawExprs];
    } else {
      const lh = sc === 2 ? 12 : 10;
      const per = Math.max(1, Math.min(sc >= 2 ? 4 : 5, Math.floor((game.h - 38) / lh)));
      const w = Math.min(game.w - 8, 236);
      const pages: string[] = [], speakers: Array<SpeakerId | null> = [], exprs: Array<Expression | null> = [];
      this.raw.forEach((pg, i) => {
        const pad = this.rawSpeakers[i] ? PORTRAIT + 6 : 0; // room for the portrait, as in box()
        const lines = wrapText(pg, (w - 12 - pad) / sc);
        // Never leave one stray word alone on a page: it rides along with the page before.
        if (lines.length > per && lines.length % per === 1 && !lines[lines.length - 1].includes(' ')) {
          const word = lines.pop()!;
          lines[lines.length - 1] += ` ${word}`;
        }
        for (let k = 0; k < lines.length; k += per) {
          // Keep the wrapped lines so a narrow screen never breaks the same word twice.
          pages.push(lines.slice(k, k + per).join('\n'));
          speakers.push(this.rawSpeakers[i]);
          exprs.push(this.rawExprs[i]);
        }
      });
      this.pages = pages;
      this.speakers = speakers;
      this.exprs = exprs;
    }
    if (!first) { this.page = Math.min(this.page, this.pages.length - 1); this.shown = 0; }
  }

  update(game: Game, dt: number): void {
    this.reflow(game);
    const inp = game.input;
    const text = this.pages[this.page];
    if (this.shown < text.length) {
      this.shown = Math.min(text.length, this.shown + dt * textRate(70));
      this.blipAcc += dt;
      const voice = voiceOf(this.speakers[this.page]);
      // Speakers "talk" a syllable every few letters; narration ticks like a typewriter.
      if (voice ? this.blipAcc > 0.075 : this.blipAcc > 0.05) {
        this.blipAcc = 0;
        if (!voice) sfx.type();
        else if (text[Math.floor(this.shown)] !== ' ') sfx.voice(voice[0], voice[1], voice[2]);
      }
      if (anyConfirm(game) || inp.pressed('b')) this.shown = text.length;
      return;
    }
    const last = this.page === this.pages.length - 1;
    if (last && this.choices?.length) {
      const n = this.choices.length;
      if (inp.repeat('up') || inp.repeat('left')) { this.choice = (this.choice + n - 1) % n; sfx.blip(); }
      if (inp.repeat('down') || inp.repeat('right')) { this.choice = (this.choice + 1) % n; sfx.blip(); }
      let pick = -1;
      if (inp.pressed('a')) pick = this.choice;
      if (inp.pressed('b')) pick = n - 1;
      for (const t of inp.taps) {
        const hit = this.choiceRects(game).findIndex((r) => inRect(r, t.x, t.y));
        if (hit >= 0) pick = hit;
      }
      if (pick >= 0) {
        this.closed = true;
        if (pick === n - 1) sfx.cancel(); else sfx.confirm();
        this.choices[pick].fn();
      }
      return;
    }
    if (anyConfirm(game) || inp.pressed('b')) {
      sfx.blip();
      if (last) this.closed = true;
      else { this.page++; this.shown = 0; }
    }
  }

  private box(game: Game): Rect & { lines: string[]; pad: number } {
    const w = Math.min(game.w - 8, 236);
    // Room for the speaker's portrait on the left.
    const pad = this.speakers[this.page] && speakerSprite(game, this.speakers[this.page]!, 0) ? PORTRAIT + 6 : 0;
    const sc = textScale();
    const lines = wrapText(this.pages[this.page], (w - 12 - pad) / sc);
    const lh = sc === 2 ? 12 : sc === 1.5 ? 10 : 7;
    const h = Math.max(pad ? 4 : 3, lines.length) * lh + 10;
    return { x: Math.floor((game.w - w) / 2), y: game.h - h - 26, w, h, lines, pad };
  }

  private choiceRects(game: Game): Rect[] {
    const b = this.box(game);
    const cw = Math.max(...(this.choices ?? []).map((c) => textWidth(c.label))) + 16;
    const n = this.choices?.length ?? 0;
    const ch = n * 9 + 6;
    const x = Math.max(2, b.x + b.w - cw), y = b.y - ch - 2;
    return Array.from({ length: n }, (_, i) => ({ x, y: y + 3 + i * 9, w: cw, h: 9 }));
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    this.reflow(game);
    const b = this.box(game);
    panel(g, b.x, b.y, b.w, b.h);
    const who = this.speakers[this.page];
    const talking = this.shown < this.pages[this.page].length;
    // Two-frame mood beats: the face shifts every couple of typed letters, then rests on its first frame.
    const beat = talking ? Math.floor(this.shown / 2) % 2 : 0;
    if (who && b.pad) drawPortrait(game, g, who, b.x + 4, b.y + 4, talking, this.exprs[this.page], beat);
    let left = Math.floor(this.shown);
    b.lines.forEach((line, k) => {
      if (left <= 0) return;
      const vis = line.slice(0, left);
      left -= line.length + 1;
      const sc = textScale();
      if (sc > 1) {
        const lh = sc === 2 ? 12 : 10;
        drawText(g, vis, b.x + 6 + b.pad, b.y + 6 + k * lh, P.FOG, P.VOID, sc);
      } else drawText(g, vis, b.x + 6 + b.pad, b.y + 6 + k * 7, P.FOG);
    });
    const done = this.shown >= this.pages[this.page].length;
    const last = this.page === this.pages.length - 1;
    if (done && !(last && this.choices?.length) && Math.floor(game.time * 3) % 2 === 0) {
      g.fillStyle = hex(P.LANTERN);
      const ax = b.x + b.w - 9, ay = b.y + b.h - 7;
      g.fillRect(ax, ay, 5, 1); g.fillRect(ax + 1, ay + 1, 3, 1); g.fillRect(ax + 2, ay + 2, 1, 1);
    }
    if (done && last && this.choices?.length) {
      const rects = this.choiceRects(game);
      const r0 = rects[0];
      panel(g, r0.x, r0.y - 3, r0.w, rects.length * 9 + 6);
      rects.forEach((r, i) => {
        const sel = i === this.choice;
        drawText(g, this.choices![i].label, r.x + 10, r.y + 2, sel ? P.LANTERN : P.MIST);
        if (sel) drawText(g, '>', r.x + 4, r.y + 2, P.LANTERN);
      });
    }
  }
}

/* ------------------------------------------------------------------ */
/* Bag / inventory                                                     */
/* ------------------------------------------------------------------ */

export class BagMenu implements Overlay {
  closed = false;
  private mores: Array<More | null> = [];
  private cursor = 0;
  private held: number | null = null;

  private layout(game: Game): { x: number; y: number; w: number; h: number; slots: Rect[] } {
    const S = 18, gap = 1, cols = 9;
    const gridW = cols * (S + gap) - gap;
    const w = gridW + 10;
    const rows = Math.ceil(game.inv.slots.length / cols);
    // An extra line under the header carries the film state (shot / developing / ready).
    const h = 14 + 9 + rows * (S + gap) + 4 + 44; // room for three lines of description above the SPLIT button
    const x = Math.floor((game.w - w) / 2);
    const y = Math.max(2, Math.floor((game.h - h) / 2) - 8);
    const slots: Rect[] = [];
    for (let i = 0; i < game.inv.slots.length; i++) {
      const cx = i % cols, cy = Math.floor(i / cols);
      slots.push({ x: x + 5 + cx * (S + gap), y: y + 22 + cy * (S + gap) + (cy > 0 ? 2 : 0), w: S, h: S });
    }
    return { x, y, w, h, slots };
  }

  update(game: Game): void {
    const inp = game.input;
    const cols = 9;
    let moved = false;
    const N = game.inv.slots.length;
    if (inp.repeat('left')) { this.cursor = (this.cursor + N - 1) % N; moved = true; }
    if (inp.repeat('right')) { this.cursor = (this.cursor + 1) % N; moved = true; }
    if (inp.repeat('up')) { this.cursor = (this.cursor + N - cols) % N; moved = true; }
    if (inp.repeat('down')) { this.cursor = (this.cursor + cols) % N; moved = true; }
    if (moved) sfx.blip();
    let act = inp.pressed('a');
    const L = this.layout(game);
    if (inp.pressed('split')) { this.split(game); return; }
    if (inp.pressed('drop')) { this.drop(game); return; }
    for (const t of inp.taps) {
      if (tapMore(game, this.mores, t)) return;
      if (inRect(splitButton(L), t.x, t.y)) { this.split(game); return; }
      if (inRect(dropButton(L), t.x, t.y)) { this.drop(game); return; }
      const hit = L.slots.findIndex((r) => inRect(r, t.x, t.y));
      // One tap picks a slot (its name shows below); a second tap picks it up. While holding, one tap places.
      if (hit >= 0) { if (this.held !== null || hit === this.cursor) act = true; else sfx.blip(); this.cursor = hit; }
      else if (!inRect(L, t.x, t.y)) { this.close(game); return; }
    }
    if (act) {
      if (this.held === null) {
        if (game.inv.slots[this.cursor]) { this.held = this.cursor; sfx.confirm(); }
        else if (this.cursor < HOTBAR_SIZE) { game.sel = this.cursor; sfx.blip(); }
      } else {
        game.inv.swap(this.held, this.cursor);
        this.held = null;
        sfx.plant();
      }
      if (this.cursor < HOTBAR_SIZE && this.held === null) game.sel = this.cursor;
    }
    if (inp.pressed('b') || inp.pressed('bag')) {
      if (this.held !== null) { this.held = null; sfx.cancel(); }
      else this.close(game);
    }
  }

  /**
   * Split the stack under the cursor (or the one picked up) into the first empty slot; the slider opens at half.
   * The new stack comes up in your hand, so the next A puts it where you want it.
   */
  private split(game: Game): void {
    const i = this.held ?? this.cursor;
    const st = game.inv.slots[i];
    if (!st || st.n < 2) { sfx.error(); game.toast(st ? 'Only one there: nothing to split.' : 'Pick a stack to split.'); return; }
    if (!game.inv.slots.some((s) => !s)) { sfx.error(); game.toast('No empty slot to split into.'); return; }
    sfx.open();
    game.openOverlay(new SplitPicker({ id: st.id, q: st.q, max: st.n - 1, verb: 'SPLIT OFF', onPick: (n) => {
      const src = game.inv.slots[i];
      const to = game.inv.slots.findIndex((s) => !s);
      if (!src || to < 0) { sfx.error(); return; }
      const k = Math.min(n, src.n - 1);
      game.inv.removeAt(i, k);
      game.inv.slots[to] = src.q ? { id: src.id, n: k, q: src.q } : { id: src.id, n: k };
      this.held = to; this.cursor = to;
      sfx.plant();
      game.toast(`Split off ${k}. A: put them down.`);
    } }, half(st.n, st.n - 1)));
  }

  /**
   * Set the stack under the cursor (or the one picked up) on the ground: the whole stack,
   * or as many as the slider picks. Piles are picked back up with A in the world.
   */
  private drop(game: Game): void {
    const i = this.held ?? this.cursor;
    const st = game.inv.slots[i];
    if (!st) { sfx.error(); game.toast('Pick a stack to drop.'); return; }
    const put = (n: number) => {
      if (dropItem(game, i, n) && !game.inv.slots[i]) this.held = null;
    };
    if (st.n < 2) { put(1); return; }
    sfx.open();
    game.openOverlay(new SplitPicker({ id: st.id, q: st.q, max: st.n, verb: 'DROP', onPick: put }, st.n));
  }

  private close(game: Game): void {
    this.closed = true;
    sfx.cancel();
    game.input.releaseAll();
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const L = this.layout(game);
    panel(g, L.x, L.y, L.w, L.h);
    const used = game.inv.slots.filter((x) => x).length;
    const packName = UPGRADES.pack[game.progress.tools.pack]?.name ?? 'Bag';
    drawText(g, `${packName.toUpperCase()} ${used}/${game.inv.slots.length}`, L.x + 5, L.y + 5, used >= game.inv.slots.length ? P.AMBER : P.LANTERN);
    drawTextRight(g, `${game.gold}G`, L.x + L.w - 5, L.y + 5, P.AMBER);
    const film = game.progress.film;
    const bits = [film.exposed ? `${film.exposed} SHOT` : '', film.dropRolls ? `${film.dropRolls} DARKROOM` : '', film.strips ? `${film.strips} READY` : '']
      .filter((s) => s);
    drawText(g, bits.length ? `FILM ${bits.join(' / ')}` : `FILM ${game.inv.count('film_roll')} ROLLS`, L.x + 5, L.y + 14, bits.length ? P.AMBER : P.MIST);
    L.slots.forEach((r, i) => {
      drawItemSlot(game, g, r, i, i === this.cursor, i < HOTBAR_SIZE ? String(i + 1) : undefined);
      if (i === game.sel) { g.fillStyle = hex(P.FERN); g.fillRect(r.x + 6, r.y + r.h, 6, 1); }
      if (this.held === i) {
        g.globalAlpha = 0.5;
        g.fillStyle = hex(P.LANTERN);
        g.fillRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
        g.globalAlpha = 1;
      }
    });
    const iy = L.slots[L.slots.length - 1].y + 22;
    const st = game.inv.slots[this.cursor];
    if (st) {
      const def = ITEMS[st.id];
      const q = st.q ?? 0;
      drawText(g, `${q ? `${QNAME[q].toUpperCase()} ` : ''}${itemName(game, st.id)}`, L.x + 5, iy, q === 2 ? P.AMBER : P.LANTERN);
      if (def.price > 0 && def.kind !== 'tool') drawTextRight(g, `SELLS ${sellPrice(game, st.id, def.price, q, def.kind)}G`, L.x + L.w - 5, iy, P.AMBER);
      this.mores = [drawClipped(g, itemDesc(game, st.id), L.x + 5, iy + 8, L.w - 10, 3, 7, P.MIST, itemName(game, st.id), [P.FOREST, P.LANTERN])];
    } else {
      this.mores = [];
      drawText(g, this.held !== null ? 'A: PLACE  B: CANCEL' : 'A: PICK UP  O: DROP ON GROUND  B: CLOSE', L.x + 5, iy, P.MIST);
    }
    const sp = game.inv.slots[this.held ?? this.cursor];
    drawSplitButton(g, splitButton(L), !!sp && sp.n > 1);
    drawDropButton(g, dropButton(L), !!sp);
  }
}

/* ------------------------------------------------------------------ */
/* Porch Workbench — Mail-Order Seed Catalog                           */
/* ------------------------------------------------------------------ */

export class CatalogMenu implements Overlay {
  closed = false;
  private mores: Array<More | null> = [];
  private tab = 0;
  private cursor = 0;
  private scroll = 0;

  private layout(game: Game): Rect & { rows: Rect[]; tabs: Rect[]; visible: number } {
    const w = Math.min(game.w - 8, 236);
    const rowH = 18;
    const visible = Math.max(3, Math.min(6, Math.floor((game.h - 90) / rowH)));
    const h = 28 + visible * rowH + 33;
    const x = Math.floor((game.w - w) / 2);
    const y = Math.max(2, Math.floor((game.h - h) / 2) - 10);
    const rows = Array.from({ length: visible }, (_, i) => ({ x: x + 4, y: y + 26 + i * rowH, w: w - 8, h: rowH - 1 }));
    const tw = Math.floor((w - 8) / CATALOG.length);
    const tabs = CATALOG.map((_, i) => ({ x: x + 4 + i * tw, y: y + 13, w: tw - 2, h: 10 }));
    return { x, y, w, h, rows, tabs, visible };
  }

  update(game: Game): void {
    const inp = game.input;
    const entries = CATALOG[this.tab].entries;
    const n = entries.length;
    if (inp.repeat('left')) { this.tab = (this.tab + CATALOG.length - 1) % CATALOG.length; this.cursor = 0; this.scroll = 0; sfx.blip(); return; }
    if (inp.repeat('right')) { this.tab = (this.tab + 1) % CATALOG.length; this.cursor = 0; this.scroll = 0; sfx.blip(); return; }
    if (inp.repeat('up')) { this.cursor = (this.cursor + n - 1) % n; sfx.blip(); }
    if (inp.repeat('down')) { this.cursor = (this.cursor + 1) % n; sfx.blip(); }
    let buy = inp.repeat('a');
    const L = this.layout(game);
    for (const t of inp.taps) {
      if (tapMore(game, this.mores, t)) return;
      const th = L.tabs.findIndex((r) => inRect(r, t.x, t.y));
      if (th >= 0) { this.tab = th; this.cursor = 0; this.scroll = 0; sfx.blip(); return; }
      const hit = L.rows.findIndex((r) => inRect(r, t.x, t.y));
      if (hit >= 0 && hit + this.scroll < n) { const i = hit + this.scroll; if (i === this.cursor) buy = true; this.cursor = i; sfx.blip(); }
      else if (!inRect(L, t.x, t.y)) { this.closed = true; sfx.cancel(); return; }
    }
    if (this.cursor < this.scroll) this.scroll = this.cursor;
    if (this.cursor >= this.scroll + L.visible) this.scroll = this.cursor - L.visible + 1;
    if (buy) {
      const e = entries[this.cursor];
      const def = ITEMS[e.id];
      if (def.kind === 'gear' && game.inv.count(e.id) > 0) { sfx.error(); game.toast(`You already own the ${def.name}.`); }
      else if (game.gold < e.cost) { sfx.error(); game.toast(voice('gold')); }
      else if (!game.inv.canFit(e.id)) { sfx.error(); game.toast(voice('bag')); }
      else { game.gold -= e.cost; game.inv.add(e.id, 1); sfx.coin(); if (def.kind === 'gear') game.toast(`${def.name} added to your Field Kit gear!`); }
    }
    if (inp.pressed('b')) { this.closed = true; sfx.cancel(); }
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const L = this.layout(game);
    panel(g, L.x, L.y, L.w, L.h, 'paper');
    drawText(g, 'RANGER SUPPLY CATALOG', L.x + 5, L.y + 5, P.CRAN);
    drawTextRight(g, `${game.gold}G`, L.x + L.w - 5, L.y + 5, P.RUST);
    L.tabs.forEach((r, i) => {
      const sel = i === this.tab;
      g.fillStyle = hex(sel ? P.CRAN : P.AMBER); g.fillRect(r.x, r.y, r.w, r.h);
      drawTextCentered(g, CATALOG[i].name, r.x + r.w / 2, r.y + 3, sel ? P.LANTERN : P.RUST);
    });
    const entries = CATALOG[this.tab].entries;
    L.rows.forEach((r, k) => {
      const i = k + this.scroll;
      const e = entries[i];
      if (!e) return;
      const def = ITEMS[e.id];
      const crop = def.crop ? CROP_BY_ID[def.crop] : undefined;
      const sel = i === this.cursor;
      if (sel) { g.fillStyle = hex(P.AMBER); g.fillRect(r.x, r.y, r.w, r.h); }
      const icon = ICON[e.id];
      if (icon) g.drawImage(icon, r.x + 1, r.y);
      const owned = game.inv.count(e.id);
      drawText(g, crop?.name ?? def.name, r.x + 19, r.y + 2, sel ? P.VOID : P.CRAN);
      const sub = crop ? `${crop.days}D${crop.regrow ? ' REGROWS' : ''}${crop.bogOnly ? ' BOG' : ''}  OWNED ${owned}` : def.kind === 'gear' ? (owned ? 'OWNED' : 'FIELD KIT GEAR') : `OWNED ${owned}`;
      drawText(g, sub, r.x + 19, r.y + 9, sel ? P.CRAN : P.RUST);
      drawTextRight(g, `${e.cost}G`, r.x + r.w - 2, r.y + 5, sel ? P.VOID : P.RUST);
    });
    if (entries.length > L.visible) drawTextRight(g, `${this.cursor + 1}/${entries.length}`, L.x + L.w - 5, L.y + L.h - 11, P.RUST);
    const def = ITEMS[entries[this.cursor].id];
    const desc = def.crop ? (CROP_BY_ID[def.crop]?.lore ?? def.desc) + lureLine(game, CROP_BY_ID[def.crop]?.produce ?? '') : def.desc + lureLine(game, def.id);
    this.mores = [drawClipped(g, desc, L.x + 5, L.y + L.h - 28, L.w - 10, 2, 7, P.CRAN, def.crop ? CROP_BY_ID[def.crop]?.name ?? def.name : def.name)];
    drawText(g, 'L/R: TAB  A: BUY (HOLD)  B: CLOSE', L.x + 5, L.y + L.h - 11, P.RUST);
  }
}

/* ------------------------------------------------------------------ */
/* Wardrobe — modular outfit & hat swapping                            */
/* ------------------------------------------------------------------ */

export class DresserMenu implements Overlay {
  closed = false;
  private mores: Array<More | null> = [];
  private row = 0;
  private outfits: string[];
  private hats: string[];

  constructor(game: Game) {
    this.outfits = OUTFITS.filter((o) => game.wardrobe.has(o.id)).map((o) => o.id);
    this.hats = HATS.filter((h) => game.wardrobe.has(h.id)).map((h) => h.id);
  }

  update(game: Game): void {
    const inp = game.input;
    for (const t of inp.taps) if (tapMore(game, this.mores, t)) return;
    if (inp.repeat('up') || inp.repeat('down')) { this.row ^= 1; sfx.blip(); }
    let delta = 0;
    if (inp.repeat('left')) delta = -1;
    if (inp.repeat('right') || inp.pressed('a') || inp.taps.length) delta = 1;
    if (delta) {
      const list = this.row === 0 ? this.outfits : this.hats;
      const curId = this.row === 0 ? game.look.outfit : game.look.hat;
      const i = Math.max(0, list.indexOf(curId));
      const next = list[(i + delta + list.length) % list.length];
      if (this.row === 0) game.look = { ...game.look, outfit: next };
      else game.look = { ...game.look, hat: next };
      sfx.plant();
    }
    if (inp.pressed('b')) { this.closed = true; sfx.cancel(); }
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const w = Math.min(game.w - 8, 210), h = 96;
    const x = Math.floor((game.w - w) / 2), y = Math.max(2, Math.floor((game.h - h) / 2) - 10);
    panel(g, x, y, w, h);
    drawText(g, 'WARDROBE', x + 5, y + 5, P.LANTERN);
    // Live preview, rotating through directions
    const dirs: Dir[] = ['down', 'left', 'up', 'right'];
    const dir = dirs[Math.floor(game.time / 0.9) % 4];
    const frame = [0, 1, 0, 2][Math.floor(game.time * 6) % 4];
    const img = playerFrame(game.look, dir, frame, 'walk');
    slotBox(g, x + 6, y + 14, 52, false, 0);
    g.drawImage(img, x + 8, y + 16, 48, 48);
    const o = outfitById(game.look.outfit), hh = hatById(game.look.hat);
    const rows: Array<[string, string, number, number]> = [
      ['OUTFIT', o.name, this.outfits.indexOf(o.id) + 1, this.outfits.length],
      ['HAT', hh.name, this.hats.indexOf(hh.id) + 1, this.hats.length],
    ];
    rows.forEach(([label, name, k, n], i) => {
      const ry = y + 16 + i * 22;
      const sel = this.row === i;
      drawText(g, `${label} ${k}/${n}`, x + 64, ry, sel ? P.FERN : P.MIST);
      const lines = wrapText(name, w - 80);
      drawText(g, (sel ? '< ' : '  ') + lines[0] + (sel ? ' >' : ''), x + 64, ry + 8, sel ? P.LANTERN : P.FOG);
    });
    const perk = OUTFIT_PERKS[o.id] ?? OUTFIT_PERKS[hh.id];
    this.mores = perk ? [drawClipped(g, `PERK: ${perk}`, x + 64, y + 56, w - 70, 2, 7, P.FERN, 'Outfit perk', [P.FOREST, P.LANTERN])] : [];
    const lockedO = OUTFITS.length - this.outfits.length, lockedH = HATS.length - this.hats.length;
    const lockNote = lockedO + lockedH > 0 ? `${lockedO + lockedH} LOOKS LOCKED: HISTORICAL SOCIETY REWARDS` : 'ALL LOOKS UNLOCKED!';
    wrapText(lockNote, w - 10).forEach((l, k) => drawText(g, l, x + 5, y + 70 + k * 7, P.VIOLET));
    drawText(g, 'L/R: CHANGE  U/D: ROW  B: DONE', x + 5, y + h - 9, P.MIST);
  }
}

/* ------------------------------------------------------------------ */
/* Journal / Cryptid-Dex (Tab)                                         */
/* ------------------------------------------------------------------ */

/** Journal pages the controller buttons jump straight to. */
export const JOURNAL_SHORTCUTS = { campaign: 'campaign', journal: 'journal', quests: 'quests', materials: 'materials', manual: 'manual' } as const;
export type JournalShortcut = keyof typeof JOURNAL_SHORTCUTS;

export class JournalMenu implements Overlay {
  closed = false;
  private mores: Array<More | null> = [];
  private page = 0;
  /** Cursor on the Field Manual page, for keyboard readers. */
  private manualRow = 0;
  private manualView: 'all' | 'new' | 'toc' = 'toc';
  private manualScroll = 0;
  private manualTabs: Array<{ rect: Rect; view: 'all' | 'new' | 'toc' }> = [];
  private manualFind: Rect | null = null;
  private extraActions: Array<{ rect: Rect; open: () => void }> = [];
  private letterRow = 0;

  /** Open on a given page (CAMPAIGN / JOURNAL / QUESTS / LIST buttons). */
  constructor(start?: JournalShortcut) {
    if (start) this.page = Math.max(0, JournalMenu.IDS.indexOf(JOURNAL_SHORTCUTS[start]));
  }
  private static readonly IDS = ['campaign', 'firstweek', 'next', 'manual', 'encyclopedia', 'angler', 'journal', 'quests', 'materials', 'folks', 'calendar', 'album', 'letters', 'railpass', 'skills', 'record', 'resonance', 'almanac', 'controls', 'sound', 'mineledger', 'minealmanac'] as const;
  /** The pages you have: the MINE LEDGER only once you've geared up in the Lamp House. */
  private static idsFor(game: Game): ReadonlyArray<typeof JournalMenu.IDS[number]> {
    return JournalMenu.IDS.filter((id) =>
      ((id !== 'mineledger' && id !== 'minealmanac') || game.progress.mine.kit) &&
      (id !== 'firstweek' || (!weekComplete(game) && game.clock.day <= 14)) &&
      (id !== 'resonance' || trackerVisible(game)));
  }
  /** The page's action button (Photo Album, Settings), for A and taps. */
  private action: { rect: Rect; open: () => void } | null = null;

  /** Field Manual entries for the current view (recent updates first when unread). */
  private manualList(game: Game): ManualEntry[] {
    const flags = game.progress.flags;
    let list = MANUAL.filter((e) => !e.show || e.show(game));
    if (this.manualView === 'new') list = list.filter((e) => flags.has(`manual_new_${e.id}`));
    if (this.manualView === 'new') {
      return [...list].sort((a, b) => Number(flags.has(`manual_read_${a.id}`)) - Number(flags.has(`manual_read_${b.id}`)) || a.title.localeCompare(b.title));
    }
    return [...list].sort((a, b) => a.title.localeCompare(b.title));
  }

  private cycleManualView(): void {
    const order: Array<'all' | 'new' | 'toc'> = ['toc', 'new', 'all'];
    this.manualView = order[(order.indexOf(this.manualView) + 1) % order.length];
    this.manualRow = 0; this.manualScroll = 0;
    sfx.blip();
  }

  private openManualSearch(game: Game): void {
    sfx.open();
    game.openOverlay(new ManualSearch((e) => {
      game.progress.flags.add(`manual_read_${e.id}`);
      this.manualRow = 0;
      game.openOverlay(new TextPopup(e.title, e.body.map((t) => ({ text: t, color: P.SHADOW }))));
    }));
  }

  update(game: Game): void {
    const inp = game.input;
    const n = JournalMenu.idsFor(game).length;
    if (this.page >= n) this.page = 0;
    // Field Manual tabs and search button (drawn on the previous frame).
    if (JournalMenu.idsFor(game)[this.page] === 'manual') {
      for (const t of inp.taps) {
        const tab = this.manualTabs.find((x) => inRect(x.rect, t.x, t.y));
        if (tab) { this.manualView = tab.view; this.manualRow = 0; this.manualScroll = 0; sfx.blip(); return; }
        if (this.manualFind && inRect(this.manualFind, t.x, t.y)) { this.openManualSearch(game); return; }
      }
      if (inp.pressed('newer')) { this.cycleManualView(); return; }
      if (inp.pressed('search')) { this.openManualSearch(game); return; }
    }
    for (const t of inp.taps) {
      for (const ex of this.extraActions) if (inRect(ex.rect, t.x, t.y)) { sfx.open(); ex.open(); return; }
      if (tapMore(game, this.mores, t)) return;
    }
    const act = this.action;
    if (act && (inp.pressed('a') || inp.taps.some((t) => inRect(act.rect, t.x, t.y)))) { sfx.open(); act.open(); return; }
    // The Lost Letters page: pick a row and read it.
    if (JournalMenu.idsFor(game)[this.page] === 'letters') {
      if (inp.repeat('up')) { this.letterRow = (this.letterRow + SECRETS.length - 1) % SECRETS.length; sfx.blip(); }
      if (inp.repeat('down')) { this.letterRow = (this.letterRow + 1) % SECRETS.length; sfx.blip(); }
      if (inp.pressed('a')) {
        const s = SECRETS[this.letterRow];
        sfx.open();
        game.openOverlay(new TextPopup(found(game, s.id) ? s.title : '???', secretPage(game, s).map((t) => ({ text: t, color: P.SHADOW }))));
        return;
      }
    }
    // The Field Manual is a list to read, not just a page to look at.
    if (JournalMenu.idsFor(game)[this.page] === 'manual') {
      const entries = this.manualList(game);
      if (entries.length) {
        if (this.manualRow >= entries.length) this.manualRow = 0;
        if (inp.repeat('up')) { this.manualRow = (this.manualRow + entries.length - 1) % entries.length; sfx.blip(); }
        if (inp.repeat('down')) { this.manualRow = (this.manualRow + 1) % entries.length; sfx.blip(); }
        if (inp.pressed('a')) {
          const e = entries[this.manualRow];
          game.progress.flags.add(`manual_read_${e.id}`);
          sfx.open();
          game.openOverlay(new TextPopup(e.title, e.body.map((t) => ({ text: t, color: P.SHADOW }))));
          return;
        }
      }
    }
    if (inp.repeat('left')) { this.page = (this.page + n - 1) % n; sfx.blip(); }
    if (inp.repeat('right') || inp.pressed('a') || inp.taps.length) { this.page = (this.page + 1) % n; sfx.blip(); }
    if (inp.pressed('b') || inp.pressed('dex')) { this.closed = true; sfx.cancel(); }
    // The page buttons: jump to that page, or close if it's already open.
    for (const k of Object.keys(JOURNAL_SHORTCUTS) as JournalShortcut[]) {
      if (!inp.pressed(k)) continue;
      const to = JournalMenu.idsFor(game).indexOf(JOURNAL_SHORTCUTS[k]);
      if (to === this.page) { this.closed = true; sfx.cancel(); } else if (to >= 0) { this.page = to; sfx.blip(); }
    }
  }

  /** A button drawn at the bottom of the page. */
  private button(g: CanvasRenderingContext2D, label: string, x: number, y: number, w: number, open: () => void): void {
    const bw = textWidth(label) + 14, bx = x + Math.floor((w - bw) / 2);
    g.fillStyle = hex(P.RUST); g.fillRect(bx, y, bw, 11);
    g.fillStyle = hex(P.CRAN); g.fillRect(bx, y + 10, bw, 1);
    drawText(g, label, bx + 7, y + 2, P.LANTERN);
    this.action = { rect: { x: bx, y, w: bw, h: 11 }, open };
  }

  /** A second, tap-only button above the page's main action. */
  private extraButton(g: CanvasRenderingContext2D, label: string, x: number, y: number, w: number, open: () => void): void {
    const bw = textWidth(label) + 12, bx = x + Math.floor((w - bw) / 2);
    g.fillStyle = hex(P.PINE); g.fillRect(bx, y, bw, 10);
    g.fillStyle = hex(P.FOREST); g.fillRect(bx, y + 9, bw, 1);
    drawText(g, label, bx + 6, y + 1, P.LANTERN);
    this.extraActions.push({ rect: { x: bx, y, w: bw, h: 10 }, open });
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const w = Math.min(game.w - 8, 236), h = Math.min(game.h - 30, 140);
    const x = Math.floor((game.w - w) / 2), y = Math.max(2, Math.floor((game.h - h) / 2) - 12);
    panel(g, x, y, w, h, 'paper');
    this.mores = [];
    this.extraActions = [];
    this.manualTabs = [];
    this.manualFind = null;
    const ids = JournalMenu.idsFor(game);
    const titles: Record<string, string> = { campaign: 'CAMPAIGN', firstweek: 'FIRST WEEK', next: 'NEXT STEPS', manual: 'FIELD MANUAL', encyclopedia: 'HOLLOW ENCYCLOPEDIA', angler: "ANGLER'S CATALOGUE", journal: 'FIELD JOURNAL', quests: 'QUEST LOG', materials: 'MATERIALS LIST', folks: 'TOWNSFOLK', calendar: 'CALENDAR', album: 'PHOTO ALBUM', letters: 'LOST LETTERS & SECRETS', railpass: "THE RANGER'S RAIL PASS", skills: 'RANGER SKILLS', record: "RANGER'S RECORD", resonance: 'VALLEY RESONANCE', almanac: 'ALMANAC & KIT', controls: 'CONTROLS & SETTINGS', sound: 'SOUND TEST & JUKEBOX', mineledger: 'BLACK-EDGED MINE LEDGER', minealmanac: "MINER'S ALMANAC" };
    if (this.page >= ids.length) this.page = 0;
    drawText(g, titles[ids[this.page]], x + 5, y + 5, P.CRAN);
    this.action = null;
    drawTextRight(g, `< ${this.page + 1}/${ids.length} >`, x + w - 5, y + 5, P.RUST);
    const lx = x + 6;
    let ly = y + 16;
    const line = (s: string, c: number = P.RUST) => { drawText(g, s, lx, ly, c); ly += 8; };
    const id = ids[this.page];
    if (id === 'calendar') { this.drawCalendar(game, g, x, y, w, h); return; }
    if (id === 'skills') {
      for (const [s, lv] of allSkills(game)) {
        const [have, need] = xpProgress(game, s);
        drawText(g, SKILL_NAME[s], lx, ly, P.RUST);
        drawTextRight(g, `LV ${lv}`, x + w - 70, ly, P.CRAN);
        g.fillStyle = hex(P.MIST); g.fillRect(x + w - 64, ly + 1, 56, 4);
        g.fillStyle = hex(P.FOREST); g.fillRect(x + w - 64, ly + 1, Math.round(56 * (need ? have / need : 1)), 4);
        ly += 8;
        const p5 = profName(game, s, 5), p10 = profName(game, s, 10);
        drawText(g, p5 ? `  ${p5.toUpperCase()}${p10 ? ` / ${p10.toUpperCase()}` : ''}` : '  NO PROFESSION YET', lx, ly, P.SHADOW);
        ly += 11;
      }
      const pc = pendingChoice(game);
      this.button(g, pc ? `CHOOSE ${SKILL_NAME[pc.skill]} PROFESSION` : 'SKILL DETAILS', x, y + h - 14, w, () => game.openOverlay(new SkillsMenu()));
      return;
    }
    if (id === 'record') {
      const p = game.progress;
      const all = Object.values(game.dex);
      const rare = all.reduce((n, e) => n + (e.albino ? 1 : 0) + (e.static ? 1 : 0), 0);
      const out = MINERS.filter((m) => p.mine.tags[m.id] === 'out').length;
      const rows: Array<[string, string]> = [
        ['DAYS IN PINE HOLLOW', String(game.clock.day)],
        ['CRYPTIDS SIGHTED', `${all.filter((e) => e.seen).length}/${all.length}`],
        ['LOGGED (SPECIMENS)', String(all.filter((e) => e.logged).length)],
        ['THREE-STAR ENTRIES', String(all.filter((e) => stars(e) === 3).length)],
        ['RARE VARIANTS', String(rare)],
        ['GOLD PRINTS', String(goldCount(game))],
        ['MUSEUM DONATIONS', String(p.donated.size)],
        ['FILM DEVELOPED', String(p.film.developed)],
        ['SERMONS HEARD', String(p.sermons.length)],
        ['UNEXPLAINED (PORCH)', String(unexplained(game).length)],
        ['ARTIFACTS / MINERALS', `${p.digs.artifacts.length}/12  ${p.digs.minerals.length}/12`],
        ['IRON-OAK STARS (BEST)', String(plaqueStars(game))],
        ...(p.flags.has('finale') ? [['MINERS BROUGHT UP', `${out}/${MINERS.length}`] as [string, string]] : []),
        ...(p.flags.has(ACADIAN_FLAG) ? [['RARE: THE ACADIAN SECRET', 'EARNED'] as [string, string]] : []),
      ];
      // The master number, the five parts of it, and the closest things to finish.
      const c = completion(game);
      drawText(g, 'HOLLOW COMPLETION', lx, ly, P.CRAN);
      drawTextRight(g, `${Math.floor(c.total * 100)}%`, x + w - 8, ly, P.CRAN);
      ly += 9;
      for (const [name, v] of c.cats) {
        drawText(g, name, lx, ly, P.RUST);
        g.fillStyle = hex(P.MIST); g.fillRect(x + w - 70, ly + 1, 44, 4);
        g.fillStyle = hex(P.FOREST); g.fillRect(x + w - 70, ly + 1, Math.round(44 * v), 4);
        drawTextRight(g, `${Math.floor(v * 100)}%`, x + w - 8, ly, P.SHADOW);
        ly += 8;
      }
      ly += 2;
      drawText(g, 'NEXT CLOSEST:', lx, ly, P.CRAN); ly += 8;
      for (const t of c.next.slice(0, 3)) { drawText(g, `- ${t}`.slice(0, Math.floor((w - 12) / 4)), lx, ly, P.SHADOW); ly += 7; }
      this.button(g, "SHARE RANGER'S RECORD CARD (A)", x, y + h - 14, w, () => game.openOverlay(new RecordCard()));
      this.extraButton(g, 'FULL TALLY', x, y + h - 26, w, () => game.openOverlay(new Dialog([rows.map(([k, v]) => `${k}: ${v}`).join('.  ') + '.'])));
      return;
    }
    if (id === 'minealmanac') {
      const s = game.progress.mine;
      const keys = Object.keys(ALMANAC);
      line(`${s.seen.length}/${keys.length} ENTRIES.  ${s.canary.name ? `CANARY: ${s.canary.name.toUpperCase()}` : ''}`, P.CRAN);
      const col = Math.floor((w - 12) / 2);
      keys.forEach((k, i) => {
        const cx2 = lx + (i % 2) * col, cy2 = ly + Math.floor(i / 2) * 8;
        if (cy2 > y + h - 14) return;
        const got = s.seen.includes(k);
        drawText(g, got ? ALMANAC[k].title.slice(0, 24) : '???', cx2, cy2, got ? P.FOREST : P.MIST);
        if (got) this.mores.push({ rect: { x: cx2 - 2, y: cy2 - 2, w: col - 2, h: 8 }, title: ALMANAC[k].title, body: [{ text: ALMANAC[k].text, color: P.SHADOW }] });
      });
      return;
    }
    if (id === 'mineledger') {
      const s = game.progress.mine;
      const out = MINERS.filter((mm) => s.tags[mm.id] === 'out').length;
      line(`PAGES ${s.pages.length}/${LEDGER.length}  READ ${s.translated.length}  TAGS OUT ${out}/12`, P.CRAN);
      for (const pg of LEDGER) {
        if (ly > y + h - 16) break;
        const found = s.pages.includes(pg.id), read = s.translated.includes(pg.id);
        const label = !found ? `PAGE ${pg.id}: ???` : read ? `PAGE ${pg.id}: ${pg.text[0]}` : `PAGE ${pg.id}: (old German script. Ask Opa Walter.)`;
        const t = wrapText(label, w - 12)[0];
        drawText(g, t, lx, ly, read ? P.FOREST : found ? P.RUST : P.MIST);
        if (read) this.mores.push({ rect: { x: lx - 2, y: ly - 2, w: w - 10, h: 9 }, title: `LEDGER PAGE ${pg.id}`, body: pg.text.map((tx) => ({ text: tx, color: P.SHADOW })) });
        ly += 9;
      }
      wrapText(s.sealed ? 'The Deep Seam is sealed. Josef\'s hand is closed.' : 'Tap a translated page to read it all.', w - 12).forEach((l) => line(l, P.FOREST));
      return;
    }
    if (id === 'sound') {
      wrapText('Every piece of music by season, time of day and weather; every instrument, stinger and sound effect; the ambient beds and the echo of each kind of place.', w - 12).forEach((l) => line(l, P.SHADOW));
      ly += 2;
      wrapText('Pick anything and press A to hear it.', w - 12).forEach((l) => line(l, P.RUST));
      this.button(g, 'OPEN THE JUKEBOX (A)', x, y + h - 26, w, () => game.openOverlay(new JukeboxMenu(game)));
      return;
    }
    if (id === 'angler') {
      const all = anglerCounts(game), v = anglerCounts(game, 'valley'), r = anglerCounts(game, 'regional');
      line(`${all.got} / ${all.all} SPECIES CAUGHT`, P.CRAN);
      ly += 2;
      line(`VALLEY WATERS  ${v.got}/${v.all}`, v.got ? P.FOREST : P.RUST);
      line(`REGIONAL (RAIL PASS)  ${r.got}/${r.all}`, r.got ? P.FOREST : P.RUST);
      const best = Object.entries(game.progress.angler).filter(([, x]) => x.n > 0).sort((a, b) => b[1].rec - a[1].rec)[0];
      if (best) line(`BIGGEST: ${ITEMS[best[0]]?.name ?? best[0]} ${best[1].rec}"`, P.SHADOW);
      ly += 2;
      wrapText('Every fish you land is logged with its length. Uncaught ones show as shadows, with a hint of where and when they bite.', w - 12).forEach((l) => line(l, P.RUST));
      this.button(g, 'OPEN THE CATALOGUE (A)', x, y + h - 26, w, () => game.openOverlay(new AnglerMenu()));
      return;
    }
    if (id === 'encyclopedia') {
      const all = encCounts(game);
      line(`${all.got} / ${all.all} ENTRIES DISCOVERED`, P.CRAN);
      ly += 2;
      for (const t of ENC_TABS) { const c = encCounts(game, t.id); line(`${t.name.toUpperCase()}  ${c.got}/${c.all}`, c.got ? P.FOREST : P.RUST); }
      ly += 2;
      wrapText('The real stories behind the hollow: the legends, the food, the old feast days, the places, the finds. Entries open as you meet them.', w - 12).forEach((l) => line(l, P.RUST));
      this.button(g, 'OPEN THE ENCYCLOPEDIA (A)', x, y + h - 26, w, () => game.openOverlay(new EncyclopediaMenu()));
      return;
    }
    if (id === 'album') {
      const gold = goldCount(game), rare = game.progress.album.filter((p) => p.variant !== 'normal').length;
      line(`${gold} / ${CRYPTIDS.length} GOLD PRINTS`, P.CRAN);
      line(`${rare} RARE VARIANT PRINTS`, P.VIOLET);
      ly += 2;
      wrapText('Every 3-star Gold mastery and every Rare Variant you log is printed here, stamped with the season, day, time, place and weather of the shot.', w - 12).forEach((l) => line(l, P.RUST));
      const last = [...game.progress.album].filter((p) => p.day).sort((a, b) => b.day - a.day || b.minutes - a.minutes)[0];
      if (last) { ly += 2; line(`LATEST: ${CRYPTIDS.find((c) => c.id === last.id)?.name.toUpperCase() ?? ''}`, P.FOREST); }
      this.button(g, 'OPEN THE ALBUM (A)', x, y + h - 26, w, () => game.openOverlay(new PhotoAlbum()));
      return;
    }
    if (id === 'firstweek') {
      // The opening routine, ticked off from what the save already records.
      const n = weekDone(game);
      line(`DAY ${game.clock.day} IN THE HOLLOW.  ${n}/${WEEK_STEPS.length} DONE`, P.CRAN);
      const firstOpen = WEEK_STEPS.findIndex((s) => !s.done(game));
      for (const [i, s] of WEEK_STEPS.entries()) {
        if (ly > y + h - 16) break;
        const got = s.done(game), sel = i === firstOpen;
        drawText(g, `${got ? '[X]' : '[ ]'} ${s.title}`, lx, ly, got ? P.FOREST : sel ? P.CRAN : P.MIST);
        ly += 8;
        if (sel) for (const t of wrapText(`  ${s.hint}`, w - 14)) { drawText(g, t, lx, ly, P.RUST); ly += 7; }
      }
      if (!firstOpen) drawText(g, 'WEEK ONE, DONE. THE HOLLOW KNOWS YOUR BOOTS NOW.', lx, ly + 2, P.FOREST);
      return;
    }
    if (id === 'next') {
      // What is worth doing right now, worked out from the save.
      line('RIGHT NOW', P.CRAN);
      const now = leads(game);
      if (!now.length) line('- Nothing pressing. The Campaign page has the story; the town has the rest.', P.FOREST);
      for (const lead of now) wrapText(`- ${lead.text}`, w - 12).forEach((t, i) => line(t, i === 0 ? (lead.hot ? P.RUST : P.FOREST) : P.CRAN));
      ly += 2;
      const shown = MANUAL.filter((e) => !e.show || e.show(game));
      const unread = shown.filter((e) => !game.progress.flags.has(`manual_read_${e.id}`)).length;
      const fresh = shown.filter((e) => game.progress.flags.has(`manual_new_${e.id}`) && !game.progress.flags.has(`manual_read_${e.id}`));
      const note = fresh.length
        ? `${fresh.length} new manual page${fresh.length === 1 ? '' : 's'}: ${fresh.map((e) => e.title).join(', ')} (H).`
        : `Every system, in plain words: the FIELD MANUAL (H).${unread ? ` ${unread} unread.` : ''}`;
      wrapText(note, w - 12).forEach((l) => line(l, fresh.length ? P.RUST : P.FOREST));
      return;
    }
    if (id === 'resonance') {
      // The Valley Resonance tracker: which way the valley leans, the Choir, the altars.
      const r = game.progress.resonance;
      const col = r.resonancePath === 'worship' ? P.VIOLET : r.resonancePath === 'exploitation' ? P.AMBER : P.FOREST;
      const bw = w - 12;
      g.fillStyle = hex(P.MIST); g.fillRect(lx, ly, bw, 5);
      g.fillStyle = hex(col); g.fillRect(lx, ly, Math.round((bw * r.resonanceScore) / 100), 5);
      g.fillStyle = hex(P.CRAN); g.fillRect(lx + Math.round(bw / 2), ly - 1, 1, 7);
      ly += 9;
      const all = resonancePageLines(game);
      for (const t of all) {
        if (ly > y + h - 24) break;
        if (!t) { ly += 3; continue; }
        const col = /^[A-Z ]+:/.test(t) ? P.CRAN : P.RUST;
        for (const l of wrapText(t, w - 12)) { if (ly > y + h - 24) break; line(l, col); }
      }
      this.button(g, 'READ IN FULL', x, y + h - 14, w, () => game.openOverlay(new Dialog(chunkLines(all.filter(Boolean)))));
      return;
    }
    if (id === 'letters') {
      line(`FOUND ${foundCount(game)}/${SECRETS.length}: WEARABLES, LETTERS, RITUALS`, P.CRAN);
      const heads: Record<string, string> = { wear: 'WEAR', letter: 'LETTER', world: 'PLACE' };
      SECRETS.forEach((s, i) => {
        if (ly > y + h - 16) return;
        const sel = i === this.letterRow, got = found(game, s.id);
        const label = got ? s.title : `??? (${heads[s.kind]})`;
        drawText(g, `${sel ? '>' : ' '} ${label}`.slice(0, Math.floor((w - 12) / 4)), lx, ly, sel ? P.CRAN : got ? P.FOREST : P.MIST);
        this.mores.push({ rect: { x: lx - 2, y: ly - 2, w: w - 10, h: 8 }, title: got ? s.title : '???', body: secretPage(game, s).map((t) => ({ text: t, color: P.SHADOW })), on: () => { this.letterRow = i; } });
        ly += 7;
      });
      drawText(g, 'U/D: PICK   A: READ   < >: PAGES', lx, y + h - 10, P.RUST);
      return;
    }
    if (id === 'railpass') {
      // The stamp card: one line per stamp, wrapped to the page.
      const maxC = Math.floor((w - 12) / 4);
      railPassLines(game).slice(1).forEach((t) => {
        if (ly > y + h - 12) return;
        if (!t) { ly += 2; return; }
        // Stamps: one line each (the full how-to is in the popup on tap).
        if (t.startsWith('[')) { line(t.length > maxC ? t.slice(0, maxC - 2) + '..' : t, t.startsWith('[X]') ? P.FOREST : P.MIST); return; }
        wrapText(t, w - 12).forEach((l) => line(l, t.startsWith('STOP') ? P.CRAN : P.RUST));
      });
      return;
    }
    if (id === 'manual') {
      const entries = this.manualList(game);
      if (this.manualRow >= entries.length) this.manualRow = Math.max(0, entries.length - 1);
      const flags = game.progress.flags;
      const fresh = MANUAL.filter((e) => (!e.show || e.show(game)) && flags.has(`manual_new_${e.id}`) && !flags.has(`manual_read_${e.id}`)).length;
      // TOC / recent-updates / all tabs, plus search.
      const tabs: Array<['all' | 'new' | 'toc', string]> = [
        ['toc', 'A-Z'],
        ['new', fresh ? `NEW ${fresh}` : 'NEW'],
        ['all', 'ALL'],
      ];
      let tx = lx;
      for (const [view, label] of tabs) {
        const bw = textWidth(label) + 6;
        const on = this.manualView === view;
        g.fillStyle = hex(on ? P.RUST : P.PINE); g.fillRect(tx, ly - 2, bw, 10);
        if (on) { g.fillStyle = hex(P.CRAN); g.fillRect(tx, ly + 7, bw, 1); }
        drawText(g, label, tx + 3, ly, on ? P.LANTERN : P.FOG);
        this.manualTabs.push({ rect: { x: tx, y: ly - 3, w: bw, h: 12 }, view });
        tx += bw + 2;
      }
      const findLabel = 'SEARCH';
      const fw = textWidth(findLabel) + 6;
      const fx = Math.min(x + w - fw - 4, tx + 2);
      g.fillStyle = hex(P.FOREST); g.fillRect(fx, ly - 2, fw, 10);
      drawText(g, findLabel, fx + 3, ly, P.LANTERN);
      this.manualFind = { x: fx, y: ly - 3, w: fw, h: 12 };
      ly += 13;
      const top = ly;
      const bottom = y + h - 14;
      const rowH = 8;
      const visible = Math.max(1, Math.floor((bottom - top) / rowH));
      if (this.manualRow < this.manualScroll) this.manualScroll = this.manualRow;
      if (this.manualRow >= this.manualScroll + visible) this.manualScroll = this.manualRow - visible + 1;
      if (!entries.length) {
        const msg = this.manualView === 'new'
          ? 'No recently updated pages right now. New and changed Field Manual pages will appear here when they unlock.'
          : 'No Field Manual pages yet. Pages unlock as you play.';
        wrapText(msg, w - 12).forEach((l) => { if (ly <= bottom) { line(l, P.RUST); } });
      }
      for (let i = this.manualScroll; i < entries.length; i++) {
        if (ly > bottom) break;
        const e = entries[i];
        const sel = i === this.manualRow;
        const unread = !flags.has(`manual_read_${e.id}`);
        const isNew = flags.has(`manual_new_${e.id}`);
        const mark = sel ? '>' : unread ? '*' : isNew ? '+' : ' ';
        drawText(g, `${mark} ${e.title}`, lx, ly, sel ? P.CRAN : unread ? P.AMBER : isNew ? P.MOSS : P.FOREST);
        this.mores.push({
          rect: { x: lx - 2, y: ly - 2, w: w - 10, h: 9 },
          title: e.title,
          body: e.body.map((t) => ({ text: t, color: P.SHADOW })),
          on: () => { this.manualRow = i; flags.add(`manual_read_${e.id}`); },
        });
        ly += rowH;
      }
      const pos = entries.length ? ` ${this.manualRow + 1}/${entries.length}` : '';
      drawText(g, `U/D PICK  A READ  N VIEW  / FIND${pos}`, lx, y + h - 10, P.RUST);
      return;
    }
    // The original pages, by their old order.
    const legacy = ({ campaign: 0, journal: 1, quests: 2, materials: 3, folks: 4, almanac: 5, controls: 6 } as Record<string, number>)[id];
    const page = legacy - 1;
    if (legacy === 0) {
      const act = game.progress.act;
      const [num, title] = ACT_TITLES[act];
      line(`${num}: ${title.toUpperCase()}`, P.CRAN);
      line(act >= 5 ? 'POST-GAME: THE VALLEY IS YOURS' : '"THE SIGNAL ON RADIO RIDGE"', P.AMBER);
      for (const o of objectives(game, act)) {
        g.fillStyle = hex(o.done ? P.FOREST : P.RUST); g.fillRect(lx, ly, 5, 5);
        if (!o.done) { g.fillStyle = hex(P.LANTERN); g.fillRect(lx + 1, ly + 1, 3, 3); }
        this.mores.push(drawClipped(g, o.text, lx + 9, ly, w - 22, 2, 7, o.done ? P.FOREST : P.RUST, 'Objective'));
        ly += 7 * Math.min(2, wrapText(o.text, w - 22).length) + 1;
      }
      const pages = [...game.progress.pages].filter((x) => x > 0).length;
      drawText(g, `VANCE JOURNAL PAGES: ${pages}/${JOURNAL_PAGES.length - 1}`, lx, y + h - 10, P.CRAN);
    } else if (page === 0) {
      const c = game.clock;
      const yard = game.getMap('CABIN_YARD');
      line(`${c.season.toUpperCase()} ${c.dayOfSeason}, YEAR ${c.year} - ${c.timeLabel()}`, P.CRAN);
      line(`GOLD: ${game.gold}G   PENDING SHIP: ${game.pendingPayout()}G`);
      line(`GARDEN PLOTS CLEARED: ${yard.plotsCleared()}/${yard.def.plots.length}`);
      const growing = yard.plots.filter((p) => p.crop).length;
      line(`CROPS GROWING: ${growing}   HARVESTED: ${game.stats.harvested}`);
      line(`SOIL TILLED: ${game.stats.tilled}   FORAGED: ${game.stats.foraged}`);
      line(`BRUSH & ROCKS CLEARED: ${game.stats.cleared}`);
      line(`TOTAL EARNED: ${game.stats.shippedGold}G   DAYS: ${game.stats.daysPlayed}`);
      ly += 2;
      wrapText('Lure crops draw specific cryptids. Keep a stock of each before venturing past the trails.', w - 12).forEach((l) => line(l, P.CRAN));
      ly += 2;
      line(touchOn() ? 'STUCK? FIELD MANUAL: TAP TO TURN PAGES.' : 'STUCK? H: THE FIELD MANUAL.', P.CRAN);
    } else if (page === 1) {
      const pr = game.progress;
      const ori = oriSummary(game);
      if (ori) { wrapText(ori, w - 12).forEach((l) => line(l, P.FOREST)); ly += 2; }
      const active = QUESTS.filter((q) => pr.active(q.id));
      const done = QUESTS.filter((q) => pr.done(q.id));
      if (!active.length) line('No active quests. Talk to the townsfolk!', P.CRAN);
      for (const q of active) {
        line(q.title.toUpperCase(), P.CRAN);
        const step = `- ${q.steps[Math.max(0, pr.stage(q.id) - 1)]}`;
        this.mores.push(drawClipped(g, step, lx, ly, w - 12, 2, 8, P.RUST, q.title));
        ly += 8 * Math.min(2, wrapText(step, w - 12).length);
      }
      // Story threads with a clock on them, or something in your pack waiting to be handed over.
      const threads = storyThreads(game);
      if (threads.length) {
        ly += 2;
        line('STORY THREADS', P.CRAN);
        for (const t of threads.slice(0, 4)) {
          const txt = `${t.hot ? '! ' : '- '}${t.text}`;
          this.mores.push(drawClipped(g, txt, lx, ly, w - 12, 2, 8, t.hot ? P.RED : P.RUST, 'Story thread'));
          ly += 8 * Math.min(2, wrapText(txt, w - 12).length);
        }
      }
      ly += 2;
      line(`COMPLETED: ${done.length}/${QUESTS.length}   DONATIONS: ${pr.donations}/${HOLLER_CRYPTIDS.length}`, P.FOREST);
    } else if (page === 2) {
      // Materials list (read-only here; edit it at the Porch Workbench LIST tab).
      const list = listStatus(game);
      const bottom = y + h - 12;
      if (!list.length) {
        wrapText('Nothing tracked yet. At the Porch Workbench, select a recipe and tap +LIST. Counts include your bag and the cabin Storage Crate.', w - 12).forEach((l) => line(l, P.CRAN));
      }
      let shown = 0;
      for (const st of list) {
        if (ly + 8 > bottom) break;
        drawText(g, `${st.name.toUpperCase()}${st.need.qty > 1 ? ` X${st.need.qty}` : ''}`, lx, ly, P.CRAN);
        drawTextRight(g, st.ready ? 'READY!' : `${st.missing} LEFT`, x + w - 6, ly, st.ready ? P.FOREST : P.RUST);
        ly += 8;
        for (const p of st.parts) {
          if (ly + 7 > bottom) break;
          const ok = p.have >= p.need;
          drawText(g, `${ok ? '+' : '-'} ${p.name} ${Math.min(p.have, p.need)}/${p.need}`, lx + 4, ly, ok ? P.FOREST : P.RUST);
          drawTextRight(g, `BAG ${p.bag} CRATE ${p.crate}`, x + w - 6, ly, P.AMBER);
          ly += 7;
        }
        ly += 2;
        shown++;
      }
      if (shown < list.length) drawText(g, `+${list.length - shown} MORE: SEE THE WORKBENCH LIST TAB`, lx, bottom, P.CRAN);
    } else if (page === 3) {
      // Townsfolk friendships: hearts, today's gift, and (on tap) tastes found + rewards.
      const names: Record<FriendId, string> = { mabel: 'IDA', gideon: 'CALEB', agnes: 'NORA', barnaby: 'ARTIE', clara: 'DR. OKAFOR', pippa: 'WREN', sam: 'LEO', toby: 'MILO', ruth: 'ESTHER', liesl: 'OMI LIESL', matthias: 'MATTHIAS', walter: 'OPA WALTER' };
      for (const id of Object.keys(names) as FriendId[]) {
        const h = hearts(game, id);
        const st = friendState(game, id);
        drawText(g, names[id], lx, ly, P.CRAN);
        for (let k = 0; k < MAX_HEARTS; k++) drawHeart(g, lx + 52 + k * 8, ly - 1, k < h);
        const next = FRIENDS[id].rewards.find((r) => !st.claimed.includes(r.hearts));
        drawTextRight(g, giftedToday(game, id) ? 'GIFTED TODAY' : next ? `NEXT: ${next.hearts}<3` : 'BEST FRIENDS', x + w - 6, ly, giftedToday(game, id) ? P.FOREST : P.RUST);
        const tastes = (t: string) => st.known.filter((i) => taste(id, i) === t).map((i) => ITEMS[i]?.name ?? i);
        const body = [
          { text: `${h}/${MAX_HEARTS} hearts. Chat daily and give one gift a day.`, color: P.CRAN },
          { text: `Loves: ${tastes('love').join(', ') || '???'}`, color: P.FOREST },
          { text: `Likes: ${tastes('like').join(', ') || '???'}`, color: P.SHADOW },
          { text: `Dislikes: ${tastes('dislike').join(', ') || '???'}`, color: P.RUST },
          ...FRIENDS[id].rewards.map((r) => ({ text: `${r.hearts} hearts: ${st.claimed.includes(r.hearts) ? r.note : '???'}`, color: st.claimed.includes(r.hearts) ? P.FOREST : P.RUST })),
          ...HEART_SCENES.filter((s) => s.who === id || (s.who === 'kids' && (id === 'pippa' || id === 'sam'))).map((s) => {
            const seen = game.progress.flags.has(`heart_${s.id}`);
            const pts = s.who === 'kids' ? Math.max(friendState(game, 'pippa').pts, friendState(game, 'sam').pts) : st.pts;
            const open = pts >= s.hearts * POINTS_PER_HEART;
            return { text: seen ? `Memory: "${s.title}"` : `${s.hearts}<3 memory: ${open ? s.hint : '???'}`, color: seen ? P.FOREST : open ? P.CRAN : P.RUST };
          }),
        ];
        this.mores.push({ rect: { x: lx - 2, y: ly - 2, w: w - 10, h: 9 }, title: names[id], body });
        ly += 9;
      }
      ly += 1;
      wrapText('Hold something and talk to give it as a gift. Tap a name to see what they like.', w - 12).forEach((l) => line(l, P.FOREST));
    } else if (page === 4) {
      const c = game.clock;
      const moon = moonPhase(c.day);
      const tot = dexTotals(game.dex);
      line(`WEATHER: ${WEATHER_LABEL[game.dayWeather.morning].toUpperCase()} / TONIGHT ${WEATHER_LABEL[game.dayWeather.evening].toUpperCase()}`, P.CRAN);
      line(`MOON: ${moon.label.toUpperCase()}${moon.full ? ' (!)' : ''}`);
      line(`DEX: LOGGED ${tot.logged}/${HOLLER_CRYPTIDS.length}  RARE ${tot.rare}/${HOLLER_CRYPTIDS.length}  GOLD ${tot.gold}`);
      line(`KIT: ${moveName(game.kit.bait)} / ${moveName(game.kit.signal)}`);
      line(`     ${moveName(game.kit.document)} / ${moveName(game.kit.stealth)}`);
      const gear = ['bog_waders', 'scent_mask', 'thermal_lens', 'brass_bell', 'silver_bell', 'static_radio', 'parabolic_dish', 'chronos_shutter'].filter((id) => game.inv.count(id) > 0);
      wrapText(`GEAR: ${gear.length ? gear.map((id) => ITEMS[id].name).join(', ') : 'none yet (Porch Workbench catalog)'}`, w - 12).forEach((l) => line(l));
      const email = accountEmail();
      line(email ? `CLOUD SAVES: ON (${email.toUpperCase()})` : 'CLOUD SAVES: OFF (SIGN IN FROM THE TITLE SCREEN)', email ? P.FOREST : P.RUST);
      if (game.wispNight === c.day) line('WISP-LIGHT OIL ACTIVE TONIGHT', P.VIOLET);
      if (game.lunarNight === c.day) line('LUNAR DEW: 3X RARE VARIANTS TONIGHT', P.VIOLET);
      const fs = foresightText(game);
      if (fs) line(fs, P.VIOLET);
      const bonds = bondsMade(game);
      if (bonds.length) line(`HOMESTEAD BONDS: ${bonds.length}/5`, P.FOREST);
      const keeps = ['radio_key', 'conductor_whistle', 'lamphouse_key', 'binocular_strap', 'handcar_crank'].filter((id) => game.keepsake(id));
      const pet = game.progress.pet;
      if (pet) wrapText(`COMPANION: ${pet.name.toUpperCase()}, ${PETS[pet.kind].title.toUpperCase()} (${bondWord(pet.bond).toUpperCase()}). ${PETS[pet.kind].perk.toUpperCase()}`, w - 12).forEach((l) => line(l, P.FOREST));
      if (keeps.length) wrapText(`KEEPSAKES: ${keeps.map((id) => ITEMS[id].name).join(', ')}`, w - 12).forEach((l) => line(l, P.AMBER));
    } else {
      const rows = touchOn() ? [
        'MOVE: D-PAD (SLIDE YOUR THUMB TO TURN)', 'A: USE, TALK, PICK   B: CANCEL, HOLD TO RUN',
        'TAP A HOTBAR SLOT TO HOLD THAT ITEM', 'BAG: INVENTORY  DEX: CRYPTID-DEX  MAP: MAP', 'TAP DEX TWICE: THIS JOURNAL',
        'SND: MUSIC/SOUND   PAD: HIDE TOUCH CONTROLS', 'TAP TEXT BOXES, MENU ROWS & BATTLE MOVES',
        'TALK WHILE HOLDING AN ITEM TO GIVE A GIFT',
        'TAP A DESCRIPTION (OR MORE) TO READ IT ALL',
        'FIELD MANUAL: TAP TO TURN PAGES, THEN A SYSTEM',
        'IN THE BAG: DROP SETS A STACK ON THE GROUND (O)',
        'TALL GRASS, REEDS, FERNS, SHALLOWS & FOG HIDE CRYPTIDS',
        'SLEEP IN BED TO SAVE & END THE DAY', 'HOLD A TO KEEP SWINGING A TOOL',
      ] : [
        'MOVE: WASD / ARROWS / D-PAD', 'A: SPACE / E / ENTER - USE, TALK', 'B: SHIFT / ESC - RUN, CANCEL',
        '1-9 / WHEEL / TAP: HOTBAR', 'I or B: BAG   TAB or J: CRYPTID-DEX   P: MAP', 'M: MUSIC/SOUND   PAD: TOUCH CONTROLS',         'TALK WHILE HOLDING AN ITEM TO GIVE A GIFT',
        'H: FIELD MANUAL - EVERY SYSTEM, IN PLAIN WORDS',
        'BAG: O DROPS A STACK ON THE GROUND; A PICKS IT BACK UP',
        'TALL GRASS, REEDS, FERNS, SHALLOWS & FOG HIDE CRYPTIDS',
        'SLEEP IN BED TO SAVE & END THE DAY', 'HOLD A TO KEEP SWINGING A TOOL',
      ];
      rows.forEach((r) => line(r));
      this.button(g, 'SETTINGS: TEXT SPEED, VOLUME, SHAKE (A)', x, y + h - 22, w, () => game.openOverlay(new SettingsMenu()));
    }
  }

  /** This season at a glance: gatherings and birthdays. */
  private drawCalendar(game: Game, g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    const day = game.clock.day, season = seasonIndex(day), today = dayOfSeason(day);
    const finale = game.progress.flags.has('finale');
    const names = ['SPRING', 'SUMMER', 'FALL', 'WINTER'];
    drawTextRight(g, `${names[season]}, YEAR ${game.clock.year}`, x + w - 5, y + 14, P.RUST);
    const cw = Math.floor((w - 12) / 7), ch = 10, gx = x + 6, gy = y + 22;
    ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) => drawTextCentered(g, d, gx + i * cw + cw / 2, gy, P.RUST));
    // The season starts on whatever weekday day 1 fell on.
    const first = day - (today - 1);
    const offset = (first - 1) % 7;
    for (let d = 1; d <= 28; d++) {
      const k = d - 1 + offset, col = k % 7, row = Math.floor(k / 7);
      const cx = gx + col * cw, cy = gy + 8 + row * ch;
      const ev = eventOn(first + d - 1);
      const bdays = birthdaysOn(season, d).filter((b) => b !== 'vance' || finale);
      g.fillStyle = hex(d === today ? P.RED : ev ? P.AMBER : bdays.length ? P.MOON : P.LANTERN); g.fillRect(cx + 1, cy, cw - 2, ch - 1);
      drawText(g, String(d), cx + 3, cy + 2, d === today ? P.LANTERN : d < today ? P.MIST : P.SHADOW);
      if (ev) { g.fillStyle = hex(P.CRAN); g.fillRect(cx + cw - 6, cy + 2, 3, 3); }
      if (bdays.length) { g.fillStyle = hex(P.RED); g.fillRect(cx + cw - 6, cy + 6, 3, 2); g.fillRect(cx + cw - 5, cy + 7, 1, 1); }
    }
    let ly = gy + 8 + 5 * ch + 2;
    const rows: Array<[string, number]> = [];
    const evs = EVENTS.filter((e) => e.season === season).sort((a, b) => a.days[0] - b.days[0]);
    // Busy seasons list names only (the stall tells you the hours).
    for (const e of evs) rows.push([evs.length > 2 ? `${e.days.join('-')}: ${e.name.toUpperCase()}` : `${e.days.join('-')}: ${e.name.toUpperCase()} (${e.place.toUpperCase()})`, P.CRAN]);
    if (season === 2) rows.push(['22+: CANDLE TREES IN EVERY WINDOW (TILL OLD CHRISTMAS)', P.AMBER]);
    const bd = [] as string[];
    for (let d = 1; d <= 28; d++) for (const b of birthdaysOn(season, d)) if (b !== 'vance' || finale) bd.push(`${d} ${friendName(b).toUpperCase()}`);
    if (bd.length) rows.push([`BIRTHDAYS: ${bd.join(', ')}`, P.RED]);
    rows.push([`A GIFT ON A BIRTHDAY COUNTS ${skillLevel(game, 'folklore') >= 9 ? '3X' : '2.5X'}.`, P.FOREST]);
    for (const [t, c] of rows) for (const l of wrapText(t, w - 12)) { if (ly > y + h - 10) return; drawText(g, l, x + 6, ly, c); ly += 7; }
  }
}

/* ------------------------------------------------------------------ */
/* Morning summary after sleep                                         */
/* ------------------------------------------------------------------ */

export class SleepSummary implements Overlay {
  closed = false;
  private t = 0;

  constructor(private readonly title: string, private readonly lines: string[]) {}

  update(game: Game, dt: number): void {
    this.t += dt;
    if (this.t > 0.6 && (anyConfirm(game) || game.input.pressed('b'))) { this.closed = true; sfx.blip(); }
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    g.fillStyle = hex(P.VOID);
    g.globalAlpha = 0.6;
    g.fillRect(0, 0, game.w, game.h);
    g.globalAlpha = 1;
    const w = Math.min(game.w - 8, 200);
    const body = this.lines.flatMap((l) => wrapText(l, w - 12));
    const h = 24 + body.length * 8 + 12;
    const x = Math.floor((game.w - w) / 2), y = Math.floor((game.h - h) / 2);
    panel(g, x, y, w, h);
    drawTextCentered(g, 'GOOD MORNING, RANGER', game.w / 2, y + 5, P.FERN);
    drawTextCentered(g, this.title.toUpperCase(), game.w / 2, y + 13, P.LANTERN);
    body.forEach((l, i) => drawText(g, l, x + 6, y + 24 + i * 8, P.FOG));
    if (this.t > 0.6 && Math.floor(game.time * 3) % 2 === 0) drawTextCentered(g, 'PRESS A', game.w / 2, y + h - 9, P.MIST);
  }
}

/** 7x6 pixel heart for the Townsfolk page. */
function drawHeart(g: CanvasRenderingContext2D, x: number, y: number, full: boolean): void {
  const rows = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
  rows.forEach((row, j) => { for (let i = 0; i < 7; i++) if (row[i] === 'x') {
    const edge = j === 0 || i === 0 || i === 6 || row[i - 1] !== 'x' || row[i + 1] !== 'x' || rows[j + 1]?.[i] !== 'x';
    g.fillStyle = hex(full ? (edge ? P.CRAN : P.RED) : (edge ? P.RUST : P.LANTERN));
    g.fillRect(x + i, y + j, 1, 1);
  } });
}

/** Lines grouped into dialogue pages of four (the Valley Resonance page's READ IN FULL). */
function chunkLines(lines: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < lines.length; i += 4) out.push(lines.slice(i, i + 4).map((l) => l.trim()).join('  /  '));
  return out.length ? out : ['The valley is quiet.'];
}
