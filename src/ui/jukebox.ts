/**
 * SOUND TEST & JUKEBOX (Journal): every piece of music by season, time and weather,
 * every instrument, stinger, sound effect, ambient bed and room echo, on demand.
 * Keyboard: LEFT/RIGHT change tab, UP/DOWN pick a row, A plays (or cycles a setting), B closes.
 * Touch: tap a tab or a row.
 */
import type { Game } from '../engine/game';
import type { Overlay } from './overlay';
import { panel, inRect, type Rect } from './panel';
import { drawText, drawTextRight, drawTextCentered, wrapText } from '../graphics/font';
import { P, hex } from '../graphics/palette';
import { sfx, ROOMS, type Room } from '../audio/sfx';
import { music, TRACKS, type TrackId, type Season, type Wx, type TimeOfDay, type StingerKind } from '../audio/music';
import { INST_NAMES, type Inst } from '../audio/instruments';
import { beds, BEDS, type BedId } from '../audio/beds';

const ROW = 9;
const TABS = ['MUSIC', 'INSTRUMENTS', 'STINGERS', 'SOUNDS', 'AMBIENCE', 'ROOMS'] as const;

const TRACK_NAMES: Record<TrackId, string> = {
  title: 'Title: Moonlit Hollow', cabin: 'The Cabin (dulcimer)', town: 'Main Street', station: 'The Depot (harmonica)', trail: 'Pine Trail & Orchard',
  woods: 'Under the Hemlocks', bog: 'Cranberry Glades', ridge: 'Radio Ridge', night: 'Old Night Record', interior: 'Indoors',
  encounter: 'Encounter: Held Breath', encounter_warm: 'Encounter: Trusting', festival: 'Folklore Festival', mine: 'The Deep Seam',
  mine_warm: 'The Seam, Warming', mine_hymn: "Miners' Hymn", barrens: 'The High Barrens', tidewater: 'Tidewater Shanty', gorge: 'Cinderbank',
};
const TRACK_NOTES: Record<TrackId, string> = {
  title: 'D minor, slow. A dulcimer far off over a held drone.',
  cabin: 'G major. A mountain dulcimer on the porch, plucked strings with a doubled melody course, over a walking bass and lo-fi brushes.',
  town: 'C major. Banjo on the tune, guitar under it; a fiddle takes the tune at dusk and at night.',
  station: 'D mixolydian. A harmonica over a guitar boom-chick, near Barney\'s depot.',
  trail: 'D major. Fingerpicked guitar and a banjo roll; a fiddle at dusk.',
  woods: 'A dorian. A lonesome fiddle and a few guitar notes under the hemlocks.',
  bog: 'E minor. A dulcimer over the drips.',
  ridge: 'E-flat mixolydian. Static on the wind, guitar ringing off the rocks.',
  night: 'The old night record (regions now each have their own night: slower, sparser).',
  interior: 'F major. A guitar in the corner, the stove ticking.',
  encounter: 'Heartbeat, crickets, tape hiss. Trust brings in the pad and a dulcimer; Startle brings in a fiddle and quickens the heart.',
  encounter_warm: 'The same piece in the major, once it trusts you (Trust 70+).',
  festival: 'D mixolydian reel: fiddle, banjo roll, guitar boom-chick.',
  mine: 'A low drone and water dripping. No melody.',
  mine_warm: 'Half the board out: a slow guitar comes in.',
  mine_hymn: 'A slow miners\' hymn on the harmonica.',
  barrens: 'D major Laendler: accordion tune, zither roll, oom-pah bass.',
  tidewater: 'D dorian capstan shanty: concertina, guitar like the swell, a march drum.',
  gorge: 'A minor at a slow walk: low drone, sparse guitar and zither, a hushed room of a tune for an empty coal town.',
};
const SEASONS: Season[] = ['Spring', 'Summer', 'Fall', 'Winter'];
const TIMES: TimeOfDay[] = ['day', 'dusk', 'night'];
const WEATHERS: Wx[] = ['CLEAR', 'RAIN', 'STORM', 'FOG', 'SNOW'];
const MOODS: Array<[string, number, number]> = [['CALM', 10, 20], ['TRUSTING', 85, 10], ['TENSE', 20, 85]];
const INSTS: Inst[] = ['dulcimer', 'banjo', 'guitar', 'zither', 'fiddle', 'harmonica', 'accordion', 'concertina', 'bell'];
const STINGS: Array<[StingerKind, string]> = [['dawn', 'Dawn'], ['region', 'A new place'], ['heart', 'A new heart'], ['dex', 'A Dex entry'], ['ledger', 'Ledger project done'], ['train', 'The train arrives'], ['log', 'Cryptid logged']];
const SOUNDS: Array<[string, () => void]> = [
  ['Step: grass', () => sfx.step('grass')], ['Step: wood', () => sfx.step('wood')], ['Step: bog', () => sfx.step('bog')], ['Step: sand', () => sfx.step('sand')],
  ['Step: stone', () => sfx.step('stone')], ['Step: gravel', () => sfx.step('gravel')], ['Hoe', () => sfx.till()], ['Watering can', () => sfx.water()],
  ['Axe / scythe', () => sfx.chop()], ['Tree falls', () => sfx.fell()], ['Pick on rock', () => sfx.rockHit()], ['Reel ratchet', () => sfx.reel()],
  ['Plant', () => sfx.plant()], ['Harvest', () => sfx.harvest()], ['Coin', () => sfx.coin()], ['Blip', () => sfx.blip()], ['Confirm', () => sfx.confirm()],
  ['Cancel', () => sfx.cancel()], ['Trust chime', () => sfx.trustChime()], ['Fanfare', () => sfx.fanfare()], ['Level up', () => sfx.levelUp()],
  ['Shutter', () => sfx.shutter()], ['Alert', () => sfx.alert()], ['Door', () => sfx.door()], ['Screen door', () => sfx.screenDoor()], ['Heavy door', () => sfx.heavyDoor()],
  ['Plop', () => sfx.plop()], ['Wade', () => sfx.wade()], ['Bird', () => sfx.bird()], ['Woodpecker', () => sfx.woodpecker()], ['Frogs', () => sfx.frogs()],
  ['Hawk', () => sfx.hawk()], ['Thunder', () => sfx.thunder()], ['Chapel bell', () => sfx.churchBell()], ['Far bell', () => sfx.bellFar()],
  ['Chimes', () => sfx.chimes()], ['Freight horn', () => sfx.horn()], ['Steam whistle', () => sfx.steamWhistle()], ['Foghorn', () => sfx.foghorn()],
  ['Alphorn', () => sfx.alphorn()], ['Growl', () => sfx.growl()], ['Creak', () => sfx.creak()], ['Drip', () => sfx.drip()], ['Radio static', () => sfx.radioStatic()],
];
const BED_NAMES: Record<BedId, string> = { creek: 'Creek', wind: 'Wind', crickets: 'Crickets', chatter: 'Diner chatter', hearth: 'Woodstove', surf: 'Surf', storm: 'Storm' };
const ROOM_LIST = Object.keys(ROOMS) as Room[];
const ROOM_NAMES: Record<Room, string> = { open: 'Open (dry)', woods: 'The woods', ridge: 'Radio Ridge', heath: 'The Barrens heath', town: 'Main Street', cabin: 'The cabin', hall: 'Shops & homes', chapel: 'The chapel', mine: 'The mine', boardwalk: 'Tidewater boardwalk' };

