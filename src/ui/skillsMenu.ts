/**
 * Ranger Skills: the full sheet (every skill's level, XP, perks, recipes and
 * professions) and the two-choice profession picker. Keyboard (up/down, A, B)
 * and touch (tap a row, tap a card, tap CHOOSE) both work.
 */
import type { Game } from '../engine/game';
import type { Overlay } from './overlay';
import { panel, inRect, type Rect } from './panel';
import { drawText, drawTextCentered, drawTextRight, wrapText } from '../graphics/font';
import { P, hex } from '../graphics/palette';
import { sfx } from '../audio/sfx';
import { SKILL_IDS, SKILL_NAME, PERKS, type SkillId, type Profession } from '../data/skills';
import { RECIPES } from '../data/economy';
import { ITEMS } from '../data/items';
import { skillLevel, xpProgress, pendingChoice, chooseProfession, profName } from '../engine/skills';

function bar(g: CanvasRenderingContext2D, x: number, y: number, w: number, k: number): void {
  g.fillStyle = hex(P.VOID); g.fillRect(x - 1, y - 1, w + 2, 6);
  g.fillStyle = hex(P.PINE); g.fillRect(x, y, w, 4);
  g.fillStyle = hex(P.FERN); g.fillRect(x, y, Math.round(w * Math.max(0, Math.min(1, k))), 4);
}

/** The whole skill sheet. */
export class SkillsMenu implements Overlay {
  closed = false;
  private sel = 0;
  private rows: Rect[] = [];
  private chooseBtn: Rect | null = null;

  update(game: Game): void {
    const inp = game.input;
    for (const t of inp.taps) {
      const hit = this.rows.findIndex((r) => inRect(r, t.x, t.y));
      if (hit >= 0) { this.sel = hit; sfx.blip(); return; }
      if (this.chooseBtn && inRect(this.chooseBtn, t.x, t.y)) { this.openChoice(game); return; }
    }
    if (inp.repeat('up')) { this.sel = (this.sel + SKILL_IDS.length - 1) % SKILL_IDS.length; sfx.blip(); }
    if (inp.repeat('down')) { this.sel = (this.sel + 1) % SKILL_IDS.length; sfx.blip(); }
    if (inp.pressed('a') && this.chooseBtn) this.openChoice(game);
    if (inp.pressed('b')) { this.closed = true; sfx.cancel(); }
  }

  private openChoice(game: Game): void {
    const pc = pendingChoice(game);
    if (!pc) return;
    sfx.open();
    game.openOverlay(new ProfessionChoice(pc.skill, pc.tier, pc.options));
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const w = Math.min(game.w - 6, 300), h = Math.min(game.h - 8, 176);
    const x = Math.floor((game.w - w) / 2), y = Math.max(2, Math.floor((game.h - h) / 2) - 6);
    panel(g, x, y, w, h, 'paper');
    drawText(g, 'RANGER SKILLS', x + 6, y + 5, P.CRAN);
    drawTextRight(g, 'B: CLOSE', x + w - 6, y + 5, P.RUST);
    // Left: the five skills.
    const lw = 108;
    this.rows = SKILL_IDS.map((s, i) => {
      const ry = y + 16 + i * 19, r: Rect = { x: x + 4, y: ry - 2, w: lw, h: 18 };
      const on = i === this.sel, lv = skillLevel(game, s), [have, need] = xpProgress(game, s);
      if (on) { g.fillStyle = hex(P.LANTERN); g.fillRect(r.x, r.y, r.w, r.h); }
      drawText(g, SKILL_NAME[s], r.x + 3, ry, on ? P.CRAN : P.RUST);
      drawTextRight(g, `LV ${lv}`, r.x + r.w - 3, ry, P.CRAN);
      bar(g, r.x + 3, ry + 8, r.w - 6, need ? have / need : 1);
      return r;
    });
    // Right: the selected skill.
    const s = SKILL_IDS[this.sel], lv = skillLevel(game, s), [have, need] = xpProgress(game, s);
    const dx = x + lw + 10, dw = w - lw - 16;
    let dy = y + 16;
    const line = (t: string, c: number = P.SHADOW) => { for (const l of wrapText(t, dw)) { if (dy > y + h - 16) return; drawText(g, l, dx, dy, c); dy += 7; } };
    line(`${SKILL_NAME[s]}  LEVEL ${lv}${need ? `  (${have}/${need} XP)` : '  (MASTERED)'}`, P.CRAN);
    dy += 2;
    const p5 = profName(game, s, 5), p10 = profName(game, s, 10);
    line(`LV 5: ${p5 ?? (lv >= 5 ? 'CHOOSE NOW' : '...')}   LV 10: ${p10 ?? (lv >= 10 && p5 ? 'CHOOSE NOW' : '...')}`, P.RUST);
    dy += 2;
    for (const l of [2, 3, 4, 6, 7, 8, 9]) {
      const perk = PERKS[s][l];
      if (perk) line(`${lv >= l ? '+' : '-'} ${l}: ${perk}`, lv >= l ? P.FOREST : P.MIST);
    }
    const recipes = RECIPES.filter((r) => r.skill && r.skill[0] === s);
    if (recipes.length) { dy += 2; line(`RECIPES: ${recipes.map((r) => `${ITEMS[r.out].name}${lv >= r.skill![1] ? '' : ` (LV ${r.skill![1]})`}`).join(', ')}`, P.RUST); }
    // A waiting profession for this skill.
    const pc = pendingChoice(game);
    this.chooseBtn = null;
    if (pc && pc.skill === s) {
      const label = `CHOOSE LEVEL ${pc.tier} PROFESSION`, bw = Math.min(dw, label.length * 4 + 14);
      const r: Rect = { x: dx, y: y + h - 15, w: bw, h: 11 };
      g.fillStyle = hex(P.RUST); g.fillRect(r.x, r.y, r.w, r.h);
      drawText(g, label, r.x + 7, r.y + 2, P.LANTERN);
      this.chooseBtn = r;
    } else if (pc) drawText(g, `A PROFESSION IS WAITING IN ${SKILL_NAME[pc.skill]}`, dx, y + h - 12, P.RED);
  }
}

