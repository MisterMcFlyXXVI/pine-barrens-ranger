/** NPC conversations: greetings, chat & rumors, quest offers / progress / hand-ins, role menus. */
import { SellMenu } from '../ui/shipping';
import { secretTalk } from './secrets';
import { choirChoices, eliasLantern } from './resonance';
import { openStandingOrders } from './mailOrder';
import { gideonChoices } from './digs';
import { badDayThanks } from './oddities';
import { O } from '../data/tiles';
import { oriTalk } from './orientation';
import { isBirthday, birthdayLine, eventOn } from './calendar';
import { barkFor, busterPages } from './barks';
import { untranslated, translatePages, banked } from './mine';
import type { Game } from './game';
import type { NpcRT } from './townsfolk';
import { kidsHiding, rescueKids } from './heartScenes';
import { Dialog, Choice } from '../ui/menus';
import { DonateMenu, MerchantMenu, ShopMenu, StoreMenu } from '../ui/shops';
import { QUESTS, QuestDef } from '../data/quests';
import { rumorFor, rumorToday } from '../data/npcs';
import type { NpcDef, Rumor } from '../data/npcs';
import { ALWAYS_FULL } from '../data/rumors';
import { DINER_MENU, STORE_STOCK, BAKERY_STOCK, HERB_STOCK } from '../data/economy';
import { ITEMS } from '../data/items';
import { stars } from './dex';
import { sfx } from '../audio/sfx';
import { past } from './story';
import { storyTalk } from './storyMain';
import { hash2 } from '../util';
import { collectFilm, dropFilm } from './film';
import { churchService } from './church';
import { DARKROOM_HINT, WILD_HINT } from '../data/film';
import { agnesStory } from './campaign';
import { INSPECTOR_OPEN, INSPECTOR_CHOICES, INSPECTOR_CLOSE, INSPECTOR_FESTIVAL } from '../data/campaign';
import { dailyChat, giftable, giftedToday, giveGift, hearts } from './friends';
import { isFriend } from '../data/friends';
import { ruthFarmChoices } from './farm';
import { FORGE_NAMES } from '../data/gear';
import { forgeChoices } from './forge';
import { ForgeMenu, GearMenu } from '../ui/shops';

/** Quest givers (Leo shares Wren's club quests). */
function giverMatches(q: QuestDef, npcId: string): boolean {
  return q.giver === npcId || (q.giver === 'pippa' && npcId === 'sam');
}

/** Can the active quest be turned in right now? */
function readyToComplete(game: Game, q: QuestDef): boolean {
  const p = game.progress, inv = game.inv, dex = game.dex;
  const st = p.stage(q.id);
  switch (q.id) {
    case 'buster': return st === 2;
    case 'toby': return st === 2;
    case 'sketchbook': return st === 2;
    case 'telegraph': return inv.count('scrap_copper') >= 5 && inv.count('battery_pack') >= 1;
    case 'mabel_harvest': return inv.count('sweet_corn') >= 5 && inv.count('cranberries') >= 10;
    case 'nightcrawler_photo': return dex.nightcrawler.photo;
    case 'albatwitch': return dex.albatwitch.logged;
    case 'wampa_survey': return dex.wampahoofus.logged && dex.wampahoofus.cast;
    case 'howler_audio': return stars(dex.ozark_howler) >= 2;
    case 'indrid_photo': return dex.indrid_cold.photo;
    case 'ramp_run': return inv.count('wild_onion') >= 5;
    case 'gideon_slag': return inv.count('scrap_copper') >= 6 && inv.count('crushed_quartz') >= 3;
    case 'wisp_tape': return dex.wisp.logged;
    case 'antler_hunt': return inv.count('frost_rim_antler') >= 1;
    case 'storm_rod': return game.getMap('RADIO_RIDGE_AND_CROSSROADS').countPlaced(O.ROD) > 0;
    default: return false;
  }
}