interface Row { label: string; value?: string; on?: boolean; act: () => void }

export class JukeboxMenu implements Overlay {
  closed = false;
  private tab = 0;
  private row = 0;
  private top = 0;
  private t = 0;
  private season = 0;
  private time = 0;
  private weather = 0;
  private mood = 0;
  private playing: TrackId | null = null;
  private solo = new Map<BedId, number>();
  private room: Room | null = null;
  private pills: Rect[] = [];
  private rowRects: Array<{ r: Rect; k: number }> = [];
  private list: Rect = { x: 0, y: 0, w: 0, h: 0 };

  constructor(game: Game) {
    const s = SEASONS.indexOf(game.clock.season as Season);
    this.season = s >= 0 ? s : 0;
  }

  private ctx() {
    const [, trust, startle] = MOODS[this.mood];
    return { season: SEASONS[this.season], time: TIMES[this.time], weather: WEATHERS[this.weather], trust, startle };
  }
  private refresh(): void { if (this.playing) music.preview = { id: this.playing, ctx: this.ctx() }; }

  private rows(): Row[] {
    const tab = TABS[this.tab];
    if (tab === 'MUSIC') return [
      { label: 'SEASON', value: SEASONS[this.season].toUpperCase(), act: () => { this.season = (this.season + 1) % 4; this.refresh(); } },
      { label: 'TIME', value: TIMES[this.time].toUpperCase(), act: () => { this.time = (this.time + 1) % 3; this.refresh(); } },
      { label: 'WEATHER', value: WEATHERS[this.weather], act: () => { this.weather = (this.weather + 1) % WEATHERS.length; this.refresh(); } },
      { label: 'ENCOUNTER MOOD', value: MOODS[this.mood][0], act: () => { this.mood = (this.mood + 1) % MOODS.length; this.refresh(); } },
      ...TRACKS.map((id) => ({ label: TRACK_NAMES[id], on: this.playing === id, act: () => { this.playing = id; this.refresh(); } })),
      { label: '(BACK TO THE GAME\'S MUSIC)', act: () => { this.playing = null; music.preview = null; } },
    ];
    if (tab === 'INSTRUMENTS') return INSTS.map((i) => ({ label: INST_NAMES[i], act: () => music.demo(i) }));
    if (tab === 'STINGERS') return STINGS.map(([k, label]) => ({ label, act: () => { if (!music.stinger(k)) sfx.error(); } }));
    if (tab === 'SOUNDS') return SOUNDS.map(([label, fn]) => ({ label, act: fn }));
    if (tab === 'AMBIENCE') return [
      ...BEDS.map((id) => ({ label: BED_NAMES[id], on: this.solo.has(id), act: () => { if (this.solo.has(id)) this.solo.delete(id); else this.solo.set(id, 0.7); beds.solo = this.solo.size ? this.solo : null; } })),
      { label: '(BACK TO THE GAME\'S AMBIENCE)', act: () => { this.solo.clear(); beds.solo = null; } },
    ];
    return [
      ...ROOM_LIST.map((r) => ({ label: ROOM_NAMES[r], on: this.room === r, act: () => { this.room = r; sfx.lockRoom(r); setTimeout(() => { sfx.knock(); sfx.chop(); }, 150); } })),
      { label: '(BACK TO WHERE YOU STAND)', act: () => { this.room = null; sfx.lockRoom(null); } },
    ];
  }

