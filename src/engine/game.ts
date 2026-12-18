/**
 * Game orchestrator: owns world state, runs the update loop, resolves tool
 * use / interaction, and drives the sleep → grow → ship → save day cycle.
 */
import { applyParcel, deliveryTick, ordersOvernight, parcelInteract, openStandingOrders } from './mailOrder';
import { agnesReaction, totalDonations } from '../data/donations';
import { digSpot, caseInteract, readAlmanac, selfCrack, GEODE_IDS, plaqueRead, noteCrafted, reviewTick, completionTick, lanternTick, digsOvernight } from './digs';
import { tapTree, tapInteract, rackInteract, darkroomInteract, keepsakeShelf, upgradesOvernight, applyUpgrades } from './artisan';
import { ProfessionChoice } from '../ui/skillsMenu';
import { gainXp, skillLevel, prof, rollQuality, sellPrice, QMULT, QNAME, skillsTick, dowsingTick, pendingChoice } from './skills';
import { voice } from '../data/voice';
import { oriTick } from './orientation';
import { recordPrints, goldCount, backfillAlbum } from './album';
import { markMilestone } from './barks';
import { developFilm, wildShot, resolveHunches, stakeoutOvernight } from './film';
import { manualTick, seedManual } from './hints';
import { takeSpill, returnsOvernight, isDangerous, shaken, steady } from './risk';
import { Stalker } from './stalker';
import { gazettePages } from './gazette';
import { wispTick, travelerAt, travelerTalk } from './oddities';
import { GhostLight, odditiesOvernight, firefliesTick, travelerTick, rLetter } from './oddities';
import { nightSoundTick, porchOvernight, evidenceSolved, listenerCall } from './presence';
import { pewSit, ringRope, hymnBoard, chapelPlaque, memorialStone, lecternLook } from './chapel';
import { morningNews, eveningEventToday, eventNow, eventStallAt, winterBeaten, eventOn, sundayBreakfastTick } from './calendar';
import { Companion, petPet, petOvernight, adoptionTick , petHouseInteract, rareOddsUp } from './pet';
import { NamePrompt } from '../ui/namePrompt';
import { onSettings, settings, adoptSaveSettings } from './settings';
import { LORE } from '../data/lore';
import { CHAPEL_DOOR_ROOF } from '../data/church';
import { DEFAULT_LOOK, bodyFor, setPlayerName, nameOrRanger } from '../data/appearance';
import type { Appearance } from '../data/appearance';
import { setPlayerBody } from '../graphics/playerSprite';
import { CharacterCreator } from '../ui/creator';
import { Input } from '../input/input';
import { Camera } from '../graphics/camera';
import { Particles } from '../graphics/particles';
import { Lighting } from '../graphics/lighting';
import { ICON, MISC } from '../graphics/sprites';
import type { Look } from '../graphics/playerSprite';
import { sfx, Surface } from '../audio/sfx';
import { Clock, DAY_START, DAY_END } from './clock';
import { Inventory, Stack, HOTBAR_SIZE } from './inventory';
import { MapRuntime } from './world';
import { Player, TOOL_DURATION } from './player';
import { SaveData, Stats, clearResume, writeSave, writeResume, SAVE_VERSION, MapSave, migrateSave } from './save';
import { accountEmail, uploadSave } from './account';
import { BUILT_MAPS, BED_SPAWN, MapId, MAP_NAMES, resetMapCache } from '../data/maps';
import { RailState, loadRail, saveRail, railTick, railInteract, railOpen, railOvernight, bedSpawn, cramponsOn, satchelTake, isRailMap } from './rail';
import { KitMenu, kitTrayHit } from '../ui/train';
import { isBarrens } from '../data/barrens';
import { isTidewater, TIDAL_MAPS } from '../data/tidewater';
import { isGhost } from '../data/ghost';
import { tideUpkeep, rowable } from './tidewater';
import { REGIONAL_ITEM_IDS } from '../data/regional';
import { O, T, objProps, Interact, SLOW_GROUND, WADE_GROUND, COVER_OBJECTS, MOUNT_OBJECT } from '../data/tiles';
import { CROP_BY_ID, ITEMS, STARTING_ITEMS, ToolKind } from '../data/items';
import { CRYPTID_BY_ID, CryptidDef, Variant } from '../data/cryptids';
import { DayWeather, rollWeather, weatherAt, moonPhase, Weather, WEATHER_LABEL } from '../data/weather';
import { Dex, Kit, newDex, loadDex, defaultKit } from './dex';
import { rollVariant, eligible, SpawnCtx } from './spawn';
import { Sightings } from './sightings';
import { Cameo } from './cameo';
import type { Approach } from './sightings';
import { Encounter } from './encounter';
import { music, TrackId, type MusicCtx, type Season, type Wx } from '../audio/music';
import { beds } from '../audio/beds';
import type { Room } from '../audio/sfx';
import { JukeboxMenu } from '../ui/jukebox';
import { TrainRide } from '../ui/train';
import { StoryPanels } from '../ui/intro';
import { DriveIntro } from '../ui/driveIntro';
import { DexMenu } from '../ui/dex';
import { WeatherFx } from '../graphics/weatherFx';
import { Progress } from './progress';
import { Townsfolk, NpcRT } from './townsfolk';
import { talkTo } from './talk';
import { pastLine } from './story';
import { beatTick, readStoryMail, storyMail, storyOvernight, earlyLetter } from './storyBeats';
import { storyRare, deerFollowed } from './storyMain';
import { applyStoryProps, storyPropText } from './storyProps';
import { finaleBeats, decideEnding, closingLine, listen, epilogueCards } from './storyFinale';
import { pastEpilogue } from './storyPast';
import { PASTS } from '../data/backstory';
import { HOMES, isHome } from '../data/homes';
import { FESTIVAL_SPOTS, FESTIVAL_STALLS } from '../data/town';
import type { HomeId } from '../data/homes';
import { hearts } from './friends';
import { CraftMenu, SeedCatalogMenu, BoardMenu, PedestalMenu, ShopMenu } from '../ui/shops';
import { GIFT_STOCK, MILESTONES, Recipe, ShopLine, UPGRADES } from '../data/economy';
import { QUESTS } from '../data/quests';
import { CRYPTIDS, HOLLER_CRYPTIDS } from '../data/cryptids';
import { hash2, touchOn } from '../util';
import { campaignTick, setAct } from './campaign';
import { heartTick, sceneWaitingIn, rescueOvernight } from './heartScenes';
import { openLedger, gazeboRest, applyRestoration, handcarClosed, porchMusic, funded, friendMult } from './restoration';
import { bondsTick, visitorAt, visitorPrompt, dismantleTrap, wardenMount, wardenUse, awfulTick, foresightMult } from './bonds';
import { playIntro, playEpilogue } from '../ui/intro';
import { VanceJournal } from '../ui/vanceJournal';
import { FinaleScene } from '../ui/finale';
import { JOURNAL_PAGES, MINE_TEASE, LETTERS, RADIO_EARLY, RADIO_STATIC, RADIO_HOME } from '../data/campaign';
import { OUTFITS, HATS } from '../data/outfits';
import type { Dir } from '../util';
import { DIR_VEC, randInt } from '../util';
import type { Overlay } from '../ui/overlay';
import { livingTick, bendGrass } from '../graphics/living';
import { Dialog, BagMenu, DresserMenu, JournalMenu, SleepSummary } from '../ui/menus';
import { TitleScreen } from '../ui/title';
import { StorageMenu } from '../ui/storage';
import { WorldMap, handcarUnlocked } from '../ui/worldmap';
import { LINE_CLEARABLE, REPAIRS, STOPS, stopFlag } from '../data/handcar';
import { craftedNeed, haveCount, Need, needsWatch } from './materials';
import { renderWorld } from './render';
import { encyclopediaTick } from './encyclopedia';
import { digBed, canTill, inSeason, growPlots, fertQuality, farmOvernight, farmUse, farmInteract, farmHint, rainTick } from './farm';
import { areaTiles, chargedHoe, choppableTree, treeHp, tierShort, swingDamage, fellTree, pickBonus, hayFor, scytheReach, scytheHarvest, canCap, maxCharge, toolVerb, tier, forgeOvernight, ensureTools } from './forge';
import { CHARGE_STEP } from '../data/gear';
import { placeDeco, decoInteract, canPlaceDeco, homesteadOvernight, homesteadTick, fireSmoke, decoItemFor, recordTrack } from './homestead';
import { dropInReach, pickUp } from './drops';
import { WALL_DECOS, DECO_BY_OBJ } from '../data/homestead';
import type { Ending } from './storyFinale';
import { altarInteract, altarPrompt, applyAltars, boonWeather, drawResonanceBanner, festivalRareFactor, resonanceOvernight, resonanceRareMult, resonanceTick, resonanceUse } from './resonance';
import { applySecrets, secretInteract, secretPrompt, secretTool, crossroadsRitual, atCrossroadsMidnight, wishFountain, secretRareMult, secretsTick, wishToday } from './secrets';
import { SellMenu, type Sale } from '../ui/shipping';
import { ledgeStep, landed, climbInteract, climbPrompt } from './climb';
import { mineTick, mineArrive, mineInteract, placeHemlock, placeTorch, mineBusy, crawlBlocked, mineStep, throwCoal, mineEmptyA, banked, carried } from './mine';
import { MineMap } from '../ui/mineMap';
import { isDeepSeam, isMineMap, MINE_LEVELS, MINERS } from '../data/mine';

/** Rooms rebuilt to a new size since older saves (saves without a recorded size). */
const RESIZED_MAPS: ReadonlySet<MapId> = new Set<MapId>(['CABIN_INTERIOR', 'LAMP_HOUSE', 'TIDEWATER_LIGHT']);
import { drawHud, hotbarHit } from '../ui/hud';
import { checkSnares, waterAt, WEAPONS } from './outdoors';
import { Wildlife } from './wildlife';
import { AimGame, FishingGame } from '../ui/outdoors';

const MAX_STAMINA = 100;
const MAX_WATER = 20;
const TOOL_NAME: Record<string, string> = { hoe: 'hoe', can: 'watering can', machete: 'scythe', axe: 'axe', pick: 'pickaxe' };
const YARD_TREE: ReadonlySet<number> = new Set([O.PINE, O.OAK, O.MAPLE, O.BIRCH]);
const START_GOLD = 500;

interface Toast {
  text: string;
  t: number;
}

const freshStats = (): Stats => ({ harvested: 0, shippedGold: 0, tilled: 0, cleared: 0, foraged: 0, daysPlayed: 0 });

/** Salvage the Salvager profession can double up on. */
const SCRAP = new Set(['scrap_copper', 'crushed_quartz', 'iron_nail', 'coal_lump', 'field_stone', 'charred_wood']);

export class Game {
  w = 240;
  h = 160;
  readonly input = new Input();
  readonly cam = new Camera();
  readonly particles = new Particles();
  readonly lighting = new Lighting();
  clock = new Clock();
  inv = new Inventory();
  /** Cabin Storage Crate (the workbench can craft from it). */
  storage = Game.newStorage();
  /** The Root Cellar out in the yard (18 slots). */
  cellar = Game.newCellar();
  /** The Full Kitchen's pantry (18 slots). */
  pantry = Game.newCellar();
  /** Materials list: recipes the player wants to craft. */
  needs: Need[] = [];
  /** Deer roaming the current map (hunting). */
  wildlife = new Wildlife();
  /** A rifle shot scares cryptids off a map for the rest of that day. */
  private gunshots = new Map<MapId, number>();

  static newStorage(): Inventory { const s = new Inventory(); s.resize(36); return s; }
  static newCellar(): Inventory { const s = new Inventory(); s.resize(18); return s; }
  gold = START_GOLD;
  stamina = MAX_STAMINA;
  readonly maxStamina = MAX_STAMINA;
  water = MAX_WATER;
  get maxWater(): number { return canCap(this); }
  sel = 0;
  look: Look = { outfit: 'ranger_jacket', hat: 'ranger_cap' };
  /** Name, body, skin, hair, facial hair (character creator). */
  appearance: Appearance = { ...DEFAULT_LOOK };
  wardrobe = new Set<string>();
  readonly maps = new Map<MapId, MapRuntime>();
  cur!: MapRuntime;
  readonly player = new Player();
  overlays: Overlay[] = [];
  mode: 'title' | 'play' = 'title';
  time = 0;
  shipped: Stack[] = [];
  /** Stacks sold to Caleb today, for buyback (not saved: the day turns over at bedtime). */
  sales: { day: number; items: Sale[] } = { day: 0, items: [] };
  stats: Stats = freshStats();
  mailRead = 0;
  toasts: Toast[] = [];
  banner = { text: '', t: 0 };
  selFlash = 0;
  prompt = '';
  private fade = 0;
  private fadeDir = 0;
  private fadeCb: (() => void) | null = null;
  private msgCd = 0;
  private ambientT = 2;
  private smokeT = 0;
  private lowStaminaWarned = false;
  private title = new TitleScreen();
  /** An account sign-in replaced the device save: refresh the title screen's summary. */
  reloadTitleSave(): void { this.title.reload(); }
  // ---- Phase 2: weather, Dex, Field Kit, encounters ----
  dayWeather: DayWeather = { morning: 'CLEAR', evening: 'CLEAR' };
  dex: Dex = newDex();
  /** The Ranger's Rail Pass (engine/rail.ts): stops, the trip under way, the Regional Dex, the kit, stamps. */
  rail = new RailState();
  kit: Kit = defaultKit();
  /** Day numbers on which Wisp-Light Oil / Lunar Dew were used (effects last that night). */
  wispNight = 0;
  lunarNight = 0;
  /** Mythic summons already answered today ("MAP:cryptid"). */
  summoned = new Set<string>();
  readonly weatherFx = new WeatherFx();
  /** Cryptids out in the wilds as visible clues (eyes, rustling, ripples, tracks). */
  readonly sightings = new Sightings();
  /** Rare crossings overhead and along the treeline: atmosphere only, never a sighting. */
  readonly cameo = new Cameo();
  private rainT = 0;
  // ---- Phase 3: town progression & townsfolk ----
  progress = new Progress();
  readonly townsfolk = new Townsfolk();
  /** game.time when the current map was entered (folk already here vs. walking in). */
  enteredAt = 0;
  /** Your cabin companion (pup, cat or raven). */
  readonly companion = new Companion();
  readonly stalker = new Stalker();
  readonly ghost = new GhostLight();
  /** Fading footprints in snow and mud (pixels, seconds). */
  prints: Array<{ x: number; y: number; t: number; d: Dir }> = [];
  /** Seconds your boots stay dark and wet after wading (dries faster indoors). */
  wetT = 0;
  /** A hawk's shadow crossing the yard (screen-relative start, seconds). */
  hawk: { x: number; y: number; t: number } | null = null;
  /** A wisp drifting over the Glades that's only a wisp. */
  wisp: { x: number; y: number; vx: number; vy: number; t: number } | null = null;
  private breathT = 2;
  private talks = new Map<string, number>();
  /** The porch radio has crackled to let you know someone's calling (once a night). */
  private radioHintDay = 0;
  private campaignT = 1;
  private pageSpots: Map<string, Array<{ id: number; x: number; y: number }>> | null = null;

  constructor(readonly canvas: HTMLCanvasElement, readonly g: CanvasRenderingContext2D) {
    // Volumes follow Settings (sliders on the title screen and in the Journal).
    onSettings((st) => sfx.setVolumes(st.music, st.sfx));
  }

  /* ------------------------------------------------------------ */
  /* Setup                                                         */
  /* ------------------------------------------------------------ */

  getMap(id: MapId): MapRuntime {
    let m = this.maps.get(id);
    if (!m) { m = new MapRuntime(id); m.spawnForage(this.clock.day, this.forageBoosts()); this.maps.set(id, m); if (this.stopRepaired(id)) this.clearLine(m); }
    return m;
  }

  private starterWardrobe(): Set<string> {
    const all = new URLSearchParams(location.search).get('wardrobe') === 'all';
    const s = new Set<string>();
    for (const o of OUTFITS) if (o.starter || all) s.add(o.id);
    for (const h of HATS) if (h.starter || all) s.add(h.id);
    return s;
  }

  newGame(): void {
    this.clock = new Clock();
    this.inv = new Inventory();
    for (const [id, n] of STARTING_ITEMS) this.inv.add(id, n);
    this.storage = Game.newStorage();
    this.cellar = Game.newCellar();
    this.pantry = Game.newCellar();
    this.needs = [];
    needsWatch.clear();
    this.gold = START_GOLD;
    this.stamina = MAX_STAMINA;
    this.water = MAX_WATER;
    this.sel = 0;
    this.look = { outfit: 'ranger_jacket', hat: 'ranger_cap' };
    this.setAppearance(DEFAULT_LOOK);
    this.wardrobe = this.starterWardrobe();
    resetMapCache();
    this.maps.clear();
    this.shipped = [];
    this.stats = freshStats();
    this.mailRead = 0;
    this.dex = newDex();
    this.rail = new RailState();
    this.kit = defaultKit();
    this.wispNight = 0;
    this.lunarNight = 0;
    this.progress = new Progress();
    this.progress.flags.add('carry2');
    this.progress.flags.add('film_seeded');
    this.talks.clear();
    this.summoned.clear();
    this.rollDayWeather();
    if (new URLSearchParams(location.search).get('dev') === '1') {
      this.gold = 50000;
      for (const it of Object.values(ITEMS)) if (it.kind === 'gear') this.inv.add(it.id, 1);
      this.progress.tools.waders = 1;
      this.progress.tools.pack = UPGRADES.pack.length - 1;
      this.inv.resize(this.bagCapacity());
      for (const it of Object.values(ITEMS)) if (it.kind === 'gear' && !this.inv.count(it.id)) this.inv.add(it.id, 1);
    }
    applyUpgrades(this);
    applySecrets(this);
    applyAltars(this);
    ensureTools(this);
    seedManual(this);
    // Start on the cabin porch (Act I), after the Firewatch-style intro.
    this.enterMap('CABIN_YARD', 29, 19, 'down');
    this.banner.t = 0;
    this.mode = 'play';
    this.overlays = [];
    this.openOverlay(new CharacterCreator(this, 'new', () => playIntro(this, () => {
      this.openOverlay(new Dialog([
        'The cabin porch creaks under your boots. Somewhere out in the pines, something answers the creak.',
        `Ranger Vance's half-burned Field Journal waits on the table inside. Clear the garden, grow lure crops, and sleep in the bed to end each day and save. ` + (touchOn() ? 'Tap DEX twice' : 'Press Tab twice') + ' to open your Campaign journal.',
        'Tucked in the door frame, a note in careful block capitals: "RANGER. GARDEN FIRST: TILL WITH THE HOE, PLANT A SEED, WATER IT. THEN GO SEE CALEB AT THE STORE IN TOWN. HE\'LL SET YOU UP. -B. FINCH" (Your Orientation errands are in the Journal\'s QUEST LOG.)',
      ]));
      setAct(this, 1);
    })));
  }

