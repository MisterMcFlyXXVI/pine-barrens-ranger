/** Ranger's Record summary card: a shareable snapshot of a save's progress. */
import type { Game } from '../engine/game';
import type { Overlay } from './overlay';
import { panel, inRect } from './panel';
import type { Rect } from './panel';
import { drawText, drawTextCentered, drawTextRight, wrapText } from '../graphics/font';
import { P, hex } from '../graphics/palette';
import { makeCanvas } from '../graphics/canvas';
import { sfx } from '../audio/sfx';
import { MINERS, LEDGER } from '../data/mine';
import { ACADIAN_FLAG } from '../data/tobacco';
import { completion, plaqueStars } from '../engine/digs';
import { goldCount } from '../engine/album';
import { unexplained } from '../engine/presence';
import { stars } from '../engine/dex';
import { nameOrRanger } from '../data/appearance';

const CARD_W = 228, CARD_H = 128;

function downloadBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Draw the card on any canvas context, with its top-left at (x, y). */
function drawRecordCard(g: CanvasRenderingContext2D, game: Game, x: number, y: number): void {
  const p = game.progress;
  const all = Object.values(game.dex);
  const rare = all.reduce((n, e) => n + (e.albino ? 1 : 0) + (e.static ? 1 : 0), 0);
  const out = MINERS.filter((m) => p.mine.tags[m.id] === 'out').length;
  const c = completion(game);
  panel(g, x, y, CARD_W, CARD_H, 'paper');
  let ly = y + 5;
  drawTextCentered(g, "RANGER'S RECORD", x + CARD_W / 2, ly, P.CRAN); ly += 7;
  drawTextCentered(g, `${nameOrRanger().toUpperCase()}  ·  ${game.clock.season.toUpperCase()}, YEAR ${game.clock.year}`, x + CARD_W / 2, ly, P.RUST); ly += 7;
  g.fillStyle = hex(P.AMBER); g.fillRect(x + 6, ly, CARD_W - 12, 1); ly += 3;
  drawText(g, 'HOLLOW COMPLETION', x + 7, ly, P.CRAN);
  drawTextRight(g, `${Math.floor(c.total * 100)}%`, x + CARD_W - 7, ly, P.CRAN); ly += 7;
  const rows: Array<[string, string]> = [
    ['DAYS IN PINE HOLLOW', String(game.clock.day)],
    ['CRYPTIDS SIGHTED', `${all.filter((e) => e.seen).length}/${all.length}`],
    ['LOGGED (SPECIMENS)', String(all.filter((e) => e.logged).length)],
    ['THREE-STAR ENTRIES', String(all.filter((e) => stars(e) === 3).length)],
    ['RARE VARIANTS', String(rare)],
    ['GOLD PRINTS', String(goldCount(game))],
    ['MUSEUM DONATIONS', String(p.donated.size)],
    ['IRON-OAK STARS (BEST)', String(plaqueStars(game))],
  ];
  for (const [k, v] of rows) {
    drawText(g, k, x + 7, ly, P.RUST);
    drawTextRight(g, v, x + CARD_W - 7, ly, P.SHADOW);
    ly += 6;
  }
  ly += 2;
  g.fillStyle = hex(P.AMBER); g.fillRect(x + 6, ly, CARD_W - 12, 1); ly += 3;
  for (const [name, v] of c.cats) {
    drawText(g, name, x + 7, ly, P.RUST);
    g.fillStyle = hex(P.MIST); g.fillRect(x + CARD_W - 78, ly + 1, 48, 4);
    g.fillStyle = hex(P.FOREST); g.fillRect(x + CARD_W - 78, ly + 1, Math.round(48 * v), 4);
    drawTextRight(g, `${Math.floor(v * 100)}%`, x + CARD_W - 7, ly, P.SHADOW);
    ly += 6;
  }
  // Footer line: post-game seals, or the save's badges.
  const special = [
    p.flags.has('finale') ? `MINERS BROUGHT UP ${out}/${MINERS.length}` : '',
    p.flags.has(ACADIAN_FLAG) ? 'ACADIAN SECRET EARNED' : '',
  ].filter(Boolean).join('  ·  ');
  const tail = special || `BADGES: ${unexplained(game).length} UNEXPLAINED  ·  ${LEDGER.length} LEDGER PAGES`;
  for (const l of wrapText(tail, CARD_W - 14).slice(0, 1)) drawTextCentered(g, l, x + CARD_W / 2, y + CARD_H - 9, P.FOREST);
}

export class RecordCard implements Overlay {
  closed = false;
  private t = 0;

  private layout(game: Game): { card: Rect; save: Rect } {
    const x = Math.max(2, Math.floor((game.w - CARD_W) / 2)), y = Math.max(2, Math.floor((game.h - CARD_H) / 2) - 6);
    return { card: { x, y, w: CARD_W, h: CARD_H }, save: { x: x + 2, y: y + CARD_H + 3, w: CARD_W - 4, h: 12 } };
  }

  update(game: Game, dt: number): void {
    this.t += dt;
    const inp = game.input;
    const L = this.layout(game);
    for (const t of inp.taps) {
      if (inRect(L.card, t.x, t.y) || inRect(L.save, t.x, t.y)) { this.save(game); return; }
      if (this.t > 0.15) { this.closed = true; sfx.cancel(); return; }
    }
    if (inp.pressed('a')) { this.save(game); return; }
    if (inp.pressed('b') && this.t > 0.15) { this.closed = true; sfx.cancel(); }
  }

  private save(game: Game): void {
    const pad = 6;
    const { c: small, g: sg } = makeCanvas(CARD_W + pad * 2, CARD_H + pad * 2);
    sg.fillStyle = hex(P.LANTERN); sg.fillRect(0, 0, small.width, small.height);
    drawRecordCard(sg, game, pad, pad);
    const scale = 4;
    const { c: out, g: og } = makeCanvas(small.width * scale, small.height * scale);
    og.imageSmoothingEnabled = false;
    og.drawImage(small, 0, 0, out.width, out.height);
    const filename = `pine-hollow-rangers-record-day-${game.clock.day}.png`;
    const done = (saved: boolean) => { game.toast(saved ? "Ranger's Record saved to your files." : 'Card export cancelled.'); };
    sfx.shutter();
    out.toBlob((blob) => {
      if (!blob) { done(false); return; }
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        navigator.share({ files: [file], title: "Pine Hollow Ranger's Record" })
          .then(() => done(true))
          .catch((e: unknown) => {
            if (e instanceof DOMException && e.name === 'AbortError') done(false);
            else { downloadBlob(blob, filename); done(true); }
          });
        return;
      }
      downloadBlob(blob, filename);
      done(true);
    }, 'image/png');
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    g.globalAlpha = 0.55;
    g.fillStyle = hex(P.VOID);
    g.fillRect(0, 0, game.w, game.h);
    g.globalAlpha = 1;
    const L = this.layout(game);
    drawRecordCard(g, game, L.card.x, L.card.y);
    panel(g, L.save.x, L.save.y, L.save.w, L.save.h);
    drawTextCentered(g, 'SAVE / SHARE CARD (A)', L.save.x + L.save.w / 2, L.save.y + 3, P.LANTERN);
    if (L.save.y + 16 < game.h) drawTextCentered(g, 'B: CLOSE', L.save.x + L.save.w / 2, L.save.y + 15, P.RUST);
  }
}
