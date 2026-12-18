/**
 * Heart scenes: as you become friends with the townsfolk, each of them shows you
 * a piece of Harlan Vance's story. A scene plays when you walk into the right
 * place at the right time with enough hearts (half hearts count: 3.5 = 350
 * friendship points). The townsperson steps in beside you for it, wherever their
 * day had them; afterwards they go back to their routine.
 *
 * Scenes for each person play in order. Some hand you a keepsake, a flag or a
 * coat for your wardrobe. The kids' 2.5-heart scene is a small rescue (see
 * engine/heartScenes.ts).
 */
import type { MapId } from './mapgen';
import type { FriendId } from './friends';

export interface SceneTime { minutes: number; weekday: string; season: string; wet: boolean; fog: boolean; storm: boolean }

export interface HeartScene {
  id: string;
  /** Whose friendship unlocks it ('kids' = Wren or Leo, whichever you're closer to). */
  who: FriendId | 'kids';
  /** Hearts needed (half hearts allowed). */
  hearts: number;
  map: MapId;
  /** Where on the map (centre + radius in tiles); omitted = anywhere on that map. */
  near?: [number, number, number];
  when: (t: SceneTime) => boolean;
  /** Where and when, for the Journal. */
  hint: string;
  /** Short label for the Journal. */
  title: string;
  lines: string[];
  /** Played instead once Harlan is home (after the finale), where the original would talk as if he's still missing. */
  post?: string[];
  give?: [string, number];
  flag?: string;
  wear?: string;
  /** A scene with gameplay instead of only words. */
  special?: 'rescue';
}

const h = (hh: number, mm = 0) => hh * 60 + mm;
const between = (t: SceneTime, a: number, b: number) => t.minutes >= a && t.minutes < b;
const MORNING = (t: SceneTime) => between(t, h(6), h(12));
const AFTERNOON = (t: SceneTime) => between(t, h(12), h(17));
const DUSK = (t: SceneTime) => between(t, h(17), h(20, 30));
const NIGHT = (t: SceneTime) => between(t, h(20), h(26));

/** Townsfolk who step into each scene. */
export const SCENE_CAST: Record<HeartScene['who'], string[]> = {
  agnes: ['agnes'], barnaby: ['barnaby'], mabel: ['mabel'], gideon: ['gideon'], clara: ['clara'],
  pippa: ['pippa'], sam: ['sam'], toby: ['toby'], ruth: ['ruth'], kids: ['pippa', 'sam'],
  liesl: ['liesl'], matthias: ['matthias'], walter: ['walter'],
};

