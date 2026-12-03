/** Wearable outfits & hats for the modular player renderer. */

export type OutfitStyle = 'jacket' | 'flannel' | 'slicker' | 'cloak' | 'mantle' | 'suit' | 'apron'
  | 'tee' | 'dress' | 'gown' | 'stripes' | 'union' | 'blazer' | 'overalls' | 'camo' | 'preacher';
export type HatStyle = 'none' | 'cap' | 'bucket' | 'antlers' | 'goggles' | 'crown' | 'headphones' | 'mask' | 'alpine' | 'kerchief' | 'minercap' | 'respirator'
  | 'beanie' | 'sunhat' | 'tophat' | 'cowboy' | 'flowers' | 'veil' | 'stripecap' | 'widebrim' | 'brakeman' | 'foil' | 'souwester'
  /** The Hollow Choir: a deep hood, and a carved mask pushed up on the forehead by day. */
  | 'hood' | 'maskup';

/** What's below the waist, when an outfit brings its own (default: the body's jeans and boots). */
export interface Legs {
  /** pants: plain; ripped: knees out; stripes: banded; skirt: knee-length (bare legs below); gown: to the floor. */
  kind: 'pants' | 'ripped' | 'stripes' | 'skirt' | 'gown';
  main: number;
  shade: number;
  /** Shoes (default: the body's boots). */
  boot?: number;
}
/** Which face a carved Fasnacht mask has. */
export type MaskFace = 'goat' | 'owl' | 'bear' | 'stag' | 'krampus' | 'moth';

export interface OutfitDef {
  id: string;
  name: string;
  style: OutfitStyle;
  main: number;
  shade: number;
  trim: number;
  accent: number;
  starter: boolean;
  source: string;
  legs?: Legs;
}

export interface HatDef {
  id: string;
  name: string;
  style: HatStyle;
  main: number;
  shade: number;
  accent: number;
  starter: boolean;
  source: string;
  mask?: MaskFace;
}