const OFFER: Record<string, string[]> = {
  buster: ['"Ranger! Buster slipped his collar chasing a rabbit -- one with ANTLERS -- down Pine Trail. He\'s never been gone this long."', '"Follow his pawprints from the east road. Please bring my boy home."'],
  telegraph: ['"Buster\'s home, so I\'ve got time to fix the old telegraph. If it worked, I could post sighting reports from all down the line."', '"Bring me 5 Scrap Copper and an Ionized Battery Pack. The sawmill and the mine slag have copper aplenty."'],
  toby: ['"My apprentice Milo went into the Cranberry Glades after a floating light. That was yesterday. He hasn\'t come back."', '"His boot tracks start at the west boardwalk. You\'ll want Bog Waders. I sell them. ...I\'ll owe you, Ranger."'],
  sketchbook: ['Wren: "Ranger! Our club sketchbook is GONE. All our drawings! We were near the Hoop Snake meadow on Pine Trail."', 'Leo: "The wind took some pages too. Three of them. They\'re red. The book. Not the pages."'],
  nightcrawler_photo: ['Wren: "The club needs proof. A GOLD photo of a Fresno Nightcrawler. They walk near your cabin at night!"', 'Leo: "Get its Trust up first or the flash scares it. That\'s what Dr. Okafor says."'],
  mabel_harvest: ['"Festival pie season, hon! I need 5 Sweet Corn and 10 Cranberries from that garden of yours."', '"You bring me the fixings, I\'ll pay you fair and save you a pie."'],
  albatwitch: ['"Something keeps stealing my orchard apples at dusk. Little hairy thing, quick as a cat."', '"Nora calls it an Albatwitch. Log the little thief and I\'ll make it worth your while."'],
  wampa_survey: ['"The Society\'s Wampahoofus records are a scandal. Two sketches and a hoofprint that might be a cow."', '"Log one up on Radio Ridge and bring me a Plaster Cast of its tracks. Science, dear!"'],
  howler_audio: ['"My listeners keep calling about the howling on the ridge. I need AUDIO, Ranger. Real recordings."', '"Earn the Ozark Howler\'s behavior entry. A Static Radio or Parabolic Dish will cut through that roar."'],
  ramp_run: ['"Honey, the Ramp Feed\'s coming and my frying arm is out of practice. Bring me five bunches of ramps?"', '"They come up wild in the shade: your cabin nook, Pine Trail, the edges of the Glades. Smell for them."'],
  gideon_slag: ['"Milo\'s home and eating me out of house and forge. I need stock. Six scrap copper, three crushed quartz."', '"The old mine slag heaps are full of it. Sawmill rafters too. Bring it and I\'ll make you something worth having."'],
  wisp_tape: ['"For the night show I need the lights over the Glades. The real ones, not swamp gas. Log a Will-o\'-the-Wisp for me."', '"Clear or foggy nights. Don\'t follow them off the boardwalk. Esther\'s rule, and a good one."'],
  antler_hunt: ['"Harlan wrote about antlers rimed with frost that never melts. The Wendigo\'s chime needs one. I\'ve never seen one with my own eyes."', '"They turn up in the Old Growth leaf litter, he says. Find one and show me, dear? I\'ll trade you silk for the chime."'],
  storm_rod: ['"Harlan rigged that tower to pull lightning down on purpose. Ridge has been storming wrong ever since. A proper Lightning Rod would bleed it off."', '"Three copper and a nail at your workbench. Plant it on the ridge, and you\'ll have the big bird\'s attention next storm, too."'],
  indrid_photo: ['"One last thing. The man in green at the Crossroads. Indrid Cold. Witching Hour, clear or foggy nights."', '"Get me a Gold Photo. Nobody has ever gotten one. Nobody has ever wanted to."'],
};

const DONE_TEXT: Record<string, string> = {
  buster: '"BUSTER! Who\'s a good boy! ...Thank you, Ranger. Truly. Take these, and this venison -- Buster won\'t miss it."',
  telegraph: '"Dot-dash-dot! She sings again! I\'ll wire sighting reports to the Bulletin Board every morning."',
  toby: '"Milo\'s home. Shaken, muddy, alive. Hand me that Scythe -- I\'ll put a proper edge on it. No charge."',
  sketchbook: 'Wren: "OUR SKETCHBOOK! You\'re an honorary club member now!" Leo: "That means you get seeds."',
  nightcrawler_photo: 'Leo: "It\'s PERFECT. Look at those LEGS." Wren: "This is going on the clubhouse wall."',
  mabel_harvest: '"Look at this corn! You\'ve got a green thumb, hon. Here -- payment, and two slices of the good pie."',
  albatwitch: '"So THAT\'S my thief. Cute little bandit. Here, take some cider. Don\'t let it near the apples."',
  wampa_survey: '"A proper cast! Look at the asymmetry! The Society thanks you, Ranger. Here, quartz from the archive."',
  howler_audio: '"Listen to that roar on the playback! The station phones will melt tonight. Take these batteries."',
  ramp_run: '"Oh, these are beauties. Now get out of my kitchen before you smell like them too. Too late. Here, bread."',
  gideon_slag: '"Good haul. Here: a Brass Bell. I cast it myself. Ring it like you mean it."',
  wisp_tape: '"Look at it on the monitor. That\'s not marsh gas. That\'s a lantern with nobody holding it. Tonight\'s show is going to be something."',
  antler_hunt: '"Oh my. It\'s cold. Truly cold, in July. Keep it for the chime, dear, and take this silk. Harlan would be... well. He\'d be glad."',
  storm_rod: '"Felt the static drop from down here. My knees stopped aching. That\'s science. Here, copper for the next one."',
  indrid_photo: '"...It\'s him. That grin. I\'ll frame it in the studio. Thank you. I think."',
};

