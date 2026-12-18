/**
 * Art for digging and the museum's two new wings: the dig spot (a tuft of
 * turned earth with three little worm-curls), artifact and mineral cases
 * (empty or showing the piece), the mantel star plaque (0-4 stars), and bag
 * icons for every artifact, mineral, geode and keepsake. Same 16 colours.
 */
import { makeCanvas, Pen, outline, Canv } from './canvas';
import { P } from './palette';
import { ICON } from './sprites';

const { VOID, SHADOW, MOSS, FERN, FOG, LANTERN, AMBER, RUST, CRAN, RED, TWILIGHT, MIST, VIOLET, MOON } = P;

export const DS: Record<string, Canv[]> = {};

function art(draw: (p: Pen) => void, w = 16, h = 16, line = true): Canv {
  const { c, g } = makeCanvas(w, h);
  draw(new Pen(g));
  return line ? outline(c) : c;
}

function digSpot(f: number): Canv {
  return art((p) => {
    p.ellipse(8, 11, 5, 2.5, RUST); p.ellipse(8, 10, 3.5, 1.5, CRAN);
    const o = f ? 1 : 0;
    for (const x of [5, 8, 11]) { p.px(x, 7 - o, AMBER); p.px(x + (x === 8 ? -1 : 1), 6 - o, AMBER); p.px(x, 5 - o, RUST); }
    p.px(4, 12, MOSS); p.px(12, 12, MOSS);
  }, 16, 16, false);
}

function caseBase(base: number, trim: number): Canv {
  return art((p) => {
    p.rect(2, 10, 12, 6, base); p.hline(2, 13, 10, trim);
    p.rect(3, 2, 10, 8, MIST); p.rect(4, 3, 8, 6, FOG); p.px(4, 3, MOON); p.px(5, 4, MOON);
  }, 16, 16);
}

const cased = new Map<string, Canv>();
/** A case with a piece on show inside it. */
export function caseWith(kind: 'artifact' | 'mineral', id: string | null): Canv {
  const k = `${kind}:${id ?? ''}`;
  let c = cased.get(k);
  if (!c) {
    const base = DS[kind === 'artifact' ? 'artcase' : 'mincase'][0];
    const { c: n, g } = makeCanvas(16, 16);
    g.drawImage(base, 0, 0);
    const icon = id ? ICON[id] : null;
    if (icon) { g.imageSmoothingEnabled = false; g.drawImage(icon, 3, 1, 10, 10); }
    c = n; cased.set(k, c);
  }
  return c;
}

function plaque(n: number): Canv {
  return art((p) => {
    p.rect(1, 4, 14, 8, RUST); p.hline(1, 14, 4, AMBER); p.hline(1, 14, 11, CRAN);
    for (let k = 0; k < 4; k++) {
      const x = 2 + k * 3 + 1, y = 7, c = k < n ? FOG : SHADOW;
      p.px(x, y - 1, c); p.hline(x - 1, x + 1, y, c); p.px(x - 1, y + 1, c); p.px(x + 1, y + 1, c);
    }
  }, 16, 16);
}

/* ------------------------------ icons ------------------------------ */

function crystal(a: number, b: number, cubic = false): Canv {
  return art((p) => {
    if (cubic) { p.rect(3, 6, 5, 5, a); p.rect(8, 4, 5, 5, b); p.hline(3, 7, 6, MOON); p.hline(8, 12, 4, MOON); return; }
    p.rect(4, 12, 9, 2, SHADOW);
    for (const [x, h] of [[5, 6], [8, 9], [11, 5]]) { p.rect(x, 12 - h, 2, h, a); p.px(x, 12 - h, MOON); p.vline(x + 1, 13 - h, 11, b); }
  });
}

function stone(a: number, b: number, banded = false): Canv {
  return art((p) => {
    p.ellipse(8, 9, 6, 5, a);
    if (banded) for (const r of [4, 2.5, 1]) p.ellipse(8, 9, r + 1, r, r === 2.5 ? b : a === b ? MIST : b);
    else { p.px(6, 7, b); p.px(10, 10, b); p.px(8, 11, b); }
    p.px(5, 6, MOON);
  });
}