export const OUTFITS: readonly OutfitDef[] = [
  { id: 'ranger_jacket', name: 'Ranger Jacket', style: 'jacket', main: 3, shade: 2, trim: 8, accent: 6, starter: true, source: 'Standard issue.' },
  { id: 'chore_coat', name: 'Chore Coat & Jeans', style: 'jacket', main: 8, shade: 9, trim: 1, accent: 7, starter: true, source: 'Your own clothes: duck canvas, brass buttons, a corduroy collar.' },
  { id: 'red_flannel', name: 'Red Flannel & Jeans', style: 'flannel', main: 11, shade: 10, trim: 0, accent: 7, starter: true, source: 'Comfy and warm.' },
  { id: 'sundress', name: 'Sundress & Sandals', style: 'dress', main: 13, shade: 12, trim: 6, accent: 11, starter: true, source: 'Your own clothes: cornflower-blue cotton with little white and red flowers.', legs: { kind: 'skirt', main: 13, shade: 12, boot: 9 } },
  { id: 'sunday_suit', name: 'Sunday Suit', style: 'blazer', main: 1, shade: 0, trim: 6, accent: 11, starter: true, source: 'Your own clothes: charcoal wool, a white shirt and a red tie. Funerals, weddings, court.', legs: { kind: 'pants', main: 1, shade: 0, boot: 0 } },
  { id: 'tee_ripped', name: 'Band Tee & Ripped Jeans', style: 'tee', main: 0, shade: 1, trim: 11, accent: 7, starter: true, source: 'Your own clothes: a faded concert tee and jeans gone at both knees.', legs: { kind: 'ripped', main: 13, shade: 12, boot: 6 } },
  { id: 'union_suit', name: 'Red Union Suit', style: 'union', main: 11, shade: 10, trim: 6, accent: 7, starter: true, source: 'Long johns, one piece, a button flap round back. Somebody\'s grandpa would be proud.', legs: { kind: 'pants', main: 11, shade: 10, boot: 10 } },
  { id: 'prison_stripes', name: 'Prisoner Stripes', style: 'stripes', main: 6, shade: 0, trim: 7, accent: 0, starter: true, source: 'Old-time jailhouse stripes. You swear it\'s a costume.', legs: { kind: 'stripes', main: 6, shade: 0, boot: 0 } },
  { id: 'black_gown', name: 'Black Evening Gown', style: 'gown', main: 0, shade: 1, trim: 15, accent: 14, starter: true, source: 'Floor-length black satin. Wildly impractical for fire-watch.', legs: { kind: 'gown', main: 0, shade: 1, boot: 0 } },
  { id: 'white_gown', name: 'White Wedding Gown', style: 'gown', main: 6, shade: 13, trim: 7, accent: 15, starter: true, source: 'Lace and satin, a long train. Somebody\'s story, surely.', legs: { kind: 'gown', main: 6, shade: 13, boot: 6 } },
  { id: 'bib_overalls', name: 'Bib Overalls & Tee', style: 'overalls', main: 12, shade: 1, trim: 6, accent: 8, starter: true, source: 'Your own clothes: denim bibs, brass buckles, a white tee.', legs: { kind: 'pants', main: 12, shade: 1 } },
  { id: 'camo_blaze', name: 'Camo & Blaze Orange', style: 'camo', main: 3, shade: 2, trim: 9, accent: 8, starter: true, source: 'Deer-season best: woodland camo under a blaze-orange vest.', legs: { kind: 'pants', main: 3, shade: 2, boot: 9 } },
  { id: 'cruiser_flannel', name: "Timber Cruiser's Flannel", style: 'flannel', main: 11, shade: 0, trim: 8, accent: 7, starter: false, source: 'Found in the great hollow stump, in a grassy clearing in the Old Growth\'s southwest.' },
  { id: 'oilskins', name: 'Bog-Wader Oilskins', style: 'slicker', main: 8, shade: 9, trim: 1, accent: 7, starter: false, source: 'Found on a lonely hummock in the Glades\' southeast marsh.', legs: { kind: 'pants', main: 3, shade: 2, boot: 2 } },
  { id: 'loden_coat', name: 'Allgaeu Loden Coat', style: 'slicker', main: 3, shade: 2, trim: 9, accent: 6, starter: false, source: 'Rail Pass, the High Barrens: from Omi Liesl, by way of Opa Walter\'s hut.', legs: { kind: 'pants', main: 1, shade: 0, boot: 9 } },
  { id: 'fisherman_sweater', name: "Cable-Knit Fisherman's Sweater", style: 'jacket', main: 6, shade: 13, trim: 15, accent: 12, starter: false, source: 'Rail Pass, Tidewater: from Captain Maeve Callahan, for the Hinton.', legs: { kind: 'pants', main: 12, shade: 1, boot: 9 } },
  { id: 'elias_coat', name: "Elias's Wool Coat", style: 'jacket', main: 9, shade: 10, trim: 6, accent: 8, starter: false, source: 'From Mabel, at 4 hearts. Patched at both elbows.' },
  { id: 'frog_slicker', name: 'Loveland Frog Slicker', style: 'slicker', main: 4, shade: 3, trim: 8, accent: 7, starter: false, source: 'Historical Society: 10 donations.' },
  { id: 'yow_cloak', name: 'Snarly Yow Shadow Cloak', style: 'cloak', main: 0, shade: 1, trim: 12, accent: 11, starter: false, source: 'Historical Society: 15 donations.' },
  { id: 'wendigo_mantle', name: 'Wendigo Antler Mantle', style: 'mantle', main: 1, shade: 2, trim: 6, accent: 7, starter: false, source: 'Historical Society: 28 donations.' },
  { id: 'shimmer_suit', name: "Indrid Cold's Shimmer Suit", style: 'suit', main: 3, shade: 2, trim: 5, accent: 5, starter: false, source: 'Historical Society: 36 donations.' },
  { id: 'miner_coveralls', name: "Canvas Miner's Coveralls", style: 'apron', main: 12, shade: 1, trim: 8, accent: 7, starter: false, source: 'The Lamp House locker.' },
  { id: 'fireboss_slicker', name: 'Fire-Boss Oilskin Slicker', style: 'slicker', main: 1, shade: 0, trim: 8, accent: 7, starter: false, source: 'The Deep Seam: 6 tags banked.' },
  { id: 'lapel_tag', name: "Walter's Brass Lapel Tag", style: 'jacket', main: 2, shade: 1, trim: 8, accent: 7, starter: false, source: 'From Opa Walter, after the Deep Seam is sealed.' },
  // Valley Resonance: path-exclusive (perks only while you walk that path).
  { id: 'steward_mantle', name: "Ranger Steward's Mantle", style: 'mantle', main: 3, shade: 2, trim: 8, accent: 6, starter: false, source: 'From Agnes, for keeping the quiet (Act III+).' },
  { id: 'moth_cloak', name: 'Moth-Wing Cloak', style: 'cloak', main: 0, shade: 12, trim: 14, accent: 11, starter: false, source: 'Left on your porch the morning after the Hollow Choir was founded.' },
];