function completeQuest(game: Game, q: QuestDef): string[] {
  const p = game.progress;
  switch (q.id) {
    case 'telegraph': game.inv.remove('scrap_copper', 5); game.inv.remove('battery_pack', 1); break;
    case 'mabel_harvest': game.inv.remove('sweet_corn', 5); game.inv.remove('cranberries', 10); break;
    case 'ramp_run': game.inv.remove('wild_onion', 5); break;
    case 'gideon_slag': game.inv.remove('scrap_copper', 6); game.inv.remove('crushed_quartz', 3); break;
    case 'toby': {
      const lv = p.tools.machete;
      if (lv < FORGE_NAMES.machete.length - 1) { p.tools.machete = lv + 1; }
      break;
    }
  }
  p.complete(q.id);
  game.gold += q.reward.gold;
  for (const [id, n] of q.reward.items ?? []) {
    const left = game.inv.add(id, n);
    if (left) game.storage.add(id, left);
  }
  sfx.fanfare();
  const items = (q.reward.items ?? []).map(([id, n]) => `${n} ${ITEMS[id].name}`).join(', ');
  const lines = [DONE_TEXT[q.id] ?? 'Thank you!', `QUEST COMPLETE: ${q.title}. +${q.reward.gold}g${items ? `, ${items}` : ''}.`];
  if (q.reward.note) lines.push(q.reward.note);
  if (q.id === 'toby') lines.push(`Your Scythe is now a ${FORGE_NAMES.machete[p.tools.machete]}!`);
  return lines;
}

/** Matthias shows you how to carve a Fasnacht mask (Workbench BLUEPRINTS tab). */
function teachMasks(game: Game): void {
  game.progress.flags.add('taught_masks');
  sfx.trustChime();
  game.openOverlay(new Dialog([
    'Matthias: "You want to learn? Really? Okay. Okay! Sit."',
    'He puts a block of linden in your hands and a knife in the other. "Don\'t carve a face. Find the one that\'s already in there. Big cuts first. Eyes last. The eyes are where it wakes up."',
    'An hour later you have something with two eyes, a nose, and a great deal of attitude. Matthias holds it up to the light. "A goat. Definitely a goat. A good one!"',
    '(You can carve Goat, Owl and Bear Fasnacht masks at the Porch Workbench, on the BLUEPRINTS tab. They go straight to your wardrobe.)',
  ]));
}

/** Main entry: the player pressed A facing this NPC. */
/** How each friend says hello once they know you. */
const NAME_HELLO: Record<string, string> = {
  agnes: 'Good afternoon, {name}, dear.', barnaby: 'Well, if it isn\'t {name}!', mabel: '{name}! Sit down, hon, you look starved.',
  gideon: '{name}.', clara: 'This is WKPB, and that\'s {name} walking in!', pippa: '{name}! Club meeting! Sort of!',
  sam: 'Hi, {name}.', toby: 'Hey, {name}!', ruth: 'There\'s my {name}.',
  liesl: 'Ah, {name}! Come, come, the oven is hot.', matthias: 'Hey, {name}.', walter: 'Gruss Gott, {name}!',
};

/**
 * Will they tell you the whole story (lure and all)? Friends at 2 hearts, or anyone you've just given something
 * they liked; the Reverend once you've sat through a few services; Reid as a mentor; Harlan after the ridge.
 */
