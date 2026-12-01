/** Title screen: New Game, Continue, Export / Import Save JSON, Account (cloud saves). */
import type { Game } from '../engine/game';
import { drawText, drawTextCentered, wrapText } from '../graphics/font';
import { hex, P } from '../graphics/palette';
import { OBJ } from '../graphics/sprites';
import { sfx } from '../audio/sfx';
import { damagedSave, loadResume, loadSave, SaveData } from '../engine/save';
import { exportSave, importSave } from './saveio';
import { accountEmail } from '../engine/account';
import { accountModalOpen, openAccount } from './accountModal';
import { hash2, touchOn } from '../util';
import { inRect, panel, Rect } from './panel';
import { SettingsMenu } from './settingsMenu';
import { installTipOpen, isInstalled, openInstallTip } from './installTip';
import { updateNoticeOpen } from './updateNotice';

type Opt = 'resume' | 'continue' | 'new' | 'export' | 'import' | 'account' | 'settings' | 'homescreen';
const LABEL: Record<Opt, string> = { resume: 'RESUME', continue: 'CONTINUE', new: 'NEW GAME', export: 'EXPORT SAVE', import: 'IMPORT SAVE', account: 'ACCOUNT', settings: 'SETTINGS', homescreen: 'HOME SCREEN APP' };

export class TitleScreen {
  private sel = 0;
  private save: SaveData | null = loadSave();
  /** Quick-resume snapshot, if newer than the save. */
  private resume: SaveData | null = loadResume();
  private msg = '';
  private msgT = 0;
  private confirmNew = false;
  /** Settings screen open over the title. */
  private sub: SettingsMenu | null = null;

  private options(): Opt[] {
    const base: Opt[] = this.save ? ['continue', 'new', 'export', 'import', 'account', 'settings'] : ['new', 'import', 'account', 'settings'];
    if (!isInstalled()) base.push('homescreen');
    return this.resume ? ['resume', ...base] : base;
  }

  private optionRects(game: Game): Rect[] {
    const opts = this.options();
    const n = opts.length;
    const w = Math.max(84, ...opts.map((o) => LABEL[o].length * 4 + 16));
    const titleBottom = Math.max(8, Math.floor(game.h * 0.14)) + 48; // keep clear of the logo & subtitle
    const y0 = Math.max(titleBottom, Math.min(Math.floor(game.h * 0.5), game.h - 44 - n * 12));
    return Array.from({ length: n }, (_, i) => ({ x: Math.floor((game.w - w) / 2), y: y0 + i * 12, w, h: 11 }));
  }

  constructor() { this.warnDamaged(); }

  say(m: string, secs = 5): void { this.msg = m; this.msgT = secs; }

  /** Re-read the device save (after an account sign-in pulls one down). */
  reload(): void { this.save = loadSave(); this.resume = loadResume(); this.sel = 0; this.warnDamaged(); }

  /** A save that can't be opened: say so (it's kept; a new game backs it up before saving). */
  private warnDamaged(): void {
    if (!this.save && damagedSave()) this.say('Your saved field journal could not be read. It is kept as a backup: try IMPORT SAVE or your ACCOUNT, or start a NEW GAME.', 12);
  }

  update(game: Game): void {
    const inp = game.input;
    this.msgT = Math.max(0, this.msgT - 1 / 60);
    if (accountModalOpen() || installTipOpen() || updateNoticeOpen()) return;
    if (this.sub) { this.sub.update(game); if (this.sub.closed) this.sub = null; return; }
    const opts = this.options();
    if (this.sel >= opts.length) this.sel = 0;
    if (this.confirmNew) {
      if (inp.pressed('a')) { this.confirmNew = false; game.startFromTitle(null); }
      else if (inp.pressed('b') || inp.taps.length) { this.confirmNew = false; sfx.cancel(); }
      return;
    }
    if (inp.repeat('up')) { this.sel = (this.sel + opts.length - 1) % opts.length; sfx.unlock(); sfx.blip(); }
    if (inp.repeat('down')) { this.sel = (this.sel + 1) % opts.length; sfx.unlock(); sfx.blip(); }
    let go = inp.pressed('a');
    for (const t of inp.taps) {
      const hit = this.optionRects(game).findIndex((r) => inRect(r, t.x, t.y));
      if (hit >= 0) { this.sel = hit; go = true; }
    }
    if (!go) return;
    sfx.unlock();
    const o = opts[this.sel];
    if (o === 'account') { sfx.open(); openAccount(); return; }
    if (o === 'settings') { sfx.open(); this.sub = new SettingsMenu(); return; }
    if (o === 'homescreen') { sfx.open(); openInstallTip(); return; }
    if (o === 'resume' && this.resume) game.startFromTitle(this.resume);
    else if (o === 'continue' && this.save) game.startFromTitle(this.save, true);
    else if (o === 'new') { if (this.save || this.resume) { this.confirmNew = true; sfx.alert(); } else game.startFromTitle(null); }
    else if (o === 'export') { sfx.confirm(); exportSave((m) => this.say(m)); }
    else if (o === 'import') {
      sfx.open();
      importSave((m, ok) => { this.say(m); if (ok) { this.reload(); sfx.fanfare(); } else sfx.error(); });
    }
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    this.drawTitle(game, g);
    this.sub?.draw(game, g);
  }