function geode(a: number, b: number): Canv {
  return art((p) => { p.ellipse(8, 9, 6, 5.5, a); p.ellipse(9, 8, 2, 1.5, b); p.px(4, 7, SHADOW); p.px(12, 11, SHADOW); });
}

export function bakeDigs(): void {
  DS.dig = [digSpot(0), digSpot(1)];
  DS.artcase = [caseBase(RUST, AMBER)];
  DS.mincase = [caseBase(TWILIGHT, MIST)];
  DS.plaque = [0, 1, 2, 3, 4].map(plaque);
  // Shortcut blocks: a heavy fallen trunk across the trail, and a rusty slate-and-iron outcrop.
  DS.deadfall = [art((p) => {
    p.ellipse(8, 14, 8, 1.6, SHADOW);
    p.rect(0, 7, 16, 6, RUST); p.hline(0, 15, 7, AMBER); p.hline(0, 15, 12, CRAN);
    for (const x of [3, 9, 13]) p.vline(x, 8, 11, CRAN);
    p.ellipse(1, 10, 1.5, 3, AMBER); p.px(1, 10, RUST);
    p.line(5, 7, 3, 2, RUST); p.line(11, 7, 14, 3, RUST); p.px(3, 2, MOSS); p.px(14, 3, MOSS); p.px(8, 6, MOSS); p.px(9, 6, FERN);
  }, 16, 16)];
  DS.outcrop = [art((p) => {
    p.ellipse(8, 14, 7, 1.6, SHADOW);
    p.rect(2, 5, 12, 9, TWILIGHT); p.rect(4, 2, 8, 4, TWILIGHT); p.hline(2, 13, 9, SHADOW); p.hline(3, 12, 6, MIST);
    p.px(5, 4, MIST); p.px(9, 3, MIST);
    for (const [x, y] of [[4, 8], [10, 7], [7, 11], [12, 11]]) { p.px(x, y, RUST); p.px(x + 1, y, CRAN); }
  }, 16, 16)];
  const icons: Record<string, Canv> = {
    // Artifacts
    chert_point: art((p) => { p.line(8, 2, 4, 12, SHADOW); p.line(8, 2, 12, 12, SHADOW); for (let y = 4; y < 12; y++) p.hline(8 - Math.floor((y - 2) / 2.5), 8 + Math.floor((y - 2) / 2.5), y, MIST); p.rect(7, 12, 2, 2, TWILIGHT); }),
    rail_spike: art((p) => { p.rect(7, 4, 2, 10, RUST); p.rect(5, 3, 6, 2, RUST); p.px(7, 14, CRAN); p.hline(5, 10, 3, AMBER); }),
    carbide_lamp: art((p) => { p.rect(6, 7, 4, 6, AMBER); p.ellipse(8, 6, 4, 3, LANTERN); p.ellipse(8, 6, 2, 1.5, FOG); p.rect(9, 3, 2, 3, AMBER); }),
    scrip_token: art((p) => { p.ellipse(8, 8, 5, 5, MIST); p.ellipse(8, 8, 3.5, 3.5, FOG); p.hline(6, 10, 8, TWILIGHT); p.px(8, 6, TWILIGHT); }),
    blue_jar: art((p) => { p.rect(4, 4, 8, 10, MIST); p.rect(5, 5, 6, 8, TWILIGHT); p.rect(4, 2, 8, 2, RUST); p.px(5, 5, FOG); }),
    clay_marble: art((p) => { p.ellipse(8, 8, 4, 4, RUST); p.px(7, 6, LANTERN); p.hline(6, 10, 9, MOSS); }),
    horseshoe: art((p) => { for (let a = 0; a < 16; a++) { const t = Math.PI * (a / 15); p.px(Math.round(8 - Math.cos(t) * 5), Math.round(11 - Math.sin(t) * 7), SHADOW); p.px(Math.round(8 - Math.cos(t) * 4), Math.round(11 - Math.sin(t) * 6), TWILIGHT); } }),
    uniform_button: art((p) => { p.ellipse(8, 8, 5, 5, AMBER); p.ellipse(8, 8, 4, 4, LANTERN); p.hline(5, 11, 8, AMBER); p.px(8, 6, AMBER); p.px(8, 10, AMBER); }),
    medicine_bottle: art((p) => { p.rect(5, 6, 6, 8, CRAN); p.rect(7, 3, 2, 3, CRAN); p.rect(6, 8, 4, 3, LANTERN); p.px(6, 7, RED); }),
    doll_hand: art((p) => { p.rect(6, 7, 5, 5, FOG); for (const x of [6, 8, 10]) p.vline(x, 4, 7, FOG); p.px(11, 9, FOG); p.vline(8, 12, 14, MIST); }),
    millstone_chip: art((p) => { p.ellipse(8, 9, 6, 4, MIST); p.line(4, 8, 12, 10, TWILIGHT); p.line(5, 11, 11, 7, TWILIGHT); }),
    tin_engine: art((p) => { p.rect(3, 6, 8, 5, TWILIGHT); p.rect(9, 3, 3, 3, TWILIGHT); p.rect(11, 7, 2, 4, MIST); for (const x of [4, 8]) p.ellipse(x + 1, 12, 1.5, 1.5, SHADOW); p.px(4, 7, MOON); }),
    // Minerals
    fools_gold: crystal(LANTERN, AMBER, true), smoky_quartz: crystal(MIST, TWILIGHT), banded_agate: stone(LANTERN, RUST, true),
    petrified_wood: art((p) => { p.rect(3, 6, 10, 5, AMBER); for (const x of [5, 8, 11]) p.vline(x, 6, 10, RUST); p.ellipse(13, 8, 1.5, 2.5, LANTERN); }),
    bog_iron: stone(RUST, CRAN), amethyst: crystal(VIOLET, MOON), fluorite: crystal(FERN, VIOLET, true), calcite: crystal(FOG, MOON, true),
    jasper: stone(RED, CRAN), fern_fossil: art((p) => { p.rect(3, 3, 10, 10, SHADOW); p.vline(8, 4, 12, MIST); for (let y = 5; y < 12; y += 2) { p.hline(5, 7, y, MIST); p.hline(9, 11, y, MIST); } }),
    mica: art((p) => { for (let k = 0; k < 4; k++) p.rect(4 + k, 4 + k * 2, 8, 2, k % 2 ? AMBER : LANTERN); }), garnet: crystal(CRAN, RED, true),
    // Geodes, clay, the almanac
    river_geode: geode(MIST, TWILIGHT), coal_geode: geode(SHADOW, VOID), quartz_nodule: geode(FOG, MIST),
    clay: art((p) => { p.ellipse(8, 9, 6, 4, MIST); p.ellipse(7, 8, 4, 2.5, FOG); p.px(10, 10, TWILIGHT); }),
    almanac_leaf: art((p) => { p.rect(3, 3, 10, 11, LANTERN); for (let y = 5; y < 13; y += 2) p.hline(4, 11, y, AMBER); p.line(12, 3, 9, 6, RUST); }),
    // Keepsakes
    agnes_trowel: art((p) => { p.line(4, 12, 9, 7, AMBER); p.rect(9, 3, 4, 5, MIST); p.px(13, 3, FOG); }),
    heritage_medal: art((p) => { p.line(6, 2, 8, 7, RED); p.line(10, 2, 8, 7, TWILIGHT); p.ellipse(8, 11, 3.5, 3.5, AMBER); p.px(8, 11, LANTERN); }),
    gideon_loupe: art((p) => { p.ellipse(8, 7, 4, 4, SHADOW); p.ellipse(8, 7, 2.5, 2.5, MIST); p.rect(7, 11, 2, 3, RUST); }),
    crystal_lamp: art((p) => { p.ellipse(8, 10, 5, 4, SHADOW); p.ellipse(8, 9, 3.5, 2.5, VIOLET); p.px(8, 8, LANTERN); p.px(7, 9, MOON); }),
    felling_axe: art((p) => { p.line(4, 14, 11, 4, RUST); p.line(5, 14, 12, 4, AMBER); p.rect(9, 2, 5, 5, MIST); p.px(13, 2, FOG); p.vline(14, 3, 6, FOG); }),
    pickaxe: art((p) => { p.line(5, 14, 10, 5, RUST); p.line(6, 14, 11, 5, AMBER); for (let k = 0; k < 9; k++) p.px(4 + k, 4 - Math.round(Math.sin((k / 8) * Math.PI) * 2), k === 0 || k === 8 ? FOG : MIST); }),
    cranberry_spinner: art((p) => { p.line(3, 3, 8, 8, MIST); p.ellipse(10, 9, 3, 2, AMBER); p.px(9, 8, LANTERN); for (const x of [8, 10, 12]) p.vline(x, 11, 13, RED); }),
    golden_trowel: art((p) => { p.line(3, 13, 8, 8, AMBER); p.rect(8, 3, 5, 6, LANTERN); p.px(10, 5, MOSS); p.px(11, 4, MOSS); p.px(12, 3, FOG); }),
    copper_ladle: art((p) => { p.line(12, 2, 7, 9, AMBER); p.ellipse(6, 11, 3.5, 2.5, RUST); p.ellipse(6, 10, 2, 1, LANTERN); p.rect(2, 14, 12, 1, SHADOW); }),
    pewter_bell: art((p) => { p.rect(7, 2, 2, 3, AMBER); p.ellipse(8, 9, 4, 4, MIST); p.rect(4, 9, 9, 3, MIST); p.hline(3, 12, 12, FOG); p.px(8, 13, SHADOW); }),
    wedding_ring: art((p) => { p.ellipse(8, 9, 4.5, 4.5, AMBER); p.ellipse(8, 9, 2.5, 2.5, SHADOW); p.px(5, 7, LANTERN); }),
    voicemail_reel: art((p) => { p.ellipse(8, 8, 6, 6, SHADOW); p.ellipse(8, 8, 4.5, 4.5, RUST); p.ellipse(8, 8, 1.5, 1.5, FOG); for (const [x, y] of [[8, 4], [5, 10], [11, 10]]) p.px(x, y, SHADOW); }),
    rusted_irons: art((p) => { p.ellipse(6, 9, 4, 3, RUST); p.ellipse(6, 9, 2, 1.5, SHADOW); for (let x = 10; x < 15; x += 2) p.rect(x, 9, 2, 1, CRAN); p.px(4, 7, FOG); p.px(5, 7, LANTERN); }),
    freight_ledger: art((p) => { p.rect(3, 3, 10, 11, RUST); p.rect(3, 3, 2, 11, SHADOW); p.rect(5, 4, 7, 9, FOG); p.hline(6, 11, 6, MIST); p.hline(6, 11, 8, MIST); p.hline(6, 9, 10, MIST); p.px(11, 4, LANTERN); }),
    danny_tag: art((p) => { p.ellipse(8, 9, 5, 5, AMBER); p.ellipse(8, 3, 1.5, 1.5, SHADOW); p.hline(5, 11, 9, RUST); p.hline(6, 10, 11, RUST); }),
    check_312: art((p) => { p.ellipse(8, 9, 5, 5, MIST); p.ellipse(8, 3, 1.5, 1.5, SHADOW); p.hline(5, 11, 9, TWILIGHT); p.px(6, 11, TWILIGHT); p.px(10, 11, TWILIGHT); }),
    knit_salve: art((p) => { p.ellipse(8, 10, 5.5, 3.5, MIST); p.rect(3, 7, 11, 3, MIST); p.ellipse(8, 7, 5.5, 2, FERN); p.px(7, 7, LANTERN); }),
    forge_lantern: art((p) => { p.rect(5, 4, 6, 9, TWILIGHT); p.rect(6, 5, 4, 7, LANTERN); p.px(8, 8, RED); p.hline(5, 10, 3, SHADOW); p.vline(8, 1, 3, SHADOW); p.hline(4, 11, 13, SHADOW); }),
    hollow_plaque: art((p) => { p.rect(2, 3, 12, 8, AMBER); p.rect(3, 4, 10, 6, LANTERN); for (let y = 5; y <= 8; y += 2) p.hline(4, 11, y, RUST); p.px(8, 3, MOON); p.px(7, 2, MOON); p.px(9, 2, MOON); }),
    oldworks_creel: art((p) => { p.rect(3, 6, 10, 8, AMBER); for (let y = 7; y < 14; y += 2) p.hline(3, 12, y, RUST); p.line(3, 6, 8, 2, RUST); p.line(12, 6, 8, 2, RUST); p.ellipse(7, 7, 3, 1.4, MIST); p.px(10, 5, LANTERN); }),
  };
  for (const [id, c] of Object.entries(icons)) ICON[id] = c;
}