/** Townsfolk clothing (never in the player's wardrobe). */
export const NPC_OUTFITS: readonly OutfitDef[] = [
  { id: 'npc_cardigan', name: 'Cardigan', style: 'jacket', main: 14, shade: 10, trim: 6, accent: 15, starter: false, source: 'npc' },
  { id: 'npc_conductor', name: 'Conductor Vest', style: 'jacket', main: 12, shade: 1, trim: 8, accent: 6, starter: false, source: 'npc' },
  { id: 'npc_diner_apron', name: 'Diner Apron', style: 'apron', main: 11, shade: 10, trim: 6, accent: 6, starter: false, source: 'npc' },
  { id: 'npc_smith_apron', name: 'Leather Apron', style: 'apron', main: 1, shade: 0, trim: 8, accent: 9, starter: false, source: 'npc' },
  { id: 'npc_labcoat', name: 'Field Lab Coat', style: 'slicker', main: 6, shade: 13, trim: 12, accent: 12, starter: false, source: 'npc' },
  { id: 'npc_kid_green', name: 'Club Jacket', style: 'jacket', main: 4, shade: 3, trim: 7, accent: 11, starter: false, source: 'npc' },
  { id: 'npc_kid_amber', name: 'Club Jacket', style: 'jacket', main: 8, shade: 9, trim: 7, accent: 6, starter: false, source: 'npc' },
  { id: 'npc_apprentice', name: 'Work Shirt', style: 'flannel', main: 12, shade: 1, trim: 0, accent: 6, starter: false, source: 'npc' },
  { id: 'npc_ezri', name: 'Apothecary Robe', style: 'cloak', main: 14, shade: 2, trim: 15, accent: 7, starter: false, source: 'npc' },
  { id: 'npc_housecoat', name: 'Housecoat', style: 'apron', main: 13, shade: 12, trim: 7, accent: 11, starter: false, source: 'npc' },
  { id: 'npc_county', name: 'County Windbreaker', style: 'jacket', main: 13, shade: 12, trim: 6, accent: 1, starter: false, source: 'npc' },
  { id: 'npc_dirndl', name: 'Baker\'s Apron', style: 'apron', main: 6, shade: 13, trim: 10, accent: 11, starter: false, source: 'npc' },
  { id: 'npc_carver', name: 'Carver\'s Smock', style: 'flannel', main: 3, shade: 2, trim: 8, accent: 7, starter: false, source: 'npc' },
  { id: 'npc_loden', name: 'Loden Jacket', style: 'jacket', main: 2, shade: 1, trim: 8, accent: 11, starter: false, source: 'npc' },
  { id: 'npc_furs', name: 'Belsnickel Furs', style: 'cloak', main: 9, shade: 10, trim: 1, accent: 8, starter: false, source: 'npc' },
  { id: 'npc_krampus', name: 'Krampus Furs', style: 'cloak', main: 0, shade: 1, trim: 10, accent: 11, starter: false, source: 'npc' },
  { id: 'npc_collector', name: 'Plum Overcoat', style: 'cloak', main: 10, shade: 0, trim: 15, accent: 8, starter: false, source: 'npc' },
  { id: 'npc_wireless', name: 'Company Fleece Vest', style: 'jacket', main: 11, shade: 10, trim: 6, accent: 1, starter: false, source: 'npc' },
  { id: 'npc_pike', name: 'Machinist Coat', style: 'slicker', main: 12, shade: 1, trim: 8, accent: 7, starter: false, source: 'npc' },
  // shade is the suspenders (rust leather, so they read against the black coat at 24px).
  // The Hollow Choir: Tier 2 keepers' loden shawls, Tier 3's slate-green hooded cloaks.
  { id: 'npc_choir_shawl', name: 'Loden Shawl', style: 'mantle', main: 2, shade: 1, trim: 8, accent: 11, starter: false, source: 'npc' },
  { id: 'npc_choir_cloak', name: 'Slate-Green Cloak', style: 'cloak', main: 2, shade: 1, trim: 3, accent: 5, starter: false, source: 'npc' },
  { id: 'npc_preacher', name: 'Circuit Rider Black', style: 'preacher', main: 0, shade: 9, trim: 6, accent: 8, starter: false, source: 'npc', legs: { kind: 'pants', main: 0, shade: 1, boot: 0 } },
];