function rumorTrusted(game: Game, id: string): boolean {
  const p = game.progress;
  if (p.days[`gift_warm_${id}`] === game.clock.day) return true;
  if (isFriend(id)) return hearts(game, id) >= 2;
  if (id === 'garrett') return p.sermons.length >= 4;
  if (id === 'rowan') return p.story.rowan === 'mentor';
  if (id === 'vance') return p.flags.has('finale');
  return ALWAYS_FULL.has(id);
}

/** A whisper or full rumor about a creature you haven't mastered goes in its Field Guide entry (a few kept). */
function jotRumor(game: Game, d: NpcDef, r: Rumor): void {
  const e = game.dex[r.cryptid];
  if (!e || stars(e) >= 3 || !r.note) return;
  const heard = (e.heard ??= []);
  if (heard.some((h) => h.note === r.note)) return;
  heard.push({ by: d.id, day: game.clock.day, note: r.note });
  if (heard.length > 3) heard.shift();
  game.toast('Jotted rumor in Field Guide');
}

/**
 * Today's rumor, if they have one (about a third of the town does on a given day), told once a day; again only
 * if they've since warmed up enough to tell the whole thing. Most chats are just chat.
 */
function rumorPages(game: Game, d: NpcDef): string[] {
  const p = game.progress, day = game.clock.day;
  if (d.kind === 'dog' || !rumorToday(d, day)) return [];
  const trusted = rumorTrusted(game, d.id);
  const toldFull = p.days[`rumor_full_${d.id}`] === day;
  if (toldFull || (p.days[`rumor_${d.id}`] === day && !trusted)) return [];
  const r = rumorFor(d, day, trusted);
  p.days[`rumor_${d.id}`] = day;
  if (r.depth === 'full') p.days[`rumor_full_${d.id}`] = day;
  // A whisper that never names the creature doesn't give it away in the Dex; the others log quietly.
  if (r.depth !== 'hush') { game.markRumor(r.cryptid); jotRumor(game, d, r); }
  return [r.text];
}