export const HEART_SCENES: readonly HeartScene[] = [
  /* ---------------- Nora Vance ---------------- */
  {
    id: 'agnes1', hint: 'Museum, afternoons', who: 'agnes', hearts: 1, map: 'MUSEUM_INT', when: AFTERNOON, title: 'The badge in the drawer',
    post: [
      "Nora beckons you behind the front desk and opens a drawer she keeps locked.",
      "Inside, on green felt: a brass C&O badge. TRACK FOREMAN -- E. VANCE -- 34 YEARS.",
      "[happy] NORA: \"I was going to put it in a case. I could never decide which wing a brother goes in.\" She smiles. \"He's home now. Sunday, at breakfast, in front of the whole diner, I'm pinning it on him myself. He'll hate it. Come watch.\"",
    ],
    lines: [
      'Nora beckons you behind the front desk and opens a drawer she keeps locked.',
      'Inside, on green felt: a brass C&O badge. TRACK FOREMAN -- E. VANCE -- 34 YEARS.',
      '[sad] NORA: "Thirty-four years of service and they gave him a badge and a cake. I was going to put it in a case. I could never decide which wing a brother goes in."',
      'She closes the drawer gently. "Not yet, I think. Not until he can see it."',
    ],
  },
  {
    id: 'agnes2', hint: 'Her cottage, 8-10 PM', who: 'agnes', hearts: 2, map: 'HOUSE_VANCE', when: (t) => between(t, h(20), h(22)), title: 'The letters on her desk',
    post: [
      "Nora's writing desk is stacked with envelopes, three autumns' worth, every one addressed \"To Harlan, wherever he's gotten to.\" None of them stamped.",
      "NORA: \"I gave him the whole stack his first night home. He read every one at the kitchen table till the lamp ran dry.\"",
      "[happy] NORA: \"Now he writes back. One a week. We live in the same house, dear. It's ridiculous.\" She straightens the stack. \"I love it.\"",
    ],
    lines: [
      'Nora\'s writing desk is stacked with envelopes. Every one is addressed "To Harlan, wherever he\'s gotten to." None of them are stamped.',
      '[sad] NORA: "One a week. Three autumns. Folks say the Barrens took him. I say he\'s stubborn. So I write, and there\'s nowhere to send them."',
      '[sad] NORA: "Amara thinks she hears him on the radio some nights. I\'m afraid to believe her. If I believe her and I\'m wrong..." She doesn\'t finish.',
      'She straightens the stack. "Don\'t tell Ida. She\'d march them up there herself."',
    ],
  },
  {
    id: 'agnes3', hint: 'Miners\' Memorial, dusk', who: 'agnes', hearts: 3.5, map: 'PINE_HOLLOW_TOWN', near: [38, 26, 3], when: DUSK, title: 'At the Miners\' Memorial',
    lines: [
      'Nora is standing at the Miners\' Memorial, a hand on the cold bronze. She doesn\'t look round.',
      '[sad] NORA: "Daniel. Danny. Our little brother. He went down No. 3 the morning of the collapse, March of \'78. They brought up fourteen men. They never brought up Danny."',
      'NORA: "Harlan was out walking track that morning. He\'s never forgiven himself for being somewhere else. I think that\'s why he needed so badly to save something. The town. Anything."',
      'She touches a name on the newer bronze strip below the 1914 names: D. VANCE, 1978. "Somebody keeps putting ramps here. I think it\'s Esther. I\'ve never asked."',
    ],
  },
  {
    id: 'agnes4', hint: 'Archive Basement, night', who: 'agnes', hearts: 5, map: 'MUSEUM_BASEMENT', when: NIGHT, give: ['radio_key', 1], title: 'The brass radio key',
    post: [
      "Nora is in the Archive by lamplight, a box open on the map table. She holds up a small brass Morse key.",
      "NORA: \"From the warden cabin's old set. Harlan left it with me the night before the storm. He said, 'If I don't come back, give it to somebody who'll keep listening.'\"",
      "[happy] NORA: \"He came back. And he says it's yours all the same.\" She closes your fingers around it. \"It was always going to be you, {name}.\"",
      "(You received Harlan's Brass Radio Key.)",
    ],
    lines: [
      'Nora is in the Archive by lamplight, a box open on the map table. She holds up a small brass Morse key.',
      'NORA: "From the warden cabin\'s old set. Harlan brought it down the night before the storm and left it with me. He said, \'If I don\'t come back, give it to somebody who\'ll keep listening.\'"',
      '[happy] NORA: "I\'ve been waiting three years to decide who that is." She closes your fingers around it. "It\'s you, {name}. It was always going to be you."',
      '(You received Harlan\'s Brass Radio Key. Your porch radio can reach the ridge.)',
    ],
  },
  /* ---------------- Arthur "Artie" Finch ---------------- */
  {
    id: 'barney1', hint: 'Station, Friday late afternoon', who: 'barnaby', hearts: 1, map: 'PINE_HOLLOW_TOWN', near: [66, 34, 5], when: (t) => t.weekday === 'Fri' && between(t, h(16, 30), h(18)), title: 'Friday checkers',
    lines: [
      'Artie has a checkerboard set up on an upturned crate by the ticket booth. Only one chair is pulled up to it.',
      '[smirk] ARTIE: "Fridays, Harlan and me played checkers on this crate, every week for twenty-two years. He cheated. Badly. On purpose, so I\'d catch him and feel clever."',
      '[happy] ARTIE: "I still set it up Fridays. Habit. ...Care for a game? I\'ll go easy. I won\'t, but I\'ll say I will."',
    ],
  },
  {
    id: 'barney2', hint: 'Behind the station, night', who: 'barnaby', hearts: 2, map: 'PINE_HOLLOW_TOWN', near: [64, 30, 5], when: NIGHT, title: 'The 1978 shipping ledger',
    lines: [
      'In the dark of the old freight shed behind the station, Artie thumbs open a mildewed ledger by lantern light.',
      '[stern] ARTIE: "The growling crate. Everybody thinks I made it up. October 1978. Look -- consigned from the No. 3 mine office, routed QUIET ZONE, RADIO RIDGE SIDING. Contents: \'live specimen.\'"',
      '[surprised] ARTIE: "The mine sent something up to the ridge on my train, the fall after the collapse. Harlan read this same page the week before he went up there for good. Went white as a sheet."',
      'He shuts the ledger. "I don\'t know what was in that crate. I know it was scratching."',
    ],
  },
  {
    id: 'barney3', hint: 'Your pond, Sunday afternoon', who: 'barnaby', hearts: 3.5, map: 'CABIN_YARD', near: [36, 43, 6], when: (t) => t.weekday === 'Sun' && AFTERNOON(t), title: 'The lantern on the firebreak',
    post: [
      "Artie reels in, doesn't cast again, and sets the rod across his knees.",
      "ARTIE: \"Got a confession, and your pond's as good a priest as any. The night of the storm, I saw a lantern cross the firebreak up on the ridge. Going up. Fast. I could've gone after him. I was scared of what I'd find.\"",
      "[happy] ARTIE: \"Told him so, finally, last Sunday on the porch.\" He watches the bobber a long while. \"Took me three years to say sorry. Took him three seconds to say it didn't matter.\"",
    ],
    lines: [
      'Artie reels in, doesn\'t cast again, and sets the rod across his knees.',
      'ARTIE: "I\'ve got a confession, and your pond\'s as good a priest as any. The night of the storm, I saw a lantern cross the firebreak up on the ridge. Going up. Fast."',
      '[sad] ARTIE: "I knew it was him. I could\'ve gone after him. I told myself it was the weather. It wasn\'t the weather. I was scared of what I\'d find."',
      'He watches the bobber a long while. "Three years. You\'d think a man would stop being scared."',
    ],
  },
  {
    id: 'barney4', hint: 'Station platform, early morning', who: 'barnaby', hearts: 5, map: 'PINE_HOLLOW_TOWN', near: [66, 34, 5], when: (t) => between(t, h(7), h(9)), give: ['conductor_whistle', 1], title: 'The conductor\'s whistle',
    lines: [
      'Early morning on the platform. Artie is polishing something brass on his sleeve.',
      'ARTIE: "My conductor\'s whistle. Blew it on the last train out in \'79 and never since." He holds it out. "You blow this at any stop on the line, and I\'ll come. Any hour. Buster too."',
      '[happy] ARTIE: "Don\'t argue, {name}. A railroad\'s only a railroad if somebody\'s waiting at the other end."',
      '(You received Artie\'s Conductor Whistle.)',
    ],
  },
  /* ---------------- Caleb Thorne ---------------- */
  {
    id: 'gideon1', hint: 'The open-air anvil, afternoon', who: 'gideon', hearts: 1, map: 'PINE_HOLLOW_TOWN', near: [48, 31, 4], when: AFTERNOON, title: 'The melted irons',
    lines: [
      'Caleb tips a crucible at the open-air anvil. In the scrap pile beside him: three rusted leg-hold traps, jaws twisted.',
      '[sad] CALEB: "Harlan asked me to forge these. Said it was for bears. I knew it wasn\'t bears. I made them anyway."',
      '[stern] CALEB: "The morning after the storm, there they were on my anvil. Chained together, blood on one that wasn\'t his, and a note in his hand: MELT THEM. He must\'ve come down in the dark before he went up for good. I never did melt them. Couldn\'t decide if it was mine to do." He feeds a trap into the fire. "Decided."',
    ],
  },
  {
    id: 'gideon2', hint: 'The mine adit, dusk', who: 'gideon', hearts: 2, map: 'PINE_HOLLOW_TOWN', near: [54, 8, 4], when: DUSK, title: 'The cave-in',
    lines: [
      'Caleb stands at the boarded mine adit, hands in his apron.',
      '[sad] CALEB: "March \'78. I was second shift. The roof came down on the first. We dug thirty-one hours. Got fourteen out. Danny Vance was the fifteenth, and we never reached him."',
      '[stern] CALEB: "Here\'s the part I don\'t tell. When we sealed it, there was a hum down there. Not machinery. Not water. It\'s still there some nights, if you put your hand flat on the boards."',
      'He doesn\'t put his hand on the boards. Neither do you.',
    ],
  },
  {
    id: 'gideon3', hint: 'His house, 9-10 PM', who: 'gideon', hearts: 4, map: 'HOUSE_MILLER', when: (t) => between(t, h(21), h(22)), give: ['lamphouse_key', 1], title: 'The carving and the key',
    lines: [
      'Caleb pulls a sack off something in the corner: a half-carved block of white oak. Ram horns, a shaggy shoulder. Then nothing but wood.',
      'CALEB: "Harlan started this in my shop the winter before the storm. A Sheepsquatch. Said he\'d carve it till his hands stopped shaking. They didn\'t stop. Then the storm came, and he never came back for it."',
      '[happy] CALEB: "And this, {name}." A heavy iron key. "The lamp house at No. 3. I\'ve kept it since \'78. When the town\'s ready to open that hill back up, you\'re the one I\'d trust to turn it."',
      '(You received the Lamp-House Key.)',
    ],
  },
  /* ---------------- Esther Haddix ---------------- */
  {
    id: 'ruth1', hint: 'Her porch, morning', who: 'ruth', hearts: 1, map: 'PINE_HOLLOW_TOWN', near: [35, 57, 4], when: MORNING, title: 'The Tuesday tin',
    post: [
      "There's a dented lunch tin on Esther's porch rail. She sees you looking.",
      "ESTHER: \"Every Tuesday for three years, somebody left two pepperoni rolls in that tin, wrapped in wax paper. Folded the way the C&O men folded them. And every Tuesday I filled it back up.\"",
      "[happy] ESTHER: \"I always knew whose hands folded that paper, honey. Now he brings them to the door himself and stays for coffee. I kept the tin anyway.\"",
    ],
    lines: [
      'There\'s a dented lunch tin on Esther\'s porch rail. She sees you looking.',
      'ESTHER: "Every Tuesday for three years, somebody leaves two pepperoni rolls in that tin, wrapped in wax paper. Folded the way the C&O men folded them."',
      '[smirk] ESTHER: "And every Tuesday I fill it back up with whatever I baked, and by morning it\'s gone." She smiles. "I know whose hands fold paper like that, honey. I just haven\'t told Nora."',
    ],
  },
  {
    id: 'ruth2', hint: 'Her parlor, a rainy afternoon', who: 'ruth', hearts: 2, map: 'HOUSE_RUTH', when: (t) => t.wet && AFTERNOON(t), title: 'Earl\'s lamp tag',
    lines: [
      'Rain on the windows. Esther opens a cedar box on the table and turns it toward you.',
      'Inside: a brass tag, stamped 47. PINE HOLLOW No. 3. Not one of the twelve on the 1914 board: this one is Earl Haddix\'s.',
      'ESTHER: "Each miner hung his tag on the lamp-house board going in and took it back coming out. If your tag was still on the board at the end of shift, they knew to come looking."',
      '[sad] ESTHER: "Earl came out every day for thirty-one years. March of \'78 he went back in, on the rescue crew, three days digging. He carried Walter Meissgeier out on his back. He couldn\'t get to Danny Vance." She closes the box. "He never forgave himself for that. Harlan never once held it against him. That\'s the kind of man Harlan is."',
    ],
  },
  {
    id: 'ruth3', hint: 'Town Park, dusk', who: 'ruth', hearts: 4, map: 'PINE_HOLLOW_TOWN', near: [38, 30, 6], when: DUSK, title: 'Music across the hollow',
    post: [
      "Esther settles onto a bench in the Town Park and listens. Faint, from the direction of Nora's porch, a harmonica.",
      "ESTHER: \"Sound carries in a hollow. Earl used to say that's why folks here sing so much -- so the dead can hear us.\"",
      "[happy] ESTHER: \"Three years that harmonica played from the ridge, honey. Danny's songs. Now it plays from Nora's porch.\" She pats your hand. \"The dead can hear it just the same. So can we.\"",
    ],
    lines: [
      'Esther settles onto a bench in the Town Park and listens. Faint, from somewhere up the ridge, a harmonica.',
      'ESTHER: "Sound carries in a hollow. You can hear a man whistling three ridges over if the air\'s still. Earl used to say that\'s why folks here sing so much -- so the dead can hear us."',
      '[sad] ESTHER: "That harmonica\'s been playing evenings for three years now. Same four songs. Danny\'s songs." She pats your hand. "Somebody up there misses this town something terrible, {name}, honey."',
    ],
  },
  /* ---------------- Ida Miller ---------------- */
  {
    id: 'mabel1', hint: 'Diner, afternoon', who: 'mabel', hearts: 1, map: 'DINER_INT', when: AFTERNOON, title: 'The recipe card',
    lines: [
      'Ida waves you behind the counter and slides a grease-spotted index card from the recipe box.',
      'PEPPERONI ROLLS -- H.V. In a careful railroad hand: "Stick pepperoni, NOT sliced. Like the miners took down. Fold the dough twice. Don\'t tell Ida about the extra cheese."',
      '[happy] IDA: "He wrote this for me the year I took over the diner, when I couldn\'t get them right. I still make them his way. Every single one that\'s ever left this kitchen."',
    ],
  },
  {
    id: 'mabel2', hint: 'Diner, 7-9 PM', who: 'mabel', hearts: 2, map: 'DINER_INT', when: (t) => between(t, h(19), h(21)), title: 'The empty booth',
    lines: [
      'Ida sits down across from you in the back booth, which she never does, and wipes the table that\'s already clean.',
      '[sad] IDA: "That last fall, Harlan stopped eating. Wouldn\'t take a plate. Said every dollar he saved went to the cause -- film, traps, a camera from Charleston. He was going to save this town by himself."',
      '[stern] IDA: "Lost twenty pounds. I started leaving plates on his porch. Then he started leaving them on Esther\'s." She almost laughs. "Stubborn old fool. Eat your supper, hon. That\'s an order."',
    ],
  },
  {
    id: 'mabel3', hint: 'Her house, 9-10 PM', who: 'mabel', hearts: 4, map: 'HOUSE_MILLER', when: (t) => between(t, h(21), h(22)), wear: 'elias_coat', title: 'The wool coat',
    post: [
      "Ida lifts a heavy wool coat off a hook by the stove. Both elbows are patched in different plaids.",
      "IDA: \"Harlan's ranger coat. He left it on my porch the night of the storm. I offered it back when he came home and he wouldn't take it.\"",
      "[happy] IDA: \"'A ranger coat belongs on the ranger,' he says.\" She holds it up against your shoulders. \"There. You'll do, {name}.\"",
      "(Harlan's Wool Coat is in your cabin wardrobe.)",
    ],
    lines: [
      'Ida lifts a heavy wool coat off a hook by the stove. Both elbows are patched in different plaids.',
      'IDA: "Harlan\'s ranger coat. He left it on my porch the night of the storm. Ran out without it. I\'ve patched it twice and washed it more than that."',
      '[happy] IDA: "It\'s been waiting on somebody to fill it out again." She holds it up against your shoulders and sniffs. "There. You\'ll do, {name}."',
      '(Harlan\'s Wool Coat is in your cabin wardrobe.)',
    ],
  },
  /* ---------------- Dr. Amara Okafor ---------------- */
  {
    id: 'clara1', hint: 'Museum, Monday morning', who: 'clara', hearts: 1, map: 'MUSEUM_INT', when: (t) => t.weekday === 'Mon' && between(t, h(9), h(12)), title: 'The modulation charts',
    post: [
      "Dr. Okafor has long strips of chart paper spread across two benches, covered in a jittery ink line.",
      "AMARA: \"Want my theory? Everywhere else, the sky is static snow: towers, cell signals, satellites. This valley sits in a radio shadow of limestone and hemlock. One of the last quiet places left. I think the stories come here the way animals come to the last clean spring. To sleep.\"",
      "AMARA: \"Three years of Quiet Zone logs. Every night, something on Radio Ridge keyed up for four minutes at 2 AM. A railroad hand on the key.\" She taps the last strip, where the line goes flat. \"It stopped the night you talked him down. Best flatline I've ever recorded.\"",
    ],
    lines: [
      'Dr. Okafor has long strips of chart paper spread across two benches, covered in a jittery ink line.',
      '[smirk] AMARA: "Want my theory? Everywhere else, the sky is static snow: towers, cell signals, satellites. This valley sits in a radio shadow of limestone and hemlock. One of the last quiet places left. I think the stories come here the way animals come to the last clean spring. To sleep."',
      '[surprised] AMARA: "Which is why these keep me up. Quiet Zone signal logs. Nothing should broadcast in here. But every night since the storm, something on Radio Ridge keys up for exactly four minutes at 2 AM. Low power. Old equipment."',
      'AMARA: "The modulation is an amateur hand. A careful one. Somebody who learned Morse on a railroad." She taps the chart. "I think Nora\'s brother is the most faithful radio host in West Virginia, Ranger. He just doesn\'t have a listener."',
    ],
  },
  {
    id: 'clara2', hint: 'Her room over the diner, a rainy night', who: 'clara', hearts: 2, map: 'DINER_ROOM', when: (t) => t.wet && between(t, h(20), h(23)), title: 'The 2 AM recording',
    post: [
      "Amara threads a reel onto the tape machine and turns the volume down low.",
      "A man's voice, tired and patient: \"...warden cabin weather, two A.M. Wind northwest, ten. Fog in the low hollows. Garden at the fire-watch cabin... cleared. Somebody's been working it.\"",
      "AMARA: \"From his last month up there. He mentioned your garden then, too.\" She grins. \"He's agreed to read the weather live on WKPB, Tuesday nights. From my studio. With a cup of coffee and no wind in the mic.\"",
    ],
    lines: [
      'Amara threads a reel onto the tape machine and turns the volume down low, as if it might wake someone.',
      'A man\'s voice, tired and patient: "...warden cabin weather, two A.M. Wind northwest, ten. Fog in the low hollows. Bog springs humming. Fire danger low. Garden at the fire-watch cabin... cleared. Somebody\'s been working it."',
      '[surprised] AMARA: "That\'s from last week. He reads the weather every night like somebody\'s depending on it." She stops the tape. "He mentioned your garden, {name}. He\'s watching."',
    ],
  },
  {
    id: 'clara3', hint: 'Radio Ridge, in fog or a storm', who: 'clara', hearts: 4, map: 'RADIO_RIDGE_AND_CROSSROADS', when: (t) => t.fog || t.storm, flag: 'radio_calibrated', title: 'Calibrating the dial',
    lines: [
      'Up on the ridge in the murk, Amara holds out her hand for your Static Radio. She opens the back with a pocket screwdriver.',
      'AMARA: "Fog and storm are the only times the Quiet Zone gets loud enough to calibrate against. Hold still... there." The needle settles, steady as a heartbeat.',
      '[happy] AMARA: "Now it\'ll find a voice between stations instead of just noise. Wherever you take it."',
      '(Your Static Radio is calibrated: it calms cryptids more reliably in encounters.)',
    ],
  },
  /* ---------------- Wren Calloway & Leo Haddix ---------------- */
  {
    id: 'kids1', hint: 'Your cabin, Saturday morning', who: 'kids', hearts: 1, map: 'CABIN_YARD', when: (t) => t.weekday === 'Sat' && !t.wet && between(t, h(9), h(12)), title: 'The crayon patrol map',
    post: [
      "Wren and Leo spread a huge crayon map across your porch boards, weighing the corners with rocks.",
      "WREN: \"Official Junior Cryptid Club patrol map! Red X's are sightings. Blue X's are 'maybe.' Green X's are Leo being scared of a stump.\"",
      "[surprised] LEO: \"It moved.\" He points at a little house on the ridge, crossed out in red. \"That was the haunted cabin. There used to be a light every night. Now Mr. Vance lives at Mrs. Vance's and the light's gone.\" WREN: \"We demoted it to a Blue X.\"",
    ],
    lines: [
      'Wren and Leo spread a huge crayon map across your porch boards, weighing the corners with rocks.',
      '[happy] WREN: "Official Junior Cryptid Club patrol map! Red X\'s are sightings. Blue X\'s are \'maybe.\' Green X\'s are Leo being scared of a stump."',
      '[surprised] LEO: "It moved." He points at a little drawing on the ridge: a house with a lit window. "That\'s the haunted cabin. There\'s a light every night. Grandma says don\'t go up there. So we haven\'t." A pause. "Much."',
    ],
  },
  {
    id: 'kids2', hint: 'Old Growth, dusk', who: 'kids', hearts: 2.5, map: 'OLD_GROWTH_AND_SAWMILL', when: DUSK, special: 'rescue', title: 'Past curfew at the sawmill',
    lines: [
      'Three short whistle blasts, far off through the hemlocks. The Junior Cryptid Club distress signal.',
      'Two sets of small boot prints head off the trail toward the old sawmill. Somewhere between here and there, something big is breathing.',
      '(Follow the kids\' prints to the sawmill and walk them home. Move quietly: don\'t run near what\'s watching.)',
    ],
  },
  {
    id: 'kids3', hint: 'Calloway house, 7-8:30 PM', who: 'kids', hearts: 4, map: 'HOUSE_CALLOWAY', when: (t) => between(t, h(19), h(20, 30)), give: ['binocular_strap', 1], title: 'The binocular strap',
    lines: [
      'Wren digs in the Club HQ crate and comes out holding a leather strap, initialed H.V.',
      '[happy] WREN: "We found it at the sawmill last summer. Snagged on a nail. It\'s the haunted cabin man\'s. We think. Leo did a handwriting analysis on the initials."',
      'LEO: "It was very scientific." WREN: "We voted. Club property goes to the Club\'s best ranger. That\'s you. Unanimous."',
      '(You received Harlan\'s Binocular Strap.)',
    ],
  },
  /* ---------------- Milo ---------------- */
  {
    id: 'toby1', hint: 'General Store, morning', who: 'toby', hearts: 1, map: 'STORE_INT', when: (t) => between(t, h(8), h(11)), title: 'Copper wire up the ridge',
    post: [
      "Milo is coiling copper wire behind the counter, a lot of it.",
      "MILO: \"Somebody used to order copper wire every month. I'd haul it to a stump below Radio Ridge and the next day there'd be exact change in an envelope that smelled like woodsmoke.\"",
      "MILO: \"Turns out it was Mr. Vance keeping his transmitter alive. Now he picks it up himself and tips me a pepperoni roll. Best customer we've got.\"",
    ],
    lines: [
      'Milo is coiling copper wire behind the counter, a lot of it.',
      'MILO: "Somebody orders copper wire every month. Caleb packs it and I haul it to the trailhead below Radio Ridge and leave it on a stump. Next day the stump\'s got an envelope with exact change."',
      '[smirk] MILO: "Caleb says not to ask. So I don\'t ask. But I DID notice the envelope smells like woodsmoke and pepperoni rolls."',
    ],
  },
  {
    id: 'toby2', hint: 'His loft, 9-10 PM', who: 'toby', hearts: 2, map: 'STORE_LOFT', when: (t) => between(t, h(21), h(22)), title: 'The map in the rafters',
    post: [
      "Milo points up. Pinned to the rafters over his cot is an old forestry service map, curled at the edges.",
      "MILO: \"FIRE-WARDEN CABIN, ABANDONED 1961. Not on any trail map. I used to look at it before I fell asleep and like knowing somebody was up there keeping watch.\"",
      "[happy] MILO: \"He's back in town now. I kept the map up anyway. Feels like the cabin's still keeping watch. Just for nobody in particular.\"",
    ],
    lines: [
      'Milo points up. Pinned to the rafters over his cot is an old forestry service map, curled at the edges.',
      'MILO: "Found it in a crate of Caleb\'s. See this little square? FIRE-WARDEN CABIN, ABANDONED 1961. It\'s not on any of the trail maps. That\'s where the copper wire goes."',
      '[sad] MILO: "I look at it before I go to sleep. I don\'t know why. I guess I like knowing somebody\'s up there keeping watch. Even if it\'s weird."',
    ],
  },
  {
    id: 'toby3', hint: 'Cinder yard by the water tower, dusk', who: 'toby', hearts: 4, map: 'PINE_HOLLOW_TOWN', near: [58, 24, 4], when: DUSK, give: ['handcar_crank', 1], title: 'The spare crank',
    lines: [
      'Milo is poking through the cinder yard under the old water tower and holds something up, triumphant: a handcar crank, oiled and wrapped in oilcloth.',
      'Tied to it, a note in a railroad hand: "SPARE CRANK. RELAY CHECKED TO RIDGE SIDING. IF ARTIE\'S ASLEEP, PUMP IT YOURSELF. -H.V."',
      '[happy] MILO: "He left it where a trackman would look! You should have it, {name}. You\'re out on the line more than anybody."',
      '(You received the Spare Handcar Crank.)',
    ],
  },
  /* ---------------- Omi Liesl Meissgeier ---------------- */
  {
    id: 'liesl1', hint: 'Her bakery stall, Saturday morning', who: 'liesl', hearts: 1, map: 'PINE_HOLLOW_TOWN', near: [42, 31, 5],
    when: (t) => t.weekday === 'Sat' && !t.wet && between(t, h(9), h(13)), give: ['springerle', 3], title: 'The springerle molds',
    lines: [
      'Omi Liesl waves you round behind her stall and sets a dark wooden board in your hands. Carved into it, in reverse, a hare running through tulips.',
      '[happy] OMI LIESL: "My great-grandfather cut this in 1891, on the ship, with a pocketknife, so his bride would have something to bake with in America. Pear wood. A hundred and thirty years of flour in the cracks."',
      'She rolls out a sheet of pale anise dough, presses the mold into it, lifts. The hare is there, every whisker. "You see? The board remembers. You only have to be patient enough to let it."',
      'OMI LIESL: "Take these. They must dry overnight before baking, or the picture puffs away. Like most good things, Schatz."',
    ],
  },
  {
    id: 'liesl2', hint: 'Her garden, a dry afternoon', who: 'liesl', hearts: 2.5, map: 'PINE_HOLLOW_TOWN', near: [58, 55, 5],
    when: (t) => !t.wet && between(t, h(14), h(16)), flag: 'taught_barnstar', title: 'The barn star',
    lines: [
      'Omi Liesl has a round board propped against her fence and a pot of red paint. She is painting a star: eight points, tulips round the rim.',
      'OMI LIESL: "My mother\'s people came from Frederick County, Maryland. The German farmers there called it the Schneller Geist. The quick ghost. You call it Snallygaster."',
      'OMI LIESL: "It came down on the barns at night, they said, and took what it liked. So they painted stars on the barns. Seven points, eight points. And it went somewhere else. My mother painted one on every house she ever lived in. So do I."',
      'She hands you the brush. "Now you. Nobody believes it works. Everybody paints one anyway. That is how you know it is wise."',
      '(You can paint a Barn Star at the Porch Workbench, on the BLUEPRINTS tab. Raise it in your yard and Snallygaster encounters start calmer.)',
    ],
  },
  {
    id: 'liesl3', hint: 'Her kitchen, evening', who: 'liesl', hearts: 4, map: 'HOUSE_MEISSGEIER', when: (t) => between(t, h(18), h(20)), give: ['stollen', 3], title: 'The sourdough crock',
    lines: [
      'Omi Liesl lifts the cloth off a brown stoneware crock. Inside, something bubbles slowly and smells of apples and beer.',
      'OMI LIESL: "My grandmother\'s sourdough. It came over in 1891 in her lap, on the ship. It went to Lancaster, to Maryland, to Pennsylvania, then here. Every morning of my life, somebody in this family has fed it."',
      '[sad] OMI LIESL: "In \'78, after the mine, Walter would not eat. Not for days. So I baked. Every morning, bread on the table, whether he ate it or not. One morning he took a piece. That is all a baker can do, Schatz. Put the bread on the table and wait."',
      'She spoons a little of the starter into a jar and closes your hands around it. "Now some of it lives with you. Feed it. And when somebody up on that ridge will not eat, you know what to do."',
    ],
  },
  /* ---------------- Matthias Meissgeier ---------------- */
  {
    id: 'matthias1', hint: 'His carving porch, a dry morning', who: 'matthias', hearts: 1, map: 'PINE_HOLLOW_TOWN', near: [61, 55, 5],
    when: (t) => !t.wet && between(t, h(8), h(12)), flag: 'taught_masks', title: 'The oldest mask',
    lines: [
      'Matthias holds up a mask so old the paint is almost gone: a horned face with a crack across one cheek, the wood gone silver.',
      'MATTHIAS: "Omi\'s great-grandfather\'s. At Fasnacht, back in the Black Forest, the Narren put these on and chased winter out of the village with bells. You weren\'t you, behind it. You were the goat. Or the bear. Or winter\'s enemy."',
      '[sad] MATTHIAS: "I was a quiet kid. Like, really quiet. The first time I put one on, I yelled so loud the whole street turned around. Omi cried. Good crying."',
      'He hands you a knife and a linden block. "Here. Big cuts first, eyes last. The eyes are where it wakes up." (You can carve Fasnacht masks at the Porch Workbench, on the BLUEPRINTS tab.)',
    ],
  },
  {
    id: 'matthias2', hint: 'His carving porch, dusk', who: 'matthias', hearts: 2.5, map: 'PINE_HOLLOW_TOWN', near: [61, 55, 5], when: DUSK, title: 'Harlan\'s knife',
    lines: [
      'Matthias is turning a little bone-handled knife over in his fingers. The blade is worn to a sliver.',
      '[sad] MATTHIAS: "Harlan\'s. When I was twelve I stopped talking for most of a year. Mom and Dad were... it was a bad year. Harlan came by Opa\'s porch, sat down, handed me this and a block of pine, and started whittling. Didn\'t say a word. Neither did I. For weeks."',
      '[happy] MATTHIAS: "Then one day I said, \'Your owl looks like a potato.\' And he laughed so hard he fell off the step."',
      'MATTHIAS: "His hands got shaky, the last few winters. He was carving a Sheepsquatch in Caleb\'s shop and couldn\'t finish it. I offered. He said some things a man has to finish himself." He folds the knife. "He never came back for this, either. I keep it sharp. In case."',
    ],
    post: [
      'Matthias is turning a little bone-handled knife over in his fingers. The blade is worn to a sliver.',
      'MATTHIAS: "Harlan\'s. When I was twelve I stopped talking for most of a year. Harlan came by Opa\'s porch, handed me this and a block of pine, and started whittling. Didn\'t say a word. Neither did I. For weeks. Then one day I said, \'Your owl looks like a potato,\' and he laughed so hard he fell off the step."',
      'MATTHIAS: "He finished the Sheepsquatch, up there in the warden cabin. Hands shaking the whole way. Some things a man has to finish himself, he said."',
      'MATTHIAS: "He came by yesterday and saw this on my bench. I went to give it back. He closed my hand on it and said, \'Keep it, son. Your owls are better than mine now.\'" He grins. "They are. Don\'t tell him I agreed."',
    ],
  },
  {
    id: 'matthias3', hint: 'His house, evening', who: 'matthias', hearts: 4, map: 'HOUSE_MEISSGEIER', when: (t) => between(t, h(19), h(22)), wear: 'ranger_mask', title: 'The Ranger\'s mask',
    lines: [
      'Matthias puts something behind his back when you come in, then gives up and holds it out.',
      'A mask, carved in dark green linden: a stag, with small amber antlers and a face that is calm, and watchful, and very still.',
      'MATTHIAS: "Every Fasnacht mask is somebody. The goat is mischief. The bear is strength. The owl is Nora. This one\'s you. Something that goes quiet into the woods and the woods let it."',
      '[smirk] MATTHIAS: "I think the shy ones will like it. A face that doesn\'t move. Try it." (The Ranger\'s Mask is in your wardrobe. Skittish cryptids start a little calmer when you wear it.)',
    ],
  },
  /* ---------------- Opa Walter Meissgeier ---------------- */
  {
    id: 'walter1', hint: 'The High Bald on Radio Ridge, a picking morning (Tue/Fri, spring to fall)', who: 'walter', hearts: 1, map: 'RADIO_RIDGE_AND_CROSSROADS', near: [31, 17, 7],
    when: (t) => (t.weekday === 'Tue' || t.weekday === 'Fri') && t.season !== 'Winter' && !t.wet && MORNING(t), give: ['mountain_mint', 3], title: 'The High Bald',
    lines: [
      'Opa Walter is on his knees in the meadow grass at the top of the ridge, a canvas satchel open beside him, wind in his beard.',
      '[happy] OPA WALTER: "You found me! Come, come. This is a bald. No trees, only grass and flowers and sky, right on top of the mountain. Nobody knows why. I think God wanted somewhere to sit down."',
      'He pinches a silvery leaf and holds it under your nose. Peppermint and pepper. "Mountain mint. One in five, that is the rule. Take one stem, leave four. The mountain keeps the rest, and next year there are more."',
      'OPA WALTER: "In the Allgaeu I picked gentian and arnica on meadows like this, when I was a boy, with cowbells all around. Here it is mint and bee balm and the wind. Close enough. Close enough that I can breathe."',
    ],
  },
  {
    id: 'walter2', hint: 'The foot of the mine road, dusk', who: 'walter', hearts: 2.5, map: 'PINE_HOLLOW_TOWN', near: [50, 18, 5], when: DUSK, title: 'Check 312',
    lines: [
      'Opa Walter is standing at the bottom of the mine road, leaning on his walking stick, looking up the hill at the dark lamp house. He doesn\'t go any further.',
      'OPA WALTER: "Sixteen years I worked No. 3. March of \'78, my knee was bad, and Danny Vance said, \'Walter, take my spot by the portal, I\'ll go to the face.\' Just like that. Like trading a sandwich."',
      '[sad] OPA WALTER: "The roof came in at ten past eight. I was close enough to the portal to see daylight. Earl Haddix dug me out with his hands. Caleb too. Fourteen of us they got out. Danny was the fifteenth."',
      '[stern] OPA WALTER: "My check is still on that board. 312. I hung it there that morning and I never went back for it. That man stayed down there with Danny. This one swore to God he would never again go anywhere he could not see the sky."',
      'He turns away from the hill, toward the ridge, already pink with evening. "So I go up instead. Every week. As high as my knees will carry me. Harlan never once said a hard word to me. Not once. I think that is the heaviest thing I carry."',
    ],
    post: [
      'Opa Walter is standing at the bottom of the mine road, leaning on his walking stick, looking up the hill at the dark lamp house.',
      '[sad] OPA WALTER: "Sixteen years I worked No. 3. March of \'78, Danny Vance traded me his place at the face because my knee was bad. The roof came in. Earl Haddix dug me out. Nobody could reach Danny."',
      'OPA WALTER: "My check is still on that board. 312. I swore I would never again go anywhere I could not see the sky. So I go up the mountains instead."',
      'OPA WALTER: "Harlan came to my porch last week. Sat in Liesl\'s chair, which nobody does. He said: \'Walter, Danny would have traded with you a hundred times. He\'d be glad it was you that walked out.\' Then he ate three of Liesl\'s donuts and went home." He wipes his eyes, unembarrassed. "When they open that lamp house, I think I will walk up and take my check down. I think I can, now."',
    ],
  },
  {
    id: 'walter3', hint: 'The old grade post on the High Bald, a picking day (spring to fall)', who: 'walter', hearts: 4, map: 'RADIO_RIDGE_AND_CROSSROADS', near: [37, 15, 6],
    when: (t) => (t.weekday === 'Tue' || t.weekday === 'Fri') && t.season !== 'Winter' && !t.wet && between(t, h(7), h(15, 30)), give: ['herb_satchel', 1], title: 'The high line',
    lines: [
      'Opa Walter is sitting against the old C&O grade post at the edge of the bald, where the roadbed climbs on into fog and dark red spruce.',
      'OPA WALTER: "The Spruce Knob branch. When I came here, the Shay engines still climbed this, gears grinding, up to Bald Knob. Up there it is cold even in July. Red spruce, moss as deep as your knee, flowers I have no English name for."',
      'OPA WALTER: "Wild ginseng on the north slopes, Esther\'s \'sang.\' Three prongs or more, you may dig it, and you plant the red berries right there in the hole. Leave the mountain richer than you found it. That is the only rule I really believe in."',
      'He unbuckles the satchel from his shoulder: waxed canvas, a bone-handled digging knife, the smell of mint and woodsmoke. "Forty years this went up the mountain with me. Now it goes with you. You will find more up here with it. I put good luck in the seams."',
      'OPA WALTER: "And when Artie gets the old line running again, up to the high country, you go first. Then you come back and tell an old man what grows up there now." (You received Opa\'s Herb Satchel: two more herbs on the High Bald each day.)',
    ],
  },
];