export const NPC_HATS: readonly HatDef[] = [
  { id: 'npc_bowler', name: 'Bowler', style: 'tophat', main: 1, shade: 0, accent: 14, starter: false, source: 'npc' },
  { id: 'npc_conductor_cap', name: 'Conductor Cap', style: 'cap', main: 12, shade: 1, accent: 8, starter: false, source: 'npc' },
  { id: 'npc_captain', name: 'Captain Cap', style: 'cap', main: 1, shade: 0, accent: 7, starter: false, source: 'npc' },
  { id: 'npc_red_cap', name: 'Red Cap', style: 'cap', main: 11, shade: 10, accent: 7, starter: false, source: 'npc' },
  { id: 'npc_explorer', name: 'Explorer Hat', style: 'bucket', main: 8, shade: 9, accent: 3, starter: false, source: 'npc' },
  { id: 'npc_headphones', name: 'Headphones', style: 'headphones', main: 1, shade: 1, accent: 11, starter: false, source: 'npc' },
  { id: 'npc_county_cap', name: 'County Cap', style: 'cap', main: 12, shade: 1, accent: 6, starter: false, source: 'npc' },
  { id: 'npc_alpine', name: 'Alpine Hat', style: 'alpine', main: 2, shade: 1, accent: 11, starter: false, source: 'npc' },
  { id: 'npc_kerchief', name: 'Head Kerchief', style: 'kerchief', main: 11, shade: 10, accent: 6, starter: false, source: 'npc' },
  { id: 'npc_fur_hood', name: 'Fur Hood', style: 'bucket', main: 10, shade: 1, accent: 9, starter: false, source: 'npc' },
  { id: 'npc_krampus_mask', name: 'Krampus Mask', style: 'mask', mask: 'krampus', main: 0, shade: 1, accent: 7, starter: false, source: 'npc' },
  { id: 'npc_mask_goat', name: 'Goat Mask', style: 'mask', mask: 'goat', main: 6, shade: 13, accent: 8, starter: false, source: 'npc' },
  { id: 'npc_mask_owl', name: 'Owl Mask', style: 'mask', mask: 'owl', main: 9, shade: 10, accent: 7, starter: false, source: 'npc' },
  { id: 'npc_mask_bear', name: 'Bear Mask', style: 'mask', mask: 'bear', main: 1, shade: 0, accent: 9, starter: false, source: 'npc' },
  { id: 'npc_mask_stag', name: 'Stag Mask', style: 'mask', mask: 'stag', main: 8, shade: 9, accent: 7, starter: false, source: 'npc' },
  { id: 'npc_pike_goggles', name: 'Brass Goggles', style: 'goggles', main: 0, shade: 1, accent: 8, starter: false, source: 'npc' },
  { id: 'npc_widebrim', name: 'Wide-Brim Black Hat', style: 'widebrim', main: 0, shade: 1, accent: 1, starter: false, source: 'npc' },
  { id: 'npc_choir_hood', name: 'Choir Hood', style: 'hood', main: 2, shade: 1, accent: 5, starter: false, source: 'npc' },
  // Each keeper's carved mask, down over the face at dusk and pushed up on the forehead by day.
  ...(['goat', 'owl', 'bear', 'stag', 'moth'] as const).flatMap((f): HatDef[] => {
    const [main, shade, accent] = f === 'goat' ? [6, 13, 8] : f === 'owl' ? [9, 10, 7] : f === 'bear' ? [1, 0, 9] : f === 'stag' ? [8, 9, 7] : [0, 1, 11];
    return [
      { id: `npc_choir_mask_${f}`, name: 'Folk Mask', style: 'mask', mask: f, main, shade, accent, starter: false, source: 'npc' },
      { id: `npc_choir_maskup_${f}`, name: 'Folk Mask (pushed up)', style: 'maskup', mask: f, main, shade, accent, starter: false, source: 'npc' },
    ];
  }),
];