  /** The title follows your save's season: snow, blossoms, fireflies or falling leaves. */
  private drawSeason(g: CanvasRenderingContext2D, W: number, H: number, t: number, ground: number): void {
    const day = this.save?.day ?? 1;
    const season = Math.floor((day - 1) / 28) % 4;
    for (let i = 0; i < 36; i++) {
      const sx = hash2(i, 7, 3) * W, sp = 6 + hash2(i, 8, 3) * 10;
      if (season === 2 || season === 3 || season === 0) {
        // Falling: snow (winter), leaves (fall), petals (spring).
        const y = ((t * sp + hash2(i, 9, 3) * H) % (H + 10)) - 5;
        const x = sx + Math.sin(t * 0.8 + i) * (season === 3 ? 3 : 8);
        g.fillStyle = hex(season === 3 ? P.FOG : season === 2 ? (i % 3 ? P.RUST : P.AMBER) : (i % 2 ? P.MOON : P.FOG));
        g.fillRect(Math.floor(x), Math.floor(y), season === 2 && i % 4 === 0 ? 2 : 1, 1);
      } else if (i < 18) {
        // Summer: fireflies over the treeline, blinking on and off.
        const on = Math.floor(t * 1.5 + hash2(i, 10, 3) * 9) % 4 === 0;
        if (!on) continue;
        const x = (sx + Math.sin(t * 0.3 + i) * 12 + W) % W, y = ground - 30 + hash2(i, 11, 3) * 40 + Math.cos(t * 0.4 + i) * 4;
        g.globalAlpha = 0.35; g.fillStyle = hex(P.LANTERN); g.fillRect(Math.floor(x) - 1, Math.floor(y) - 1, 3, 3);
        g.globalAlpha = 1; g.fillRect(Math.floor(x), Math.floor(y), 1, 1);
      }
    }
    g.globalAlpha = 1;
  }