  private close(): void {
    this.closed = true;
    music.preview = null; beds.solo = null; sfx.lockRoom(null);
    sfx.cancel();
  }

  update(game: Game, dt: number): void {
    this.t += dt;
    const inp = game.input;
    const rows = this.rows(), n = rows.length;
    const setTab = (k: number) => { this.tab = (k + TABS.length) % TABS.length; this.row = 0; this.top = 0; sfx.blip(); };
    if (inp.repeat('left')) setTab(this.tab - 1);
    if (inp.repeat('right')) setTab(this.tab + 1);
    if (inp.repeat('up') && n) { this.row = (this.row + n - 1) % n; sfx.blip(); }
    if (inp.repeat('down') && n) { this.row = (this.row + 1) % n; sfx.blip(); }
    if (inp.pressed('a') && rows[this.row]) rows[this.row].act();
    for (const tp of inp.taps) {
      const pi = this.pills.findIndex((r) => inRect(r, tp.x, tp.y));
      if (pi >= 0) { setTab(pi); continue; }
      const hit = this.rowRects.find((x) => inRect(x.r, tp.x, tp.y));
      if (hit) { this.row = hit.k; rows[hit.k]?.act(); continue; }
      if (inRect(this.list, tp.x, tp.y)) {
        const visible = Math.floor(this.list.h / ROW);
        this.top = tp.y < this.list.y + this.list.h / 2 ? Math.max(0, this.top - visible + 1) : Math.min(Math.max(0, n - visible), this.top + visible - 1);
        continue;
      }
      if (this.t > 0.2) this.close();
    }
    if ((inp.pressed('b') || inp.pressed('dex')) && this.t > 0.1) this.close();
  }