export const HATS: readonly HatDef[] = [
  { id: 'none', name: 'No Hat', style: 'none', main: 0, shade: 0, accent: 0, starter: true, source: '' },
  { id: 'ranger_cap', name: 'Ranger Cap', style: 'cap', main: 3, shade: 2, accent: 8, starter: true, source: 'Standard issue.' },
  { id: 'bucket_hat', name: 'Bucket Hat', style: 'bucket', main: 8, shade: 9, accent: 10, starter: true, source: 'Keeps the sun off.' },
  { id: 'trucker_cap', name: 'Trucker Cap', style: 'cap', main: 6, shade: 11, accent: 11, starter: true, source: 'Mesh back, a feed-store patch on the front.' },
  { id: 'beanie', name: 'Knit Beanie', style: 'beanie', main: 11, shade: 10, accent: 6, starter: true, source: 'Ribbed wool with a pom-pom.' },
  { id: 'sun_hat', name: 'Straw Sun Hat', style: 'sunhat', main: 8, shade: 9, accent: 11, starter: true, source: 'Wide straw brim, a red ribbon band.' },
  { id: 'top_hat', name: 'Top Hat', style: 'tophat', main: 0, shade: 1, accent: 11, starter: true, source: 'Tall, black, and a little dusty.' },
  { id: 'cowboy_hat', name: 'Cowboy Hat', style: 'cowboy', main: 9, shade: 10, accent: 1, starter: true, source: 'Sweat-stained felt with a pinched crown.' },
  { id: 'flower_crown', name: 'Flower Crown', style: 'flowers', main: 11, shade: 4, accent: 7, starter: true, source: 'Wild roses, black-eyed Susans and fern.' },
  { id: 'bridal_veil', name: 'Bridal Veil', style: 'veil', main: 15, shade: 6, accent: 11, starter: true, source: 'Tulle and a ring of tiny flowers.' },
  { id: 'stripe_cap', name: 'Jailhouse Cap', style: 'stripecap', main: 6, shade: 0, accent: 0, starter: true, source: 'Goes with the stripes.' },
  { id: 'jackalope_cap', name: 'Jackalope Antler Cap', style: 'antlers', main: 9, shade: 10, accent: 7, starter: false, source: 'Historical Society: 5 donations.' },
  { id: 'mothman_goggles', name: 'Mothman Goggles', style: 'goggles', main: 0, shade: 1, accent: 11, starter: false, source: 'Historical Society: 20 donations.' },
  { id: 'antler_crown', name: 'Wendigo Antler Crown', style: 'crown', main: 1, shade: 6, accent: 7, starter: false, source: 'Historical Society: 28 donations.' },
  { id: 'mask_goat', name: 'Goat Mask', style: 'mask', mask: 'goat', main: 6, shade: 13, accent: 8, starter: false, source: 'Carved at the Workbench (Matthias taught you).' },
  { id: 'mask_owl', name: 'Owl Mask', style: 'mask', mask: 'owl', main: 9, shade: 10, accent: 7, starter: false, source: 'Carved at the Workbench (Matthias taught you).' },
  { id: 'mask_bear', name: 'Bear Mask', style: 'mask', mask: 'bear', main: 1, shade: 0, accent: 9, starter: false, source: 'Carved at the Workbench (Matthias taught you).' },
  { id: 'miner_cap', name: 'Hard-Boiled Leather Cap', style: 'minercap', main: 9, shade: 10, accent: 8, starter: false, source: 'The Lamp House locker.' },
  { id: 'brattice_respirator', name: 'Wet-Wool Respirator & Goggles', style: 'respirator', main: 13, shade: 12, accent: 8, starter: false, source: 'The Deep Seam: Level 2 first-aid box.' },
  { id: 'brakeman_cap', name: "C&O Brakeman's Cap & Kerchief", style: 'brakeman', main: 6, shade: 12, accent: 11, starter: false, source: 'Found in the trackman\'s chest at the dead end of the town tracks, past the station.' },
  { id: 'tinfoil_hat', name: 'Tin-Foil Quiet Zone Hat', style: 'foil', main: 6, shade: 13, accent: 15, starter: false, source: 'Found behind the generator shed at the Radio Tower.' },
  { id: 'mothman_mask', name: 'Mothman Festival Mask', style: 'mask', mask: 'moth', main: 0, shade: 1, accent: 11, starter: false, source: 'Found in a gap in the orchard wall: the Junior Cryptid Club\'s stash.' },
  { id: 'souwester_hat', name: "Yellow Oilskin Sou'wester", style: 'souwester', main: 7, shade: 8, accent: 9, starter: false, source: 'Rail Pass, Tidewater: from Mrs. Pearce, for logging three of the bay\'s creatures.' },
  { id: 'tyrolean_hat', name: 'Tyrolean Felt Hat', style: 'alpine', main: 2, shade: 1, accent: 8, starter: false, source: 'Rail Pass, the High Barrens: from the depot agent, for logging all six.' },
  { id: 'ranger_mask', name: "Ranger's Mask", style: 'mask', mask: 'stag', main: 3, shade: 2, accent: 7, starter: false, source: 'Carved for you by Matthias, at 4 hearts.' },
  // Valley Resonance: path-exclusive (perks only while you walk that path).
  { id: 'archivist_lens', name: "Agnes's Archivist Lens", style: 'goggles', main: 8, shade: 9, accent: 13, starter: false, source: 'From Agnes, after fifteen gentle logs (Keep the Quiet).' },
  { id: 'lantern_hood', name: 'Red-Eyed Lantern Hood', style: 'hood', main: 0, shade: 1, accent: 11, starter: false, source: 'From the Hollow Choir, when your path locked.' },
];

