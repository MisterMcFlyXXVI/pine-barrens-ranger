/**
 * Townsfolk rumors in each person's own voice. Tokens: {c} the creature ("the Jackalope", "Mothman"),
 * {C} the same with a capital, {place} ("the apple grove on Pine Trail"), {time} ("at dusk") and {lure}.
 *
 * `full` stories carry all four details. `vague` ones are what people tell a newcomer: no lure, and
 * `hush` ones don't even name the creature ("something"), so the player pieces the rest together.
 * Each line starts with the speaker's label so it gets their portrait and voice.
 */
export interface RumorPool {
  full: string[];
  /** Names the creature, place and hour, not the lure. */
  vague: string[];
  /** Place and hour only: "something". */
  hush: string[];
}

export const RUMOR_POOLS: Readonly<Record<string, RumorPool>> = {
  agnes: {
    full: [
      'NORA: "I was sorting the 1923 county clippings in the back room and found a blurry plate of {c} out by {place}, {time}. It was licking at {lure}. The photographer wrote \'NOT A DOG\' on the back, underlined twice."',
      'NORA: "A donor\'s diary came in this week. Page after page of {c} near {place}, {time}. She left {lure} on a fence post every time, and every time it was gone by morning."',
      'NORA: [happy] "The Society\'s ledger from 1951 has a sketch of {c} at {place}, {time}. Margin note: \'fond of {lure}.\' Whoever kept that ledger had wonderful handwriting and no sense of fear."',
    ],
    vague: [
      'NORA: "There\'s a box of clippings I haven\'t finished. Three of them mention {c} near {place}, {time}. What it wanted, the papers never said. Reporters never ask the useful question."',
      'NORA: "An old survey map in the archive has a little drawing of {c} by {place}, and a note: {time}. The rest of the note is a coffee ring."',
    ],
    hush: [
      'NORA: "A letter came in from a family that moved to Ohio. Their grandfather saw something at {place}, {time}, and never said what. The letter just says he stopped going out there."',
    ],
  },
  barnaby: {
    full: [
      'ARTIE: "Buster went dead still by {place} {time} yesterday. Hackles straight up. Staring at {c}, right there by some {lure}. Hound\'s never wrong about a thing like that."',
      'ARTIE: "Section crew in \'61 used to swear by {lure}. Set it on a tie out by {place}, {time}, and {c} would come right up to the rail. Never bothered the trains. Just liked the snack."',
      'ARTIE: [smirk] "Buster dragged home a bit of {lure} last week, half-chewed. Something else had the other half. Tracks all the way back to {place}. {C}, I\'d bet my watch. Comes {time}."',
    ],
    vague: [
      'ARTIE: "Buster won\'t go near {place} {time} anymore. Last time he came home shaking. I figure it\'s {c}. Don\'t know what draws it."',
      'ARTIE: "Old brakeman told me about {c} out by {place}, {time}. Rode the C&O forty years and only got spooked the once."',
    ],
    hush: [
      'ARTIE: "Buster stood at the edge of {place} {time} and howled at nothing. Except it wasn\'t nothing. You can tell with a hound."',
    ],
  },
  mabel: {
    full: [
      'IDA: "Something\'s been raiding my supply crate on the way back from {place}, {time}. Looks like {c}, and it went straight for the {lure}. Left the coffee. Rude."',
      'IDA: "Trucker ate three plates of soup beans and told me about {c} at {place}, {time}. Said it came right up to his cab for {lure}. I gave him pie for the story."',
      'IDA: [happy] "Earl Haddix used to sit at that end stool and swear {c} walked {place} {time}. Said you leave out {lure} and it\'ll let you look. Esther still says he was right."',
    ],
    vague: [
      'IDA: "Half my breakfast crowd\'s talking about {c} out at {place}, {time}. Nobody knows what it eats. Folks are guessing it\'s my pie."',
      'IDA: "A couple from Elkins came in white as flour. Saw {c} by {place}, {time}. They tipped real good. Shock does that."',
    ],
    hush: [
      'IDA: "My egg man won\'t drive past {place} {time} anymore. Won\'t say why. Just orders a double coffee and stares at it."',
    ],
  },
  gideon: {
    full: [
      'CALEB: "Found fresh gouges in the timber up near {place} {time}. Right next to trampled {lure}. That\'s {c} territory. You go, you go quiet."',
      'CALEB: "Miners used to leave {lure} at the portal for {c}. Came round {place} {time}, regular as the whistle. My father did it. Never said he believed it."',
      'CALEB: "Sold a fellow a lantern Tuesday. He came back Thursday and asked for {lure} instead. Said {c} wouldn\'t come near {place} {time} without it. I sold him both."',
    ],
    vague: [
      'CALEB: "Milo says he saw {c} at {place}, {time}. I said he saw a stump. He drew me the stump. It had eyes."',
      'CALEB: "There\'s marks on the old tie plates out by {place}. Something big, {time}. {C}, if you ask the old men."',
    ],
    hush: [
      'CALEB: "Something\'s been walking {place} {time}. Big feet. Doesn\'t hurry. That\'s all I know and all I want to."',
    ],
  },
  clara: {
    full: [
      'AMARA: "Picked up strange static modulation from {place} {time}. It lines up with old Appalachian reports of {c}, always drawn to {lure}. I\'m not saying it\'s connected. I\'m saying I wrote it down."',
      'AMARA: "A listener called in at two in the morning. {C} at {place}, {time}, nosing at {lure}. She called back an hour later to say it was still there."',
      'AMARA: [happy] "I found a 1970s field tape from the state university. An old man describes {c} by {place}, {time}, and how his mother set out {lure} for it. You can hear him smiling."',
    ],
    vague: [
      'AMARA: "Three calls this week, all {c}, all {place}, all {time}. The radio doesn\'t make people agree like that unless something\'s there."',
      'AMARA: "There\'s a dropout on my receiver every time someone reports {c} near {place}, {time}. I\'m keeping a chart. The chart is getting big."',
    ],
    hush: [
      'AMARA: "The signal from {place} goes funny {time}. Not static. Breathing, almost. I turned it off. I\'m a scientist. I turned it off."',
    ],
  },
  pippa: {
    full: [
      'WREN: [surprised] "Me and Leo were spying past our bedtime near {place}, {time}, and we saw {c} sniffing right around an old box of {lure}! Club oath, it\'s true!"',
      'WREN: "Club intel. Top secret. {C} at {place}, {time}. And it LOVES {lure}. I know because I left some out and it was gone and so was my sandwich."',
      'WREN: "I made a trap. Not a mean trap! A look-at trap. {Lure}, by {place}, {time}. {C} came. I didn\'t breathe for a whole minute."',
    ],
    vague: [
      'WREN: "I saw {c}! At {place}, {time}! Okay, Leo saw it. Okay, Leo saw a shadow and I saw Leo\'s face. It counts."',
      'WREN: "The Club\'s next stakeout is {place}, {time}. Target: {c}. Bait: unknown. We\'re working on it."',
    ],
    hush: [
      'WREN: "There\'s something at {place}, {time}. It made a noise like a door that isn\'t there. I\'m not scared. I\'m telling you so YOU know."',
    ],
  },
  sam: {
    full: [
      'LEO: "Field note forty-one. Subject: {c}. Location: {place}. Time: {time}. Observed eating {lure}. Grandma says forty-one field notes is too many. I disagree."',
      'LEO: "I timed it. {C} comes to {place} {time}, and if you leave {lure} it stays eleven whole minutes. I had a stopwatch. Wren had snacks."',
      'LEO: "Grandpa Earl\'s notebook says {c} came round {place} {time} when he left {lure} by the fence. I checked. It still does. Grandpa was right about everything."',
    ],
    vague: [
      'LEO: "I\'ve got prints from {place}, {time}. I think they\'re {c}. I don\'t know what it eats yet. That\'s the next field note."',
      'LEO: "Wren wants to go back to {place} {time}. For {c}. I said only if we bring a grown-up. You\'re a grown-up."',
    ],
    hush: [
      'LEO: "Something walked past our tent at {place}, {time}. Wren says it was a deer. Deer don\'t hum."',
    ],
  },
  toby: {
    full: [
      'MILO: "Did a delivery run out past {place} {time}. Dropped a sack of {lure} off the wagon and when I turned round, {c} was sitting on it. Just sitting. I left the sack."',
      'MILO: "Caleb sends me out to {place} for scrap. Twice now, {time}, there\'s been {c} by the slag. Both times there was {lure} on the ground. Somebody\'s feeding it."',
      'MILO: [sad] "When I was lost in the bog I heard about {c} from a fella fishing: {place}, {time}, and you bring {lure}. I didn\'t have any. I just sat real still."',
    ],
    vague: [
      'MILO: "I saw {c} on a run to {place}, {time}. Didn\'t stop. Caleb says I\'m a good apprentice because I know when not to stop."',
      'MILO: "Out at {place}, {time}, there\'s {c}. I\'d tell you what it likes but I didn\'t stay to ask."',
    ],
    hush: [
      'MILO: "Don\'t go to {place} {time}. Or do. Just... something\'s out there and it watched me fill a whole wagon."',
    ],
  },
  ruth: {
    full: [
      'ESTHER: "From my porch you can see clear to the trail. My Earl watched {c} come out by {place} {time}, every time he set {lure} by the gate. Forty years. Never missed."',
      'ESTHER: "Sat out late with my chow-chow jars. {C}, plain as day, near {place}, {time}. Went for the {lure} I\'d set aside for the hens. Took it polite, though."',
      'ESTHER: [happy] "You want {c}? {Lure}. {Place}. {Time}. That\'s how Earl did it, and Earl got a good look at everything there was to look at in this county."',
    ],
    vague: [
      'ESTHER: "Earl saw {c} once, out by {place}, {time}. He told me what it came for and I\'ve forgot. Isn\'t that the way."',
      'ESTHER: "The hens fuss {time}. Something about {place}. Leo says {c}. Leo\'s usually right."',
    ],
    hush: [
      'ESTHER: "Rocking on the porch, {time}, I heard something out toward {place}. Long and low. Earl would\'ve known what. I just went in."',
    ],
  },
  liesl: {
    full: [
      'OMI LIESL: "I set my bread to rise by the window. {Time}, from {place}, comes {c}. My mother said: leave out {lure} and it goes away happy. So I do. That is how you do it."',
      'OMI LIESL: "Delivering rolls to the diner {time}, I see {c} by {place}. Nosing at {lure} someone left. In the old country we had one like it. Ours liked butter."',
      'OMI LIESL: [happy] "Walter brings me {lure} from his walks, and I leave a little by {place} {time}. Some mornings, prints. {C}. We are old friends now, I think."',
    ],
    vague: [
      'OMI LIESL: "Up at four to bake. {Time} I hear {c} out by {place}. What it wants, I don\'t know. Not my pretzels, I hope."',
      'OMI LIESL: "The flour man says he saw {c} near {place}, {time}. He talks too much. But he was pale."',
    ],
    hush: [
      'OMI LIESL: "Something walks past the oven window {time}, from {place}. I don\'t look. Bread first."',
    ],
  },
  matthias: {
    full: [
      'MATTHIAS: "Carving {c} right now. Harlan showed me where to look: {place}, {time}. He said it comes for {lure}. I set some out to get the face right. It sat for me."',
      'MATTHIAS: "I went for basswood up by {place} {time} and there was {c}, chewing at {lure}. Didn\'t move. I sketched it on a shingle."',
      'MATTHIAS: "Harlan kept a little carving of {c} on his windowsill. Underneath it, in pencil: {place}, {time}, {lure}. He labelled everything."',
    ],
    vague: [
      'MATTHIAS: "The grain in this piece wants to be {c}. I\'ve only seen it once, out at {place}, {time}. I need to look again."',
      'MATTHIAS: "Harlan said {c} walks {place} {time}. He never said what it eats. Maybe he didn\'t want me feeding it."',
    ],
    hush: [
      'MATTHIAS: "Something left marks on the pale wood stacked by {place}, {time}. Not a saw. Not a beaver. I kept the board."',
    ],
  },
  walter: {
    full: [
      'OPA WALTER: "Out for herbs, {time}, I saw {c}. By {place}. It wanted {lure}, I think. Or my lunch. I gave it neither and we both walked away embarrassed."',
      'OPA WALTER: "In the Allgaeu we had a saying: you don\'t look for it, you leave {lure} and wait. So at {place}, {time}, I waited. {C} came. Grandmother was right."',
      'OPA WALTER: "Picking mint by {place} {time}, I smell {lure}. Someone\'s bait, gone soft. Then I see {c}, two meters off, eating it. I picked very slowly."',
    ],
    vague: [
      'OPA WALTER: "Herb days I see things. {C} at {place}, {time}. It looked at my satchel. I don\'t know what it wanted."',
      'OPA WALTER: "Josef wrote of {c}, near {place}, {time}. In his old hand. What it ate, the page is torn."',
    ],
    hush: [
      'OPA WALTER: "Something crosses {place} {time}. I find its path through the nettles. It doesn\'t mind nettles. I respect that."',
    ],
  },
  garrett: {
    full: [
      'REVEREND GARRETT: "Riding the circuit {time}, I came past {place} and there was {c}, at a little pile of {lure} someone had left like an offering. I tipped my hat. It seemed proper."',
      'REVEREND GARRETT: "I buried a man who swore he saw {c} {time}, out by {place}. He was not a liar. His people left {lure} out, and it never came to the house."',
      'REVEREND GARRETT: "A widow up the circuit sets {lure} by {place} {time}, every week. Says {c} comes for it. She says it is the only visitor who never asks her for anything."',
    ],
    vague: [
      'REVEREND GARRETT: "My horse will not pass {place} {time}. A parishioner says it is {c}. I said a prayer and took the long road."',
      'REVEREND GARRETT: "Four churches, four congregations, and every one has a story of {c} by {place}, {time}. That is a kind of scripture."',
    ],
    hush: [
      'REVEREND GARRETT: "There is something at {place} {time}. I have heard it singing. Not a hymn. But not unholy either."',
    ],
  },
  rowan: {
    full: [
      'REID: "I saw {c}! Well, prints, then {c}. On patrol by {place}, {time}. It went for {lure} I\'d dropped. Two seconds. Best two seconds of my life."',
      'REID: "Trail patrol log: {place}, {time}. {C}, confirmed. Lure: {lure}. I underlined it so hard I tore the page."',
      'REID: "You\'ll laugh, but I sleep out by {place} on patrol nights. {Time}, {c} comes for the {lure} in my pack. I don\'t zip it anymore."',
    ],
    vague: [
      'REID: "Patrolled {place} {time}. Heard {c}. Didn\'t see it. Heard it real good though."',
      'REID: "Somebody at the Outfitter said {c} works {place} {time}. I\'m going tonight. You want the spot? Fine. Go first."',
    ],
    hush: [
      'REID: "Patrol tip, ranger to ranger: {place}, {time}. Something big. I\'m not saying what. You\'d think I\'m making it up."',
    ],
  },
  ezri: {
    full: [
      'EZRI: "The moon was low over {place} {time}. {C} came for the {lure} I set on a stump, and it did not blink once."',
      'EZRI: "{C} keeps to {place}, {time}. Bring {lure} and hood your lantern. It will come close enough to count its eyes."',
      'EZRI: [happy] "My cousin Agnes writes the dead things down. I only note what comes to {place} {time}: {c}, drawn by {lure}, soft as a rumor."',
    ],
    vague: [
      'EZRI: "Something walks {place} {time}. {C}, if the old books are right. What it takes from your hand, the books do not say."',
      'EZRI: "I saw {c} at {place}, {time}. I offered it nothing, and it looked at me like it knew my name."',
    ],
    hush: [
      'EZRI: "The mist gathered at {place} {time}, and something gathered with it. I left a saucer out. It was empty by dawn, and the saucer was warm."',
    ],
  },
  pike: {
    full: [
      'PIKE: "Field notes, page forty: {c} at {place}, {time}, feeding on {lure}. I have photographed stranger things and been believed less."',
      'PIKE: "A farm wife near {place} tells me {c} comes {time} for {lure}. I have no instrument to measure that, so I am choosing to believe her."',
      'PIKE: [happy] "The pattern is elegant: {place}, {time}, {c}, and {lure} as the constant. Science rarely hands you a tidy variable."',
    ],
    vague: [
      'PIKE: "Two sightings place {c} near {place}, {time}. I am still missing one variable, and it is the kind you leave on a plate."',
      'PIKE: "I would tell you what {place} holds {time}, but my recorder was running and the tape tells me I said simply: {c}."',
    ],
    hush: [
      'PIKE: "Something crossed my lens at {place}, {time}. The photograph shows fog. The fog shows eyes."',
    ],
  },
  voss: {
    full: [
      'VOSS: "A collector in Charleston had a case of {c} sightings from {place}, {time}. Every account mentions {lure}. Provenance, I find, is usually something you can eat."',
      'VOSS: "I did not pay for the story of {c} at {place}, {time}. I paid for the jar of {lure} beside it. The jar, I believe, is older than the story."',
      'VOSS: [smirk] "{C}, {place}, {time}. A neat little triptych. And the artist used {lure} as the binding medium."',
    ],
    vague: [
      'VOSS: "A correspondent writes of {c} near {place}, {time}. I am skeptical. I am also driving out to look."',
      'VOSS: "{C} at {place}, {time}. I have photographs, but photographs in my trade are called opinions."',
    ],
    hush: [
      'VOSS: "Something was at {place}, {time}. It left a print I could not buy and would not sell."',
    ],
  },
  marsh: {
    full: [
      'TESSA MARSH: "A caller from {place} says {c} turns up {time}. Their granddad always left {lure} out. I want that on the record."',
      'TESSA MARSH: "My logbook entry for {c}: {place}, {time}, and a note that {lure} was missing from the porch. The mic was still warm."',
      'TESSA MARSH: [happy] "WKPB has a rule: if three people say {c} is at {place} {time}, bring {lure}. Tonight the phones have not stopped."',
    ],
    vague: [
      'TESSA MARSH: "We are getting calls about {c} around {place}, {time}. The callers all sound calm. That is what worries me."',
      'TESSA MARSH: "A man on the ridge line says {c} was by {place}, {time}. He would not say what it wanted."',
    ],
    hush: [
      'TESSA MARSH: "Something was reported at {place}, {time}. The caller left the line open and I listened to it breathing."',
    ],
  },
  maeve: {
    full: [
      'CAPT. MAEVE: "Had a poacher near {place} swear he saw {c}, {time}. Says the thing was eating {lure}. I wrote him up and kept the jar as evidence."',
      'CAPT. MAEVE: "Out by {place} {time}, {c} shows up regular as a court date. I would not file it unless it liked {lure}."',
      'CAPT. MAEVE: "I am not saying {c} is real. I am saying there is a jar of {lure} missing from the evidence locker and {place} has fresh tracks, {time}."',
    ],
    vague: [
      'CAPT. MAEVE: "Report came in about {c} at {place}, {time}. No suspect description worth filing. No motive either."',
      'CAPT. MAEVE: "I do not like reports about {c} near {place}, {time}. I like them even less when the report is from one of my own rangers."',
    ],
    hush: [
      'CAPT. MAEVE: "Something was seen at {place} {time}, and nobody wants to make a statement. Fine. I will go look at the mud myself."',
    ],
  },
  vance: {
    full: [
      'HARLAN: "On my rounds from the warden cabin I watched {c}, {time}, near {place}. It always came for {lure}. Thirty years of ridge watch and that was the steadiest thing in it."',
      'HARLAN: "Danny used to leave {lure} by {place} {time} and wait for {c}. I thought he was soft. He was the only one of us it ever trusted."',
      'HARLAN: "Fire-watch logbook, any year you like: {place}, {time}, {c}. Margin, in my own hand: {lure}. Some things a man writes down so he won\'t lie about them later."',
    ],
    vague: [
      'HARLAN: "With the fire-tower glass you could see {c} cross {place} {time}. I never went down to meet it. That was the wrong choice, I think."',
      'HARLAN: "Ask me about {c} and I\'ll tell you {place}, {time}. Ask me what it eats and I\'ll tell you to go find out. That\'s the job."',
    ],
    hush: [
      'HARLAN: "Something crosses {place} {time}. I won\'t name it. You name things, you start owning them."',
    ],
  },
  inspector: {
    full: [
      'PRUITT: "A property owner out by {place} filed a sighting report, {time}. Wrote down {c} and \'attracted to {lure}\' in the same box. I have no form for that."',
      'PRUITT: "The county keeps a nuisance log. Three entries for {c} near {place}, {time}. Every one notes {lure} left out. That is not nuisance. That is a feeding schedule."',
      'PRUITT: [stern] "I walked {place} myself {time}. Something had been at {lure}. I did not put {c} in the report. The report is thin enough."',
    ],
    vague: [
      'PRUITT: "The county log has {c} near {place}, {time}. The witness did not say what it wanted. Witnesses never do."',
      'PRUITT: "Somebody in the Square says {c} turns up by {place}, {time}. I have not verified it. I am not going to."',
    ],
    hush: [
      'PRUITT: "A call came in about something at {place}, {time}. No description. The caller hung up before I could ask for a name."',
    ],
  },
  carver: {
    full: [
      'DEL: "Had my camera crew out by {place} {time}. We set out {lure} for a lure shot, and {c} walked right into the frame. We did not air it. Too quiet."',
      'DEL: "A local fixed me a spot: {place}, {time}, {c}, and {lure} on a stump. Best light I have ever had. Fog machine did not hurt."',
      'DEL: [happy] "Nine seasons and the only real monster I ever saw was {c}, out at {place} {time}. It came for the {lure}. Give me a contract and I will make it a star."',
    ],
    vague: [
      'DEL: "One of my PAs swears {c} is out at {place}, {time}. I need a camera on it before the budget runs dry."',
      'DEL: "Locals keep telling me {c} works {place} {time}. They will not say what brings it. That is the part I need for the tease."',
    ],
    hush: [
      'DEL: "We picked up something on the boom mic out at {place}, {time}. Not wind. I am rewinding it a seventh time."',
    ],
  },
  ada: {
    full: [
      'ADA: "My ledger has an entry for {c}: {place}, {time}. The line under it says {lure} was left out and gone by morning. I wrote down the weather too. It was the same."',
      'ADA: "A conductor on the old gorge line used to bring {lure} to {place} {time}. He came back with {c}. I stamped his pass and told him to write it down. He did, on a napkin."',
      'ADA: [happy] "I do not put {c} in the column of things I have seen. I put it in the column of things I have written down near {place} {time}, with {lure} set out. There are columns for everything."',
    ],
    vague: [
      'ADA: "Somebody came through the depot talking about {c} at {place}, {time}. They did not stay long enough to say what drew it. I noted the time."',
      'ADA: "The old stories from the gorge say {c} shows up near {place} {time}. The page is torn where the rest was written."',
    ],
    hush: [
      'ADA: "There is a page in my ledger for something seen at {place}, {time}. I wrote down the date and the mud. Not the name."',
    ],
  },
};

/** NPCs who tell everyone everything (visitors and the odd ones out), with no trust tiers. */
export const ALWAYS_FULL = new Set(['inspector', 'carver', 'voss', 'maeve', 'marsh', 'ezri', 'pike', 'ada']);