  draw(game: Game, g: CanvasRenderingContext2D): void {
    g.globalAlpha = 0.55; g.fillStyle = hex(P.VOID); g.fillRect(0, 0, game.w, game.h); g.globalAlpha = 1;
    const W = Math.min(game.w - 6, 320), H = Math.min(game.h - 8, 196);
    const x = Math.floor((game.w - W) / 2), y = Math.max(2, Math.floor((game.h - H) / 2) - 6);
    panel(g, x, y, W, H, 'paper');
    drawText(g, 'SOUND TEST & JUKEBOX', x + 5, y + 5, P.CRAN);
    drawTextRight(g, sfx.muted ? 'SOUND IS OFF (M)' : music.enabled ? '' : 'MUSIC IS OFF (M)', x + W - 5, y + 5, P.RED);
    const pw = Math.floor((W - 8) / TABS.length);
    this.pills = TABS.map((label, k) => {
      const r: Rect = { x: x + 4 + k * pw, y: y + 14, w: pw - 2, h: 10 };
      const on = k === this.tab;
      g.fillStyle = hex(on ? P.RUST : P.LANTERN); g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle = hex(on ? P.CRAN : P.AMBER); g.fillRect(r.x, r.y + r.h - 1, r.w, 1);
      let l: string = label;
      while (l.length > 3 && l.length * 4 > r.w - 3) l = l.slice(0, -1);
      drawTextCentered(g, l, r.x + r.w / 2, r.y + 2, on ? P.LANTERN : P.RUST);
      return r;
    });
    const rows = this.rows();
    const lw = Math.max(90, Math.floor(W * 0.5));
    this.list = { x: x + 4, y: y + 28, w: lw, h: H - 32 };
    g.fillStyle = hex(P.FOG); g.fillRect(this.list.x, this.list.y, this.list.w, this.list.h);
    const visible = Math.floor(this.list.h / ROW);
    if (this.row >= rows.length) this.row = 0;
    if (this.row < this.top) this.top = this.row;
    if (this.row >= this.top + visible) this.top = this.row - visible + 1;
    const chars = Math.floor((lw - 8) / 4);
    this.rowRects = [];
    for (let k = this.top; k < Math.min(rows.length, this.top + visible); k++) {
      const rw = rows[k], ry = this.list.y + (k - this.top) * ROW, sel = k === this.row;
      const r: Rect = { x: this.list.x, y: ry, w: lw, h: ROW };
      this.rowRects.push({ r, k });
      if (sel) { g.fillStyle = hex(P.AMBER); g.fillRect(r.x, r.y, r.w, r.h); }
      const label = (rw.on ? '> ' : '') + rw.label.toUpperCase();
      const room = rw.value ? chars - rw.value.length - 1 : chars;
      drawText(g, label.length > room ? `${label.slice(0, room - 1)}.` : label, r.x + 3, ry + 2, rw.on ? P.CRAN : sel ? P.VOID : P.SHADOW);
      if (rw.value) drawTextRight(g, rw.value, r.x + lw - 3, ry + 2, P.RUST);
    }
    if (this.top > 0) drawTextRight(g, '^', this.list.x + lw - 2, this.list.y - 8, P.RUST);
    if (this.top + visible < rows.length) drawTextRight(g, 'v', this.list.x + lw - 2, this.list.y + this.list.h - 7, P.RUST);

    // The right side: what's playing, and what this tab is for.
    const dx = x + lw + 9, dw = x + W - 5 - dx;
    let ly = y + 30;
    const line = (s: string, c: number) => { for (const l of wrapText(s, dw)) { drawText(g, l, dx, ly, c); ly += 7; } };
    const info = music.info();
    line('NOW PLAYING', P.CRAN);
    if (info.id) {
      line(TRACK_NAMES[info.id].toUpperCase(), P.FOREST);
      line(info.resting ? 'RESTING: the world for a while, then it starts again.' : `SECTION ${info.section}  BAR ${info.bar}/8  PART ${info.pass}`, P.RUST);
      if (info.lead) line(`LEAD: ${INST_NAMES[info.lead].toUpperCase()}`, P.RUST);
    } else line(music.enabled && !sfx.muted ? '(nothing yet)' : '(music is off)', P.MIST);
    ly += 3;
    const tab = TABS[this.tab];
    const sel = rows[this.row];
    if (tab === 'MUSIC') {
      const id = this.playing ?? (sel && TRACKS.find((t) => TRACK_NAMES[t] === sel.label)) ?? null;
      if (id) line(TRACK_NOTES[id], P.SHADOW);
      ly += 2;
      line('A on a track plays it with the settings above. Each piece is four sections in a form of six, then rests.', P.MIST);
    } else if (tab === 'INSTRUMENTS') line('A plays a slow scale. Plucked strings are Karplus-Strong models; the fiddle, harmonica and reeds are built from oscillators.', P.SHADOW);
    else if (tab === 'STINGERS') line('Short phrases in the key of whatever is playing, on its lead instrument. Pick a piece on MUSIC first to hear them in its key.', P.SHADOW);
    else if (tab === 'SOUNDS') line('Steps, tools and impacts vary a little every time. Blips, coins and chimes are tuned to the music\'s key.', P.SHADOW);
    else if (tab === 'AMBIENCE') line('Continuous beds under the world. A turns one on or off on its own; the game sets them by where you stand.', P.SHADOW);
    else line(`The echo of each kind of place. A plays a knock and a chop in it.${this.room ? ` HOLDING: ${ROOM_NAMES[this.room].toUpperCase()}.` : ''}`, P.SHADOW);
    drawTextRight(g, '< > TABS   A PLAY   B CLOSE', x + W - 5, y + H - 10, P.RUST);
  }
}