  loadGame(d: SaveData): void {
    d = migrateSave(d);
    this.lastSaveKey = null;
    this.clock = new Clock();
    this.clock.day = d.day;
    this.clock.minutes = d.minutes;
    this.inv = new Inventory();
    this.inv.resize(Math.min(54, d.inv.length));
    const qs = (s: { id: string; n: number; q?: number }) => (s.q === 1 || s.q === 2 ? { id: s.id, n: s.n, q: s.q as 1 | 2 } : { id: s.id, n: s.n });
    d.inv.forEach((s, i) => { if (i < this.inv.slots.length && s && ITEMS[s.id]) this.inv.slots[i] = qs(s); });
    this.storage = Game.newStorage();
    this.cellar = Game.newCellar();
    (d.storage ?? []).forEach((s, i) => { if (i < this.storage.slots.length && s && ITEMS[s.id]) this.storage.slots[i] = qs(s); });
    (d.cellar ?? []).forEach((s, i) => { if (i < this.cellar.slots.length && s && ITEMS[s.id]) this.cellar.slots[i] = qs(s); });
    this.pantry = Game.newCellar();
    (d.pantry ?? []).forEach((s, i) => { if (i < this.pantry.slots.length && s && ITEMS[s.id]) this.pantry.slots[i] = qs(s); });
    this.needs = (d.needs ?? []).filter((n) => n && typeof n.recipe === 'string' && n.qty > 0).map((n) => ({ recipe: n.recipe, qty: n.qty }));
    needsWatch.clear();
    this.gold = d.gold;
    this.stamina = d.stamina;
    this.water = d.water;
    this.sel = Math.min(HOTBAR_SIZE - 1, Math.max(0, d.sel));
    this.look = { ...d.look };
    this.setAppearance(d.appearance ?? DEFAULT_LOOK);
    adoptSaveSettings(d.settings);
    this.wardrobe = new Set([...this.starterWardrobe(), ...d.wardrobe]);
    resetMapCache();
    this.maps.clear();
    const rebuilt: MapId[] = [];
    for (const [id, ms] of Object.entries(d.maps) as Array<[MapId, MapSave]>) {
      if (!BUILT_MAPS.has(id)) continue;
      const m = this.getMap(id);
      // A room rebuilt to a new size since this save: its tile indices no longer line up, so start it fresh.
      if (ms.w !== undefined ? ms.w !== m.w || ms.h !== m.h : RESIZED_MAPS.has(id)) { rebuilt.push(id); this.refundRoom(ms); continue; }
      m.applyRemoved(ms.removed);
      // Beds: new saves record where each one is (dug beds anywhere in the yard); older saves list the old garden's 36 in order.
      ms.plots.forEach((p, i) => {
        if (p.x === undefined || p.y === undefined) { if (m.plots[i]) Object.assign(m.plots[i], { ...p, x: m.plots[i].x, y: m.plots[i].y, bog: m.plots[i].bog }); return; }
        if (!m.inBounds(p.x, p.y)) return;
        const at = m.plotIndex(p.x, p.y);
        if (at >= 0) Object.assign(m.plots[at], p);
        else if (p.dug) Object.assign(m.plots[m.addPlot(p.x, p.y, !!p.bog)], p);
      });
      for (const [i, hp] of ms.hp) m.hp.set(i, hp);
      for (const [i, o] of ms.placed ?? []) m.placeObject(i, o);
      for (const [i, c] of ms.snares ?? []) if (m.objects[i] === O.SNARE) m.snares.set(i, c && ITEMS[c] ? c : '');
      if (ms.seen) m.seenFromString(ms.seen); else m.revealTrails();
      m.forage.clear();
      for (const [i, item] of ms.forage) if (ITEMS[item]) m.forage.set(i, item);
    }
    this.getMap('CABIN_YARD');
    this.shipped = d.shipped ?? [];
    this.stats = { ...freshStats(), ...d.stats };
    this.mailRead = d.mailRead ?? 0;
    this.dex = loadDex(d.dex);
    this.rail = loadRail(d);
    this.kit = { ...defaultKit(), ...d.kit };
    this.wispNight = d.wispNight ?? 0;
    this.lunarNight = d.lunarNight ?? 0;
    this.progress = Progress.load(d.progress);
    // Film arrived with the encounter rework: give older saves a starting roll once.
    if (!this.progress.flags.has('film_seeded')) {
      this.progress.flags.add('film_seeded');
      if (this.inv.count('film_roll') === 0) {
        const left = this.inv.add('film_roll', 6);
        if (left > 0) this.storage.add('film_roll', left);
      }
    }
    // Specimens on display in a rebuilt room go back to the Storage Crate.
    for (const id of rebuilt) for (const [k, item] of Object.entries(this.progress.displays)) {
      if (!k.startsWith(`${id}:`)) continue;
      delete this.progress.displays[k];
      if (ITEMS[item]) this.storage.add(item, 1);
    }
    if (rebuilt.includes('CABIN_INTERIOR')) this.afterOverlays(() => this.toast('The cabin got a cozier layout. Your trophies and display pedestals are in the Storage Crate.'));
    // Regions were rebuilt before progress loaded: clear the lines of repaired stops now.
    for (const m of this.maps.values()) if (this.stopRepaired(m.id)) this.clearLine(m);
    if (this.inv.count('bog_waders') > 0 && this.progress.tools.waders === 0) this.progress.tools.waders = 1;
    // Saves from before carrying capacity: the old 27/36/45 packs map onto the new tiers, so nobody loses slots.
    if (!this.progress.flags.has('carry2')) {
      this.progress.tools.pack = Math.min(UPGRADES.pack.length - 1, this.progress.tools.pack + 1);
      this.progress.flags.add('carry2');
    }
    this.inv.resize(this.bagCapacity());
    // The Grant used to repair the station: keep it repaired for those saves (now a Ledger project).
    if (this.progress.has('grant')) this.progress.flags.add('proj_station');
    applyRestoration(this);
    applyParcel(this);
    applyUpgrades(this);
    ensureTools(this);
    backfillAlbum(this);
    // Saves that finished the story before its aftermath existed: let it unfold from today.
    if (this.progress.flags.has('finale') && this.progress.days.finale === undefined) this.progress.days.finale = this.clock.day - 3;
    // Saves already past Act I skip the orientation errands.
    if (this.progress.act >= 2) this.progress.flags.add('ori_done');
    // Story letters for milestones reached before letters existed: past Act II they're filed away, otherwise delivered now.
    for (const l of LETTERS) {
      if (this.progress.donations < l.donations || l.id in this.progress.mail) continue;
      this.progress.mail[l.id] = this.progress.act >= 3 ? 0 : this.clock.day;
      if (this.progress.act >= 3) this.progress.flags.add(`read_${l.id}`);
      if (l.id === 'barney12' && this.progress.act >= 3) this.progress.flags.add('inspector_done');
    }
    this.summoned.clear();
    this.rollDayWeather();
    tideUpkeep(this);
    const map = BUILT_MAPS.has(d.map) && (!isRailMap(d.map) || this.rail.trip) ? d.map : BED_SPAWN.map;
    this.enterMap(map, d.px, d.py, d.dir);
    this.mode = 'play';
    this.overlays = [];
    this.toast('Field journal loaded.');
    // Saves from before the character creator: introduce yourself once.
    if (!d.appearance) this.openOverlay(new CharacterCreator(this, 'returning', () => this.toast(`Welcome back, ${nameOrRanger()}.`)));
  }

  toSave(): SaveData {
    const maps: Partial<Record<MapId, MapSave>> = {};
    for (const [id, m] of this.maps) {
      maps[id] = {
        removed: [...m.removed],
        forage: [...m.forage.entries()],
        plots: m.plots.map((p) => ({ ...p })),
        hp: [...m.hp.entries()],
        placed: [...m.placed.entries()],
        snares: [...m.snares.entries()],
        seen: m.seenToString(),
        w: m.w, h: m.h,
      };
    }
    return {
      v: SAVE_VERSION,
      day: this.clock.day,
      minutes: this.clock.minutes,
      gold: this.gold,
      stamina: this.stamina,
      water: this.water,
      inv: this.inv.slots.map((s) => (s ? { ...s } : null)),
      storage: this.storage.slots.map((s) => (s ? { ...s } : null)),
      cellar: this.cellar.slots.map((s) => (s ? { ...s } : null)),
      pantry: this.pantry.slots.map((s) => (s ? { ...s } : null)),
      needs: this.needs.map((n) => ({ ...n })),
      sel: this.sel,
      look: { ...this.look },
      appearance: { ...this.appearance },
      settings: { ...settings() },
      wardrobe: [...this.wardrobe],
      map: this.cur.id,
      px: this.player.tx,
      py: this.player.ty,
      dir: this.player.dir,
      maps,
      shipped: this.shipped.map((s) => ({ ...s })),
      stats: { ...this.stats },
      mailRead: this.mailRead,
      progress: this.progress.toSave(),
      dex: this.dex,
      ...saveRail(this.rail),
      kit: { ...this.kit },
      wispNight: this.wispNight,
      lunarNight: this.lunarNight,
    };
  }

  saveGame(): boolean {
    const save = this.toSave();
    const ok = writeSave(save);
    if (ok) this.lastSaveKey = Game.saveKey(save);
    if (ok && accountEmail()) {
      // Off-device copy to the player's account. Runs in the background; the device save already succeeded.
      void uploadSave().then((r) => this.toast(r.ok ? 'Saved to your account.' : 'Cloud save failed. It will retry at your next save.'));
    }
    return ok;
  }

  /**
   * Why you can't go into someone's home right now (null = come on in): nobody's
   * home, they're asleep, or you're not close enough friends yet (4 hearts).
   */
  homeClosed(id: HomeId): string[] | null {
    const h = HOMES[id];
    // Someone has something to show you here: they leave the door open.
    if (sceneWaitingIn(this, id)) return null;
    const inside = this.townsfolk.on(id);
    if (!inside.length) return [id === 'STORE_LOFT' || id === 'DINER_ROOM' ? 'The door at the top of the stairs is shut. Nobody\'s up there.' : 'You knock. Nobody\'s home.'];
    if (inside.every((n) => n.inBed)) return ['The lights are out. Everybody inside is fast asleep.'];
    if (h.friends.some((f) => hearts(this, f) >= 4)) return null;
    const who = h.friends.map((f) => FRIEND_SHORT[f]).join(' or ');
    return [h.knock, `(Grow closer to ${who} -- 4 hearts -- and you'll be welcome to visit.)`];
  }

  enterMap(id: MapId, x: number, y: number, dir: Dir): void {
    this.prints = [];
    this.cur = this.getMap(id);
    if (id === 'PINE_HOLLOW_TOWN' && this.progress.days.firstTown === undefined) this.progress.days.firstTown = this.clock.day;
    // Somewhere new outdoors: a few notes to mark it (not on the very first morning).
    if (!this.progress.visited.has(id) && !this.cur.def.indoor && this.progress.visited.size > 1) setTimeout(() => music.stinger('region'), 900);
    this.progress.visited.add(id);
    [x, y] = this.openSpot(x, y);
    this.enteredAt = this.time;
    this.player.place(x, y, dir);
    this.cur.reveal(x, y, 7);
    this.particles.clear();
    this.cam.follow(this.player.x + 8, this.player.y + 8, this.cur.w * 16, this.cur.h * 16, 0, true);
    this.banner = { text: MAP_NAMES[id], t: 2.6 };
    if (id === 'DINER_INT' && friendMult(this) > 1) this.toast('Friday Night Story Hour! Chats and gifts in here count double tonight.');
    if (id === 'PINE_HOLLOW_TOWN' && porchMusic(this)) this.toast('Fiddle music drifts over from the gazebo in the park.');
    // The first time you're invited into someone's home, they welcome you in.
    if (isHome(id) && !this.progress.flags.has(`visit_${id}`) && this.townsfolk.awakeIn(id)) {
      this.progress.flags.add(`visit_${id}`);
      this.openOverlay(new Dialog([...HOMES[id].welcome, '(Look around -- everything here tells you something about them.)']));
    }
  }