export function talkTo(game: Game, npc: NpcRT): void {
  const d = npc.def;
  const p = game.progress;
  if (npc.inBed) {
    sfx.blip();
    const first = d.name.split(' ')[0].replace(/"/g, '');
    game.openOverlay(new Dialog([d.kind === 'dog'
      ? 'Buster is curled up asleep, paws twitching. He\'s chasing something in his dreams.'
      : [`${first} is fast asleep. Better let them be.`, `${first} snores softly and mumbles something about ${d.id === 'mabel' ? 'biscuits' : d.id === 'gideon' ? 'hinges' : d.id === 'barnaby' ? 'the 4:15' : d.id === 'agnes' ? 'accession numbers' : 'Mothman'}.`][game.clock.day % 2]]));
    return;
  }
  // face the player
  const dx = game.player.tx - npc.tx, dy = game.player.ty - npc.ty;
  npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  npc.talkT = 4;
  sfx.blip();

  if (d.id === 'buster') {
    if (p.stage('buster') === 1) {
      p.setStage('buster', 2);
      sfx.trustChime();
      game.openOverlay(new Dialog(['Buster! The bloodhound licks your hand, howls once, and bolts east toward town.', 'Quest updated: tell Arthur at the station.']));
      return;
    }
    game.openOverlay(new Dialog(busterPages(game, npc.stop?.tag, game.clock.season)));
    return;
  }
  if (eliasLantern(game, d.id)) return;
  if (secretTalk(game, d.id)) return;
  if (storyTalk(game, d.id)) return;
  if (d.id === 'inspector') { inspectorTalk(game); return; }
  if (d.id === 'toby' && p.stage('toby') === 1) {
    if (!game.hasWaders()) { game.openOverlay(new Dialog(['Milo: "Help! I\'m stuck on this island!" (You need Bog Waders to reach him.)'])); return; }
    p.setStage('toby', 2);
    sfx.trustChime();
    game.openOverlay(new Dialog(['Milo: "Ranger! I followed a light out here and my boots got stuck. Thank you!"', 'You help Milo through the shallows. He limps toward town. Quest updated: report to Caleb.']));
    return;
  }

  // The kids, lost at the sawmill past curfew.
  if ((d.id === 'pippa' || d.id === 'sam') && kidsHiding(game, d.id)) { rescueKids(game); return; }

  // Ranger Orientation: the giver of your current errand hands it over.
  const ori = oriTalk(game, d.id);
  if (ori) { dailyChat(game, d.id); game.openOverlay(new Dialog(ori)); return; }

  // Friendship: the first chat each day counts; reaching a heart level plays its scene on top.
  const scenes = dailyChat(game, d.id);
  const showScenes = () => { for (const s of [...scenes].reverse()) { sfx.trustChime(); game.openOverlay(new Dialog(s)); } };

  if (d.id === 'agnes' && agnesStory(game)) { showScenes(); return; }

  // Quest turn-ins and offers
  for (const q of QUESTS) {
    if (!giverMatches(q, d.id) || p.done(q.id)) continue;
    if (p.active(q.id)) {
      if (readyToComplete(game, q)) { game.openOverlay(new Dialog(completeQuest(game, q))); showScenes(); return; }
      continue;
    }
    if (q.after && !p.done(q.after)) continue;
    if (q.minAct && p.act < q.minAct) continue;
    // Don't stack offers while another quest from this giver is active.
    if (QUESTS.some((o) => giverMatches(o, d.id) && p.active(o.id))) continue;
    const pages = [...(OFFER[q.id] ?? [`${d.name} needs your help.`])];
    game.openOverlay(new Dialog(pages, [
      { label: 'Accept', fn: () => { p.setStage(q.id, 1); sfx.confirm(); game.toast(`New quest: ${q.title}`); } },
      { label: 'Not now', fn: () => undefined },
    ]));
    showScenes();
    return;
  }

  // What they say first depends on what they're up to (at home, on a break, fishing your pond, rain...).
  const w = game.weatherNow();
  const season = game.clock.season;
  const tag = npc.map === npc.stop?.map ? npc.stop?.tag : undefined;
  const L = d.lines ?? {};
  // Storms and rain take over the hello; otherwise the usual greetings mix with the season's talk, the hour's
  // (7 AM coffee is not 9 PM on the square) and fog or snow on the window.
  const mins = game.clock.minutes % (24 * 60);
  const hour = mins < 5 * 60 || mins >= 21 * 60 ? 'night' : mins < 10 * 60 ? 'morning' : mins >= 18 * 60 ? 'evening' : '';
  const wet = w === 'STORM' ? (L.storm ?? L.rain) : w === 'RAIN' ? L.rain : undefined;
  const mixed = [...d.greet, ...(L[season.toLowerCase()] ?? []), ...((hour && L[hour]) || []), ...((w === 'FOG' && L.fog) || []), ...((w === 'SNOW' && L.snow) || [])];
  const pool = (tag && L[tag]) || wet || mixed;
  // Something on their mind (a gathering, your news, last night's storm) comes before the usual hello.
  const greet = barkFor(game, d.id, season) ?? pool[Math.floor(hash2(game.clock.day, d.name.length + game.talkCount(d.id), 7) * pool.length)];
  const active = QUESTS.find((q) => giverMatches(q, d.id) && p.active(q.id));
  // A remark that already names its speaker ("CALEB: ...") is used as it is.
  const pages = [/^(\[\w+\]\s*)?[A-Z][A-Z ."']{1,30}:\s/.test(greet) ? greet : `${d.name}: "${greet.replace(/^"|"$/g, '')}"`];
  // Friends greet you by name now and then.
  if (isFriend(d.id) && hearts(game, d.id) >= 3 && game.appearance.name && hash2(game.clock.day, d.name.length, 13) < 0.5) {
    pages.unshift(`${d.name.split(' ')[0].replace(/"/g, '')}: "${NAME_HELLO[d.id] ?? 'Hey there, {name}.'}"`);
  }
  if (active) pages.push(`(Quest: ${active.steps[Math.max(0, p.stage(active.id) - 1)]})`);

  const chat = (): void => {
    const line = d.chat[Math.floor(hash2(game.clock.day, game.talkCount(d.id), 5) * d.chat.length)];
    // Chat is in their own voice, with their face (a line that already names its speaker keeps it).
    const said = /^[\[A-Z"<(]/.test(line) && /^(\[\w+\]\s*)?[A-Z][A-Za-z .'"]{1,30}:\s/.test(line) ? line : `${d.name}: "${line.replace(/^"|"$/g, '')}"`;
    const rumor = rumorPages(game, d);
    game.openOverlay(new Dialog([said, ...rumor]));
  };
  const choices: Choice[] = [];
  switch (d.id) {
    case 'agnes':
      choices.push({ label: 'Donate', fn: () => game.openOverlay(new DonateMenu()) });
      break;
    case 'mabel':
      // 4 hearts with Ida: family prices. The kitchen's only open while she's in it.
      if (npc.map === 'DINER_INT') choices.push({ label: 'Menu', fn: () => game.openOverlay(new ShopMenu('WHISTLE-STOP DINER', () => p.flags.has('diner_discount') ? DINER_MENU.map((e) => ({ ...e, cost: Math.round(e.cost * 0.75) })) : DINER_MENU)) });
      else pages.push(tag === 'break' ? '(Ida\'s on her break. The kitchen opens back up at 2:30.)' : '(The diner\'s closed. Ida cooks from 6:15 in the morning till 9 at night.)');
      choices.push({ label: 'Standing order', fn: () => openStandingOrders(game, 'mabel') });
      break;
    case 'gideon':
      choices.unshift(...forgeChoices(game, () => game.openOverlay(new ForgeMenu())));
      choices.push(...gideonChoices(game));
      // Shop at the counter, or while he's working the anvil out by the store.
      if (npc.map === 'STORE_INT' || tag === 'anvil') {
        choices.push({ label: 'Shop', fn: () => game.openOverlay(new StoreMenu(STORE_STOCK)) });
        choices.push({ label: 'Sell', fn: () => game.openOverlay(new SellMenu('gideon')) });
      }
      // Three of the twelve out: he'll temper your Sounding Bar.
      if (banked(game) >= 3 && !p.flags.has('bar_tempered')) choices.unshift({ label: 'Temper the Sounding Bar?', fn: () => {
        p.flags.add('bar_tempered'); sfx.rockHit();
        game.openOverlay(new Dialog([
          'Caleb takes the fire-boss bar, heats the point cherry-red and quenches it in the slack tub, three times, listening each time.',
          'CALEB: "There. Tempered right, a bar sings back at you. Get close to a kettle-bottom and it\'ll hum in your hand before you ever tap it. And it rings quieter. He won\'t hear it as far."',
          '(Your Sounding Bar now warns you near hidden kettle-bottoms, and taps carry less far.)',
        ]));
      } });
      else pages.push(tag === 'lunch' ? '(The Outfitter\'s closed for lunch till 1.)' : tag === 'fishing' ? '(The Outfitter closes Sunday afternoons.)' : '(The Outfitter is open 8 to 5, lunch 12 to 1. Late afternoons, Caleb works his anvil outside the store.)');
      break;
    case 'liesl':
      if (tag === 'bakery' || npc.map === 'HOUSE_MEISSGEIER') choices.push({ label: 'Bakery', fn: () => game.openOverlay(new ShopMenu("OMI LIESL'S BAKERY", () => BAKERY_STOCK)) });
      else pages.push('(Omi\'s bakery: Saturdays 9 to 1 in the Town Square, and weekday mornings at the diner till 11. Or knock, once she knows you.)');
      break;
    case 'walter':
      // He reads Josef's ledger pages to you (old Kurrent script).
      if (untranslated(game).length) choices.push({ label: 'Read the ledger?', fn: () => translatePages(game) });
      if (tag === 'drying' || tag === 'herbs' || npc.map === 'HOUSE_MEISSGEIER') choices.push({ label: 'Herbs', fn: () => game.openOverlay(new ShopMenu("OPA WALTER'S HERBS", () => HERB_STOCK)) });
      break;
    case 'matthias':
      // He'll show you how to carve a Fasnacht mask once he knows you a little (or any time on Fasnacht).
      if (!p.flags.has('taught_masks') && (hearts(game, 'matthias') >= 1 || eventOn(game.clock.day)?.id === 'fasnacht')) choices.push({ label: 'Carve a mask?', fn: () => teachMasks(game) });
      break;
    case 'pippa':
      // She wants to come down the mine. You say no. Then she makes you a badge.
      if (p.mine.kit && !p.flags.has('pippa_mine')) choices.unshift({ label: 'About the mine...', fn: () => {
        p.flags.add('pippa_mine'); p.days.pippa_mine = game.clock.day;
        game.openOverlay(new Dialog([
          'WREN: "Take me down the mine. I\'m serious. I have a flashlight AND a whistle AND Leo says I\'m brave in a way that worries him."',
          'You tell her no. Not even a little bit. Not even to the first level.',
          'WREN: "...Fine." She sulks magnificently for about four seconds. "Then I\'m making you something. Club business. Come back tomorrow."',
        ]));
      } });
      else if (p.flags.has('pippa_mine') && !p.flags.has('pippa_badge') && game.clock.day > (p.days.pippa_mine ?? 0)) choices.unshift({ label: 'The club business?', fn: () => {
        p.flags.add('pippa_badge');
        const left = game.inv.add('club_badge', 1); if (left) game.storage.add('club_badge', left);
        sfx.trustChime();
        game.openOverlay(new Dialog([
          'Wren presses a badge into your hand: a bottle cap, painted, with a safety pin glued on. "JUNIOR CRYPTID CLUB -- DEEP SEAM DIVISION."',
          'WREN: "You\'re the whole division. It\'s an honor. Breathe slow down there, okay? Leo looked it up. Breathing slow is the main thing."',
          '(The club badge steadies your breathing a little underground while you carry it.)',
        ]));
      } });
      break;
    case 'ruth':
      // A goat for the new barn, then a cow.
      choices.unshift(...ruthFarmChoices(game));
      choices.push({ label: 'Standing order', fn: () => openStandingOrders(game, 'ruth') });
      break;
    case 'barnaby':
      choices.push({ label: 'Boots & rods', fn: () => game.openOverlay(new GearMenu('barney')) });
      // After the seam is sealed: Sunday mine tours from the Lamp House.
      if (npc.map === 'LAMP_HOUSE') choices.unshift({ label: 'The tour?', fn: () => {
        const first = !p.flags.has('tour_souvenir');
        if (first) { p.flags.add('tour_souvenir'); const left = game.inv.add('coal_lump', 3); if (left) game.storage.add('coal_lump', left); }
        game.openOverlay(new Dialog([
          'ARTIE: "Pine Hollow No. 3 Mine Tours! Sundays, one to four, weather no object, it\'s always the same weather down there." He has made a little sign. It has a drawing of you on it.',
          'ARTIE: "I ride folks down to Level 1 in the cage, show \'em the haulage, the man-trip car, the alcoves. Never past Level 2. Some places you leave be."',
          ...(first ? ['ARTIE: "Here: a souvenir. Real No. 3 coal. Sell it, throw it, keep it on your mantel. That\'s three lumps, and the first ones are free."'] : []),
        ]));
      } });
      break;
    case 'clara': {
      // Her darkroom: drop the exposed rolls off, collect the negatives the next morning.
      const film = p.film;
      if (film.strips > 0) pages.unshift('DR. OKAFOR: "Your negatives are dry. Pull up a stool -- I read them with the loupe."');
      else if (film.dropRolls > 0) pages.unshift('DR. OKAFOR: "Your film is in the bath. Tomorrow morning, Ranger. A fixer bath will not be hurried."');
      if (film.strips > 0) {
        choices.unshift({ label: `Negatives (${film.strips})`, fn: () => {
          sfx.trustChime();
          game.openOverlay(new Dialog(collectFilm(game)));
        } });
      } else if (film.exposed > 0) {
        choices.unshift({ label: `Develop film (${film.exposed})`, fn: () => {
          const n = dropFilm(game);
          sfx.confirm();
          game.openOverlay(new Dialog([
            `You hand over ${n} exposed roll${n === 1 ? '' : 's'}. Amara holds them up to the window, one eye shut, and grins.`,
            'DR. OKAFOR: "Good. Real exposures, not a camera full of scenery. I will run them tonight -- developer, stop, fixer, the whole smell."',
            'DR. OKAFOR: "The university pays for the chemicals, so it is free to you. Come by in the morning and I will have your negatives and a pot of coffee."',
            '(Your negatives will be ready tomorrow morning. Talk to Amara again then.)',
          ]));
        } });
      } else if (film.dropRolls > 0) {
        choices.unshift({ label: 'My film?', fn: () => {
          game.openOverlay(new Dialog(['DR. OKAFOR: "Still in the fixer. Tomorrow morning. Go and shoot something worth developing."']));
        } });
      } else {
        choices.unshift({ label: 'Film?', fn: () => {
          game.openOverlay(new Dialog([
            'DR. OKAFOR: "I keep a darkroom above the diner. Shoot a roll, leave it with me, and I will develop it overnight."',
            `(${DARKROOM_HINT})`,
            'DR. OKAFOR: "The background of a frame says more than the subject. I read your negatives for free -- the university pays for the chemicals, and I am nosy."',
            'DR. OKAFOR: "And you do not need the animal in the frame. Tracks in soft ground, a rubbed tree, a nest of flattened grass: shoot those and I will tell you what kind of thing walks there, and when."',
            `(${WILD_HINT})`,
          ]));
        } });
      }
      choices.push({ label: 'Camera bench', fn: () => game.openOverlay(new GearMenu('clara')) });
      break;
    }
    case 'garrett':
      // Sunday: he preaches in the churchyard at eleven, weather willing.
      if (tag === 'service') choices.unshift({ label: 'The service', fn: () => churchService(game) });
      else if (tag === 'arrive') pages.push('REVEREND GARRETT: "Service at eleven. I am not starting early for one ranger, however good the company."');
      else pages.push('(Reverend Garrett rides the Elk circuit: Pine Hollow on Sundays, service at eleven in the churchyard, weather willing. Then dinner at the Whistle-Stop, and back on the road.)');
      break;
    case 'ezri':
    case 'pike':
      choices.push({ label: 'Wares', fn: () => game.openOverlay(new MerchantMenu(d.id as 'ezri' | 'pike')) });
      break;
  }
  // Gift whatever you're holding (one gift per person per day).
  const held = game.selected;
  if (isFriend(d.id) && held && giftable(held.id) && !giftedToday(game, d.id)) {
    const fid = d.id;
    choices.unshift({ label: 'Gift', fn: () => {
      const cur = game.selected;
      if (!cur || cur.id !== held.id) return;
      game.inv.removeAt(game.sel, 1);
      const r = giveGift(game, fid, d.name, held.id, held.q ?? 0);
      const thanks = badDayThanks(game, fid);
      if (thanks) r.pages.push(thanks);
      sfx.confirm();
      // Scenes go underneath so the reaction shows first.
      for (const s of [...r.scenes].reverse()) game.openOverlay(new Dialog(s));
      if (r.scenes.length) sfx.trustChime();
      game.openOverlay(new Dialog(r.pages));
    } });
  }
  // Harlan isn't one for gifts, except on his birthday.
  if (d.id === 'vance' && held && giftable(held.id) && isBirthday(game, 'vance') && p.days.eliasBday !== game.clock.day) {
    choices.unshift({ label: 'Birthday gift', fn: () => {
      const cur = game.selected;
      if (!cur || cur.id !== held.id) return;
      game.inv.removeAt(game.sel, 1);
      p.days.eliasBday = game.clock.day;
      sfx.trustChime();
      game.openOverlay(new Dialog([`HARLAN: "${birthdayLine('vance')}"`]));
    } });
  }
  // The Hollow Choir: offer a Lantern Sigil.
  choices.unshift(...choirChoices(game, d.id));
  choices.push({ label: 'Chat', fn: chat }, { label: 'Bye', fn: () => undefined });
  game.openOverlay(new Dialog(pages, choices));
  showScenes();
}

/** Lloyd Pruitt, County Office of Consolidation: the town's future rides on what you tell him. */
function inspectorTalk(game: Game): void {
  const p = game.progress;
  if (!p.flags.has('inspector_done')) {
    game.openOverlay(new Dialog([...INSPECTOR_OPEN], INSPECTOR_CHOICES(past(game)).map((c) => ({
      label: c.label,
      fn: () => {
        p.flags.add('inspector_done');
        sfx.confirm();
        game.openOverlay(new Dialog([...c.reply, ...INSPECTOR_CLOSE]));
      },
    }))));
    return;
  }
  if (game.isFestival() && !p.flags.has('funded')) {
    p.flags.add('funded');
    sfx.trustChime();
    game.openOverlay(new Dialog(p.flags.has('cut_bus')
      ? [...INSPECTOR_FESTIVAL.slice(0, 1), 'PRUITT: "The branch line and the post office are safe for good now. The bus..." He sets down the pie. "The board already voted on the bus. I\'ll fight it. I promise you I\'ll fight it."', '(Pine Hollow keeps its branch line and its post office. The school bus is still cut, for now.)']
      : [...INSPECTOR_FESTIVAL, '(Pine Hollow keeps its branch line, its school bus and its post office.)']));
    return;
  }
  game.openOverlay(new Dialog(['Pruitt: "Don\'t mind me. Just counting things."']));
}