  private drawTitle(game: Game, g: CanvasRenderingContext2D): void {
    const W = game.w, H = game.h, t = game.time;
    const bands = [P.VOID, P.SHADOW, P.PINE, P.TWILIGHT];
    const bh = Math.ceil((H * 0.7) / bands.length);
    bands.forEach((c, i) => { g.fillStyle = hex(c); g.fillRect(0, i * bh, W, bh + 1); });
    for (let i = 0; i < 60; i++) {
      const x = Math.floor(hash2(i, 1, 5) * W), y = Math.floor(hash2(i, 2, 5) * H * 0.5);
      if ((Math.floor(t * 2 + i) % 7) === 0) continue;
      g.fillStyle = hex(i % 5 ? P.FOG : P.MOON);
      g.fillRect(x, y, 1, 1);
    }
    const mx = Math.floor(W * 0.78), my = Math.floor(H * 0.16);
    g.fillStyle = hex(P.MOON); g.beginPath(); g.arc(mx, my, 12, 0, Math.PI * 2); g.fill();
    g.fillStyle = hex(P.FOG); g.beginPath(); g.arc(mx - 2, my - 2, 9, 0, Math.PI * 2); g.fill();
    // radio tower on the ridge, blinking
    const tx = Math.floor(W * 0.12), tb = Math.floor(H * 0.62);
    g.fillStyle = hex(P.SHADOW);
    for (let k = 0; k < 40; k++) { const half = Math.round((k / 40) * 6) + 1; g.fillRect(tx - half, tb - 40 + k, 1, 1); g.fillRect(tx + half, tb - 40 + k, 1, 1); }
    if (Math.floor(t * 1.4) % 2 === 0) { g.fillStyle = hex(P.RED); g.fillRect(tx - 1, tb - 43, 3, 3); }
    const ground = Math.floor(H * 0.82);
    g.fillStyle = hex(P.SHADOW); g.fillRect(0, ground, W, H - ground);
    for (let row = 0; row < 2; row++) {
      for (let x = -10; x < W + 10; x += row ? 11 : 15) {
        const img = OBJ.pine[Math.floor(hash2(x, row, 3) * 4)];
        g.drawImage(img, x + (row ? 5 : 0), ground - img.height + 6 + row * 8 + Math.floor(hash2(x, row, 4) * 6));
      }
      g.fillStyle = hex(row ? P.VOID : P.SHADOW);
      g.globalAlpha = row ? 0.35 : 0.55;
      g.fillRect(0, 0, W, H);
      g.globalAlpha = 1;
    }
    this.drawSeason(g, W, H, t, ground);
    g.globalAlpha = 0.18; g.fillStyle = hex(P.FOG);
    for (let i = 0; i < 5; i++) { const fx = ((t * (6 + i * 2) + i * 70) % (W + 80)) - 60; g.fillRect(Math.floor(fx), ground - 6 + i * 3, 60, 2); }
    g.globalAlpha = 1;
    if (Math.floor(t * 1.3) % 5 !== 0) { g.fillStyle = hex(P.RED); const ex = Math.floor(W * 0.62), ey = ground - 14; g.fillRect(ex, ey, 2, 1); g.fillRect(ex + 5, ey, 2, 1); }

    const ty = Math.max(8, Math.floor(H * 0.14));
    drawTextCentered(g, 'PINE HOLLER', W / 2, ty, P.FERN, P.VOID, 2);
    drawTextCentered(g, 'RANGER', W / 2, ty + 14, P.LANTERN, P.CRAN, 3);
    drawTextCentered(g, 'THE SIGNAL ON RADIO RIDGE', W / 2, ty + 34, P.MIST, P.VOID);

    const rects = this.optionRects(game);
    const r0 = rects[0];
    panel(g, r0.x - 4, r0.y - 4, r0.w + 8, rects.length * 12 + 6);
    this.options().forEach((o, i) => {
      const r = rects[i];
      const s = i === this.sel;
      drawTextCentered(g, LABEL[o], r.x + r.w / 2, r.y + 2, s ? P.LANTERN : P.MIST);
      if (s && Math.floor(t * 3) % 2 === 0) drawText(g, '>', r.x + 2, r.y + 2, P.LANTERN);
    });
    const below = r0.y + rects.length * 12 + 5;
    const when = (d: SaveData) => {
      const h = Math.floor(d.minutes / 60) % 24, mm = String(d.minutes % 60).padStart(2, '0');
      return `${['SPR', 'SUM', 'FAL', 'WIN'][Math.floor((d.day - 1) / 28) % 4]} ${((d.day - 1) % 28) + 1} ${((h + 11) % 12) + 1}:${mm}${h < 12 ? 'AM' : 'PM'}`;
    };
    const onResume = this.options()[this.sel] === 'resume';
    if (this.msgT <= 0) {
      if (onResume && this.resume) drawTextCentered(g, `RESUME: ${when(this.resume)}, ${this.resume.gold}G`, W / 2, below, P.FERN, P.VOID);
      else if (this.save) drawTextCentered(g, `SAVE: ${when(this.save)}, ${this.save.gold}G`, W / 2, below, P.PINE);
    }
    if (this.msgT <= 0) {
      const email = accountEmail();
      drawTextCentered(g, email ? `SIGNED IN: ${email.length > 30 ? email.slice(0, 28) + '..' : email}`.toUpperCase() : 'NOT SIGNED IN: SAVES STAY ON THIS DEVICE', W / 2, below + 8, email ? P.FERN : P.MIST, P.VOID);
    }
    if (this.confirmNew) {
      const w = Math.min(W - 20, 200);
      panel(g, (W - w) / 2, H / 2 - 18, w, 30);
      drawTextCentered(g, 'START OVER? YOUR SAVE WILL BE', W / 2, H / 2 - 12, P.LANTERN);
      drawTextCentered(g, 'REPLACED AT THE FIRST SLEEP.', W / 2, H / 2 - 5, P.LANTERN);
      drawTextCentered(g, 'A: YES   B: NO', W / 2, H / 2 + 3, P.FERN);
    }
    if (this.msgT > 0) wrapText(this.msg, Math.min(W - 20, 180)).forEach((l, i) => drawTextCentered(g, l, W / 2, H - 20 + i * 7 - 7, P.AMBER, P.VOID));
    else drawTextCentered(g, touchOn() ? 'PRESS A' : 'PRESS A / SPACE', W / 2, H - 9, P.MIST, P.VOID);
  }
}