  /**
   * Safety net: never put the player outside the map or inside something solid
   * (a door pointing at a rebuilt room, an old quick-resume). Nearest open tile wins.
   */
  private openSpot(x: number, y: number): [number, number] {
    const m = this.cur;
    const cx = Math.max(0, Math.min(m.w - 1, x)), cy = Math.max(0, Math.min(m.h - 1, y));
    if (cx === x && cy === y && !m.blocked(x, y, true)) return [x, y];
    for (let r = 0; r < Math.max(m.w, m.h); r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const tx = cx + dx, ty = cy + dy;
        if (m.inBounds(tx, ty) && !m.blocked(tx, ty, true) && !m.portalAt(tx, ty)) return [tx, ty];
      }
    }
    return [cx, cy];
  }

  resize(w: number, h: number): void {
    this.w = w;
    this.h = h;
    this.cam.viewW = w;
    this.cam.viewH = h;
    if (this.mode === 'play') this.cam.follow(this.player.x + 8, this.player.y + 8, this.cur.w * 16, this.cur.h * 16, 0, true);
  }

  /* ------------------------------------------------------------ */
  /* Weather                                                       */
  /* ------------------------------------------------------------ */

  private rollDayWeather(): void {
    // Old Man Winter burned at Fasnacht: the last days of winter roll spring weather.
    this.dayWeather = rollWeather(this.clock.day, winterBeaten(this) ? 0 : Math.floor((this.clock.day - 1) / 28) % 4);
    // An altar's fog or storm boon holds for the evening.
    boonWeather(this);
  }

  weatherNow(): Weather {
    return weatherAt(this.dayWeather, this.clock.minutes);
  }

  hasGear(id: string): boolean {
    return this.inv.count(id) > 0;
  }

  /* ------------------------------------------------------------ */
  /* Phase 3: perks, town economy & progression                    */
  /* ------------------------------------------------------------ */

  hasWaders(): boolean {
    return this.progress.tools.waders >= 1 || this.hasGear('bog_waders');
  }

  /** Step-time multiplier for the destination tile, after outfit & upgrade perks. */
  terrainMult(ground: number, x = -1, y = -1): number {
    let m = SLOW_GROUND[ground] ?? 1;
    // The brakeman's cap: quicker along the ties (town rails and the old line's grade).
    if (this.look.hat === 'brakeman_cap' && (ground === T.RAIL || (x >= 0 && STOPS.get(this.cur.id)?.route.has(this.cur.idx(x, y))))) m *= 0.9;
    // Boots: slopes and rock slow you less, and every trail is a little quicker.
    const boots = this.progress.tools.boots ?? 0;
    if (m > 1 && (ground === T.SLOPE || ground === T.ROCKY || ground === T.STEPS)) m = 1 + (m - 1) * [1, 0.6, 0.3][boots];
    if (!this.cur.def.indoor) m *= [1, 0.93, 0.86][boots];
    const wet = ground === T.BOG || ground === T.SHALLOW || ground === T.SPRING;
    if (wet && (this.look.outfit === 'frog_slicker' || this.progress.tools.waders >= 2)) m = 1;
    if (this.look.hat === 'jackalope_cap' && !this.cur.def.indoor) m *= 0.87;
    if (prof(this, 'ridge') && !this.cur.def.indoor && this.clock.phase() !== 'day') m *= 0.87;
    // Rowing the skiff (Tidewater): a little slower than walking.
    if (x >= 0 && rowable(this, x, y)) return 1.25;
    // Alpine Crampons (the Rail Pass kit): sure footing on wet rock, scree and steps.
    if (m > 1 && cramponsOn(this) && (ground === T.SLOPE || ground === T.ROCKY || ground === T.STEPS)) m = 1;
    return m;
  }

  /** Rare-variant odds multiplier: Lunar Dew, festival nights, Shimmer Suit. */
  rareMult(): number {
    let k = 1;
    if (this.lunarNight === this.clock.day) k *= 3;
    // Festival nights: x3, or by the valley's path (x4 with the Choir, x1.5 with the buyers).
    if (this.isFestival()) k *= festivalRareFactor(this);
    if (this.look.outfit === 'shimmer_suit') k *= 2;
    if (this.progress.buffs.lucky === this.clock.day) k *= 2;
    if (this.progress.flags.has('agnes_brooch')) k *= 1.5;
    // The Low-Light Night Lens: a quarter more rare variants after dark.
    if (this.progress.tools.camera >= 2 && this.clock.phase() !== 'day') k *= 1.25;
    k *= foresightMult(this);
    k *= secretRareMult(this);
    k *= resonanceRareMult(this);
    return k;
  }

  isFestival(): boolean {
    // Sunday nights once the museum holds 24 specimens, plus the very first festival (the night Nora's letter arrives).
    // Sundays (unless another gathering has the park that evening), and always the very first one.
    const first = this.clock.day === this.progress.firstFest;
    return this.progress.has('festival') && (first || (this.clock.weekday === 'Sun' && !eveningEventToday(this))) && this.clock.minutes >= 1080;
  }

  /** Outfitter upgrade price (Caleb's 4-heart discount stacks with the Shimmer Suit). */
  upgradePrice(cost: number): number {
    const c = this.priceOf(cost);
    return this.progress.flags.has('gideon_discount') ? Math.round(c * 0.75) : c;
  }

  priceOf(cost: number): number {
    return this.look.outfit === 'shimmer_suit' ? Math.round(cost * 0.75) : cost;
  }

  /** Extra night light radius from lantern upgrades and the Mothman Goggles. */
  lanternBonus(): number {
    let b = this.progress.tools.lantern * 12 + (this.keepsake('forge_lantern') ? 10 : 0);
    const w = this.weatherNow();
    if (this.look.hat === 'mothman_goggles' && (w === 'FOG' || this.clock.minutes >= 1200)) b += 16;
    return b;
  }

  buy(id: string, cost: number, qty = 1): boolean {
    if (this.gold < cost) { sfx.error(); this.toast(voice('gold')); return false; }
    const def = ITEMS[id];
    const owned = this.inv.count(id) + this.storage.count(id) > 0;
    if ((def.kind === 'gear' || def.kind === 'tool') && owned) { sfx.error(); this.toast(`You already own the ${def.name}.`); return false; }
    if (!this.inv.canFit(id)) { sfx.error(); this.toast(voice('bag')); return false; }
    this.gold -= cost;
    const left = this.inv.add(id, qty);
    if (left) this.storage.add(id, left);
    sfx.coin();
    if (this.cur.id === 'STORE_INT') this.progress.flags.add('did_buy_store');
    return true;
  }

  craft(r: Recipe): void {
    const out = ITEMS[r.out];
    if (out.kind === 'gear' && this.inv.count(r.out) > 0) { sfx.error(); this.toast(`You already have a ${out.name}.`); return; }
    if (!r.inputs.every(([id, n]) => haveCount(this, id) >= n)) { sfx.error(); this.toast(voice('ingredients')); return; }
    // Fasnacht masks go straight on the wardrobe hook.
    const wear = r.out.startsWith('mask_');
    if (wear && this.wardrobe.has(r.out)) { sfx.error(); this.toast(`You already carved a ${out.name}.`); return; }
    if (!wear && !this.inv.canFit(r.out)) { sfx.error(); this.toast(voice('bag')); return; }
    // The Porch Workbench uses your bag first, then the cabin Storage Crate.
    let saved = 0;
    for (const [id, n0] of r.inputs) {
      // Tinker & Trapper: each material at the Workbench has a 25% chance to be saved.
      const n = !r.station && prof(this, 'tinker') && Math.random() < 0.25 ? (saved++, n0 - 1) : n0;
      const fromBag = Math.min(n, this.inv.count(id));
      if (fromBag) this.inv.remove(id, fromBag);
      const fromCrate = Math.min(n - fromBag, this.storage.count(id));
      if (fromCrate) this.storage.remove(id, fromCrate);
      if (n - fromBag - fromCrate) this.pantry.remove(id, n - fromBag - fromCrate);
    }
    if (saved) this.toast(`Tinker & Trapper: you saved ${saved} material${saved > 1 ? 's' : ''}.`);
    gainXp(this, r.station === 'stove' ? 'homestead' : 'fieldcraft', r.station === 'stove' ? 3 : 5);
    // Ida's skillet (2 hearts): stove meals make two servings.
    const qty = r.station === 'stove' && out.kind === 'food' && this.progress.flags.has('skillet') ? r.qty * 2 : r.qty;
    if (wear) this.wardrobe.add(r.out);
    else { const over = this.inv.add(r.out, qty); if (over) this.storage.add(r.out, over); }
    sfx.harvest();
    noteCrafted(this, r.id);
    this.progress.flags.add('did_craft');
    const left = craftedNeed(this, r.id);
    const verb = r.station === 'stove' ? 'Cooked' : 'Crafted';
    if (r.station === 'stove') sfx.eat();
    this.toast(`${verb} ${qty > 1 ? `${qty} ` : ''}${out.name}!${left < 0 ? '' : left ? ` (${left} more on your list)` : ' Crossed off your list.'}`);
  }

  buyBlueprint(id: string, cost: number): void {
    if (this.progress.blueprints.has(id)) return;
    if (this.gold < cost) { sfx.error(); this.toast(voice('gold')); return; }
    this.gold -= cost;
    this.progress.blueprints.add(id);
    sfx.fanfare();
    this.toast('Blueprint learned! Craft it at your Porch Workbench.');
  }

  /** Carrying capacity: bag tier + pocket tier (Outfitter upgrades). */
  bagCapacity(): number {
    const t = this.progress.tools;
    return (UPGRADES.pack[t.pack]?.slots ?? 18) + (UPGRADES.pockets[t.pockets]?.slots ?? 0);
  }

  upgradeTool(line: ShopLine): void {
    const lv = this.progress.tools[line];
    const next = UPGRADES[line][lv + 1];
    if (!next) return;
    const cost = this.upgradePrice(next.cost);
    if (this.gold < cost) { sfx.error(); this.toast(voice('gold')); return; }
    if (!next.mats.every(([id, n]) => this.inv.count(id) >= n)) { sfx.error(); this.toast('Caleb: "Bring me the materials first."'); return; }
    this.gold -= cost;
    for (const [id, n] of next.mats) this.inv.remove(id, n);
    this.progress.tools[line] = lv + 1;
    if (line === 'waders' && lv + 1 === 1 && this.inv.count('bog_waders') === 0) this.inv.add('bog_waders', 1);
    if (line === 'pack' || line === 'pockets') { this.inv.resize(this.bagCapacity()); this.toast(`Your bag now holds ${this.bagCapacity()} slots.`); }
    sfx.rockHit(); sfx.fanfare();
    this.toast(`Upgraded to ${next.name}!`);
  }

  donate(cid: string): void {
    const c = CRYPTIDS.find((x) => x.id === cid);
    if (!c || this.progress.donated.has(cid) || !this.inv.remove(c.drop.id, 1)) return;
    this.progress.donated.add(cid);
    sfx.trustChime();
    this.toast(`Donated ${c.drop.name}! (${this.progress.donations}/${HOLLER_CRYPTIDS.length})`);
    gainXp(this, 'folklore', 20 + c.tier * 5);
    const stipend = (skillLevel(this, 'folklore') >= 3 ? 10 : 0) + (prof(this, 'scholar') ? 25 * c.tier : 0);
    if (stipend) { this.gold += stipend; this.toast(`Nora presses an envelope on you: a research stipend. +${stipend}g`); }
    this.queueLetters();
    const d = this.progress.digs;
    if (this.progress.donated.size === 1) markMilestone(this, 'first_specimen');
    const pages = agnesReaction(c.drop.id, 'specimen', totalDonations(this.progress.donations, d.artifacts.length, d.minerals.length), this.progress.donated.size);
    const reached = this.progress.newlyReached();
    if (!reached.length) { this.openOverlay(new Dialog(pages)); return; }
    for (const m of reached) {
      for (const w of m.wear ?? []) this.wardrobe.add(w);
      pages.push(`NORA: "[happy] ${m.count} specimens! The Society awards you: ${m.title}."`, `${m.desc}${m.wear ? ' (Wear it from your cabin Wardrobe.)' : ''}`);
      if (m.flag === 'giftshop') { this.progress.flags.add('proj_museum'); markMilestone(this, 'museum_giftshop'); }
      if (m.flag === 'archive') markMilestone(this, 'museum_archive');
      if (m.flag === 'grant') pages.push('The County Restoration Grant is approved! From now on the County matches every coin the town puts in: Restoration Ledger projects cost half. Work crews start on the old rail car.');
    }
    sfx.fanfare();
    this.openOverlay(new Dialog(pages));
  }

  /** Story letters go out the morning after a donation milestone. */
  private queueLetters(): void {
    for (const l of LETTERS) if ((this.progress.donations >= l.donations || earlyLetter(this, l.id)) && !(l.id in this.progress.mail)) this.progress.mail[l.id] = this.clock.day + 1;
  }

  /** Story letters waiting in the cabin mailbox. */
  unreadLetters(): typeof LETTERS[number][] {
    const p = this.progress;
    return LETTERS.filter((l) => (p.mail[l.id] ?? 0) > 0 && p.mail[l.id] <= this.clock.day && !p.flags.has(`read_${l.id}`));
  }

  hasMail(): boolean { return this.mailRead < 2 || this.unreadLetters().length > 0 || !!storyMail(this); }

  /** Festival prep after Ida's letter: 0 posts, 1 frames, 2 finished stalls (-1 = not started). */
  prepStage(): number {
    const p = this.progress;
    if (!p.flags.has('read_mabel18') && !p.has('festival')) return -1;
    const start = p.mail.mabel18 ?? 0;
    if (p.has('festival') || !start) return 2;
    return Math.max(0, Math.min(2, this.clock.day - start));
  }

  /** A festival stall stands on this town tile (they block the path once they're up). */
  stallAt(x: number, y: number): boolean {
    if (this.cur.id !== 'PINE_HOLLOW_TOWN' || this.prepStage() < 0) return false;
    if (this.isFestival() && x === FESTIVAL_SPOTS.bonfire[0] && y === FESTIVAL_SPOTS.bonfire[1]) return true;
    return FESTIVAL_STALLS.some(([sx, sy]) => sx === x && sy === y);
  }

  private stallNote(x: number, y: number): string {
    const kind = FESTIVAL_STALLS.find(([sx, sy]) => sx === x && sy === y)?.[2] ?? 'pie';
    const st = this.prepStage();
    if (st < 2) return ['Four posts and a pile of lumber. Caleb\'s chalked "PIE" on one of them.', 'The frame\'s up. Milo is hammering with great enthusiasm and moderate accuracy.'][st];
    return {
      pie: 'Ida\'s pie stand: cranberry, apple, buckwheat-honey. A sign says "NO CRYPTIDS (WREN THIS MEANS YOU)."',
      lantern: 'Paper lanterns and hand-painted signs: the Junior Cryptid Club\'s booth. Leo drew every lantern a different cryptid.',
      cider: 'Artie\'s cider stand, built from old C&O ties. The cider is cold, the price is "whatever you got."',
      crafts: 'Esther\'s quilt stall. A Bear\'s Paw quilt hangs in front, and a jar labeled "CHICKEN MONEY."',
    }[kind] ?? '';
  }

  /** Festival night: Caleb toasts pepperoni rolls on green sticks over the bonfire. */
  private bonfireRoll(): void {
    const p = this.progress;
    if (p.festRollDay === this.clock.day) { sfx.blip(); this.openOverlay(new Dialog(['Caleb: "One per customer. Ida\'s counting."'])); return; }
    if (!this.inv.canFit('pepperoni_roll')) { sfx.error(); this.notice('Your bag is full. Make room for a pepperoni roll.'); return; }
    p.festRollDay = this.clock.day;
    this.inv.add('pepperoni_roll', 1);
    sfx.eat();
    this.openOverlay(new Dialog(['Caleb hands you a pepperoni roll toasted on a green stick over the bonfire. The cheese has gone crisp at the edges. It is, objectively, the best food in West Virginia.', '(You got a Pepperoni Roll.)']));
  }

  /** The field radio on the cabin porch: neighbours check in at dusk, and later, a faint voice from the ridge. */
  private porchRadio(): void {
    const p = this.progress;
    const ph = this.clock.phase();
    sfx.blip();
    if (ph === 'day') { this.openOverlay(new Dialog(['Harlan\'s old field radio, rigged to a car battery. Neighbors check in on it most evenings, from dusk on.'])); return; }
    if (p.radioDay === this.clock.day) { this.openOverlay(new Dialog(['Just static now, soft as rain. Time to bank the stove and get some sleep.'])); return; }
    p.radioDay = this.clock.day;
    const d = this.clock.day;
    let pages: string[];
    // Amara reads the names of the miners you've brought out, a few each night.
    const unaired = MINERS.filter((m) => p.mine.tags[m.id] === 'out' && !p.mine.aired.includes(m.id));
    if (unaired.length) {
      for (const m of unaired) p.mine.aired.push(m.id);
      const names = unaired.map((m) => `${m.name}, ${m.age}, ${m.job.split(',')[0]}`).join('. ');
      pages = [`AMARA (WKPB): "...and before the music tonight, the names. ${names}. Brought out of No. 3 this week, after eighty-three years. Welcome home, gentlemen."`, 'Then four seconds of nothing at all, on purpose. In the Quiet Zone you can hear exactly how long four seconds is.'];
    } else if (p.flags.has('finale')) pages = RADIO_HOME[d % RADIO_HOME.length];
    else if (p.act >= 3) pages = d % 2 ? [`The faint voice again, clearer: "${pastLine(this, (x) => PASTS[x].radio, '...whoever you are down there... they\'ve taken to you. I can tell by how many porch lights stay on. Don\'t waste it. Goodnight, fire-watch.')}"`] : RADIO_STATIC[d % RADIO_STATIC.length];
    else if (p.donations >= 12) pages = d % 3 === 0 ? RADIO_STATIC[d % RADIO_STATIC.length] : RADIO_EARLY[d % RADIO_EARLY.length];
    else pages = RADIO_EARLY[d % RADIO_EARLY.length];
    if (RADIO_STATIC.includes(pages) && p.days.heard_voice === undefined) p.days.heard_voice = d;
    // Weekends have their own programming on the same dial.
    const call = !unaired.length && d % 3 === 1 ? listenerCall(this) : null;
    if (call) pages = [call, ...pages];
    else if (!unaired.length) {
      if (this.clock.weekday === 'Sat') pages = ['AMARA (WKPB): "Saturday night on the Quiet Zone\'s only station. Requests go through the diner, the Whistle-Stop jukebox has the playlist, and nobody is allowed to ask for anything with a synthesizer in it."', ...pages];
      else if (this.clock.weekday === 'Sun') pages = ['AMARA (WKPB): "Sunday evening. Reverend Garrett says the hymn singing carried clear down the hollow this morning. Hum along if you know it."', ...pages];
    }
    sfx.radioStatic();
    // With Harlan's brass key you can answer him in Morse, the way he and Nora used to.
    const key = this.keepsake('radio_key') && !p.flags.has('finale')
      ? ['You clip Harlan\'s brass key onto the set and tap out a slow GOOD NIGHT. A pause. Then, faint and steady from up the ridge: GN ... 73.']
      : [];
    this.openOverlay(new Dialog(['You key the porch radio. The dial glows amber.', ...pages, ...key]));
  }

  /** Today's Bulletin Board request (deterministic per day). */
  boardRequest(): { id: string; qty: number; reward: number } {
    const pool: Array<[string, number]> = [
      ['wild_clover', 5], ['catnip_mint', 3], ['sweet_corn', 2], ['cranberries', 6], ['wild_onion', 4], ['pine_resin', 4],
      ['glow_shroom', 2], ['smoked_venison', 1], ['mineral_salt', 3], ['wild_apple', 5], ['foraged_egg', 3], ['plant_fiber', 10],
    ];
    const [id, qty] = pool[Math.floor(hash2(this.clock.day, 1, 31) * pool.length)];
    return { id, qty, reward: Math.round(ITEMS[id].price * qty * 1.6) + 60 };
  }

  deliverBoard(): void {
    const req = this.boardRequest();
    if (this.progress.boardDay === this.clock.day) return;
    if (this.inv.count(req.id) < req.qty) { sfx.error(); this.toast(`You need ${req.qty} ${ITEMS[req.id].name}.`); return; }
    this.inv.remove(req.id, req.qty);
    this.gold += req.reward;
    this.progress.boardDay = this.clock.day;
    sfx.coin();
    this.toast(`Request complete! +${req.reward}g`);
  }

  /** Telegraph sighting report cryptid for today (boosts its spawn weight). */
  reportCryptid(): string | undefined {
    if (!this.progress.done('telegraph')) return undefined;
    const pool = CRYPTIDS.filter((c) => !c.summon && c.tier <= 3);
    return pool[Math.floor(hash2(this.clock.day, 2, 77) * pool.length)].id;
  }

  sightingReport(): string | null {
    const id = this.reportCryptid();
    if (!id) return null;
    const c = CRYPTIDS.find((x) => x.id === id)!;
    const where = MAP_NAMES[c.maps[0]];
    const when = c.times === 'ANY' ? 'all day' : c.times.join('/').toLowerCase();
    return `Wire from down the line: ${c.name} activity reported near ${where} (${when}). Sightings are up today!`;
  }

  boardNotices(): Array<{ title: string; sub: string; text: string }> {
    const out: Array<{ title: string; sub: string; text: string }> = [];
    for (const q of QUESTS) if (q.notice && !this.progress.done(q.id)) out.push({ title: q.title.toUpperCase(), sub: this.progress.active(q.id) ? 'IN PROGRESS' : 'NOTICE', text: q.notice });
    if (this.progress.has('festival')) out.push({ title: 'FOLKLORE FESTIVAL: SUNDAYS!', sub: 'TOWN SQUARE, 6 PM', text: 'The Pine Hollow Folklore Festival lights up the Town Square every Sunday night. Bonfire, pie, Traveling Merchants, and rare cryptids abroad!' });
    else out.push({ title: 'FESTIVAL FUND', sub: `${this.progress.donations}/24 SPECIMENS`, text: 'The Historical Society will revive the Folklore Festival once the museum holds 24 specimens. -N.V.' });
    out.push({ title: 'MERCHANT NOTICE', sub: 'FOGGY NIGHTS', text: 'Traveling Merchants Old Ezri Vance-Kerr and Prof. Everett Pike set up in the Square on foggy nights after 6 PM.' });
    const nextM = MILESTONES.find((m) => this.progress.donations < m.count);
    if (nextM) out.push({ title: 'SOCIETY GOAL', sub: `${nextM.count} DONATIONS`, text: `Next Historical Society milestone at ${nextM.count} specimens: ${nextM.title}.` });
    return out;
  }

  setDisplay(key: string, item: string | null): void {
    const cur = this.progress.displays[key];
    if (cur) { this.inv.add(cur, 1); delete this.progress.displays[key]; }
    if (item && this.inv.remove(item, 1)) { this.progress.displays[key] = item; sfx.confirm(); this.toast(`${ITEMS[item].name} is on display.`); }
    else sfx.blip();
  }

  talkCount(id: string): number {
    const n = (this.talks.get(id) ?? 0) + 1;
    this.talks.set(id, n);
    return n;
  }

  /** Act IV: Static Radio at the Crossroads in the Witching Hour. */
  private tryFinale(): boolean {
    const p = this.progress;
    // The Midnight Broadcast belongs to the Holler. While you are away on a Rail Pass trip the
    // finale cannot start (and departureBlock already keeps tickets from being sold on finale day).
    if (this.rail.trip) return false;
    // Anywhere Harlan wrote about, the radio can be listened to: the needle settles on a number.
    if (listen(this)) return true;
    if (p.act !== 4) return false;
    const atCrossroads = this.cur.id === 'RADIO_RIDGE_AND_CROSSROADS' && this.cur.zonesAt(this.player.tx, this.player.ty).includes('crossroads');
    if (!atCrossroads || this.clock.phase() !== 'witching') {
      sfx.error();
      this.notice(atCrossroads ? 'Only static. Amara said the Witching Hour: midnight to 2 AM.' : 'Static... Amara said to tune it at the Radio Ridge Crossroads, in the Witching Hour.');
      return true;
    }
    sfx.alert();
    this.openOverlay(new Dialog(['You switch on the Static Radio. The needle swings on its own, and the dead tree at the Crossroads begins to hum...'], [
      { label: 'Listen', fn: () => {
        let ending: Ending = 'platform';
        this.openOverlay(new FinaleScene(finaleBeats(this), (score) => { ending = decideEnding(this, score); return closingLine(ending); },
          () => this.finishCampaign(ending), () => this.toast('The fog closed. Try another Witching Hour.')));
      } },
      { label: 'Not yet', fn: () => undefined },
    ]));
    return true;
  }

  private finishCampaign(ending: Ending = 'platform'): void {
    if (this.rail.trip) return;
    const p = this.progress;
    p.flags.add('finale');
    p.days.finale = this.clock.day;
    p.act = 5;
    for (const id of ['indrid_cold', 'black_shuck']) {
      const e = this.dex[id];
      e.seen = true;
      e.behavior = true;
      if (!e.logged) { e.logged = true; const c = CRYPTIDS.find((x) => x.id === id)!; this.inv.add(c.drop.id, 1); }
    }
    // Harlan carves a Sheepsquatch for the museum's centerpiece and signs the cabin over to you.
    p.flags.add('carving');
    p.flags.add('cabin_deed');
    if (ending === 'ridge') p.days.elias_ridge = this.clock.day;
    // The Hollow Choir's dawn: Harlan stays up on the ridge until you bring him a light.
    if (ending === 'choir') p.flags.add('elias_hum');
    // The night passes (crops grow, the journal saves), and you wake at dawn: on the station
    // platform, or on the ridge beside Nora, if he couldn't come down and she went up.
    sfx.sleep();
    this.transition(() => {
      this.overnight(false);
      this.clock.minutes = 6 * 60;
      if (ending === 'ridge') this.enterMap('RADIO_RIDGE_AND_CROSSROADS', 21, 10, 'left');
      else if (ending === 'choir') this.enterMap('PINE_HOLLOW_TOWN', 40, 31, 'left');
      else this.enterMap('PINE_HOLLOW_TOWN', 66, 36, 'right');
      this.banner.t = 0;
      this.saveGame();
      sfx.morning();
      playEpilogue(this, ending, () => {
        this.openOverlay(new Dialog(['PINE HOLLOW, AFTERWARD.', ...epilogueCards(this, pastEpilogue(this))]));
        if (ending === 'choir' || ending === 'commercial') {
          this.openOverlay(new Dialog(ending === 'choir' ? [
            'Nora, at your elbow in the fog, her lantern violet-green: "He\'s listening, dear. I can feel him listening." She squeezes your hand. "We\'ll bring him down. With a light."',
            '(The Sheepsquatch carving stands in the museum\'s centerpiece case, and the fire-watch cabin is yours for good. Harlan waits on the ridge for the Unburdened Lantern.)',
          ] : [
            'Harlan Vance, squinting at a news van: "Nora says I\'m sleeping in my old room. If I can get to it past the tour group." He looks at the ridge for a long time. "It\'s quiet up there now. Too quiet."',
            '(The Sheepsquatch carving stands in the museum\'s centerpiece case, and the fire-watch cabin is yours for good.)',
          ]));
          this.toast(ending === 'choir' ? 'CAMPAIGN COMPLETE! The Hollow Choir holds the valley.' : 'CAMPAIGN COMPLETE! Pine Hollow is on the map.');
          return;
        }
        this.openOverlay(new Dialog(ending === 'ridge' ? [
          'Harlan Vance: "One month, Nori. I gave you my word." He looks at you. "Thursdays I\'ll still bring the white one its supper. Come sit with me, if you like."',
          '(The fire-watch cabin is yours for good. Harlan comes down from the ridge in a month, with the carving for the museum.)',
        ] : [
          'Harlan Vance: "Nora says I\'m sleeping in my old room and I\'m not to argue. Sundays I\'m at the diner with her and Artie. Come find us."',
          '(The hand-carved Sheepsquatch now stands in the Historical Society\'s centerpiece case, and the fire-watch cabin is yours for good.)',
        ]));
        this.toast(ending === 'ridge' ? 'CAMPAIGN COMPLETE! Nora climbed the mountain. Harlan will come down.' : 'CAMPAIGN COMPLETE! The valley stays open. Harlan Vance has come home.');
      });
    });
  }

  markRumor(cid: string): void {
    const e = this.dex[cid];
    if (e) e.rumor = true;
  }

  /* ------------------------------------------------------------ */
  /* Helpers used by UI                                            */
  /* ------------------------------------------------------------ */

  toast(text: string): void {
    if (this.toasts.length && this.toasts[this.toasts.length - 1].text === text) { this.toasts[this.toasts.length - 1].t = 3.2; return; }
    this.toasts.push({ text, t: 3.2 });
    if (this.toasts.length > 3) this.toasts.shift();
  }

  /** Rate-limited toast for repeated bumps. */
  notice(text: string): void {
    if (this.msgCd > 0) return;
    this.msgCd = 1.2;
    this.toast(text);
  }

  openOverlay(o: Overlay): void {
    this.overlays.push(o);
    this.input.releaseAll();
  }

  get selected(): Stack | null {
    return this.inv.slots[this.sel];
  }

  selectSlot(i: number): void {
    if (i === this.sel) return;
    this.sel = ((i % HOTBAR_SIZE) + HOTBAR_SIZE) % HOTBAR_SIZE;
    this.selFlash = 1.6;
    sfx.blip();
  }

  pendingPayout(): number {
    return this.shipped.reduce((a, s) => a + sellPrice(this, s.id, ITEMS[s.id]?.price ?? 0, s.q ?? 0, ITEMS[s.id]?.kind ?? '') * s.n, 0);
  }

  /** Apply character-creator choices to the player sprite and dialogue. */
  setAppearance(a: Appearance): void {
    this.appearance = { ...a };
    setPlayerBody(bodyFor(this.appearance));
    setPlayerName(this.appearance.name);
  }

  /** Screen shake until this time (render reads it; off in Settings). */
  shakeT = 0;
  shake(secs: number): void { this.shakeT = Math.max(this.shakeT, this.time + secs); }

  /** Run once every dialog is closed (e.g. walk somewhere after a scene). */
  afterOverlays(fn: () => void): void { this.afterQ.push(fn); }
  private afterQ: Array<() => void> = [];

  /** Holding one of Harlan's keepsakes (bag or crate). */
  keepsake(id: string): boolean { return haveCount(this, id) > 0; }
  /** Keepsakes that make forage groups richer. */
  forageBoosts(): Set<string> {
    const s = new Set(['herb_satchel'].filter((k) => this.keepsake(k)));
    const e = eventOn(this.clock.day);
    if (e) s.add(`event:${e.id}`);
    // Seasonal forage groups (Barrens/Cinderbank wintergreen, etc.) key off the clock's season.
    s.add(`season:${this.clock.season}`);
    return s;
  }

  /** Fade out → run → fade in. */
  transition(cb: () => void): void {
    if (this.fadeDir !== 0) return;
    this.fadeDir = 1;
    this.fadeCb = cb;
    this.input.releaseAll();
  }

  get fading(): boolean {
    return this.fadeDir !== 0;
  }

  get fadeAlpha(): number {
    return this.fade;
  }

  /* ------------------------------------------------------------ */
  /* Main loop                                                     */
  /* ------------------------------------------------------------ */

  update(dt: number): void {
    // The tide at Tidewater floods and drains the flats; keep it current every frame.
    tideUpkeep(this);
    this.time += dt;
    this.input.beginFrame(dt);
    if (this.input.pressed('mute')) this.toggleMute();
    this.audioTick(dt);
    this.updateFade(dt);

    if (this.mode === 'title') {
      if (this.fadeDir === 0) this.title.update(this);
      this.input.endFrame();
      return;
    }

    this.msgCd = Math.max(0, this.msgCd - dt);
    this.selFlash = Math.max(0, this.selFlash - dt);
    this.banner.t = Math.max(0, this.banner.t - dt);
    for (const t of this.toasts) t.t -= dt;
    this.toasts = this.toasts.filter((t) => t.t > 0);

    CharacterCreator.sweep(this.overlays);
    NamePrompt.sweep(this.overlays);
    const top = this.overlays[this.overlays.length - 1];
    if (top) {
      if (this.fadeDir === 0) top.update(this, dt);
      this.overlays = this.overlays.filter((o) => !o.closed);
    } else if (this.fadeDir === 0 && this.afterQ.length) {
      this.afterQ.shift()!();
    } else if (this.fadeDir === 0) {
      this.handleHotbarInput();
      if (this.clock.tick(dt)) this.passOut();
      this.townsfolk.update(this, dt);
      this.companion.update(this, dt);
      this.sightings.update(this, dt);
      this.cameo.update(this, dt);
      this.stalker.update(this, dt);
      this.ghost.update(this, dt);
      this.wetT = Math.max(0, this.wetT - dt * (this.cur.def.indoor ? 3 : 1));
      this.hawk = this.hawk && this.hawk.t < 6 ? { ...this.hawk, t: this.hawk.t + dt } : null;
      wispTick(this, dt);
      dowsingTick(this, dt);
      lanternTick(this, dt);
      for (const pr of this.prints) pr.t += dt;
      this.prints = this.prints.filter((pr) => pr.t < 7);
      this.breathT -= dt;
      if (this.breathT <= 0) {
        this.breathT = 2.4 + Math.random();
        const cold = this.clock.season === 'Winter' || (this.clock.season === 'Fall' && (this.clock.minutes < 9 * 60 || this.clock.phase() !== 'day'));
        if (cold && !this.cur.def.indoor) this.particles.breath(this.player.x + 8 + (this.player.dir === 'left' ? -4 : this.player.dir === 'right' ? 4 : 0), this.player.y + 8);
      }
      this.campaignT -= dt;
      if (this.campaignT <= 0) { this.campaignT = 0.5; campaignTick(this); manualTick(this); encyclopediaTick(this); heartTick(this); beatTick(this); bondsTick(this); awfulTick(this); adoptionTick(this); oriTick(this); skillsTick(this); reviewTick(this); completionTick(this); deliveryTick(this); needsWatch.tick(this); firefliesTick(this); travelerTick(this); secretsTick(this); rainTick(this); resonanceTick(this); sundayBreakfastTick(this); }
      railTick(this, dt);
      this.updatePlayer(dt);
      mineTick(this, dt);
      homesteadTick(this);
      this.wildlife.update(this, dt);
      this.updateAmbience(dt);
    }

    const outdoors = !this.cur.def.indoor;
    if (this.weatherFx.update(dt, this.weatherNow(), outdoors)) {
      if (outdoors) { sfx.thunder(); this.shake(0.6); }
      else if (!isMineMap(this.cur.id)) sfx.thunderIndoors();
    }
    this.particles.update(dt);
    livingTick(this, dt);
    this.cam.follow(this.player.x + 8, this.player.y + 8, this.cur.w * 16, this.cur.h * 16, dt);
    this.prompt = this.overlays.length || this.fadeDir ? '' : this.computePrompt();
    this.input.endFrame();
  }

  private updateFade(dt: number): void {
    if (this.fadeDir === 0) return;
    this.fade += this.fadeDir * dt * 4;
    if (this.fadeDir > 0 && this.fade >= 1) {
      this.fade = 1;
      const cb = this.fadeCb;
      this.fadeCb = null;
      cb?.();
      this.fadeDir = -1;
    } else if (this.fadeDir < 0 && this.fade <= 0) {
      this.fade = 0;
      this.fadeDir = 0;
    }
  }

  render(): void {
    const g = this.g;
    g.imageSmoothingEnabled = false;
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#0b1316';
    g.fillRect(0, 0, this.w, this.h);
    if (this.mode === 'title') {
      this.title.draw(this, g);
    } else {
      renderWorld(this, g);
      drawHud(this, g);
      drawResonanceBanner(this, g);
      for (const o of this.overlays) o.draw(this, g);
    }
    if (this.fade > 0) {
      g.globalAlpha = Math.min(1, this.fade);
      g.fillStyle = '#0b1316';
      g.fillRect(0, 0, this.w, this.h);
      g.globalAlpha = 1;
    }
  }

  /** M / the SND button cycle: music + sound -> sound effects only -> off -> back on. */
  toggleMute(): void {
    if (!sfx.muted && music.enabled) { music.setEnabled(false); this.toast('Music off, sound effects on (M)'); }
    else if (!sfx.muted) { sfx.toggleMute(); this.toast('All sound off (M)'); }
    else { sfx.toggleMute(); music.setEnabled(true); this.toast('Music and sound on (M)'); }
    Game.syncSoundButton();
  }

  /** Label the corner button with the current sound state. */
  static syncSoundButton(): void {
    const b = document.getElementById('mute-toggle');
    if (!b) return;
    b.textContent = sfx.muted ? 'OFF' : music.enabled ? 'SND' : 'SFX';
    b.classList.toggle('on', !sfx.muted);
  }

  /** Music, its ducking, the room's echo and the ambient beds: every frame. */
  private audioTick(dt: number): void {
    const top = this.overlays[this.overlays.length - 1];
    const full = !top || top instanceof Encounter || top instanceof StoryPanels || top instanceof FinaleScene || top instanceof DriveIntro || top instanceof JukeboxMenu || top instanceof TrainRide;
    music.setDuck(full ? 1 : top instanceof Dialog ? 0.55 : 0.7);
    music.play(this.musicTrack(), this.musicCtx());
    if (this.mode === 'title' || !this.cur) { beds.silence(); sfx.setRoom('open'); return; }
    sfx.setRoom(roomFor(this.cur.id, !!this.cur.def.indoor));
    this.updateBeds(dt);
  }

  /** What the music should colour itself by. */
  private musicCtx(): MusicCtx {
    const m = this.cur;
    const ph = this.clock.phase();
    const top = this.overlays[this.overlays.length - 1];
    const enc = top instanceof Encounter ? top.meters : null;
    const under = !m || isMineMap(m.id);
    return {
      season: this.clock.season as Season,
      weather: under ? 'CLEAR' : this.weatherNow() as Wx,
      time: ph === 'day' ? 'day' : ph === 'dusk' ? 'dusk' : 'night',
      indoor: !!m?.def.indoor, trust: enc?.trust, startle: enc?.startle,
    };
  }

  /** Crickets hush as you walk through them and come back once you stand still. */
  private cricketHush = 1;
  /** Nearest water to the player, re-scanned when they change tile. */
  private waterScan = { key: '', d: 99, dx: 0 };

  /** Set the continuous ambient layers for where you are. */
  private updateBeds(dt: number): void {
    const m = this.cur, indoor = !!m.def.indoor, mine = isMineMap(m.id);
    sfx.muffle(indoor && !mine);
    const w = this.weatherNow(), ph = this.clock.phase(), season = this.clock.season, mins = this.clock.minutes;
    const px = Math.floor((this.player.x + 8) / 16), py = Math.floor((this.player.y + 8) / 16);
    const tidal = TIDAL_MAPS.has(m.id);
    // The creek: louder the closer you are, and from its side.
    let creek = 0, cpan = 0;
    if (!indoor && !mine && !tidal) {
      const key = `${m.id}:${px}:${py}`;
      if (this.waterScan.key !== key) {
        let best = 99, bdx = 0;
        for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
          const g = m.ground(px + dx, py + dy);
          if (g !== T.WATER && g !== T.SHALLOW) continue;
          const d = Math.hypot(dx, dy);
          if (d < best) { best = d; bdx = dx; }
        }
        this.waterScan = { key, d: best, dx: bdx };
      }
      const d = this.waterScan.d;
      if (d <= 9) { creek = 0.6 * (1 - d / 10) ** 2 * (season === 'Winter' ? 0.5 : 1); cpan = Math.max(-0.8, Math.min(0.8, this.waterScan.dx / 5)); }
    }
    beds.set('creek', creek, cpan);
    // The wind: high ground and the coast, more in weather; through the walls in a storm.
    const base = m.id === 'RADIO_RIDGE_AND_CROSSROADS' ? 0.35 : m.id === 'BARRENS_PLATEAU' || m.id === 'BARRENS_CRAGS' ? 0.45 : isTidewater(m.id) ? 0.22 : isBarrens(m.id) ? 0.2 : 0.08;
    const wm = w === 'STORM' ? 2.4 : w === 'RAIN' ? 1.5 : w === 'SNOW' ? 1.6 : w === 'FOG' ? 0.5 : 1;
    let wind = mine ? 0 : Math.min(1, base * wm);
    if (indoor && !(w === 'STORM' || w === 'RAIN' || w === 'SNOW')) wind = 0;
    beds.set('wind', wind, Math.sin(this.time * 0.05) * 0.3);
    // A storm's low rumble and steady rain, softer through the walls indoors.
    beds.set('storm', mine ? 0 : w === 'STORM' ? (indoor ? 0.4 : 0.75) : w === 'RAIN' && indoor ? 0.14 : 0, Math.sin(this.time * 0.03) * 0.3);
    // Crickets: summer nights, hushing around you as you walk.
    const moving = this.player.moving;
    this.cricketHush += ((moving ? 0.3 : 1) - this.cricketHush) * Math.min(1, dt * (moving ? 2.5 : 0.35));
    const nightOut = ph !== 'day' && season !== 'Winter' && (w === 'CLEAR' || w === 'FOG') && !tidal && !isBarrens(m.id) && !mine;
    const danger = this.sightings.signs.some((s) => s.live && isDangerous(s.def.id));
    let crick = 0;
    if (nightOut && !indoor) crick = 0.6 * this.cricketHush * (danger ? 0.1 : 1) * (ph === 'dusk' ? 0.6 : 1) * (season === 'Fall' ? 0.7 : 1);
    else if (nightOut && m.id.startsWith('CABIN')) crick = 0.5;
    beds.set('crickets', crick, Math.sin(this.time * 0.11) * 0.4);
    // The diner at mealtimes, and the square on a gathering day.
    const meal = (mins >= 7 * 60 && mins < 9.5 * 60) || (mins >= 11.5 * 60 && mins < 13.5 * 60) || (mins >= 17 * 60 && mins < 20.5 * 60);
    beds.set('chatter', m.id === 'DINER_INT' && meal ? 0.5 : m.id === 'PINE_HOLLOW_TOWN' && eventNow(this) ? 0.18 : 0);
    // The woodstove (not in the summer heat).
    beds.set('hearth', (m.id === 'CABIN_INTERIOR' || m.id === 'CABIN_KITCHEN' || m.id === 'BARRENS_LODGE') && season !== 'Summer' ? 0.4 : 0);
    // The bay, always there at Tidewater.
    beds.set('surf', isTidewater(m.id) ? (indoor ? 0.25 : tidal ? 0.4 : 0.2) : 0);
  }

  /** Background music that fits the moment. */
  private musicTrack(): TrackId {
    if (this.mode === 'title') return 'title';
    // The Deep Seam's drone warms as the tags come out; once it's sealed, the hymn.
    if (this.cur && isDeepSeam(this.cur.id)) return this.progress.mine.sealed ? 'mine_hymn' : banked(this) >= 6 ? 'mine_warm' : 'mine';
    if (eventNow(this)?.id === 'memorial' && this.cur.id === 'PINE_HOLLOW_TOWN') return 'mine_hymn';
    const top = this.overlays[this.overlays.length - 1];
    // Once it trusts you, the encounter's music turns to the major.
    if (top instanceof Encounter) return top.meters.trust >= 70 ? 'encounter_warm' : 'encounter';
    if (top instanceof StoryPanels || top instanceof FinaleScene || this.overlays.some((o) => o instanceof DriveIntro)) return 'title';
    const m = this.cur;
    if (!m) return 'title';
    const rec = recordTrack(this);
    if (rec) return rec as TrackId;
    if (m.def.indoor) return 'interior';
    // Each region keeps its own theme by night (the music slows and thins: see music.ts `timed`).
    if (m.id === 'PINE_HOLLOW_TOWN') {
      if (this.isFestival() || porchMusic(this) || eventNow(this)) return 'festival';
      // By the depot: Artie's harmonica.
      const px = (this.player.x + 8) / 16, py = (this.player.y + 8) / 16;
      return Math.hypot(px - 62, py - 31) < 9 ? 'station' : 'town';
    }
    if (m.id === 'CABIN_YARD') return 'cabin';
    if (m.id === 'PINE_TRAIL_AND_ORCHARD') return 'trail';
    if (m.id === 'CRANBERRY_BOG_AND_SPRINGS') return 'bog';
    if (m.id === 'RADIO_RIDGE_AND_CROSSROADS') return 'ridge';
    if (isBarrens(m.id)) return 'barrens';
    if (isTidewater(m.id)) return 'tidewater';
    if (isGhost(m.id)) return 'gorge';
    return 'woods';
  }

  /** Quick-resume snapshot (app hidden / closed / every 90s). Skipped on the title screen and mid-transition. */
  snapshot(): void {
    if (this.mode !== 'play' || this.fadeDir !== 0 || !this.cur) return;
    const d = this.toSave();
    // Nothing meaningful changed since the last real save (just walking / the clock ticking): no snapshot.
    if (this.lastSaveKey !== null && Game.saveKey(d) === this.lastSaveKey) { clearResume(); return; }
    writeResume(d);
  }

  /** Fingerprint of a save that ignores position, time of day and stamina. */
  private static saveKey(d: SaveData): string {
    const { minutes: _m, stamina: _s, px: _x, py: _y, dir: _d, ...rest } = d;
    return JSON.stringify(rest);
  }
  private lastSaveKey: string | null = null;

  /** Title screen → fade → new game or loaded save. `fromRealSave`: loading the real save (CONTINUE), so it becomes the baseline for quick-resume snapshots. */
  startFromTitle(load: SaveData | null, fromRealSave = false): void {
    sfx.unlock();
    sfx.confirm();
    this.transition(() => {
      if (!load) { this.newGame(); return; }
      try {
        this.loadGame(load);
      } catch (e) {
        // A damaged save: stay on the title (the save itself is left untouched) rather than crash.
        console.error('Could not load save', e);
        this.mode = 'title'; this.overlays.length = 0;
        this.title.say('That field journal could not be read. It is kept safe: use EXPORT SAVE and send it in, or start a NEW GAME.', 10);
        return;
      }
      if (fromRealSave) this.lastSaveKey = Game.saveKey(this.toSave());
    });
  }

  private handleHotbarInput(): void {
    const inp = this.input;
    for (const i of inp.hotbar) this.selectSlot(i);
    if (inp.wheel) this.selectSlot(this.sel + inp.wheel);
    for (const t of inp.taps) {
      const hit = hotbarHit(this, t.x, t.y);
      if (hit >= 0) this.selectSlot(hit);
    }
    if (this.rail.kit && (inp.pressed('tap') || inp.taps.some((t) => kitTrayHit(t.x, t.y)))) { sfx.open(); this.openOverlay(new KitMenu()); return; }
    if (inp.pressed('bag')) { sfx.open(); this.openOverlay(new BagMenu()); }
    else if (inp.pressed('dex')) { sfx.open(); this.openOverlay(new DexMenu()); }
    else if (inp.pressed('map')) { sfx.open(); this.openOverlay(isMineMap(this.cur.id) ? new MineMap() : new WorldMap(this)); }
    else for (const k of ['campaign', 'manual', 'journal', 'quests', 'materials'] as const) if (inp.pressed(k)) { sfx.open(); this.openOverlay(new JournalMenu(k)); break; }
  }

  /* ------------------------------------------------------------ */
  /* Player movement & actions                                     */
  /* ------------------------------------------------------------ */

  private updatePlayer(dt: number): void {
    const p = this.player;
    const inp = this.input;
    p.bumpCd = Math.max(0, p.bumpCd - dt);
    if (mineBusy()) return;

    // Holding A with an upgraded hoe or can: charge up, then let go to work the whole area.
    if (this.charge) {
      const c = this.charge;
      if (inp.held('a')) {
        c.t += dt;
        const lv = Math.min(maxCharge(this, c.tool), Math.floor(c.t / CHARGE_STEP));
        if (lv > c.level) { c.level = lv; sfx.blip(); }
        const d = inp.dir();
        if (d && d !== p.dir) p.dir = d;
        return;
      }
      this.charge = null;
      const [cx2, cy2] = p.facing();
      this.startTool(c.tool, cx2, cy2, c.level);
      return;
    }

    if (p.action) {
      const a = p.action;
      a.t += dt * (a.tool === 'axe' && this.look.outfit === 'cruiser_flannel' ? 1.1 : 1);
      if (!a.applied && a.t >= (TOOL_DURATION * 2) / 3) {
        a.applied = true;
        this.applyTool(a.tool, a.tx, a.ty, a.level ?? 0);
      }
      if (a.t >= TOOL_DURATION) {
        p.action = null;
        // Hold A to keep swinging (Stardew feel)
        if (inp.held('a')) this.useA(true);
      }
      return;
    }

    if (p.moving) {
      if (p.advance(dt)) {
        landed(this);
        this.cur.reveal(p.tx, p.ty, 7);
        this.onArrive(p.tx, p.ty);
        if (this.fadeDir !== 0) return;
        const d = inp.dir();
        if (d) {
          p.dir = d;
          this.tryStep(d);
        } else p.chain = false;
      }
      return;
    }

    if (inp.pressed('a')) { this.useA(false); return; }

    const d = inp.dir();
    if (!d) { p.turnHold = 0; p.chain = false; return; }
    if (d !== p.dir) {
      p.dir = d;
      p.turnHold = 0;
      if (!p.chain) return;
    }
    p.turnHold += dt;
    if (p.chain || p.turnHold > 0.08) this.tryStep(d);
  }

  private tryStep(d: Dir): void {
    const p = this.player;
    const [dx, dy] = DIR_VEC[d];
    const nx = p.tx + dx, ny = p.ty + dy;
    const portal = this.cur.portalAt(nx, ny);
    const locked = portal && ((portal.requires === 'archive' && !this.progress.has('archive')) || (portal.requires === 'chapel' && !funded(this, 'chapel')));
    if (portal && portal.to === 'COAL_MINE' && funded(this, 'mine')) {
      p.chain = false;
      // The town's adit is the drift mouth: first the teaser (gated on funded(), never on msgCd), then
      // (kitted out) straight down to Level 1.
      if (!this.progress.flags.has('mine') || this.cur.id !== 'PINE_HOLLOW_TOWN') {
        this.progress.flags.add('mine');
        this.msgCd = 1.5;
        sfx.door();
        this.openOverlay(new Dialog(this.cur.id === 'PINE_HOLLOW_TOWN' ? [...MINE_TEASE] : ['The back way into No. 3 fell in back in \'78. You can climb OUT through the fall from Level 1 (the back drift, west of the first north room), but nobody gets down this way. The way in is the Lamp House on the hill above town.']));
        return;
      }
      if (!this.progress.mine.kit) {
        if (this.msgCd <= 0) { this.msgCd = 1.5; this.notice('Gear up at the Lamp House locker first (face the Lamp House up the hill and press A).'); }
        return;
      }
      this.msgCd = 1.5;
      sfx.door();
      const L1 = MINE_LEVELS.MINE_L1;
      this.transition(() => this.enterMap('MINE_L1', L1.arrive[0], L1.arrive[1], 'up'));
      return;
    }
    if (portal && portal.to === 'MINE_L3' && this.progress.mine.sealed) {
      p.chain = false;
      if (this.msgCd <= 0) { this.msgCd = 1.5; this.notice('The manway down to Level 3 ends in a wall of fallen rock. The Deep Seam is closed for good.'); }
      return;
    }
    if (portal && portal.requires === 'home' && isHome(portal.to)) {
      const shut = this.homeClosed(portal.to);
      if (shut) {
        p.chain = false;
        if (this.msgCd <= 0) { this.msgCd = 1.2; sfx.knock(); this.openOverlay(new Dialog(shut)); }
        return;
      }
    }
    if (portal && portal.to === 'EXPANSION_RAIL' && railOpen(this)) {
      p.chain = false;
      if (this.msgCd <= 0) { this.msgCd = 1.2; railInteract(this, nx, ny, 'railcar'); }
      return;
    }
    if (portal && (!BUILT_MAPS.has(portal.to) || locked)) {
      this.notice(locked ? 'The basement door is locked. Nora: "The Archive opens for researchers with 6 donations, dear."'
        : (portal.to === 'COAL_MINE' ? funded(this, 'mine') : this.progress.has('grant')) && portal.grantMsg ? portal.grantMsg : portal.closedMsg);
      if (p.bumpCd <= 0) { sfx.bump(); p.bumpCd = 0.4; }
      p.chain = false;
      return;
    }
    if (this.townsfolk.at(this.cur.id, nx, ny)) { p.chain = false; return; }
    if (ledgeStep(this, d, nx, ny)) return;
    if (crawlBlocked(this, nx, ny)) { if (p.bumpCd <= 0) { sfx.bump(); p.bumpCd = 0.45; } p.chain = false; return; }
    if (this.stallAt(nx, ny)) { if (p.bumpCd <= 0) { sfx.bump(); p.bumpCd = 0.45; } p.chain = false; return; }
    // Tidewater: with the skiff, open water and flooded flats are rowable.
    if (this.cur.blocked(nx, ny, this.hasWaders()) && !rowable(this, nx, ny)) {
      if (p.bumpCd <= 0) { sfx.bump(); p.bumpCd = 0.45; }
      if (WADE_GROUND.has(this.cur.ground(nx, ny))) this.notice('The water is deep, cold muck. You need Bog Waders to wade through (Caleb\'s Outfitter in town).');
      else if (this.cur.ground(nx, ny) === T.CLIFF) this.notice((this.cur.def.climbs ?? []).some((c) => c.x === nx && ny < c.bottom && ny > c.top) ? 'A sheer rock face with an old rope pitch. Face it and press A.' : 'A sheer rock face. Look for stone steps or a switchback trail.');
      p.chain = false;
      return;
    }
    const run = this.input.held('b');
    p.beginStep(nx, ny, run, this.terrainMult(this.cur.ground(nx, ny), nx, ny));
    p.chain = true;
    // Cryptid clues react to how you move: running spooks the shy ones, stepping onto one startles it.
    this.sightings.onStep(this, nx, ny, run);
    const surf = this.surfaceAt(p.tx - dx, p.ty - dy);
    if (isMineMap(this.cur.id)) { mineStep(this, nx, ny, run); if (WADE_GROUND.has(this.cur.ground(nx, ny))) this.particles.splash(nx * 16 + 8, ny * 16 + 12); }
    else if (WADE_GROUND.has(this.cur.ground(nx, ny))) { sfx.wade(); this.particles.splash(nx * 16 + 8, ny * 16 + 12); this.wetT = 90; }
    else sfx.step(surf);
    // Old boardwalk planks complain now and then; snow and mud keep your prints a while.
    if (surf === 'wood' && !this.cur.def.indoor && Math.random() < 0.18) sfx.creak();
    const wx = this.weatherNow();
    if (!this.cur.def.indoor && (wx === 'SNOW' || (surf === 'bog') || ((wx === 'RAIN' || wx === 'STORM') && this.cur.ground(p.tx - dx, p.ty - dy) === T.PATH))) {
      this.prints.push({ x: (p.tx - dx) * 16 + 8, y: (p.ty - dy) * 16 + 12, t: 0, d });
      if (this.prints.length > 40) this.prints.shift();
    }
    // Boot dust only off dry dirt, gravel and sand, or when you're running; never in the wet.
    const rainy = wx === 'RAIN' || wx === 'STORM' || wx === 'SNOW';
    if (!this.cur.def.indoor && !rainy && surf !== 'wood' && surf !== 'bog' && (run || surf === 'sand' || surf === 'gravel')) this.particles.dust((p.tx - dx) * 16 + 8, (p.ty - dy) * 16 + 15, d);
    // Puddles on the paths after rain (the same tiles render draws them on), and the tide pools on the flats.
    const lg = this.cur.ground(p.tx - dx, p.ty - dy);
    if (!this.cur.def.indoor && (lg === T.GRASS || lg === T.CLOVER || lg === T.FOREST) && this.cur.obj(p.tx - dx, p.ty - dy) === O.NONE && wx !== 'SNOW' && this.clock.season !== 'Winter') bendGrass(p.tx - dx, p.ty - dy, dx);
    if (!this.cur.def.indoor && (((wx === 'RAIN' || wx === 'STORM') && lg === T.PATH && hash2(p.tx - dx, p.ty - dy, 13) < 0.13) || (lg === T.FLAT && hash2(p.tx - dx, p.ty - dy, 17) < 0.3))) {
      this.particles.splash((p.tx - dx) * 16 + 8, (p.ty - dy) * 16 + 12);
      if (lg === T.PATH) sfx.wade();
    }
    const cover = this.cur.obj(nx, ny);
    if (COVER_OBJECTS.has(cover) && cover !== O.TALLGRASS) { this.particles.leaves(nx * 16 + 8, ny * 16 + 12, cover === O.REEDS ? [3, 9, 4] : undefined); sfx.rustle(); }
    if (this.cur.obj(nx, ny) === O.TALLGRASS) {
      const i = this.cur.idx(nx, ny);
      this.cur.shake.set(i, this.time + 0.45);
      this.particles.leaves(nx * 16 + 8, ny * 16 + 12);
      sfx.rustle();
    }
  }

  private surfaceAt(x: number, y: number): Surface {
    const t = this.cur.ground(x, y);
    if (t === T.PORCH || t === T.FLOOR || t === T.BRIDGE || t === T.RUG || t === T.DOORMAT || t === T.BOARDWALK || t === T.RUIN_FLOOR) return 'wood';
    if (t === T.PLAZA || t === T.MARBLE || t === T.CHECKER || t === T.STAIRS) return 'stone';
    if (t === T.RAIL || t === T.ROCKY || t === T.SLOPE || t === T.STEPS || t === T.CLIFF || t === T.LEDGE) return 'gravel';
    if (t === T.PATH || t === T.SAND) return 'sand';
    if (t === T.FLAT || t === T.BAR) return 'bog';
    if (t === T.BOG || t === T.SHALLOW || t === T.SPRING) return 'bog';
    if (t === T.SOIL) {
      const pi = this.cur.plotIndex(x, y);
      if (pi >= 0 && (this.cur.plots[pi].bog || this.cur.plots[pi].watered)) return 'bog';
      return 'sand';
    }
    const wet = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => this.cur.ground(x + dx, y + dy) === T.WATER);
    return wet ? 'bog' : 'grass';
  }

  /** Out through the back drift: up the old manway, out past the fallen gate into the Old Growth. */
  private climbedOut(): void {
    const p = this.progress;
    const carrying = carried(this).length;
    const lines = p.flags.has('back_drift') ? [] : [
      'The back drift climbs steeply, old ties underfoot, toward a pale square that slowly turns into daylight. At the top the roof has come down, but there\'s a gap between two timbers just wide enough.',
      'You squeeze up through it, pack first, and come out on your hands and knees behind the rusted gate, into hemlock shade and birdsong. Looking back, the gap is far too tight to climb down again with a kit.',
      '(The back drift is a way OUT of the Deep Seam: from Level 1, west of the first north room, to the Old Growth. The way in is still the Lamp House.)',
    ];
    p.flags.add('back_drift');
    if (carrying) lines.push(`(You still have ${carrying} miner${carrying === 1 ? '\'s check' : 's\' checks'} in your pocket. Hang ${carrying === 1 ? 'it' : 'them'} on the In-and-Out Board at the Lamp House to bring ${carrying === 1 ? 'him' : 'them'} OUT.)`);
    if (lines.length) this.openOverlay(new Dialog(lines));
    else this.toast('Out through the back drift, into the Old Growth.');
  }

  private onArrive(x: number, y: number): void {
    mineArrive(this, x, y);
    const portal = this.cur.portalAt(x, y);
    if (portal && BUILT_MAPS.has(portal.to)) {
      // Each door sounds like itself.
      if (portal.to === 'CABIN_INTERIOR' || this.cur.id === 'CABIN_INTERIOR') sfx.screenDoor();
      else if (['CHAPEL_INT', 'MUSEUM_INT'].includes(portal.to) || ['CHAPEL_INT', 'MUSEUM_INT'].includes(this.cur.id)) sfx.heavyDoor();
      else sfx.door();
      const backDrift = this.cur.id === 'MINE_L1' && portal.to === 'OLD_GROWTH_AND_SAWMILL';
      this.transition(() => {
        this.enterMap(portal.to, portal.tx, portal.ty, portal.dir);
        if (backDrift) this.climbedOut();
      });
      return;
    }
  }

  /* ------------------------------------------------------------ */
  /* Encounters                                                    */
  /* ------------------------------------------------------------ */

  spawnCtx(x: number, y: number): SpawnCtx {
    return {
      map: this.cur.id,
      zones: this.cur.zonesAt(x, y),
      minutes: this.clock.minutes,
      weather: this.weatherNow(),
      fullMoon: moonPhase(this.clock.day).full,
      dex: this.dex,
      has: (id) => this.inv.count(id) > 0,
      pylonHere: this.cur.countPlaced(O.PYLON) > 0,
      boost: this.reportCryptid(),
      waterBonus: this.look.outfit === 'frog_slicker',
    };
  }

  /** Called when the rifle fires: no cryptids on this map until tomorrow, and the deer scatter. */
  gunshot(): void {
    this.gunshots.set(this.cur.id, this.clock.day);
    this.wildlife.scatter(this);
    this.toast('The shot echoes off the ridges. Cryptids here will lie low until tomorrow.');
  }

  quietToday(): boolean { return this.gunshots.get(this.cur.id) === this.clock.day; }

  /** Time spent inside an encounter (never passes the player out mid-overlay). */
  spendMinutes(n: number): void {
    this.clock.minutes = Math.min(DAY_END - 1, this.clock.minutes + n);
  }

  startEncounter(def: CryptidDef, variant: Variant, slope: boolean, summoned: boolean, approach?: Approach): void {
    this.player.chain = false;
    this.openOverlay(new Encounter(this, { def, variant, slope, summoned, approach }));
  }

  /** After an encounter commits to the Dex: album prints and news for the townsfolk. */
  onLogged(def: CryptidDef, variant: Variant, beforeStars: number, firstLog: boolean, rareNew: boolean): void {
    const made = recordPrints(this, def, variant, beforeStars, rareNew);
    if (made.length) this.toast(`New ${made.join(' & ')} print in your Field Photo Album! (${goldCount(this)}/${HOLLER_CRYPTIDS.length} Gold)`);
    if (firstLog && def.id === 'mothman') markMilestone(this, 'mothman');
    if (firstLog && ['sasquatch', 'wendigo', 'thunderbird', 'awful'].includes(def.id)) markMilestone(this, `warden_${def.id}`);
    if (rareNew && variant !== 'normal') markMilestone(this, `rare_${def.id}:${variant}`);
    if (firstLog) gainXp(this, 'tracking', 25 + def.tier * 10);
    else gainXp(this, 'tracking', 6);
    if (firstLog && skillLevel(this, 'tracking') >= 3 && Math.random() < 0.4) { this.inv.add('film_roll', 1); this.toast('You find a spare roll of film in your jacket. (Tracking)'); }
    const explained = firstLog ? evidenceSolved(this, def) : null;
    if (explained) this.toast(explained);
    const solved = resolveHunches(this, def);
    if (solved) this.toast(solved);
  }

  /** Called by the encounter as it closes. */
  encounterEnded(): void {
    this.sightings.rest();
  }

  /** Which mythic (if any) a placed mount can summon right now. */
  summonAt(o: number): CryptidDef | null {
    const id = this.cur.id;
    const ph = this.clock.phase();
    const w = this.weatherNow();
    let c: CryptidDef | null = null;
    if (o === O.TOTEM && id === 'OLD_GROWTH_AND_SAWMILL' && ph === 'dusk' && this.cur.countPlaced(O.TOTEM) >= 3) c = CRYPTID_BY_ID.sasquatch;
    else if (o === O.CHIME && id === 'OLD_GROWTH_AND_SAWMILL' && ph === 'witching' && (w === 'FOG' || w === 'SNOW')) c = CRYPTID_BY_ID.wendigo;
    else if (o === O.ROD && id === 'RADIO_RIDGE_AND_CROSSROADS' && w === 'STORM') c = CRYPTID_BY_ID.thunderbird;
    else if (o === O.PYLON && (ph === 'night' || ph === 'witching') && w === 'CLEAR') {
      const ctx = this.spawnCtx(this.player.tx, this.player.ty);
      c = ['thunderbird', 'hopkinsville_goblin', 'mothman'].map((k) => CRYPTID_BY_ID[k]).find((k) => k.maps.includes(id) && eligible(k, { ...ctx, zones: k.zones ?? [] }, true)) ?? null;
    }
    if (c && this.summoned.has(`${id}:${c.id}`)) return null;
    return c;
  }

  /** A button: interact with what's in front, else use the selected item. */
  private useA(repeat: boolean): void {
    const p = this.player;
    const [tx, ty] = p.facing();
    if (!repeat && this.tryInteract(tx, ty)) return;
    const st = this.selected;
    // Underground: A with nothing to use it on (and nothing usable in hand), twice quickly, sounds the bar.
    if (!repeat && (!st || ITEMS[st.id].kind === 'tool') && !(st && ITEMS[st.id].tool === 'rod' && this.cur.id === 'MINE_L4') && mineEmptyA(this)) return;
    if (!repeat && st?.id === 'coal_lump') { throwCoal(this); return; }
    if (!st) { if (!repeat) this.notice(touchOn() ? 'Nothing in hand. Tap a hotbar slot to pick it.' : 'Nothing in hand. Pick a hotbar slot with 1-9 or tap it.'); return; }
    if (!repeat && wardenUse(this, st.id)) return;
    const def = ITEMS[st.id];
    if (def.kind === 'tool' && def.tool) {
      if (this.cur.def.indoor && !(def.tool === 'rod' && this.cur.id === 'MINE_L4')) { if (!repeat) this.notice(`Better not swing the ${def.name} indoors.`); return; }
      if (def.tool === 'rod' || def.tool === 'bow' || def.tool === 'rifle') { if (!repeat) this.useOutdoorTool(def.tool, tx, ty); return; }
      const atWater = this.cur.ground(tx, ty) === T.WATER || this.cur.obj(tx, ty) === O.RAIN_BARREL;
      // The Blue-Steel can fills at the creek without a swing.
      if (def.tool === 'can' && atWater && tier(this, 'can') >= 3 && this.cur.ground(tx, ty) === T.WATER) { if (!repeat) this.refill(tx * 16 + 8, ty * 16 + 10); return; }
      if (maxCharge(this, def.tool) >= 1 && !(def.tool === 'can' && atWater)) { if (!repeat) this.charge = { tool: def.tool, t: 0, level: 0 }; return; }
      this.startTool(def.tool, tx, ty);
      return;
    }
    if (repeat) return;
    if (def.kind === 'seed') { this.plant(tx, ty); return; }
    if (st.id === 'snare') { this.placeSnare(tx, ty); return; }
    if (st.id === 'tree_tap') { tapTree(this, tx, ty); return; }
    if (st.id === 'almanac_leaf') { readAlmanac(this); return; }
    if (farmUse(this, st.id, tx, ty)) return;
    if (GEODE_IDS.includes(st.id)) { selfCrack(this, st.id); return; }
    if (def.kind === 'placeable') { this.placeMount(st.id, tx, ty); return; }
    if (def.edible) { this.eat(); return; }
    if (st.id === 'static_radio' && crossroadsRitual(this, 'radio')) return;
    if (st.id === 'static_radio' && this.tryFinale()) return;
    if (resonanceUse(this, st.id)) return;
    if (def.kind === 'gear') { this.notice(`${def.name} is part of your Field Kit. Carry it into encounters.`); return; }
    this.notice(`${def.name}: ship it in the bin, or use it as cryptid bait.`);
  }

  private useOutdoorTool(tool: 'rod' | 'bow' | 'rifle', tx: number, ty: number): void {
    const p = this.player;
    if (tool === 'rod') {
      // Cast one or two tiles out.
      const [dx, dy] = DIR_VEC[p.dir];
      const spot = [[tx, ty], [tx + dx, ty + dy]].find(([x, y]) => waterAt(this.cur, x, y));
      if (!spot) {
        this.notice(this.cur.id.startsWith('GHOST_')
          ? 'The gorge river is too fast and high for a line. The old stories in the rhododendron are another kind of catch.'
          : this.cur.id.startsWith('TIDEWATER') ? 'Face open water to cast: off the pier, a sandbar or the skiff.' : 'Face a creek, the bog lake or the canal to cast.');
        return;
      }
      if (this.stamina < 2) { sfx.error(); this.notice("You're too exhausted to fish. Eat something or get some sleep."); return; }
      if (!this.rail.kit && !this.inv.slots.some((s) => !s)) { sfx.error(); this.notice('No room in your bag for a fish. Make space first.'); return; }
      this.stamina -= 2;
      this.openOverlay(new FishingGame(this, waterAt(this.cur, spot[0], spot[1])!, spot[0], spot[1]));
      return;
    }
    const w = WEAPONS[tool];
    if (this.inv.count(w.ammo) <= 0) { sfx.error(); this.notice(tool === 'rifle' ? 'No cartridges. The General Store sells them.' : 'No arrows. Craft them at the Porch Workbench or buy them in town.'); return; }
    const room = this.inv.slots.filter((s) => !s).length + (this.inv.canFit('raw_venison') && this.inv.count('raw_venison') ? 1 : 0) + (this.inv.canFit('deer_hide') && this.inv.count('deer_hide') ? 1 : 0);
    if (room < 2) { sfx.error(); this.notice('Make room in your bag first: a deer means venison and a hide to carry home.'); return; }
    const hit = this.wildlife.inSights(this, p.dir, w.range);
    if (!hit) { this.notice(`No deer in range. Face one within ${w.range} tiles.${tool === 'bow' ? ' Walk, don\'t run, to sneak close.' : ''}`); return; }
    // Now and then the deer is being followed by something much bigger.
    const shoot = () => this.openOverlay(new AimGame(this, hit.deer, w, tool, hit.dist));
    if (deerFollowed(this, shoot)) return;
    shoot();
  }

  /** Is this region's handcar stop repaired (Town's is the station: always)? */
  stopRepaired(id: MapId): boolean {
    return id === 'PINE_HOLLOW_TOWN' ? STOPS.has(id) : this.progress.flags.has(stopFlag(id));
  }

  /** Repaired and Artie is running the handcar: he waits here for you. */
  stopActive(id: MapId): boolean { return STOPS.has(id) && this.stopRepaired(id) && handcarUnlocked(this); }

  /** A repaired stop's line is cleared of trees and growth so you can walk it (trestles stay off-limits). */
  clearLine(m: MapRuntime): void {
    const stop = STOPS.get(m.id);
    if (!stop) return;
    for (const t of stop.route.keys()) {
      if (stop.trestle.has(t) || m.placed.has(t) || !LINE_CLEARABLE.has(m.objects[t])) continue;
      m.objects[t] = O.NONE;
      m.hp.delete(t);
    }
  }

  private useHandcarStop(): void {
    const id = this.cur.id;
    const name = MAP_NAMES[id];
    if (!this.stopRepaired(id)) {
      const need = REPAIRS[id];
      if (!need) return;
      const list = need.mats.map(([it, n]) => `${n} ${ITEMS[it].name} (have ${haveCount(this, it)})`).join(', ');
      const can = need.mats.every(([it, n]) => haveCount(this, it) >= n) && this.gold >= need.gold;
      sfx.blip();
      this.openOverlay(new Dialog([
        `HANDCAR STOP: ${name.toUpperCase()}. The spur rails are buckled and the platform boards have rotted through.`,
        `To repair it: ${list}, and ${need.gold}g for parts. (Materials in your Storage Crate count.)`,
      ], can ? [
        { label: 'Repair it', fn: () => {
          for (const [it, n] of need.mats) { const fromBag = Math.min(n, this.inv.count(it)); if (fromBag) this.inv.remove(it, fromBag); if (n - fromBag) this.storage.remove(it, n - fromBag); }
          this.gold -= need.gold;
          this.progress.flags.add(stopFlag(id));
          this.clearLine(this.cur);
          sfx.rockHit(); sfx.fanfare();
          this.toast(handcarUnlocked(this) ? `${name} stop repaired! Artie can pick you up here now.` : `${name} stop repaired! Now Artie just needs his handcar running.`);
        } },
        { label: 'Not now', fn: () => undefined },
      ] : undefined));
      return;
    }
    if (!handcarUnlocked(this)) {
      sfx.blip();
      this.openOverlay(new Dialog([id === 'PINE_HOLLOW_TOWN'
        ? "Artie's old handcar sits on the station siding under a tarp. He'd need a working telegraph to run the line safely."
        : 'The stop is ready, but the handcar is still parked at the station in town.',
        '(Fast travel: finish Artie\'s Telegraph Repair quest, or become friends with him.)']));
      return;
    }
    const shut = handcarClosed(this);
    if (shut) { sfx.blip(); this.openOverlay(new Dialog([shut])); return; }
    const offHours = this.clock.minutes < 6 * 60 || this.clock.minutes >= (funded(this, 'station') ? 24 : 21) * 60;
    if (offHours) {
      sfx.open();
      const crank = this.keepsake('handcar_crank');
      this.openOverlay(new Dialog([crank
        ? 'You fit Harlan\'s spare crank to the handcar and pump it yourself. The rails sing in the dark.'
        : 'You blow Artie\'s whistle. Three long notes down the line. Before long a lantern bobs out of the dark: "Somebody rang?" He\'s in his slippers.'], [
        { label: 'Pick a stop', fn: () => this.openOverlay(new WorldMap(this, id)) },
        { label: 'Not now', fn: () => undefined },
      ]));
      return;
    }
    sfx.open();
    this.openOverlay(new Dialog([id === 'PINE_HOLLOW_TOWN' ? 'Artie: "Hop on, Ranger! Where to?"' : 'Artie leans on the pump handle. "Figured you\'d turn up here. Where to?"'], [
      { label: 'Pick a stop', fn: () => this.openOverlay(new WorldMap(this, id)) },
      { label: 'Not now', fn: () => undefined },
    ]));
  }

  private placeSnare(tx: number, ty: number): void {
    const m = this.cur;
    if (!m.def.wild) { sfx.error(); this.notice('Set snares out in the wild, or in your cabin yard.'); return; }
    const g = m.ground(tx, ty);
    const ok = m.inBounds(tx, ty) && m.obj(tx, ty) === O.NONE && !m.forage.has(m.idx(tx, ty)) && !m.portalAt(tx, ty) && !m.blocked(tx, ty)
      && m.plotIndex(tx, ty) < 0 && (g === T.GRASS || g === T.FOREST || g === T.CLOVER || g === T.HEMLOCK);
    if (!ok) { sfx.error(); this.notice('Snares go on open grass or forest floor, off the trail.'); return; }
    const i = m.idx(tx, ty);
    m.placeObject(i, O.SNARE);
    m.snares.set(i, '');
    this.inv.removeAt(this.sel, 1);
    sfx.till();
    this.toast(`Snare set. Check it each morning. (${m.countPlaced(O.SNARE)} here)`);
    this.progress.flags.add('did_snare');
  }

  private checkSnare(i: number, cx: number, cy: number): void {
    const m = this.cur;
    const caught = m.snares.get(i) ?? '';
    if (caught) {
      if (!this.inv.canFit(caught)) { sfx.error(); this.notice('Your bag is full. Store things in the cabin crate, or get a bigger bag at the Outfitter.'); return; }
      m.snares.set(i, '');
      sfx.harvest();
      this.give(caught, 1, cx, cy);
      gainXp(this, 'fieldcraft', 3);
      this.toast(`Caught a ${ITEMS[caught].name.replace(/^Raw /, '')}! The snare is reset.`);
      return;
    }
    sfx.blip();
    this.openOverlay(new Dialog(['The snare is set, but empty. Small game moves at night: check it in the morning.'], [
      { label: 'Leave it set', fn: () => undefined },
      { label: 'Pick it up', fn: () => {
        if (!this.inv.canFit('snare')) { sfx.error(); this.toast(voice('bag')); return; }
        m.removeObject(i); m.snares.delete(i); this.inv.add('snare', 1); sfx.confirm();
      } },
    ]));
  }

  private placeMount(id: string, tx: number, ty: number): void {
    const m = this.cur;
    if (placeDeco(this, id, tx, ty)) return;
    if (id === 'display_pedestal') {
      const ok = m.id === 'CABIN_INTERIOR' && m.obj(tx, ty) === O.NONE && !m.blocked(tx, ty) && m.ground(tx, ty) !== T.DOORMAT && !m.portalAt(tx, ty);
      if (!ok) { sfx.error(); this.notice('Display pedestals go on open floor inside your cabin.'); return; }
      m.placeObject(m.idx(tx, ty), O.PEDESTAL);
      this.inv.removeAt(this.sel, 1);
      sfx.confirm();
      this.toast('Display pedestal placed. Face it and press A to show a specimen.');
      return;
    }
    if (id === 'hemlock_prop') { placeHemlock(this, tx, ty); return; }
    if (id === 'pitch_torch') { placeTorch(this, tx, ty); return; }
    if (id === 'barn_star') {
      const ok = m.id === 'CABIN_YARD' && m.obj(tx, ty) === O.NONE && !m.blocked(tx, ty) && !m.portalAt(tx, ty) && m.plotIndex(tx, ty) < 0 && m.ground(tx, ty) !== T.PATH;
      if (!ok) { sfx.error(); this.notice('Hang the barn star on open ground in your cabin yard (off the path and the garden).'); return; }
      if (m.countPlaced(O.BARN_STAR) >= 1) { sfx.error(); this.notice('One barn star is plenty. The Snallygaster can count.'); return; }
      m.placeObject(m.idx(tx, ty), O.BARN_STAR);
      this.inv.removeAt(this.sel, 1);
      sfx.till();
      this.toast('Barn star raised. Omi Liesl would approve.');
      return;
    }
    const o = MOUNT_OBJECT[id];
    if (!m.def.wild || m.id === 'CABIN_YARD') { sfx.error(); this.notice('Lure mounts only work out in the wilderness regions.'); return; }
    const g = m.ground(tx, ty);
    const ok = m.inBounds(tx, ty) && m.obj(tx, ty) === O.NONE && !m.forage.has(m.idx(tx, ty)) && !m.portalAt(tx, ty)
      && !m.blocked(tx, ty) && g !== T.PATH && g !== T.BOARDWALK && g !== T.BRIDGE;
    if (!ok) { sfx.error(); this.notice('Place mounts on open ground beside the trail (not on the path).'); return; }
    m.placeObject(m.idx(tx, ty), o);
    this.inv.removeAt(this.sel, 1);
    sfx.till();
    this.particles.clods(tx * 16 + 8, ty * 16 + 12, [8, 9, 7]);
    const name = ITEMS[id].name;
    if (o === O.TOTEM) this.toast(`${name} placed. Totems here: ${m.countPlaced(O.TOTEM)}/3${m.id === 'OLD_GROWTH_AND_SAWMILL' ? '' : ' (they matter in the Old Growth)'}`);
    else this.toast(`${name} placed.`);
  }

  private startTool(tool: ToolKind, tx: number, ty: number, level = 0): void {
    const base = tool === 'can' || this.progress.buffs.haul === this.clock.day || ((tool === 'hoe' || tool === 'machete') && skillLevel(this, 'homestead') >= 8) ? 1 : 2;
    // Cold, wet work: an extra point in the rain outdoors, unless you're dressed for it.
    const wx = this.weatherNow();
    const soaked = !this.cur.def.indoor && tool !== 'can' && (wx === 'RAIN' || wx === 'STORM') && this.look.outfit !== 'oilskins' && this.look.outfit !== 'frog_slicker';
    const cost = base * (1 + level) + (soaked ? 1 : 0);
    if (this.stamina < cost) { sfx.error(); this.notice("You're too exhausted to work. Eat something or get some sleep."); return; }
    this.stamina -= cost;
    if (!this.lowStaminaWarned && this.stamina < 20) { this.lowStaminaWarned = true; this.toast(voice('tired')); }
    this.player.action = { tool, t: 0, applied: false, tx, ty, level };
    sfx.swing();
  }

  /** Hold-to-charge (upgraded hoe and watering can): how far it has charged, if charging. */
  charge: { tool: ToolKind; t: number; level: number } | null = null;

  /** Tiles a charged swing would cover right now (for the highlight). */
  chargeTiles(): Array<[number, number]> {
    if (!this.charge) return [];
    return areaTiles(this.player.tx, this.player.ty, this.player.dir, this.charge.level);
  }

  /** One tile of tilling. Quiet: no messages (charged swings). Returns true if the tile was worked. */
  private tillAt(tx: number, ty: number, quiet: boolean): boolean {
    const m = this.cur;
    if (!m.inBounds(tx, ty)) return false;
    const o = m.obj(tx, ty), pi = m.plotIndex(tx, ty);
    const cx = tx * 16 + 8, cy = ty * 16 + 10;
    // Garden anywhere: open ground in the yard becomes a new bed.
    const bed = pi >= 0 ? pi : o === O.NONE ? digBed(this, m, tx, ty) : -1;
    if (bed >= 0 && o === O.NONE) {
      const plot = m.plots[bed];
      if (!plot.tilled) {
        plot.tilled = true;
        this.stats.tilled++;
        gainXp(this, 'homestead', 1);
        this.particles.clods(cx, cy, plot.bog ? [3, 2, 1] : undefined);
        plot.idle = 0;
      } else this.particles.clods(cx, cy);
      return true;
    }
    if (quiet) return false;
    this.particles.clods(cx, cy, [4, 3, 9]);
    const props = objProps(o);
    if (props.tool && props.tool !== 'hoe') this.notice(`That's ${TOOL_NAME[props.tool]} work: ${props.name.toLowerCase()}.`);
    else if (o === O.NONE && m.ground(tx, ty) !== T.SOIL) this.notice(m.id === 'CABIN_YARD' ? 'You can\'t dig a bed here: keep to open ground, off the paths, the porch and the barn paddock.' : 'Dig your garden beds at home, in the Cabin Yard.');
    return false;
  }

  /** One tile of watering (the can's water is spent by the caller). */
  private waterAt(tx: number, ty: number): boolean {
    const m = this.cur, pi = m.plotIndex(tx, ty);
    if (pi < 0 || !m.plots[pi].tilled || m.obj(tx, ty) !== O.NONE) return false;
    if (!m.plots[pi].watered && m.plots[pi].crop) gainXp(this, 'homestead', 1);
    m.plots[pi].watered = true;
    this.particles.droplets(tx * 16 + 8, ty * 16 + 10);
    return true;
  }

  private applyTool(tool: ToolKind, tx: number, ty: number, level = 0): void {
    const m = this.cur;
    const cx = tx * 16 + 8, cy = ty * 16 + 10;
    if (!m.inBounds(tx, ty)) return;
    const i = m.idx(tx, ty);
    const o = m.obj(tx, ty);
    if ((tool === 'hoe' || tool === 'axe') && secretTool(this, tool, tx, ty)) return;
    const props = objProps(o);

    if (tool === 'can') {
      if (m.ground(tx, ty) === T.WATER || o === O.RAIN_BARREL) { this.refill(cx, cy, o === O.RAIN_BARREL); return; }
      if (this.water <= 0) { sfx.error(); this.notice('The watering can is empty. Refill at the creek or the Rain Barrel.'); return; }
      sfx.water();
      if (level > 0) {
        let n = 0;
        for (const [x, y] of areaTiles(this.player.tx, this.player.ty, this.player.dir, level)) { if (n >= this.water) break; if (this.waterAt(x, y)) n++; }
        this.water -= Math.max(1, n);
        return;
      }
      this.water--;
      this.particles.droplets(cx, cy);
      this.waterAt(tx, ty);
      return;
    }

    if (tool === 'hoe') {
      if (level > 0) { if (chargedHoe(this, areaTiles(this.player.tx, this.player.ty, this.player.dir, level), (x, y) => this.tillAt(x, y, true))) sfx.till(); return; }
      sfx.till();
      this.tillAt(tx, ty, false);
      return;
    }

    // Felling a tree in your own yard.
    if (tool === 'axe' && choppableTree(this, m, tx, ty)) { this.hitObject(i, tx, ty, o, tool, treeHp); return; }

    if (props.tool === tool && props.hp) {
      const short = tierShort(this, tool, o);
      if (short || m.def.sealed?.has(i) || ((o === O.BOULDER || o === O.OUTCROP) && isMineMap(m.id))) {
        m.shake.set(i, this.time + 0.2);
        if (tool === 'pick') { sfx.rockHit(); this.particles.chips(cx, cy); } else { sfx.chop(); this.particles.wood(cx, cy); }
        this.notice(short ? `It barely marks the ${props.name.toLowerCase()}. Caleb could rework your tool into a ${short}.` : m.def.sealed?.has(i) ? 'This one has stood here longer than the town. Leave it be.' : 'That rock is holding the roof up. Leave it be.');
        return;
      }
      this.hitObject(i, tx, ty, o, tool);
    } else if (tool !== 'machete') {
      if (tool === 'pick') { sfx.rockHit(); this.particles.chips(cx, cy); } else { sfx.chop(); this.particles.wood(cx, cy); }
      if (props.tool && props.tool !== tool) this.notice(`That's ${TOOL_NAME[props.tool]} work: ${props.name.toLowerCase()}.`);
      else if (YARD_TREE.has(o) && tool === 'axe') this.notice(m.id === 'CABIN_YARD' ? 'There\'s a tap in that tree. Take the tap out first.' : 'These woods aren\'t yours to cut. Fell trees in your own yard.');
      return;
    }

    if (tool === 'machete') {
      // The scythe: the facing tile, plus its wider arc at higher tiers.
      const tiles: Array<[number, number]> = [[tx, ty], ...scytheReach(this, this.player.tx, this.player.ty, this.player.dir)];
      let cut = 0;
      for (const [x, y] of tiles) {
        if (!m.inBounds(x, y)) continue;
        const oo = m.obj(x, y), pp = objProps(oo);
        if (pp.tool === 'machete' && pp.hp) { this.hitObject(m.idx(x, y), x, y, oo, tool); cut++; }
      }
      const swept = scytheHarvest(this, tiles, (x, y) => this.harvest(x, y), (x, y) => farmInteract(this, x, y));
      if (!cut && !swept) {
        sfx.chop();
        this.particles.leaves(cx, cy);
        if (props.tool && props.tool !== 'machete') { if (props.tool === 'pick') sfx.rockHit(); this.notice(`That's ${TOOL_NAME[props.tool]} work: ${props.name.toLowerCase()}.`); }
      }
    }
  }

  private hitObject(i: number, tx: number, ty: number, o: number, tool: ToolKind = 'machete', treeHpOverride = 0): void {
    const m = this.cur;
    const props = objProps(o);
    const cx = tx * 16 + 8, cy = ty * 16 + 10;
    const dmg = swingDamage(this, tool);
    const hp = (m.hp.get(i) ?? (treeHpOverride || props.hp || 1)) - dmg;
    m.shake.set(i, this.time + 0.25);
    const rocky = tool === 'pick';
    const woody = tool === 'axe';
    if (rocky) { sfx.rockHit(); this.particles.chips(cx, cy); }
    else if (woody) { sfx.chop(); this.particles.wood(cx, cy); }
    else { sfx.chop(); this.particles.leaves(cx, cy, o === O.BRIAR ? [9, 10, 3] : undefined); }
    if (hp > 0) { m.hp.set(i, hp); return; }

    if (treeHpOverride) { m.hp.delete(i); sfx.fell(); fellTree(this, m, tx, ty); return; }
    m.removeObject(i);
    this.stats.cleared++;
    if (o === O.TALLGRASS) hayFor(this, tx, ty);
    if (tool === 'pick') pickBonus(this, tx, ty);
    // Rocks out in the Glades are rusty with bog iron.
    if (o === O.ROCK && m.id === 'CRANBERRY_BOG_AND_SPRINGS' && Math.random() < 0.35) this.give('bog_iron', 1, cx, cy);
    if (rocky || woody) sfx.crumble(); else sfx.rustle();
    this.particles.leaves(cx, cy, rocky ? [13, 6, 12] : woody ? [8, 9, 7] : undefined);
    gainXp(this, 'fieldcraft', props.minTier ? 6 : 1);
    if (props.minTier) this.toast(o === O.DEADFALL ? 'The deadfall splits and rolls aside. The old shortcut is open for good.' : o === O.BOULDER ? 'The boulder cracks apart. The way through is open for good.' : 'The outcrop gives way in a shower of slate.');
    const salvage = (prof(this, 'salvager') ? 0.3 : 0) + (skillLevel(this, 'fieldcraft') >= 9 ? 0.1 : 0);
    for (const d of props.drops ?? []) {
      if (Math.random() < d.chance) this.give(d.item, randInt(Math.random, d.min, d.max) + (SCRAP.has(d.item) && Math.random() < salvage ? 1 : 0), cx, cy);
    }
    const pi = m.plotIndex(tx, ty);
    if (pi >= 0 && pi < m.def.plots.length) {
      sfx.confirm();
      this.toast(`Garden plot cleared! (${m.plotsCleared()}/${m.def.plots.length})`);
    }
  }

  /** Add to inventory with a pop particle; overflow is reported. */
  give(id: string, n: number, cx: number, cy: number, q: 0 | 1 | 2 = 0): void {
    if (n <= 0) return;
    const left = this.inv.add(id, n, q);
    const icon = ICON[id];
    if (icon) this.particles.pop(cx, cy, icon);
    if (left > 0) this.toast(`Bag full! ${left} ${ITEMS[id].name} left behind.`);
  }

  private refill(cx: number, cy: number, barrel = false): void {
    this.water = this.maxWater;
    sfx.refill();
    this.particles.splash(cx, cy);
    if (barrel) {
      // The barrel holds what the sky gives it. Dry, there's still a little in the bottom, but you'll hear it.
      const lv = this.progress.days.barrel ?? 2;
      if (lv <= 0) { sfx.bump(); this.toast('The rain barrel is nearly dry. You scrape up the last of it. The creek is never dry.'); return; }
      this.progress.days.barrel = lv - 1;
      sfx.plop();
    }
    this.toast(voice('refill'));
  }

  private plant(tx: number, ty: number): void {
    const m = this.cur;
    const st = this.selected;
    if (!st) return;
    const def = ITEMS[st.id];
    const crop = def.crop ? CROP_BY_ID[def.crop] : undefined;
    if (!crop) return;
    const pi = m.plotIndex(tx, ty);
    if (pi < 0) { this.notice('Seeds need a tilled bed. Hoe any open ground in the Cabin Yard first.'); return; }
    if (m.obj(tx, ty) !== O.NONE) { this.notice('Clear this plot first.'); return; }
    const plot = m.plots[pi];
    if (!plot.tilled) { this.notice('Till the soil with the Hoe before planting.'); return; }
    if (plot.crop) { this.notice('Something is already growing here.'); return; }
    if (crop.bogOnly && !plot.bog) { sfx.error(); this.notice(`${crop.name} only takes root in damp bog soil: dig a bed right beside the creek or pond (or use the old garden's dark east column).`); return; }
    plot.crop = crop.id;
    plot.days = 0;
    plot.idle = 0;
    if (!inSeason(this, crop.id)) this.toast(`${crop.name} is out of season: it will grow at half speed until its season comes round.`);
    this.inv.removeAt(this.sel, 1);
    sfx.plant();
    this.particles.clods(tx * 16 + 8, ty * 16 + 12, plot.bog ? [3, 2] : [9, 10]);
  }

  private eat(): void {
    const st = this.selected;
    if (!st) return;
    const def = ITEMS[st.id];
    if (!def.edible) return;
    if (this.stamina >= this.maxStamina && !def.buff) { this.notice(voice('full')); return; }
    const eq = st.q ?? 0;
    const gain = Math.round(def.edible * QMULT[eq]);
    this.stamina = Math.min(this.maxStamina, this.stamina + gain);
    this.inv.removeAt(this.sel, 1);
    sfx.eat();
    this.progress.flags.add('did_eat');
    if (def.buff) this.progress.buffs[def.buff] = this.clock.day;
    const wasShaken = shaken(this);
    if (def.kind === 'food') steady(this);
    const buffTxt = def.buff === 'stealth' ? ' STEALTH buff today!' : def.buff === 'calm' ? ' STEADY NERVES buff today!' : def.buff === 'haul' ? ' LONG HAUL buff today!' : def.buff === 'lucky' ? ' LUCKY buff today!' : '';
    this.toast(st.id === 'ghost_pepper' ? 'HOT! HOT! +2 energy... and tears.' : `Ate ${eq ? `${QNAME[eq]} ` : ''}${def.name}. +${gain} energy.${buffTxt}${wasShaken && def.kind === 'food' ? ' Your hands stop shaking.' : ''}`);
    if (this.stamina >= 20) this.lowStaminaWarned = false;
  }

  /* ------------------------------------------------------------ */
  /* Interaction                                                   */
  /* ------------------------------------------------------------ */

  private interactKind(tx: number, ty: number): Interact | 'forage' | 'harvest' | 'structure' | null {
    const m = this.cur;
    if (!m.inBounds(tx, ty)) return null;
    const i = m.idx(tx, ty);
    if (m.forage.has(i)) return 'forage';
    const pi = m.plotIndex(tx, ty);
    if (pi >= 0) {
      const plot = m.plots[pi];
      const crop = plot.crop ? CROP_BY_ID[plot.crop] : null;
      if (crop && plot.days >= crop.days) return 'harvest';
    }
    const anchor = m.anchorIdx(i);
    const o = m.objects[anchor];
    if (o === O.BLOCK) { const s = m.structureAt(tx, ty); return s && !s.open ? 'structure' : null; }
    const k = objProps(o).interact;
    if (k) return k;
    return null;
  }

  /** NPC standing on (or just behind a counter at) the facing tile. */
  private npcFacing(tx: number, ty: number): NpcRT | null {
    const direct = this.townsfolk.at(this.cur.id, tx, ty);
    if (direct) return direct;
    const o = this.cur.objects[this.cur.anchorIdx(this.cur.idx(tx, ty))];
    if (o === O.COUNTER || o === O.REGISTER) {
      const [dx, dy] = DIR_VEC[this.player.dir];
      for (let k = 1; k <= 3; k++) {
        const n = this.townsfolk.at(this.cur.id, tx + dx * k, ty + dy * k)
          ?? this.townsfolk.at(this.cur.id, tx + dx * k + 1, ty + dy * k) ?? this.townsfolk.at(this.cur.id, tx + dx * k - 1, ty + dy * k);
        if (n) return n;
      }
    }
    return null;
  }

  private trackAt(tx: number, ty: number): { quest: string; index: number; kind: string; hint: string; total: number } | null {
    for (const { spec, tracks } of this.progress.tracksOn(this.cur.id)) {
      const index = tracks.findIndex((t) => t.x === tx && t.y === ty);
      if (index < 0) continue;
      if ((tracks[index].kind === 'page' || tracks[index].kind === 'book') && this.progress.quests[spec.quest].found.includes(index)) continue;
      return { quest: spec.quest, index, kind: tracks[index].kind, hint: tracks[index].hint, total: tracks.length };
    }
    return null;
  }

  /** Torn Vance journal pages lying in the wilds, resolved to walkable tiles. */
  journalPagesOn(map: MapId): Array<{ id: number; x: number; y: number }> {
    if (!this.pageSpots) {
      this.pageSpots = new Map();
      for (const pg of JOURNAL_PAGES) {
        if (!pg.map || pg.x === undefined || pg.y === undefined) continue;
        const m = this.getMap(pg.map);
        let spot: [number, number] = [pg.x, pg.y];
        search: for (let r = 0; r < 10; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const x = pg.x + dx, y = pg.y + dy;
          if (!m.blocked(x, y, true) && !m.portalAt(x, y) && m.obj(x, y) === O.NONE) { spot = [x, y]; break search; }
        }
        const list = this.pageSpots.get(pg.map) ?? [];
        list.push({ id: pg.id, x: spot[0], y: spot[1] });
        this.pageSpots.set(pg.map, list);
      }
    }
    // The last three pages (the warden cabin, the man in green, the last entry) turn up once Act III begins,
    // so the ending isn't lying in the town square on day one.
    return (this.pageSpots.get(map) ?? []).filter((p) => !this.progress.pages.has(p.id) && (p.id < 7 || this.progress.act >= 3));
  }

  /** A rebuilt room's player-placed things go back to the Storage Crate. */
  private refundRoom(ms: MapSave): void {
    const back: Record<number, string> = { [O.PEDESTAL]: 'display_pedestal', [O.HEMLOCK_PROP]: 'hemlock_prop', [O.BARN_STAR]: 'barn_star', [O.TORCH]: 'pitch_torch' };
    for (const [k, v] of Object.entries(MOUNT_OBJECT)) back[v] = k;
    for (const [, o] of ms.placed ?? []) { const it = back[o] ?? decoItemFor(o); if (it && ITEMS[it]) this.storage.add(it, 1); }
  }

  /** In someone's home, everything has a story. */
  private homeNote(tx: number, ty: number): string | null {
    const m = this.cur;
    if (!m.def.home || !m.inBounds(tx, ty)) return null;
    return m.def.signs.get(m.anchorIdx(m.idx(tx, ty))) ?? null;
  }

  private tryInteract(tx: number, ty: number): boolean {
    const pile = dropInReach(this, tx, ty);
    if (pile) { pickUp(this, pile); return true; }
    const page = this.journalPagesOn(this.cur.id).find((p) => p.x === tx && p.y === ty);
    if (page) {
      this.progress.pages.add(page.id);
      sfx.harvest();
      this.particles.pop(tx * 16 + 8, ty * 16 + 8, MISC.page);
      const pg = JOURNAL_PAGES[page.id];
      this.openOverlay(new Dialog([`You found a torn page from Ranger Vance's journal: "${pg.title}".`, pg.text, `(${[...this.progress.pages].filter((x) => x > 0).length}/${JOURNAL_PAGES.length - 1} pages. Read them all at the cabin table.)`]));
      return true;
    }
    const npc = this.npcFacing(tx, ty);
    if (npc) { talkTo(this, npc); return true; }
    if (travelerAt(this, tx, ty)) { travelerTalk(this); return true; }
    if (mineInteract(this, tx, ty)) return true;
    if (climbInteract(this, tx, ty)) return true;
    if (altarInteract(this, tx, ty)) return true;
    if (secretInteract(this, tx, ty)) return true;
    if (farmInteract(this, tx, ty)) return true;
    if (tapInteract(this, tx, ty)) return true;
    if (this.cur.id === 'CABIN_INTERIOR' && this.cur.obj(tx, ty - 1) === O.STAR_PLAQUE && this.cur.ground(tx, ty) === T.WALL_BASE) { plaqueRead(this); return true; }
    if (decoInteract(this, tx, ty)) return true;
    if (visitorAt(this, tx, ty)) return true;
    if (this.progress.pet && this.companion.at(this, tx, ty)) { petPet(this); return true; }
    if (eventStallAt(this, tx, ty)) return true;
    const track = this.trackAt(tx, ty);
    if (track) { this.inspectTrack(track); return true; }
    const sign = this.sightings.ahead(this);
    if (sign) { this.sightings.engage(this, sign, 'quiet'); return true; }
    const homeNote = this.homeNote(tx, ty);
    if (homeNote) { sfx.blip(); this.openOverlay(new Dialog([homeNote])); return true; }
    if (this.cur.id === 'PINE_HOLLOW_TOWN' && this.isFestival() && tx === FESTIVAL_SPOTS.bonfire[0] && ty === FESTIVAL_SPOTS.bonfire[1]) { this.bonfireRoll(); return true; }
    if (this.stallAt(tx, ty)) { sfx.blip(); this.openOverlay(new Dialog([this.stallNote(tx, ty)])); return true; }
    if (parcelInteract(this, tx, ty)) return true;
    const kind = this.interactKind(tx, ty);
    if (kind && railInteract(this, tx, ty, kind)) return true;
    if (!kind) return crossroadsRitual(this, 'coin');
    const m = this.cur;
    const i = m.idx(tx, ty);
    const cx = tx * 16 + 8, cy = ty * 16 + 10;
    switch (kind) {
      case 'forage': {
        const id = m.forage.get(i)!;
        // Up the mountain, regional finds go in the Specimen Satchel (never the bag).
        if (REGIONAL_ITEM_IDS.has(id) && satchelTake(this, id, 1)) {
          m.forage.delete(i);
          this.stats.foraged++;
          sfx.harvest();
          const icon = ICON[id];
          if (icon) this.particles.pop(cx, cy, icon);
          gainXp(this, 'fieldcraft', 3);
          const satName = this.rail.trip?.stop === 'ghost' ? 'Depot Canvas Satchel' : this.rail.trip?.stop === 'tidewater' ? 'Bushel Basket' : 'Specimen Satchel';
          this.toast(`Found ${ITEMS[id].name}! (In your ${satName}.)`);
          return true;
        }
        const fq = rollQuality(this, 'forage');
        if (!this.inv.canFit(id, fq)) { this.notice('Your bag is full. Store things in the cabin crate, or get a bigger bag at the Outfitter.'); sfx.error(); return true; }
        m.forage.delete(i);
        this.stats.foraged++;
        sfx.harvest();
        const two = (prof(this, 'forager') && Math.random() < 0.25) || (wishToday(this, 'forage') && Math.random() < 0.2) || (id === 'wild_onion' && this.keepsake('golden_trowel'));
        this.give(id, two ? 2 : 1, cx, cy, fq);
        gainXp(this, 'fieldcraft', 3);
        if (skillLevel(this, 'fieldcraft') >= 2) this.stamina = Math.min(this.maxStamina, this.stamina + 1);
        this.toast(`Found ${two ? '2 ' : ''}${fq ? `${QNAME[fq]} ` : ''}${ITEMS[id].name}!${two ? ' (Woods-Wise)' : ''}`);
        return true;
      }
      case 'harvest':
        this.harvest(tx, ty);
        return true;
      case 'structure': {
        const s = m.structureAt(tx, ty);
        if (s && !s.open && s.lockedMsg) {
          sfx.bump();
          const roofed = s.kind === 'church' && funded(this, 'chapel');
          this.openOverlay(new Dialog([roofed ? CHAPEL_DOOR_ROOF : s.lockedMsg]));
        }
        return !!s && !s.open;
      }
      case 'bed':
        sfx.blip();
        this.openOverlay(new Dialog(['Climb into bed and end the day? (Crops grow, shipments pay out, and your journal is saved.)'], [
          { label: 'Sleep', fn: () => this.sleep(false) },
          { label: 'Not yet', fn: () => undefined },
        ]));
        return true;
      case 'desk': {
        const ok = this.saveGame();
        if (ok) { sfx.confirm(); this.toast(voice('saved')); }
        else { sfx.error(); this.toast('Could not save (storage blocked).'); }
        this.openOverlay(new JournalMenu());
        return true;
      }
      case 'dresser':
        sfx.open();
        this.openOverlay(new Dialog(['The old wardrobe. A speckled mirror is screwed to the inside of the door.'], [
          { label: 'Change clothes', fn: () => this.openOverlay(new DresserMenu(this)) },
          { label: 'Look in the mirror', fn: () => this.openOverlay(new CharacterCreator(this, 'mirror', () => undefined)) },
          { label: 'Leave', fn: () => undefined },
        ]));
        return true;
      case 'workbench':
        sfx.open();
        this.openOverlay(new Dialog(['The Porch Workbench. Your tools hang on nails, and the Town Restoration Ledger is tacked up over the vise.'], [
          { label: 'Craft', fn: () => this.openOverlay(new CraftMenu()) },
          { label: 'Order Seeds', fn: () => this.openOverlay(new SeedCatalogMenu()) },
          { label: 'Restoration Ledger', fn: () => openLedger(this, 'bench') },
          { label: 'Leave', fn: () => undefined },
        ]));
        return true;
      case 'ledger':
        openLedger(this, 'museum');
        return true;
      case 'mine':
      case 'deco':
        return false;
      case 'farm':
        return farmInteract(this, tx, ty);
      case 'pethouse':
        petHouseInteract(this);
        return true;
      case 'spill': takeSpill(this, tx, ty); return true;
      case 'pew': pewSit(this); return true;
      case 'bellrope': ringRope(this); return true;
      case 'hymnboard': hymnBoard(this); return true;
      case 'plaque': chapelPlaque(this); return true;
      case 'memorial': memorialStone(this); return true;
      case 'lectern': lecternLook(this); return true;
      case 'dig': digSpot(this, tx, ty); return true;
      case 'artcase': caseInteract(this, tx, ty, 'artifact'); return true;
      case 'mineralcase': caseInteract(this, tx, ty, 'mineral'); return true;
      case 'machine': return true;
      case 'rack': rackInteract(this, tx, ty); return true;
      case 'fresnel': return false;
      case 'darkroom': darkroomInteract(this); return true;
      case 'pantry': sfx.open(); this.openOverlay(new StorageMenu('pantry')); return true;
      case 'keepsakes': keepsakeShelf(this); return true;
      case 'barnstar':
        sfx.blip();
        this.openOverlay(new Dialog(['Your painted barn star: eight points, red and gold, in a ring of tulips. The Snallygaster gives a yard with a star a wide berth, Omi says. (Snallygaster encounters start calmer while it stands.)'], [
          { label: 'Leave it up', fn: () => undefined },
          { label: 'Take it down', fn: () => {
            if (!this.inv.canFit('barn_star')) { sfx.error(); this.toast(voice('bag')); return; }
            this.cur.removeObject(this.cur.idx(tx, ty)); this.inv.add('barn_star', 1); sfx.confirm();
          } },
        ]));
        return true;
      case 'gazebo':
        gazeboRest(this);
        return true;
      case 'shoot':
        wildShot(this, tx, ty);
        return true;
      case 'ship':
        sfx.open();
        this.openOverlay(new SellMenu('bin'));
        return true;
      case 'barrel':
        this.refill(cx, cy, true);
        return true;
      case 'sign':
        sfx.blip();
        this.openOverlay(new Dialog([m.def.signs.get(m.anchorIdx(i)) ?? 'The sign is too weathered to read.']));
        return true;
      case 'radio':
        this.porchRadio();
        return true;
      case 'cat': {
        sfx.blip();
        const lines = ['The cat cracks one eye, decides you\'re all right, and purrs.', 'A scrap of a tabby. Somebody in town has been feeding it -- probably everybody.', 'The cat stretches, shows you its belly, and dares you to try.'];
        this.openOverlay(new Dialog([lines[(this.clock.day + tx + ty) % lines.length]]));
        return true;
      }
      case 'dog': {
        sfx.blip();
        this.openOverlay(new Dialog(['The old hound thumps his tail twice without opening his eyes. That\'s about as excited as he gets these days.']));
        return true;
      }
      case 'gumball': {
        if (this.gold < 1) { sfx.error(); this.openOverlay(new Dialog(['It takes a penny. You don\'t have one.'])); return true; }
        this.gold -= 1;
        sfx.coin();
        const c = ['cranberry red', 'buckwheat brown', 'Golden Delicious yellow', 'Mothman black', 'ramp green'][(this.clock.day + this.clock.minutes) % 5];
        this.openOverlay(new Dialog([`Crank, rattle, clunk. A ${c} gumball. It tastes faintly of the 1970s. (-1g)`]));
        return true;
      }
      case 'rocker': {
        sfx.blip();
        const h = Math.floor(this.clock.minutes / 60) % 24;
        const view = h < 6 || h >= 21 ? 'The holler is dark. Somewhere past the creek, something whistles back.' : h >= 18 ? 'The ridges go blue, then violet. Lightning bugs come up out of the grass.' : 'Wind in the pines. A crow argues with nobody in particular.';
        this.openOverlay(new Dialog(['You sit a spell and rock on the porch. The old chair creaks just right.', view]));
        return true;
      }
      case 'mailbox':
        this.readMail();
        return true;
      case 'fireplace':
        sfx.blip();
        this.openOverlay(new Dialog(['The fire pops and crackles. Pine smoke and warmth fill the cabin.']));
        return true;
      case 'pedestal':
        sfx.open();
        this.openOverlay(new PedestalMenu(`${m.id}:${m.anchorIdx(i)}`));
        return true;
      case 'bookshelf':
        sfx.blip();
        this.openOverlay(new Dialog([
          '"Field Guide to the Allegheny Barrens, 3rd Ed." A page is dog-eared: "Lures matter. A Jackalope will cross a whole meadow for Wild Clover."',
          'Scrawled in the margin: "Tall grass rustles when you walk through it. Some nights, something rustles back."',
        ]));
        return true;
      case 'stove':
        this.particles.sparks(cx, cy - 6); sfx.crackle();
        if (m.id === 'CABIN_INTERIOR' || m.id === 'CABIN_KITCHEN') { sfx.open(); this.openOverlay(new CraftMenu('stove', m.id === 'CABIN_KITCHEN')); return true; }
        sfx.blip();
        this.openOverlay(new Dialog(['A cast-iron stove, still warm. A kettle hums quietly.']));
        return true;
      case 'snare':
        this.checkSnare(i, cx, cy);
        return true;
      case 'handcar':
        this.useHandcarStop();
        return true;
      case 'crate':
        if (m.id === 'CABIN_INTERIOR') { sfx.open(); this.openOverlay(new StorageMenu()); return true; }
        sfx.blip();
        this.openOverlay(new Dialog(['A crate of old ranger gear: frayed rope, a couple of dead flares, and an empty film box. Taped inside the lid, in the last ranger\'s hand: "FILM: Caleb\'s counter, 6 for 40. Amara develops it free, over the diner."']));
        return true;
      case 'lamp':
        sfx.blip();
        this.openOverlay(new Dialog(['A kerosene lamp post. It lights itself at dusk, somehow.']));
        return true;
      case 'table':
        if (m.id === 'CABIN_INTERIOR') {
          sfx.open();
          if (!this.progress.flags.has('journal')) { this.progress.flags.add('journal'); this.toast("Ranger Vance's Field Journal added to your story."); }
          this.openOverlay(new VanceJournal());
          return true;
        }
        sfx.blip();
        this.openOverlay(new Dialog(['A worn table. Someone carved "J.D. WAS HERE" with a claw-sized gouge.']));
        return true;
      case 'woodpile':
        sfx.blip();
        this.openOverlay(new Dialog(['Split pine, neatly stacked. Smells like resin.']));
        return true;
      case 'plant':
        sfx.blip();
        this.openOverlay(new Dialog(['A leafy fern in a clay pot. It seems happy.']));
        return true;
      case 'apple': {
        const ai = m.anchorIdx(i);
        m.shake.set(ai, this.time + 0.5);
        sfx.shake();
        this.particles.leaves(cx, cy - 10);
        if (m.shaken.has(ai)) { this.notice('No more ripe apples on this tree today.'); return true; }
        if (!this.inv.canFit('wild_apple')) { this.notice('Your bag is full. Store things in the cabin crate, or get a bigger bag at the Outfitter.'); sfx.error(); return true; }
        m.shaken.add(ai);
        const aq = rollQuality(this, 'orchard');
        this.give('wild_apple', 1 + (Math.random() < 0.4 ? 1 : 0), cx, cy - 4, aq);
        gainXp(this, 'fieldcraft', 1);
        this.toast(`A ${aq ? `${QNAME[aq]} ` : ''}Golden Delicious drops!`);
        return true;
      }
      case 'hollow': {
        if (rLetter(this, i)) return true;
        sfx.blip();
        const day = this.clock.day;
        const lucky = (i * 31 + day * 17) % 5 === 0 || (skillLevel(this, 'fieldcraft') >= 6 && (i * 13 + day * 7) % 4 === 0);
        const pick = ['wild_honeycomb', 'foraged_egg', 'charred_wood', 'scrap_copper'][(i + day) % 4];
        if (lucky && !m.shaken.has(i) && !this.inv.canFit(pick)) { this.notice('Your bag is full. Store things in the cabin crate, or get a bigger bag at the Outfitter.'); sfx.error(); return true; }
        if (lucky && !m.shaken.has(i)) {
          m.shaken.add(i);
          this.give(pick, 1, cx, cy);
          gainXp(this, 'fieldcraft', 2);
          this.toast(`Something was tucked inside: ${ITEMS[pick].name}!`);
        } else this.openOverlay(new Dialog(['You peer into the hollow log. Musty darkness... and a few long, coarse hairs.']));
        return true;
      }
      case 'sawblade':
        sfx.blip();
        this.openOverlay(new Dialog(['A rusted six-foot saw blade. Deep gouges on it look like... claw marks? Something sharpened itself here.']));
        return true;
      case 'rodbase':
        sfx.blip();
        this.openOverlay(new Dialog(['A concrete lightning-rod mount. Place a Copper Lightning Rod on open ground here on Radio Ridge, then wait for a thunderstorm.']));
        return true;
      case 'mount':
        this.interactMount(m.anchorIdx(i));
        return true;
      case 'trap':
        dismantleTrap(this, m.anchorIdx(i));
        return true;
      case 'board':
        this.progress.flags.add('did_board');
        sfx.open();
        this.openOverlay(new BoardMenu());
        return true;
      case 'counter':
        sfx.blip();
        if (m.id === 'DINER_INT') {
          this.openOverlay(new Dialog(['A bell sits on the counter. "SERVING 6:15 AM TO 9 PM. BREAK 2 TO 2:30. SUNDAY BREAKFAST 8 TO 11 -- ALL WELCOME. FILM DEVELOPED UPSTAIRS -- ASK FOR DR. OKAFOR." Beside it, a stack of folded newspapers: the Pine Hollow Gazette.'], [
            { label: 'Read the Gazette', fn: () => { sfx.open(); this.openOverlay(new Dialog(gazettePages(this))); } },
            { label: 'Standing orders', fn: () => openStandingOrders(this) },
            { label: 'Never mind', fn: () => undefined },
          ]));
          return true;
        }
        this.openOverlay(new Dialog([m.id === 'STORE_INT' ? 'A sign: "OPEN 8 TO 5. LUNCH 12 TO 1. SUNDAYS CLOSED AFTER 1. Afternoons I\'m at the anvil out back. FILM: Amara develops it over the diner; I just sell the rolls. -- C.T."' : 'The front desk. Nora keeps hours 8 AM to 5 PM.']));
        return true;
      case 'case': {
        const cid = m.def.meta?.get(m.anchorIdx(i)) ?? '';
        const c = CRYPTIDS.find((x) => x.id === cid);
        sfx.blip();
        if (!c) return true;
        const num = `No.${String(c.num).padStart(2, '0')}`;
        const lore = LORE[c.id];
        this.openOverlay(new Dialog(this.progress.donated.has(c.id) ? [
          `${num} ${c.name}. Specimen: ${c.drop.name}. "Donated by {name}, Fire-Watch Ranger."`,
          ...(lore ? [`Nora's placard, in her careful copperplate: "${lore.legend}"`] : [c.look]),
        ] : [
          `An empty case labeled ${num} ${this.dex[c.id].seen ? c.name : '?????'}. Nora is waiting for a specimen.`]));
        return true;
      }
      case 'kiosk':
        if (this.progress.has('giftshop')) { sfx.open(); this.openOverlay(new ShopMenu('MUSEUM GIFT SHOP', () => GIFT_STOCK)); }
        else { sfx.blip(); this.openOverlay(new Dialog(['GIFT SHOP -- COMING SOON. "Opens when the collection reaches 16 specimens." -N.V.'])); }
        return true;
      case 'maptable':
        this.readSurvey(m.def.meta?.get(m.anchorIdx(i)) ?? '');
        return true;
      case 'railcar':
        sfx.blip();
        this.openOverlay(new Dialog([this.progress.has('grant')
          ? 'The rail car has been sanded, painted cranberry red, and greased. A brass plate reads: EXPANSION LINE -- SERVICE COMING SOON.'
          : 'A rail car rusted solid to the tracks. Something has been sleeping inside: tufts of black fur cover the seats.']));
        return true;
      case 'booth':
        sfx.blip();
        this.openOverlay(new Dialog(['TICKET BOOTH. A faded timetable lists stops nobody has visited in decades: Hollow Junction, Point Pleasant, Flatwoods, Bray Road...']));
        return true;
      case 'signal':
        sfx.blip();
        this.openOverlay(new Dialog([funded(this, 'station') ? 'The signal lantern burns a steady red down the line, rewired with the town\'s own money.' : 'The old signal lantern flickers on its own. There are no wires.']));
        return true;
      case 'jukebox':
        sfx.fanfare();
        this.toast('The jukebox plays "Moonlight in the Holler" (1958).');
        return true;
      case 'grill':
        sfx.blip();
        this.openOverlay(new Dialog(['The griddle sizzles. Pancake batter, onions, and something Ida calls "Squonk-style hash" (it is just potatoes).']));
        return true;
      case 'shelf':
        sfx.blip();
        this.openOverlay(new Dialog([m.id === 'STORE_INT' ? 'Shelves of canned beans, film canisters, rope, and a jar labeled "JACKALOPE JERKY (NOT REAL)".' : m.id === 'DINER_INT' ? 'Jars of pie fillings and a framed health certificate from 1962.' : 'Shelves of preserved oddities.']));
        return true;
      case 'anvil':
        sfx.rockHit();
        this.openOverlay(new Dialog(["Caleb's anvil and forge. Talk to Caleb during shop hours for tool & gear upgrades."]));
        return true;
      case 'fountain':
        wishFountain(this);
        return true;
      case 'secret':
      case 'rail':
        return false;
      case 'story':
        sfx.blip();
        this.openOverlay(new Dialog(storyPropText(this, m.objects[i])));
        return true;
      case 'poster':
        sfx.blip();
        this.openOverlay(new Dialog([m.id === 'DINER_INT' ? 'A poster: "PINE HOLLOW FOLKLORE FESTIVAL -- Sundays after donations reach 24! Merchants! Bonfire! Pie!"' : 'A faded poster of a red-eyed silhouette: "HAVE YOU SEEN ME? Report sightings to WKPB."']));
        return true;
    }
  }

  private inspectTrack(t: { quest: string; index: number; kind: string; hint: string; total: number }): void {
    const q = this.progress.quests[t.quest];
    if (t.kind === 'page' || t.kind === 'book') {
      q.found.push(t.index);
      sfx.harvest();
      const pages = q.found.length;
      if (pages >= t.total) {
        this.progress.setStage('sketchbook', 2);
        this.openOverlay(new Dialog(['You found the red sketchbook and all its loose pages! Drawings of Jackalopes, a Hoop Snake... and a very tall pair of legs.', 'Quest updated: return it to Wren & Leo.']));
      } else this.toast(t.kind === 'book' ? `Found the sketchbook! (${pages}/${t.total}) Some pages are still missing.` : `Found a sketch page! (${pages}/${t.total})`);
      return;
    }
    sfx.blip();
    const what = t.kind === 'paw' ? 'Fresh bloodhound pawprints' : 'Muddy boot prints, size 9';
    this.toast(t.hint === 'here' ? `${what} end right here!` : `${what}. They lead ${t.hint}.`);
  }

  private readSurvey(key: string): void {
    const text: Record<string, string> = {
      totems: 'SURVEY MAP: OLD GROWTH. "Three carved lure totems placed among the hemlocks; visit one at DUSK. The Elder (Sasquatch) comes for honeycomb and apples." Pencilled below: Totem = charred wood (old logs and stumps, the burn scar) + wild honeycomb + wild acorn (both forage in the hemlocks and on Pine Trail).',
      chime: 'SURVEY MAP: OLD GROWTH. "A Bone & Antler Chime hung in the Old Growth rings for the WENDIGO in the WITCHING HOUR, but only in FOG or SNOW. Hold breath when its eyes flare." Pencilled below: Chime = Frost-Rim Antler (Old Growth leaf litter, or Ezri on foggy nights) + Silver Silk (from a logged Fresno Nightcrawler) + pine resin.',
      rod: 'SURVEY MAP: RADIO RIDGE. "A Copper Lightning Rod on the ridge during a THUNDERSTORM calls down the THUNDERBIRD. It also roams storms on its own." Pencilled below: Rod = 3 scrap copper (slag heaps, sawmill, ridge summit) + 1 iron nail. Storms come in every season, even as thundersnow in winter.',
      black_shuck: 'SURVEY MAP: CROSSROADS. "The Black Shuck walks the Crossroads in the foggy WITCHING HOUR, only for researchers with 3-Star Nightcrawler and Will-o-the-Wisp entries. Lunar Dew or smoked venison."',
      awful: 'SURVEY MAP: HIGH CLIFFS. "The Awful perches on Radio Ridge\'s western cliffs at DAWN, or any time during a THUNDERSTORM. Never cower."',
    };
    this.progress.archiveRead = true;
    sfx.open();
    this.openOverlay(new Dialog([text[key] ?? 'A map too water-damaged to read.', 'Survey notes copied into your Cryptid-Dex.']));
  }

  private interactMount(i: number): void {
    const m = this.cur;
    const o = m.objects[i];
    const name = objProps(o).name;
    const summon = this.summonAt(o);
    if (summon) {
      sfx.summon();
      this.summoned.add(`${m.id}:${summon.id}`);
      const variant = rollVariant(Math.random, this.rareMult() * storyRare(this, summon.id), o === O.PYLON || m.countPlaced(O.PYLON) > 0);
      this.openOverlay(new Dialog([`The ${name} ${o === O.CHIME ? 'rings by itself in the fog' : o === O.ROD ? 'crackles as lightning arcs into it' : o === O.PYLON ? 'hums and arcs violet light' : 'creaks... the forest goes silent'}. Something answers.`], [
        { label: 'Investigate', fn: () => this.startEncounter(summon, variant, false, true) },
        { label: 'Back away', fn: () => this.summoned.delete(`${m.id}:${summon.id}`) },
      ]));
      return;
    }
    if (wardenMount(this, o)) return;
    const hint: Record<number, string> = {
      [O.TOTEM]: `Totems in this region: ${m.countPlaced(O.TOTEM)}/3. In the Old Growth, three totems at dusk call something enormous.`,
      [O.CHIME]: 'The chime hangs still. In the Old Growth it rings for something during the foggy (or snowy) Witching Hour.',
      [O.ROD]: 'The copper rod waits. On Radio Ridge, a thunderstorm brings its guardian down.',
      [O.PYLON]: 'The coil hums. On clear nights it draws electric cryptids, and nearby rare variants come out Static-Charged.',
    };
    sfx.blip();
    this.openOverlay(new Dialog([hint[o] ?? `A ${name}.`], [
      { label: 'Leave it', fn: () => undefined },
      { label: 'Take it down', fn: () => this.takeDownMount(i) },
    ]));
  }

  private takeDownMount(i: number): void {
    const m = this.cur;
    const o = m.objects[i];
    const id = Object.keys(MOUNT_OBJECT).find((k) => MOUNT_OBJECT[k] === o);
    if (!id) return;
    if (!this.inv.canFit(id)) { this.notice('Your bag is full. Store things in the cabin crate, or get a bigger bag at the Outfitter.'); sfx.error(); return; }
    m.removeObject(i);
    const x = i % m.w, y = Math.floor(i / m.w);
    this.give(id, 1, x * 16 + 8, y * 16 + 8);
    sfx.confirm();
  }

  private harvest(tx: number, ty: number): void {
    const m = this.cur;
    const pi = m.plotIndex(tx, ty);
    const plot = m.plots[pi];
    const crop = plot.crop ? CROP_BY_ID[plot.crop] : null;
    if (!crop) return;
    const hl = skillLevel(this, 'homestead');
    const n = randInt(Math.random, crop.yield[0], crop.yield[1]) + (hl >= 6 && Math.random() < 0.2 ? 1 : 0);
    const hq = fertQuality(plot, rollQuality(this, 'crop'));
    if (!this.inv.canFit(crop.produce, hq)) { sfx.error(); this.notice(voice('bag')); return; }
    sfx.harvest();
    this.give(crop.produce, n, tx * 16 + 8, ty * 16 + 8, hq);
    gainXp(this, 'homestead', 4 + crop.days);
    if (hl >= 2) this.stamina = Math.min(this.maxStamina, this.stamina + 1);
    if (hq) this.toast(`${QNAME[hq]} ${ITEMS[crop.produce].name}!`);
    this.stats.harvested += n;
    if (crop.regrow) plot.days = crop.days - crop.regrow;
    else { plot.crop = null; plot.days = 0; plot.fert = undefined; plot.idle = 0; }
    this.particles.leaves(tx * 16 + 8, ty * 16 + 10);
  }



  private readMail(): void {
    if (this.mailRead < 1) {
      this.mailRead = 1;
      sfx.confirm();
      this.openOverlay(new Dialog([
        'A letter from Nora Vance, Pine Hollow Historical Society:',
        '"Dear Ranger, welcome! The previous ranger left seeds in your bag and a Mail-Order Catalog at the Porch Workbench. Grow lures, sell extras in the Shipping Bin, and keep notes on anything... unusual."',
        '"P.S. Clear those overgrown garden plots. Your predecessor let the brush swallow two thirds of them. -N.V."',
      ]));
      return;
    }
    if (this.mailRead < 2) {
      this.mailRead = 2;
      sfx.confirm();
      this.openOverlay(new Dialog([
        'A second letter, on Historical Society stationery:',
        '"Ranger -- do visit Pine Hollow! Take the east road past your bridge, or the south-east road off Pine Trail. Ida will feed you, Caleb will outfit you, and I will gladly accept any specimen you bring."',
        '"Workbench crafting recipes are enclosed. And should you see two odd merchants in the Square on a foggy night... buy the blueprints. Trust me. -N.V."',
      ]));
      return;
    }
    const letter = this.unreadLetters()[0];
    if (letter) {
      this.progress.flags.add(`read_${letter.id}`);
      if (letter.gift) this.inv.add(letter.gift[0], letter.gift[1]);
      if (letter.id === 'agnes24') this.progress.firstFest = this.clock.day;
      sfx.confirm();
      const more = this.unreadLetters().length;
      this.openOverlay(new Dialog(more ? [...letter.pages, '(There\'s another letter under this one.)'] : [...letter.pages]));
      return;
    }
    if (readStoryMail(this)) return;
    sfx.blip();
    this.openOverlay(new Dialog(['No new mail today.']));
  }

  private computePrompt(): string {
    const [tx, ty] = this.player.facing();
    const kind = this.interactKind(tx, ty);
    const labels: Partial<Record<string, string>> = {
      forage: 'PICK UP', harvest: 'HARVEST', bed: 'SLEEP', desk: 'SAVE', dresser: 'WARDROBE', workbench: 'WORKBENCH', trap: 'DISMANTLE', gazebo: 'SIT', ledger: 'LEDGER', fresnel: 'LOOK',
      ship: 'SHIP', barrel: 'REFILL', sign: 'READ', rocker: 'SIT', radio: 'RADIO', cat: 'PET', dog: 'PET', gumball: 'GUMBALL 1G', mailbox: 'MAIL', fireplace: 'LOOK',
      bookshelf: 'READ', structure: 'LOOK', apple: 'SHAKE', hollow: 'SEARCH', sawblade: 'LOOK', rodbase: 'LOOK', shoot: 'PHOTOGRAPH',
      board: 'READ BOARD', case: 'LOOK', kiosk: 'GIFT SHOP', maptable: 'STUDY', railcar: 'LOOK', pedestal: 'DISPLAY', spill: 'PICK UP', dig: 'DIG', artcase: 'LOOK', mineralcase: 'LOOK', machine: 'USE', rack: 'AGING RACK', darkroom: 'DARKROOM', pantry: 'PANTRY', keepsakes: 'LOOK', pew: 'SIT', bellrope: 'RING THE BELL', hymnboard: 'READ', plaque: 'READ', memorial: 'READ', lectern: 'LOOK',
    };
    if (dropInReach(this, tx, ty)) return 'PICK UP';
    if (this.journalPagesOn(this.cur.id).some((pg) => pg.x === tx && pg.y === ty)) return 'PICK UP PAGE';
    const climbLabel = climbPrompt(this, tx, ty) ?? altarPrompt(this, tx, ty) ?? secretPrompt(this, tx, ty) ?? visitorPrompt(this, tx, ty);
    if (climbLabel) return climbLabel;
    if (!kind && atCrossroadsMidnight(this) && this.progress.days.crossroads !== this.clock.day) return 'TOSS A COIN';
    if (kind === 'table' && this.cur.id === 'CABIN_INTERIOR') return 'READ JOURNAL';
    if (kind === 'pethouse') return this.progress.pet ? (this.progress.pet.along ? 'SEND HOME' : 'TAKE ALONG') : 'LOOK';
    if (kind === 'deco') { const dd = DECO_BY_OBJ[this.cur.obj(tx, ty)]; return dd?.item === 'deco_coop' ? 'COOP' : dd?.item === 'deco_fire_pit' ? 'FIRE PIT' : dd?.item === 'deco_mannequin' ? 'WARDROBE' : 'LOOK'; }
    if (this.cur.id === 'CABIN_INTERIOR' && this.cur.ground(tx, ty) === T.WALL_BASE && WALL_DECOS.has(this.cur.obj(tx, ty - 1))) return 'LOOK';
    if (kind === 'crate' && this.cur.id === 'CABIN_INTERIOR') return 'STORAGE';
    if (kind === 'stove' && this.cur.id === 'CABIN_INTERIOR') return 'COOK';
    const held = this.selected ? ITEMS[this.selected.id]?.tool : undefined;
    if (held === 'rod' && !kind) { const [dx, dy] = DIR_VEC[this.player.dir]; if (waterAt(this.cur, tx, ty) || waterAt(this.cur, tx + dx, ty + dy)) return 'FISH'; }
    if ((held === 'bow' || held === 'rifle') && this.wildlife.inSights(this, this.player.dir, WEAPONS[held].range)) return 'SHOOT';
    if (kind === 'handcar') return this.stopActive(this.cur.id) ? 'RIDE HANDCAR' : this.stopRepaired(this.cur.id) ? 'HANDCAR' : 'REPAIR STOP';
    if (kind === 'snare') return this.cur.snares.get(this.cur.idx(tx, ty)) ? 'COLLECT' : 'CHECK SNARE';
    if (this.selected?.id === 'static_radio' && this.progress.act === 4 && this.cur.zonesAt(this.player.tx, this.player.ty).includes('crossroads')) return 'TUNE RADIO';
    const npc = this.npcFacing(tx, ty);
    if (npc) return npc.inBed ? 'SHH...' : `TALK: ${npc.def.name.split(' ')[0].replace(/"/g, '').toUpperCase()}`;
    if (travelerAt(this, tx, ty)) return 'TALK: STRANGER';
    if (this.homeNote(tx, ty)) return 'LOOK';
    if (this.sightings.ahead(this)) return 'RAISE CAMCORDER';
    if (this.cur.id === 'PINE_HOLLOW_TOWN' && this.isFestival() && tx === FESTIVAL_SPOTS.bonfire[0] && ty === FESTIVAL_SPOTS.bonfire[1]) return 'PEPPERONI ROLL';
    if (this.stallAt(tx, ty)) return 'LOOK';
    const tr = this.trackAt(tx, ty);
    if (tr) return tr.kind === 'page' || tr.kind === 'book' ? 'PICK UP' : 'INSPECT TRACKS';
    if (kind === 'mount') {
      const o = this.cur.objects[this.cur.anchorIdx(this.cur.idx(tx, ty))];
      return this.summonAt(o) ? 'INVESTIGATE!' : 'CHECK MOUNT';
    }
    if (kind && labels[kind]) return labels[kind]!;
    const st = this.selected;
    if (!st) return '';
    const def = ITEMS[st.id];
    const m = this.cur;
    const o = m.obj(tx, ty);
    const props = objProps(o);
    const pi = m.plotIndex(tx, ty);
    if (def.tool === 'can') {
      if (m.ground(tx, ty) === T.WATER) return 'REFILL';
      if (pi >= 0 && m.plots[pi].tilled && !m.plots[pi].watered && o === O.NONE) return 'WATER';
      return '';
    }
    if (def.tool === 'hoe') {
      if (pi >= 0 && o === O.NONE && !m.plots[pi].tilled) return 'TILL';
      if (pi < 0 && canTill(this, m, tx, ty)) return 'TILL';
      return '';
    }
    if (def.tool === 'machete') return props.tool === 'machete' ? 'CUT' : '';
    if (def.tool === 'axe' && choppableTree(this, m, tx, ty)) return 'CHOP';
    if ((def.tool === 'axe' || def.tool === 'pick') && props.tool === def.tool) return tierShort(this, def.tool, o) ? '' : toolVerb(def.tool);
    if (def.kind === 'seed' && pi >= 0 && m.plots[pi].tilled && !m.plots[pi].crop && o === O.NONE) return 'PLANT';
    const fh = farmHint(this, st.id, tx, ty);
    if (fh) return fh;
    if (st.id === 'tree_tap' && (o === O.MAPLE || o === O.BIRCH || o === O.PINE)) return 'TAP TREE';
    if (def.kind === 'placeable' && this.cur.def.wild && o === O.NONE && !this.cur.blocked(tx, ty)) return 'PLACE';
    if (def.kind === 'placeable' && canPlaceDeco(this, st.id, tx, ty)) return this.cur.ground(tx, ty) === T.WALL_BASE ? 'HANG' : 'PLACE';
    if (def.edible && kind === null && o === O.NONE) return 'EAT';
    return '';
  }

  /* ------------------------------------------------------------ */
  /* Day cycle                                                     */
  /* ------------------------------------------------------------ */

  sleep(passOut: boolean): void {
    sfx.sleep();
    this.transition(() => {
      const summary = this.overnight(passOut);
      this.progress.days.slept = this.clock.day;
      { const bs = bedSpawn(this); this.enterMap(bs.map, bs.x, bs.y, bs.dir); }
      this.banner.t = 0;
      this.openOverlay(new SleepSummary(summary.title, summary.lines));
      // Dawn: a short phrase in the day's key (the old chime with the music off).
      if (!music.stinger('dawn')) sfx.morning();
      // A profession earned yesterday: choose it over breakfast (or later, from the Journal).
      const pc = pendingChoice(this);
      if (pc) this.afterOverlays(() => this.openOverlay(new ProfessionChoice(pc.skill, pc.tier, pc.options)));
    });
  }

  /** Knocked out at night: the night passes, and you wake late in your own bed. */
  wakeAfterKnockout(): void {
    const summary = this.overnight(false);
    this.progress.days.slept = this.clock.day;
    { const bs = bedSpawn(this); this.enterMap(bs.map, bs.x, bs.y, bs.dir); }
    this.clock.minutes = DAY_START + 150;
    this.banner.t = 0;
    this.openOverlay(new SleepSummary(summary.title, summary.lines));
  }

  private passOut(): void {
    this.sleep(true);
  }

  overnight(passOut: boolean): { title: string; lines: string[] } {
    const lines: string[] = [];
    const payout = this.pendingPayout();
    if (payout > 0) {
      const count = this.shipped.reduce((a, s) => a + s.n, 0);
      lines.push(`Shipped ${count} item${count === 1 ? '' : 's'}: +${payout}g`);
      this.gold += payout;
      this.stats.shippedGold += payout;
    }
    this.shipped = [];

    lines.push(...railOvernight(this));
    lines.push(...ordersOvernight(this, passOut, !passOut && !!this.cur.def.indoor));
    const { grew, ready, thirsty, slow } = growPlots(this);
    if (grew) lines.push(`${grew} crop${grew === 1 ? '' : 's'} grew overnight${slow ? ` (${slow} out of season, at half speed)` : ''}.`);
    if (ready) lines.push(`${ready} crop${ready === 1 ? ' is' : 's are'} ready to harvest!`);
    if (thirsty) lines.push(`${thirsty} unwatered crop${thirsty === 1 ? '' : 's'} didn't grow.`);

    if (passOut) {
      const lost = Math.min(250, Math.floor(this.gold * 0.1));
      this.gold -= lost;
      lines.unshift('You collapsed on the trail at 2 AM.');
      lines.push(lost > 0 ? `Someone carried you home... ${lost}g went missing.` : 'Someone carried you home.');
    }

    // Remember last night's weather: the town will talk about it in the morning.
    const stormy = this.dayWeather.evening === 'STORM' || this.dayWeather.morning === 'STORM';
    if (stormy) markMilestone(this, 'storm');
    if (this.dayWeather.evening === 'FOG') markMilestone(this, 'fog');
    this.clock.newDay();
    this.clock.minutes = DAY_START;
    this.summoned.clear();
    this.rollDayWeather();
    lines.push(...stakeoutOvernight(this));
    const strips = developFilm(this);
    if (strips) lines.push(this.rail.trip
      ? `The darkroom has your negatives drying: ${strips} strip${strips === 1 ? '' : 's'} ready. (Ask at the ${this.rail.trip.stop === 'tidewater' ? 'chandlery' : this.rail.trip.stop === 'ghost' ? 'company store' : 'Kaeserei'}.)`
      : `Dr. Okafor's negatives are hanging to dry at the diner: ${strips} strip${strips === 1 ? '' : 's'} ready. (Ask her about film.)`);
    const wm = this.dayWeather.morning;
    {
      const lv = this.progress.days.barrel ?? 2;
      this.progress.days.barrel = wm === 'STORM' ? 3 : wm === 'RAIN' ? Math.min(3, lv + 2) : wm === 'SNOW' ? lv : this.clock.day % 2 ? Math.max(0, lv - 1) : lv;
    }
    if (wm === 'RAIN' || wm === 'STORM') {
      let n = 0;
      for (const mm of this.maps.values()) for (const plot of mm.plots) if (plot.tilled) { plot.watered = true; n++; }
      if (n) lines.push('Rain is falling -- the garden is watered.');
    }
    const moon = moonPhase(this.clock.day);
    lines.push(`Forecast: ${WEATHER_LABEL[wm]}${this.dayWeather.evening !== wm ? `, ${WEATHER_LABEL[this.dayWeather.evening]} tonight` : ''}. ${moon.label}.`);
    this.stamina = passOut ? Math.floor(this.maxStamina * 0.6) : this.maxStamina;
    this.lowStaminaWarned = false;
    this.stats.daysPlayed++;
    lines.push(...returnsOvernight(this));
    lines.push(...upgradesOvernight(this));
    lines.push(...digsOvernight(this));
    lines.push(...farmOvernight(this));
    lines.push(...forgeOvernight(this));
    lines.push(...porchOvernight(this));
    lines.push(...odditiesOvernight(this, stormy));
    const kids = rescueOvernight(this);
    if (kids) lines.push(kids);
    lines.push(...storyOvernight(this));
    lines.push(...resonanceOvernight(this));
    applyStoryProps(this);
    applyParcel(this);
    applySecrets(this);
    applyAltars(this);
    this.queueLetters();
    lines.push(...morningNews(this.clock.day, this.progress.flags.has('finale')));
    if (this.progress.days.memorial === this.clock.day) lines.push('Tonight: Memorial Night in the Town Park, 7 to 11 PM. Twelve lanterns for the men of the 1914 shift.');
    if (this.unreadLetters().length || storyMail(this)) lines.push('There\'s a letter waiting in your mailbox.');
    if (this.clock.weekday === 'Sun' && wm !== 'RAIN' && wm !== 'STORM') lines.push('Sunday: Reverend Garrett holds the eleven o\'clock service in the old churchyard.');
    if (this.progress.has('festival') && this.clock.weekday === 'Sun') lines.push('Tonight: the Pine Hollow Folklore Festival in the Town Park!');
    else if (this.dayWeather.evening === 'FOG') lines.push('Fog tonight: the Traveling Merchants may visit the Town Square.');
    for (const m of this.maps.values()) { m.spawnForage(this.clock.day, this.forageBoosts()); checkSnares(m); }
    const gift = petOvernight(this);
    if (gift) lines.push(gift);
    lines.push(...homesteadOvernight(this));
    const bed = bedSpawn(this);
    this.player.place(bed.x, bed.y, bed.dir);
    this.cur = this.getMap(bed.map);
    lines.push(this.saveGame() ? 'Field journal saved.' : 'Warning: could not save.');
    return { title: `${this.clock.season} ${this.clock.dayOfSeason} - ${this.clock.weekday}`, lines };
  }

  /* ------------------------------------------------------------ */
  /* Ambience                                                      */
  /* ------------------------------------------------------------ */

  private updateAmbience(dt: number): void {
    const m = this.cur;
    if (m.id === 'CABIN_YARD' && this.clock.phase() !== 'day' && this.progress.radioDay !== this.clock.day && this.radioHintDay !== this.clock.day && !this.overlays.length) {
      this.radioHintDay = this.clock.day;
      sfx.radioStatic();
      this.toast(this.progress.act >= 3 && !this.progress.flags.has('finale') ? 'The porch radio crackles. A faint voice, far up the ridge.' : 'The porch radio crackles. Someone is checking in.');
    }
    const wNow = this.weatherNow();
    if ((wNow === 'RAIN' || wNow === 'STORM') && !m.def.indoor) this.wetT = Math.max(this.wetT, 20);
    if (wNow === 'RAIN' || wNow === 'STORM') {
      this.rainT -= dt;
      if (this.rainT <= 0) {
        this.rainT = 0.35;
        // Outdoors it's a hiss; the roofed chapel drums on tin; other rooms hear it through the walls.
        if (!m.def.indoor) sfx.rain();
        else if (m.id === 'CHAPEL_INT' && funded(this, 'chapel')) sfx.rainTin();
        else if (!isMineMap(m.id)) sfx.rainIndoors();
      }
    }
    if ((wNow === 'RAIN' || wNow === 'STORM') && this.progress.days.barrelHr !== this.clock.day * 100 + Math.floor(this.clock.minutes / 60)) {
      this.progress.days.barrelHr = this.clock.day * 100 + Math.floor(this.clock.minutes / 60);
      if (Math.floor(this.clock.minutes / 60) % 2 === 0) this.progress.days.barrel = Math.min(3, (this.progress.days.barrel ?? 2) + 1);
    }
    // The call to service: the chapel bell carries over the hollow on Sundays at five to eleven.
    const mins = this.clock.minutes;
    if (this.clock.weekday === 'Sun' && mins >= 10 * 60 + 55 && mins < 11 * 60 && this.progress.days.bellcall !== this.clock.day && funded(this, 'chapel')) {
      this.progress.days.bellcall = this.clock.day;
      if (m.id !== 'CHAPEL_INT' && !isMineMap(m.id)) sfx.bellFar(m.id === 'PINE_HOLLOW_TOWN' ? 0.35 : m.def.indoor ? 0.12 : 0.2);
    }
    nightSoundTick(this, dt);
    this.ambientT -= dt;
    if (this.ambientT <= 0) {
      this.ambientT = 2 + Math.random() * 5;
      if (!m.def.indoor) {
        const ph = this.clock.phase();
        const w = this.weatherNow();
        if (w === 'STORM' || w === 'RAIN' || w === 'SNOW' || w === 'FOG') { this.ambientT = 3 + Math.random() * 4; return; }
        // Something dangerous nearby: the woods go quiet.
        if (this.sightings.signs.some((s) => s.live && isDangerous(s.def.id))) return;
        // Each region sounds like itself. The Old Growth is quiet: fewer birds, and before something rare, none at all.
        const oldGrowth = m.id === 'OLD_GROWTH_AND_SAWMILL';
        if (oldGrowth && rareOddsUp(this)) return;
        const roll = Math.random();
        // Seasonal critters: summer cicadas, spring/fall turkeys in the woods, geese overhead.
        if (this.clock.season === 'Summer' && ph === 'day' && w === 'CLEAR' && roll < 0.2) { sfx.spatial(Math.random() * 2 - 1, 0.5, () => sfx.cicada()); return; }
        if ((this.clock.season === 'Spring' || this.clock.season === 'Fall') && ph !== 'night' && (oldGrowth || m.id === 'PINE_TRAIL_AND_ORCHARD' || m.id === 'RADIO_RIDGE_AND_CROSSROADS') && roll < 0.1) { sfx.spatial(Math.random() * 2 - 1, 0.55, () => sfx.turkey()); return; }
        if ((this.clock.season === 'Spring' || this.clock.season === 'Fall') && (ph === 'day' || ph === 'dusk') && m.id !== 'PINE_HOLLOW_TOWN' && roll > 0.94) { sfx.spatial(Math.random() * 2 - 1, 0.4, () => sfx.goose()); return; }
        if (m.id === 'PINE_TRAIL_AND_ORCHARD' && ph === 'day' && roll < 0.18) { sfx.spatial(Math.random() * 2 - 1, 0.6, () => sfx.woodpecker()); return; }
        if (m.id === 'CRANBERRY_BOG_AND_SPRINGS' && ph !== 'day' && roll < 0.45) { sfx.spatial(Math.random() * 2 - 1, 0.7, () => sfx.frogs()); return; }
        if (m.id === 'RADIO_RIDGE_AND_CROSSROADS' && roll < 0.2) { sfx.wire(); if (ph !== 'day' && Math.random() < 0.15 && !this.overlays.length) this.toast('The static on the wind almost says a word. Then it doesn\'t.'); return; }
        if (m.id === 'PINE_HOLLOW_TOWN' && roll < 0.07) { sfx.spatial(0.8, 0.5, () => sfx.horn()); return; }
        if (TIDAL_MAPS.has(m.id)) { if (ph === 'day' && roll < 0.3) { sfx.spatial(Math.random() * 2 - 1, 0.6, () => sfx.gull()); return; } if (roll < 0.55) { sfx.surf(); return; } if (roll < 0.62) { sfx.spatial(Math.random() * 2 - 1, 0.25, () => sfx.churchBell()); return; } }
        if (m.id === 'CABIN_YARD' && ph === 'day' && roll < 0.06) { sfx.spatial(Math.random() * 2 - 1, 0.6, () => sfx.hawk()); this.hawk = { x: Math.random() * this.w * 0.6, y: Math.random() * this.h * 0.5, t: 0 }; return; }
        if (oldGrowth && roll < 0.5) { if (roll < 0.1) sfx.creak(); return; }
        if (ph === 'night' || ph === 'witching') sfx.cricket();
        else if (ph === 'day' && Math.random() < 0.6) sfx.bird();
      }
    }
    // Chimney smoke + ripe-crop sparkle
    this.smokeT -= dt;
    if (this.smokeT <= 0) {
      this.smokeT = 0.3;
      for (const s of m.def.structures) if (s.chimney) this.particles.smoke(s.x * 16 + s.chimney[0], s.y * 16 + s.chimney[1]);
      for (const [fx, fy] of fireSmoke(this)) this.particles.smoke(fx, fy);
      // Mineral-spring steam
      for (let k = 0; k < 6; k++) {
        const x = Math.floor(this.cam.x / 16) + Math.floor(Math.random() * (this.w / 16 + 1));
        const y = Math.floor(this.cam.y / 16) + Math.floor(Math.random() * (this.h / 16 + 1));
        if (m.ground(x, y) === T.SPRING) this.particles.smoke(x * 16 + 8, y * 16 + 10);
      }
      if (Math.random() < 0.5) {
        m.plots.forEach((plot) => {
          const crop = plot.crop ? CROP_BY_ID[plot.crop] : null;
          if (crop && plot.days >= crop.days && Math.random() < 0.15) this.particles.sparkle((plot.x ?? 0) * 16 + 8, (plot.y ?? 0) * 16 + 8);
        });
      }
    }
  }
}