/** Post-heart-scene remarks: each remembers once after its heart_<id> flag is set. */
export const HEART_BARKS: Readonly<Record<string, { npc: string; line: string }>> = {
  agnes1: { npc: 'agnes', line: 'That badge in the drawer -- I am glad you know whose it was. I think it fits the both of us now.' },
  agnes2: { npc: 'agnes', line: 'You listened to three autumns of letters, dear. I slept easier after we talked.' },
  agnes3: { npc: 'agnes', line: 'I saw you at the memorial looking at the names. Thank you for standing there with me.' },
  agnes4: { npc: 'agnes', line: 'That radio key was never mine to give. It was yours to find. I am glad you let me see it happen.' },
  barney1: { npc: 'barnaby', line: 'Thought about our checkers game all week. You play like someone who listens to the board.' },
  barney2: { npc: 'barnaby', line: 'That old ledger -- I keep opening it now, just to see somebody else has read it too.' },
  barney3: { npc: 'barnaby', line: 'Your pond looked good with the lantern on it. Made the firebreak feel like a place, not a line on a map.' },
  barney4: { npc: 'barnaby', line: 'You keep that whistle on you, hear? A conductor\'s whistle should be carried by someone who gets folks home.' },
  gideon1: { npc: 'gideon', line: 'I noticed you handled those irons like you had done it before. I did not ask.' },
  gideon2: { npc: 'gideon', line: 'Talked more than I have in years. I do not know if it helped. I think maybe it did.' },
  gideon3: { npc: 'gideon', line: 'The lamp house key is yours to use. If you see me looking at the hill, do not say anything.' },
  ruth1: { npc: 'ruth', line: 'I hope you ate what I put in that tin. No, you need not answer. I know.' },
  ruth2: { npc: 'ruth', line: 'Earl\'s lamp tag has a good home now. I am glad we had that rain to sit through together.' },
  ruth3: { npc: 'ruth', line: 'I still hear the music when the park is quiet. You were part of it.' },
  mabel1: { npc: 'mabel', line: 'Tried something new with that recipe card. Thought of you at the stove.' },
  mabel2: { npc: 'mabel', line: 'I sat in that booth again after you left. It does not feel so empty anymore.' },
  mabel3: { npc: 'mabel', line: 'You looked after Elias\'s coat better than I could have. Bring it by for mending anytime.' },
  clara1: { npc: 'clara', line: 'I kept thinking about those modulation charts after you left. You ask better questions than the archive does.' },
  clara2: { npc: 'clara', line: 'That tape still wakes me up at 2 AM. But now I know somebody else has heard it.' },
  clara3: { npc: 'clara', line: 'I keep the dial marks where you left them. The signal is clearer since.' },
  kids1: { npc: 'pippa', line: 'The crayon patrol map is on the wall now! We marked the cabin with a secret symbol so we can find you.' },
  kids2: { npc: 'pippa', line: 'Sam still checks the handbook every night. Page three. We are ready next time. Thank you for coming.' },
  kids3: { npc: 'pippa', line: 'I have been practicing with the binoculars. You are the first person I would want on patrol with me.' },
  toby1: { npc: 'toby', line: 'I checked the copper wire again. It really does go where you said. I still cannot believe you listened.' },
  toby2: { npc: 'toby', line: 'I look at the map before bed and think about somebody keeping watch. It feels less lonely now.' },
  toby3: { npc: 'toby', line: 'The crank is yours to keep. I hope you think of the cinder yard every time it turns.' },
  liesl1: { npc: 'liesl', line: 'The springerle are dry now, Schatz. Patience. The picture always comes out.' },
  liesl2: { npc: 'liesl', line: 'Did you paint your star yet? Nobody believes it works. Everybody paints one anyway.' },
  liesl3: { npc: 'liesl', line: 'How is the starter? You must feed it every morning, remember. Bread is a promise.' },
  matthias1: { npc: 'matthias', line: 'The oldest mask is still on the wall. I think it looks a little less stern since our talk.' },
  matthias2: { npc: 'matthias', line: 'Elias\'s knife is yours now. Carve something worth leaving behind.' },
  matthias3: { npc: 'matthias', line: 'You wore the mask like a ranger. I think Opa was right about you.' },
  walter1: { npc: 'walter', line: 'The High Bald was good to you. Come back on a picking morning and we will walk it again.' },
  walter2: { npc: 'walter', line: 'I checked 312 again after we spoke. It was still OUT. It felt good to see the sky after.' },
  walter3: { npc: 'walter', line: 'That satchel has carried forty years of weather. Carry it well, and leave the mountain richer than you found it.' },
};

/** The kids' rescue: where they're hiding, and the territorial cryptid between you and them. */
export const RESCUE = {
  map: 'OLD_GROWTH_AND_SAWMILL' as MapId,
  kids: [[40, 40], [41, 40]] as Array<[number, number]>,
  watcher: 'sheepsquatch',
  found: [
    'Wren and Leo are huddled behind a stack of rotten lumber, flashlight dying. Wren\'s chin is up. Leo\'s eyes are huge.',
    '[surprised] WREN: "We were TRACKING. For science. And then something big started breathing and we did the distress whistle like the handbook says."',
    'LEO: "It\'s handbook page three." You walk them home through the dark, one hand each. Neither of them lets go until the porch lights of town.',
    '(The Junior Cryptid Club is very, very grateful. +friendship with Wren and Leo.)',
  ],
};