/** Two cards, pick one. B (or tapping outside) puts it off until later. */
export class ProfessionChoice implements Overlay {
  closed = false;
  private sel = 0;
  private cards: Rect[] = [];
  private confirm = false;

  constructor(private readonly skill: SkillId, private readonly tier: 5 | 10, private readonly options: [Profession, Profession]) {}

  update(game: Game): void {
    const inp = game.input;
    for (const t of inp.taps) {
      const hit = this.cards.findIndex((r) => inRect(r, t.x, t.y));
      if (hit >= 0) { if (this.sel === hit && this.confirm) { this.pick(game); return; } this.sel = hit; this.confirm = true; sfx.blip(); return; }
    }
    if (inp.repeat('left') || inp.repeat('up')) { this.sel = 0; this.confirm = false; sfx.blip(); }
    if (inp.repeat('right') || inp.repeat('down')) { this.sel = 1; this.confirm = false; sfx.blip(); }
    if (inp.pressed('a')) { if (this.confirm) this.pick(game); else { this.confirm = true; sfx.blip(); } }
    if (inp.pressed('b')) { if (this.confirm) { this.confirm = false; sfx.cancel(); } else { this.closed = true; sfx.cancel(); game.toast('You can choose later from the SKILLS page of your Journal.'); } }
  }

  private pick(game: Game): void {
    const o = this.options[this.sel];
    chooseProfession(game, this.skill, this.tier, o.id);
    this.closed = true;
    game.toast(`${SKILL_NAME[this.skill]}: you are now a ${o.name}.`);
    const next = pendingChoice(game);
    if (next) game.afterOverlays(() => game.openOverlay(new ProfessionChoice(next.skill, next.tier, next.options)));
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    const w = Math.min(game.w - 6, 280), h = Math.min(game.h - 8, 132);
    const x = Math.floor((game.w - w) / 2), y = Math.max(2, Math.floor((game.h - h) / 2) - 6);
    g.globalAlpha = 0.5; g.fillStyle = hex(P.VOID); g.fillRect(0, 0, game.w, game.h); g.globalAlpha = 1;
    panel(g, x, y, w, h);
    drawTextCentered(g, `${SKILL_NAME[this.skill]} LEVEL ${this.tier}: CHOOSE A PROFESSION`, x + w / 2, y + 6, P.LANTERN);
    const cw = Math.floor((w - 18) / 2), ch = h - 40;
    this.cards = this.options.map((o, i) => {
      const r: Rect = { x: x + 6 + i * (cw + 6), y: y + 18, w: cw, h: ch };
      const on = i === this.sel;
      g.fillStyle = hex(on ? P.FOREST : P.SHADOW); g.fillRect(r.x, r.y, r.w, r.h);
      if (on) { g.fillStyle = hex(P.LANTERN); g.fillRect(r.x, r.y, r.w, 1); g.fillRect(r.x, r.y + r.h - 1, r.w, 1); g.fillRect(r.x, r.y, 1, r.h); g.fillRect(r.x + r.w - 1, r.y, 1, r.h); }
      drawTextCentered(g, o.name.toUpperCase(), r.x + r.w / 2, r.y + 6, on ? P.LANTERN : P.FOG);
      let ly = r.y + 18;
      for (const l of wrapText(o.desc, r.w - 10)) { drawText(g, l, r.x + 5, ly, on ? P.FOG : P.MIST); ly += 7; }
      return r;
    });
    drawTextCentered(g, this.confirm ? `A / TAP AGAIN: BECOME A ${this.options[this.sel].name.toUpperCase()}   B: BACK` : 'L/R OR TAP: CHOOSE   B: DECIDE LATER', x + w / 2, y + h - 12, this.confirm ? P.LANTERN : P.MIST);
  }
}