/** How the game refers to each friend in hints. */
const FRIEND_SHORT: Record<string, string> = {
  agnes: 'Nora', barnaby: 'Artie', mabel: 'Ida', gideon: 'Caleb', clara: 'Dr. Okafor', pippa: 'Wren', sam: 'Leo', toby: 'Milo', ruth: 'Esther',
  liesl: 'Omi Liesl', matthias: 'Matthias', walter: 'Opa Walter',
};

/** The acoustic space of a map, for the room echo. */
function roomFor(id: MapId, indoor: boolean): Room {
  if (isMineMap(id)) return 'mine';
  if (id === 'CHAPEL_INT') return 'chapel';
  if (indoor) return id.startsWith('CABIN') || id === 'BARRENS_LODGE' || id === 'BARRENS_STILL' ? 'cabin' : 'hall';
  if (isTidewater(id)) return 'boardwalk';
  if (isGhost(id)) return 'heath';
  if (id === 'BARRENS_VILLAGE' || id === 'PINE_HOLLOW_TOWN') return 'town';
  if (isBarrens(id)) return 'heath';
  if (id === 'RADIO_RIDGE_AND_CROSSROADS') return 'ridge';
  if (id === 'OLD_GROWTH_AND_SAWMILL' || id === 'PINE_TRAIL_AND_ORCHARD' || id === 'CRANBERRY_BOG_AND_SPRINGS' || id === 'CABIN_YARD') return 'woods';
  return 'open';
}
