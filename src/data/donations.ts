/**
 * Agnes Vance's curator reactions, one per donateable item (cryptid
 * specimen drops, Valley Artifacts and Hollow Minerals), keyed by item id.
 * Each is an `AGNES:` page so it gets her portrait and voice; the
 * engine (`agnesReaction`) adds the first-donation welcome and a
 * category fallback so no donation is ever silent.
 */

export type DonationKind = 'specimen' | 'artifact' | 'mineral';

export const DONATION_LINES: Readonly<Record<string, string>> = {
  /* ---- Cryptid specimens ---- */
  jackalope_antler: 'AGNES: "[happy] Velvet still on it. The 1932 Gazette ran a jackalope photograph and the editor apologized for it the next week. I think I will write him a very late letter."',
  silver_silk: 'AGNES: "Elias wrote that the tall walkers shed this on fog nights, and that it would not burn. I am not going to test that in a building full of paper."',
  hoop_ring: 'AGNES: "A perfect circle of scales. Grandmother swore she saw one roll down the Pine Trail in 1911, and nobody in the family believed her. I am putting her name on the card."',
  squonk_tear: 'AGNES: "[sad] Old lumbermen said you could never keep a squonk, only its tears. I will label this gently. It did not choose to be the saddest thing in the woods."',
  albatwitch_core: 'AGNES: "[smirk] Gnawed to the seeds. Every orchard family in the county has blamed something small for a missing apple. Now one of them has evidence."',
  yow_tuft: 'AGNES: "[surprised] It will not lie flat under the glass. Elias saw the hound on the tracks twice and stopped walking the line at dusk after that. I understand him better now."',
  wampus_claw: 'AGNES: "The cat-woman of the old Cherokee tellings, and a claw from her cousin in our woods. I will set it on the card exactly as you found it, nothing added."',
  bolter_hook: 'AGNES: "A hook to hold a cliff. The ridge road crew in 1949 blamed a slide on something like this, and the county laughed them out of the meeting. Hm."',
  wampa_tine: 'AGNES: "[smirk] Crooked as the creature. Elias drew one in the margin of his survey book, legs short on one side, and wrote only: hill-born."',
  frog_spark: 'AGNES: "[surprised] It fizzes. Clara will want to put a meter on it, and I will let her, through the glass."',
  visitor_scale: 'AGNES: "[surprised] A wing scale, and warm. The Iowa papers said half the town saw its light. I will label it plainly and let people decide what they saw."',
  skunk_hair: 'AGNES: "[smirk] I am putting this in a sealed case and the case in the back corner. The specimen is important. So is the docent."',
  altamaha_fin: 'AGNES: "A fin ray from the lake. The Georgia rivermen tell of a humped swimmer like this, and I never thought it would find our water. The stories travel, I suppose."',
  wisp_ember: 'AGNES: "A cold flame in a jar. Our grandmothers warned children off the Glades lights at night. I am glad you did not listen to them, and I am glad you came back."',
  chessie_scale: 'AGNES: "[surprised] The size of a dinner plate. The C&O put a kitten on its calendars and named her Chessie, and here is the other one. I like ours better."',
  bessie_barbel: 'AGNES: "Soft as a paintbrush. Lake Erie has had its Bessie since the 1790s. Ours likes a tune by the old lock, and now there is something in writing."',
  pukwudgie_quill: 'AGNES: "The little people of the Wampanoag stories, who do not like to be bothered. I will set this quill down with respect, and I will not touch the point."',
  howler_horn: 'AGNES: "It rings when the furnace kicks on. The Ozark story is mostly campfire talk, a howl before bad luck. Elias wrote that it only ever came before weather."',
  slippery_oil: 'AGNES: "It beads on the glass and smells of the springs. Ole Slippery Skin was a story the old men told to keep boys out of the sulphur pools. A good story, then."',
  moth_scale: 'AGNES: "[surprised] A scale off the Mothman. Point Pleasant is a day\'s drive from here, and they have a statue. We will have a scale, and a better story about how we got it."',
  devil_membrane: 'AGNES: "Warm, still. The Leeds family story out of the Pine Barrens, and somehow one of its kind in our hemlocks. I will write the card plainly and let people be frightened on their own."',
  snally_beak: 'AGNES: "Metal-hard. The Maryland Germans painted seven-pointed stars on their barns against the Snallygaster. Opa Walter says some of ours still do. Now I know why."',
  dover_print: 'AGNES: "Those fingers. The Dover boys in 1977 drew exactly this and were teased for it all their lives. I want the card to say they were not lying."',
  grafton_hide: 'AGNES: "Pale, and cold, and blue at the edges. The Grafton paper ran the story in 1964 and the town has argued about it at every supper since. Now they can argue in a museum."',
  dwayyo_fang: 'AGNES: "Long, and yellow, and sharp. Frederick County farmers told of a wolf that walked upright. Elias heard it once, below the sawmill, and walked home the long way."',
  hodag_spine: 'AGNES: "Warm to the touch. The Wisconsin Hodag was a lumber-camp hoax, they say, a man and a carved stump. This spine was not carved by anybody."',
  goblin_alloy: 'AGNES: "No lab can name it, Clara says. The Kentucky family in 1955 ran for the police in the night, and the police came out. I will put that on the card too."',
  pigman_button: 'AGNES: "[sad] A button off his overalls. Somebody sewed that on once. Whatever he is now, I will keep the button the way I would keep any neighbor\'s."',
  flatwoods_residue: 'AGNES: "[surprised] Oily, metallic, and it stings. Flatwoods is just over the mountain in Braxton County. The boys who saw it in 1952 were sick for days. I will seal this case twice."',
  sasquatch_hair: 'AGNES: "The Elder. The Coast Salish peoples gave us the word sasq\'ets, and they had stories of this one long before we did. Their word goes on the card first."',
  static_feather: 'AGNES: "It crackles. Many Indigenous nations tell of the Thunderbird, and their stories are sacred ones. This goes in a case by itself, with nothing loud near it."',
  shimmer_thread: 'AGNES: "[stern] It hums at three in the morning, you said. Woody Derenberger told the world about Indrid Cold in 1966 and lost his peace for it. I will keep this thread quietly."',
  bray_claw: 'AGNES: "Silver-scarred. Bray Road was all over the Wisconsin papers in the nineties. Our county paper never printed a word about the one in the Old Growth, and I think that was wise."',
  frost_rim_antler: 'AGNES: "[sad] The ice will not melt. The Wendigo belongs to the Algonquian peoples, and their stories about it are about hunger and greed. I will put that on the card, not the fright."',
  shuck_fur: 'AGNES: "[surprised] Hot as a stove lid. In Suffolk they still show the scorch marks on the church door. Elias wrote about a black dog at the Crossroads, and I thought it was grief talking. It was not, was it."',
  awful_talon: 'AGNES: "Longer than my hand. Vermont mountain folk told of a griffin on the high crags, and ours came off the High Cliffs. I am going to need a bigger card."',
  sheep_fleece: 'AGNES: "[sad] The white one. It goes in the centerpiece case, and nobody will ever put iron near it."',
  seam_glimmer_scale: 'AGNES: "[surprised] No eyes at all, and pale as a peeled birch. A cave fish that learned to walk, maybe. The old miners had stories about a light in the Old Works lake; this is the first one I could put under glass."',

  /* ---- Valley Artifacts ---- */
  chert_point: 'AGNES: "[sad] Kanawha chert. Someone sat by the creek and knapped this before there was a word for West Virginia. It goes in its own case, with their name for the valley if we ever learn it."',
  rail_spike: 'AGNES: "[happy] C&O, 1903. Elias drove spikes like this for forty years, and he would tell you the grade of the steel by the ring. He would be glad to see it here."',
  carbide_lamp: 'AGNES: "[sad] A check number scratched on the bottom. A man wore this into No. 3. I will look him up in the company book before I put a card on it."',
  scrip_token: 'AGNES: "[stern] Twenty-five cents at the company store and nowhere else. Our grandparents were paid in these so they could never leave. It goes beside the payroll ledger."',
  blue_jar: 'AGNES: "[smirk] Something is still inside. Mabel thinks it is apple butter from before the war. We will not be finding out."',
  clay_marble: 'AGNES: "[happy] Every schoolyard lost a hundred of these. I lost mine to Gideon\'s brother in 1951 and I am still sore about it."',
  horseshoe: 'AGNES: "A mule\'s, from a mine team. The mules lived underground for years at a time, and the men loved them. Danny named one. I will put her name on the card."',
  uniform_button: 'AGNES: "An eagle button. These hills split down the middle in that war, brother from brother. The card will say so, and it will not pick a side."',
  medicine_bottle: 'AGNES: "[smirk] Dr. Halstead\'s Mountain Tonic. Cures catarrh, melancholy and fits. Mostly whiskey. My grandmother kept a bottle for melancholy, and I believe it worked about as well as anything."',
  doll_hand: 'AGNES: "[sad] Fingers still curled. Some child loved that doll to pieces, and someone kept the pieces. I will hold it with both hands."',
  millstone_chip: 'AGNES: "[happy] French burr, from the old gristmill. You can feel the dressing grooves. The valley lived on that buckwheat, and the Festival still does."',
  tin_engine: 'AGNES: "[happy] C&O blue. It still rolls, if you push it. I am going to let Sam push it once before it goes behind glass. Just once."',

  /* ---- Hollow Minerals ---- */
  fools_gold: 'AGNES: "[smirk] Pyrite, square as dice. My father carried a pocketful home in 1938 and my mother laughed until she cried. He kept it on the mantel for spite."',
  smoky_quartz: 'AGNES: "Woodsmoke in stone. Gideon says the dark is from old radiation in the rock, quietly, over a very long time. Like most things in this valley."',
  banded_agate: 'AGNES: "Rings like a slow tree. The Society has wanted a good agate since 1961. Put a sticker in the guest book: we finally have one."',
  petrified_wood: 'AGNES: "A forest that stood here three hundred million years ago. The coal under the town is the rest of it. Everything we have, we owe to old trees."',
  bog_iron: 'AGNES: "Bog iron. The first ironworks in the valley smelted this, before anyone thought to dig. Gideon will want it back. He cannot have it."',
  amethyst: 'AGNES: "[happy] Moonlight color. Pippa will press her nose to the glass, and I will let her, and I will clean the glass after."',
  fluorite: 'AGNES: "Clara put her lamp on it and it glowed violet, which she found far more exciting than I did. I will put a little lamp in the case for the children."',
  calcite: 'AGNES: "It doubles everything. Pippa says it shows you the other world. I looked through it at the Society and saw two of everything I have to dust."',
  jasper: 'AGNES: "Creek-tumbled, smooth as a worry stone. I may have held it a little longer than a curator should."',
  fern_fossil: 'AGNES: "A fern frond pressed between coal seams. The miners found these at the face and brought them up in their dinner buckets for the children. This one goes by the mine wing."',
  mica: 'AGNES: "A mica book. Our first stove had a mica window, and I used to watch the fire through it instead of doing my lessons."',
  garnet: 'AGNES: "A mountain ruby. The old-timers swore you could find them after a hard rain on the Ridge. You have found one, so I suppose they were right."',
};

/** Prepended the first time anything at all is donated. */
export const FIRST_DONATION = 'AGNES: "[happy] Our very first donation in years. I am dusting off the first glass case for it. Thank you for keeping the Society\'s doors open."';

/** Used for any donateable item without a line of its own. */
export const DONATION_FALLBACK: Record<DonationKind, string> = {
  specimen: 'AGNES: "Another one for the glass. Elias would have filled a whole notebook page on this. I will write the card myself."',
  artifact: 'AGNES: "A piece of the valley that would have stayed in the ground. I will clean it gently and find out whose it was."',
  mineral: 'AGNES: "Out of our own hills. I will label it properly, and Gideon will come by to argue about the label."',
};

/** Agnes's pages for one donation: the welcome (first ever), then her reaction. */
export function agnesReaction(itemId: string, kind: DonationKind, totalDonations: number): string[] {
  const out: string[] = [];
  if (totalDonations === 1) out.push(FIRST_DONATION);
  out.push(DONATION_LINES[itemId] ?? DONATION_FALLBACK[kind]);
  return out;
}

/** Every donation the Society holds: specimens plus both wings. */
export function totalDonations(donations: number, artifacts: number, minerals: number): number {
  return donations + artifacts + minerals;
}