export function outfitById(id: string): OutfitDef {
  return OUTFITS.find((o) => o.id === id) ?? NPC_OUTFITS.find((o) => o.id === id) ?? OUTFITS[0];
}

export function hatById(id: string): HatDef {
  return HATS.find((h) => h.id === id) ?? NPC_HATS.find((h) => h.id === id) ?? HATS[0];
}

/** Gameplay perks granted while a Historical Society reward is worn. */
export const OUTFIT_PERKS: Readonly<Record<string, string>> = {
  jackalope_cap: '+15% trail speed; skittish meadow cryptids startle less.',
  frog_slicker: 'Immune to rain & bog slowdowns; +20% water cryptid spawns.',
  yow_cloak: 'Halves initial Startle at Night & in the Witching Hour.',
  mothman_goggles: 'Thermal vision: pierces mist shields; brighter lantern in fog & dark.',
  wendigo_mantle: 'Apex Presence: predators never force you to retreat.',
  antler_crown: 'Apex Presence (pairs with the Wendigo Mantle).',
  shimmer_suit: '2x Rare Variant spawns everywhere; 25% off in every shop.',
  mask_goat: 'Fasnacht: wear it to the parade and folks will play along.',
  mask_owl: 'Fasnacht: wear it to the parade and folks will play along.',
  mask_bear: 'Fasnacht: wear it to the parade and folks will play along.',
  miner_coveralls: 'Canvas and rivets. Pairs with the leather cap.',
  miner_cap: 'A hard-boiled leather cap with a lamp bracket.',
  brattice_respirator: 'Breath lasts far longer in chokedamp and haze; lets you reach the crosscut buckets.',
  fireboss_slicker: 'Underground: seep drips roll off; tools cost less energy below.',
  lapel_tag: 'Calm breathing: slowly restores energy while worn. Walter, Gideon, Ruth and Elias notice it.',
  brakeman_cap: '+10% walking speed along railroad ties. Barney approves.',
  tinfoil_hat: 'Cleaner Static Radio tuning (+Trust in encounters, one more turn of the dial at the Crossroads).',
  mothman_mask: 'Pippa and Sam\'s papier-mache Mothman. Townsfolk will do a double take.',
  oilskins: 'Waxed canvas and waders: no extra energy drain for working in the rain.',
  cruiser_flannel: 'Heavy 1920s plaid: axe swings land 10% faster.',
  ranger_mask: 'Carved by Matthias. Shy cryptids find a still, masked face less alarming (-5 starting Startle).',
  steward_mantle: 'Keep the Quiet only: every encounter starts 10 Startle calmer.',
  archivist_lens: 'Keep the Quiet only: a Gold photo needs 10 less Trust.',
  moth_cloak: 'Hollow Choir only: night encounters start at +10 Trust.',
  lantern_hood: 'Hollow Choir only: rare variants a quarter likelier after dark.',
};
