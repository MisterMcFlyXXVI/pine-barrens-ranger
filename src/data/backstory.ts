/**
 * Why you took the fire-watch job: the three answers you give Barney on the
 * drive up, the story under each one, and every place it echoes later (the
 * ranger's log, the inspector, the porch radio, heart scenes, the bonfire
 * toast, the finale, the epilogue). The player is never given a gender; the
 * people you lost or hurt are spoken of as "they".
 *
 * Engine: src/engine/story.ts (`past(game)`), src/engine/storyBeats.ts (the
 * one personal scene or letter each past gets in the middle of the year).
 */
import type { Reason } from './campaign';

export type Past =
  | 'spouse' | 'sibling' | 'child' | 'friend'
  | 'crash' | 'theft' | 'gambling'
  | 'city' | 'cruelty' | 'noise';

export const PASTS_OF: Record<Reason, readonly Past[]> = {
  loss: ['spouse', 'sibling', 'child', 'friend'],
  mistakes: ['crash', 'theft', 'gambling'],
  away: ['city', 'cruelty', 'noise'],
};

export const REASON_OF: Record<Past, Reason> = {
  spouse: 'loss', sibling: 'loss', child: 'loss', friend: 'loss',
  crash: 'mistakes', theft: 'mistakes', gambling: 'mistakes',
  city: 'away', cruelty: 'away', noise: 'away',
};

/** Barney's first question, your three answers, and what he asks next. */
export const REASON_TEXT: Record<Reason, { label: string; said: string; follow: string[] }> = {
  loss: {
    label: 'I lost someone.',
    said: 'I lost someone.',
    follow: [
      'Barney nods, slow, and doesn\'t say anything for the length of a long curve.',
      'Barney: "You don\'t have to tell me who. But if you want to, I\'m a good one for listening. Junie always said so."',
    ],
  },
  mistakes: {
    label: 'I made some mistakes.',
    said: 'I made some mistakes. Bad ones.',
    follow: [
      'Barney keeps his eyes on the road. The wipers go back and forth twice.',
      'Barney: "Well. We got a few of those up here too. You don\'t have to say what. But you can."',
    ],
  },
  away: {
    label: 'I had to get away.',
    said: 'I needed to get away from all of it.',
    follow: [
      'Barney glances over, then back at the road.',
      'Barney: "Away from what, if you don\'t mind my asking?"',
    ],
  },
};

export interface PastText {
  /** Short button label (phones are narrow). */
  label: string;
  /** What you say, in full. */
  said: string;
  /** Barney's answer on the drive. */
  barney: string[];
  /** Ranger's log entries. */
  day1: string;
  festival: string;
  keeper: string;
  /** The Family Photo decoration. */
  photo: string;
  /** Your third answer to the County Inspector. */
  inspector: { label: string; reply: string };
  /** The finale: what you can tell Elias about yourself, and what he says. */
  finale: { option: string; reply: string };
  /** Elias's late-night radio voice, once Act III starts. */
  radio: string;
}

export const PASTS: Record<Past, PastText> = {
  /* ------------------------------ loss ------------------------------ */
  spouse: {
    label: 'My spouse.',
    said: 'The person I married. Nineteen years. Then a doctor said a word I\'d only ever heard on TV, and four months later I was choosing hymns.',
    barney: [
      'Barney is quiet for a long mile. He turns the radio all the way off.',
      'Barney: "My Junie. Forty-one years. Some mornings I still set out two cups. Eleven years she\'s been gone and I still set out two cups."',
      'Barney: "Nobody\'s going to tell you it gets better. It gets different. Quiet helps, and then one day it helps a little less, and that\'s how you know you\'re mending. You\'ll get there. I\'ll drive you to the diner when you can\'t."',
    ],
    day1: 'First night at the cabin. I made two cups of coffee without thinking. I drank them both. The quiet up here is so big it has room in it for someone who isn\'t here. I talked out loud for an hour. Something in the tall grass listened the whole time.',
    festival: 'Bonfire, fiddles, pepperoni rolls hot off the coals. Somebody asked me to dance and I said no, and then I said yes, and I only cried a little, at the end, where nobody saw. Agnes gave me her brother\'s map. She is not done losing people. Neither am I. Tonight we both pretended.',
    keeper: 'He came home. I didn\'t get anyone back for myself, and I never will. But I brought someone home for Agnes, and it turns out that counts. I still talk to you out loud, love. The cabin doesn\'t mind. Neither does the quiet.',
    photo: 'The two of you on a porch somewhere, squinting into the sun, one of you mid-laugh. You took the frame off the wall at the old house last. It\'s the first thing you hung here.',
    inspector: { label: 'This town took me in when I had nothing left.', reply: 'Pruitt stops writing. "...My mother was from Cass. Buried my dad up there." He clears his throat. "Twenty-four specimens and that festival, Ranger. Show me."' },
    finale: { option: 'I lost my person too. Don\'t make Agnes lose hers.', reply: 'A long silence. "...You buried somebody and you still came up a mountain to fix a stranger\'s garden." His voice cracks. "Danny would\'ve liked you."' },
    radio: '...whoever you are down there... I see your lamp burn late. Quiet isn\'t the same as alone. Took me too long to learn that. Goodnight, fire-watch.',
  },
  sibling: {
    label: 'A sibling.',
    said: 'My twin. We were born eleven minutes apart. They were gone in eleven days. I\'ve been eleven minutes behind ever since.',
    barney: [
      'Barney lets out a breath like he\'s been punched.',
      'Barney: "Lord. A twin." He drives a while. "You\'ll want to know about the man who had your cabin, then. Elias Vance. He lost his little brother Danny in the mine, back in \'78. Never forgave himself for being up the track that morning."',
      'Barney: "Ask Agnes about Danny someday. Not soon. She\'ll know when. You two will have plenty to say to each other."',
    ],
    day1: 'First night at the cabin. Elias Vance lost a brother too. I found his journal on the table and read the first page three times. There\'s a kind of person who takes a job like this after something like that. I guess I know which kind I am now.',
    festival: 'Bonfire, fiddles. Agnes stood next to me for a long time without saying anything, and then she said, "You and me, we\'re the ones who were left," and gave me her brother\'s map. I think she\'s known about you since the day Barney drove me up.',
    keeper: 'He came home. Agnes has her brother back, and I watched it happen from three feet away. I thought it would hurt. It did. It also didn\'t. I wish you could have seen her face. I wish you could have seen mine.',
    photo: 'Two kids in matching raincoats on a creek bank, one holding up a crawdad, the other shrieking. You can never remember which one is you. Neither could your mother.',
    inspector: { label: 'This town took me in when I had nothing left.', reply: 'Pruitt stops writing. "...I\'ve got a brother I haven\'t called in six years." He clears his throat. "Twenty-four specimens and that festival, Ranger. Show me."' },
    finale: { option: 'I lost my twin. Agnes lost Danny. Don\'t make her lose you too.', reply: 'A sound over the static that isn\'t a word. "...You know, then. What it\'s like to be the one left." A long breath. "She\'s been the one left twice. I did that."' },
    radio: '...fire-watch... somebody told me you lost a brother or a sister. I did too. You get up every day anyway. That\'s the whole trick. There isn\'t another one. Goodnight.',
  },
  child: {
    label: 'My child.',
    said: 'My kid. Seven years old. A fever that wasn\'t anything, until it was.',
    barney: [
      'Barney pulls the truck onto the shoulder and stops. The engine ticks. He doesn\'t look at you, which is a kindness.',
      'Barney: "There isn\'t anything to say to that. And I won\'t try."',
      'After a while he pulls back onto the road. Barney: "There\'s two kids in town, Pippa and Sam. They\'ll be at your door within the week, wanting to see the new ranger. You don\'t have to open it. But they\'ll keep knocking. That\'s just how they are."',
    ],
    day1: 'First night at the cabin. There\'s a crayon drawing taped inside the cupboard door, years old, a stick ranger and a big white monster holding hands. Some kid drew it for Elias. I left it up. I don\'t know yet if that was brave or stupid.',
    festival: 'Pippa made me wear the Junior Cryptid Club badge all night. Sam fell asleep against my arm by the bonfire and I didn\'t move for an hour. I don\'t know what I\'m allowed to feel. I felt it anyway. Agnes gave me Elias\'s map.',
    keeper: 'He came home. I can\'t bring anyone home for myself. But tonight the kids ran down the platform yelling his name, and I thought: there are still small people in the world who run toward things. I want to be somebody they can run toward.',
    photo: 'A small hand-print in blue paint on a paper plate, a date written underneath in your handwriting. Nothing else in the frame. Nothing else needed.',
    inspector: { label: 'This town took me in when I had nothing left.', reply: 'Pruitt looks at you for a long moment and puts the pen away. "...My mother was from Cass." His voice has gone careful. "Twenty-four specimens and that festival. Show me."' },
    finale: { option: 'I lost my child. If I can still get up, so can you.', reply: 'Nothing but static for so long you think he\'s gone. Then, very quietly: "...God help me. You came up here with that, and you still fed every lost thing on this mountain." A breath. "All right. All right."' },
    radio: '...fire-watch, the kids in town have been telling the radio about you. That you let them win at checkers. Whatever you carry, they make it lighter. Let them. Goodnight.',
  },
  friend: {
    label: 'My best friend.',
    said: 'My best friend. Since we were nine. They called me that night, and I was tired, and I let it ring. I never got another call.',
    barney: [
      'Barney winces, the way you do at a pain you recognize.',
      'Barney: "Oh, that\'s a hard one. You carry the call you didn\'t pick up. Every phone that rings, after."',
      'Barney: "Well. There\'s no phones up here, not really. Quiet Zone. Nothing rings. Might do you good. And we all got one of those calls, up here. The ones we didn\'t take."',
    ],
    day1: 'First night at the cabin. No signal. My phone is a paperweight. I keep checking it anyway. There\'s one voicemail I still haven\'t listened to. Up here I can\'t, even if I wanted to. That\'s either a mercy or a cage. Something answered the porch creak. I answered back.',
    festival: 'Mabel and Gideon arguing over a fiddle tune, Toby pretending not to dance, Clara recording all of it. You would have loved this. You would have made friends with everyone in an hour and dragged me along. I did it myself, for once. Agnes gave me her brother\'s map.',
    keeper: 'He came home, and it was because somebody kept calling him every night until he picked up. I didn\'t pick up, once. I picked up this time. I hope that counts for something, wherever you are.',
    photo: 'Two teenagers on the hood of a terrible car, one with a sunburn, both laughing so hard the picture is blurred. On the back, in handwriting that isn\'t yours: "BEST SUMMER. DON\'T FORGET."',
    inspector: { label: 'This town took me in when I had nothing left.', reply: 'Pruitt stops writing. "...Had a buddy at the county I should\'ve called back." He clears his throat. "Twenty-four specimens and that festival, Ranger. Show me."' },
    finale: { option: 'I didn\'t pick up when my friend called. Agnes is calling. Pick up.', reply: 'A rough breath. "...Every night she checks in on that radio. Every night I hear her and I don\'t key the mic." A pause. "I\'ve been not picking up for three years."' },
    radio: '...fire-watch... you up? Old habit, calling into the dark. Somebody ought to answer once in a while. I\'m trying to be the one who does. Goodnight.',
  },
  /* ---------------------------- mistakes ---------------------------- */
  crash: {
    label: 'I hit someone.',
    said: 'Driving home, in the rain. I looked down at my phone for one second. A man on a bicycle. He lived. He doesn\'t walk right anymore. Everyone said it was an accident. It was. It was also me.',
    barney: [
      'Barney takes the next curve slow, both hands on the wheel now.',
      'Barney: "My daddy drove C&O freight. In \'61 he hit a car at the Durbin crossing. Nobody\'s fault, the inquiry said. He drove three more years and never once slept through the night."',
      'Barney: "Here\'s the thing I\'d have told him if I\'d been old enough. What you did is done. What you do now is the only part you still get a say in. Up here, there\'s plenty to do."',
    ],
    day1: 'First night at the cabin. I haven\'t driven since. Barney drove me up the mountain and I held onto the door handle the whole way and he pretended not to notice. Something is moving in the tall grass. I want to help something, up here. Anything.',
    festival: 'They clapped for me tonight. The whole town, around the bonfire, because of the museum. I didn\'t know where to put my hands. I kept thinking: if they knew. Then Barney squeezed my shoulder like he did know, and like it didn\'t change anything. Agnes gave me her brother\'s map.',
    keeper: 'He came home. He hurt something that never did a thing to him, and the woods forgave him, and so did his sister. I don\'t know if anyone will ever forgive me. But I know now what forgiving looks like. I\'ll know it when I see it.',
    photo: 'A blurry photo of a mountain road, taken through a bus window, the first day you rode one after. You don\'t know why you kept it. You know exactly why you kept it.',
    inspector: { label: 'This town gave me a second chance.', reply: 'Pruitt looks at you over the clipboard. "...Everybody in my office deserves one of those. Not everybody gets it." He writes. "Twenty-four specimens and that festival. Earn it."' },
    finale: { option: 'I hurt someone too. Someone innocent. I\'m still trying.', reply: 'Silence, and then: "...Then you know. That it doesn\'t go away. That you have to carry it down the mountain with you, or you don\'t go down at all." A breath. "I\'ve been afraid of the carrying."' },
    radio: '...fire-watch... I can see your lamp from up here. You work like somebody paying off a debt. I know the look. It\'s all right to stop and eat. Goodnight.',
  },
  theft: {
    label: 'I stole from my job.',
    said: 'I took money from work. A little at first, to cover a bad month. Then more. When they found out, everyone found out. My name was in the paper.',
    barney: [
      'Barney doesn\'t look over. He\'s quiet long enough that you start to wish you hadn\'t said it.',
      'Barney: "Huh. Well, I\'ll tell you what my mother told me. A thing you took, you can\'t give back by being sorry. You give it back by being somebody else."',
      'Barney: "Gideon\'ll want to show you his shop. He\'ll leave you alone with the till. That\'s how folks up here say they trust you. Don\'t make me wrong."',
    ],
    day1: 'First night at the cabin. Barney didn\'t tell anyone. I could tell, by how Agnes\'s letter welcomed me. Nobody here has read the paper I was in. I could just be somebody new. That feels like a second theft, and I don\'t know yet if I\'m going to commit it.',
    festival: 'Gideon left me minding his stall for an hour tonight, the cash box open on the table. When he came back he didn\'t count it. I counted it twice, after he left, just to be sure it was all still there. It was. Agnes gave me her brother\'s map.',
    keeper: 'He came home. He\'d taken something that wasn\'t his: a creature\'s freedom, and three years from his sister. He gave them back by being somebody else. Barney\'s mother was right. I\'m working on it.',
    photo: 'An old staff photo, everyone in matching polo shirts. You cut yourself out of it, and then, a week later, taped yourself back in. The tape has gone yellow.',
    inspector: { label: 'This town gave me a second chance.', reply: 'Pruitt\'s pen stops. "...Second chances aren\'t a line item either." He looks at you a beat too long, then writes. "Twenty-four specimens and that festival. Earn it."' },
    finale: { option: 'I stole from people who trusted me. You give it back by coming home.', reply: 'A long breath through the static. "...You give it back by being somebody else," he says. "Barney\'s mother used to say that. I didn\'t think it was meant for me."' },
    radio: '...fire-watch, Gideon says you\'ve got a good hand at the anvil and an honest count. Coming from Gideon, that\'s a medal. Goodnight.',
  },
  gambling: {
    label: 'I gambled it all away.',
    said: 'Cards. Then the online kind, at three in the morning. I lost the house. My family\'s in a rental two states from here, and they don\'t call.',
    barney: [
      'Barney sucks air through his teeth, not unkindly.',
      'Barney: "My uncle Ray lost a farm on the horses at Charles Town. Good farm. Bottom land. He said every single race, he was about to win it back."',
      'Barney: "Nothing to bet on up here but the weather. And the mountain wins that every time, so nobody bothers. Might be just what you need."',
    ],
    day1: 'First night at the cabin. No signal means no apps. No apps means nothing to play at three in the morning. I lay awake anyway, listening to something walk around the cabin. My hands kept reaching for a phone that can\'t help me lose anything else.',
    festival: 'There was a cake walk at the festival. Fifty cents a square. I stood by it for a long time, Mabel watching me from the pie table, and then I walked away and bought a pepperoni roll instead. Mabel winked. I don\'t know what she knows. Agnes gave me her brother\'s map.',
    keeper: 'He came home. He\'d bet everything on one storm, one animal, one proof, and lost it all. And still there was a platform full of people waiting for him at dawn. I keep thinking about who might be on a platform for me.',
    photo: 'A crayon drawing of a house with four windows and a red door, and three stick figures. You don\'t live there anymore. You keep it facing the wall on bad nights, and facing out on good ones.',
    inspector: { label: 'This town gave me a second chance.', reply: 'Pruitt taps his clipboard. "...You know what a bad bet looks like, then." He almost smiles. "Twenty-four specimens and that festival. That\'s a good one."' },
    finale: { option: 'I bet everything I had and lost it. You don\'t win it back hiding.', reply: 'A rough laugh with no joy in it. "...I bet a town on one animal and a storm. Lost both." A pause. "You\'re right. Up here, I\'m still at the table. Waiting for the next hand."' },
    radio: '...fire-watch, Mabel says you turned down the cake walk at the festival. Ha. Some of us learn the hard way the house always wins. Goodnight.',
  },
  /* ------------------------------ away ------------------------------ */
  city: {
    label: 'The city.',
    said: 'The city. Eight million people, and I didn\'t know a single neighbor\'s name. Some weeks nobody said mine.',
    barney: [
      'Barney laughs, a real one.',
      'Barney: "Well, you\'ve come to the wrong place to stay a stranger. Two hundred and twelve folks in Pine Holler, and every last one\'ll know your name by Sunday, whether you like it or not."',
      'Barney: "Mabel will know how you take your coffee by Tuesday. Don\'t fight it. It\'s easier to let it happen."',
    ],
    day1: 'First night at the cabin. So dark I can see my own breath by starlight. No sirens. Barney waved goodnight and said my name, twice, like he was practicing. Something in the tall grass is curious about me. That makes two of us.',
    festival: 'I knew everyone at the bonfire tonight. Every single person. Mabel brought my coffee the way I take it without asking. Ruth introduced me as "our ranger." Our. Agnes gave me her brother\'s map.',
    keeper: 'He came home, and the whole town was on the platform to meet him, and every single one of them said my name on the way past. I counted. All of them.',
    photo: 'The view from your old apartment window: an air shaft and a brick wall. You took it to remember why you left. It\'s funnier now than it was.',
    inspector: { label: 'This is the last place where people still know each other.', reply: 'Pruitt looks down the platform at Barney waving to someone. "...Knew my mailman\'s name, growing up. Don\'t now." He writes. "Twenty-four specimens and that festival. Show me."' },
    finale: { option: 'I came from a place where nobody knew my name. Here they know yours. Come home to it.', reply: '"They do, don\'t they." A small sound, almost a laugh. "Every porch on Main Street. Every one of them still calls me Elias, not \'that poor man.\' I forgot that."' },
    radio: '...fire-watch, I can tell the town\'s taken to you. I count the porch lights that stay on for you. Don\'t waste it. Goodnight.',
  },
  cruelty: {
    label: 'How cruel people are.',
    said: 'People. How cruel they are to each other, how easy it comes to them. I watched it every day until I felt myself starting to get that way too.',
    barney: [
      'Barney is quiet. When he talks, it\'s careful.',
      'Barney: "There\'s mean up here too. I won\'t lie to you. Folks are folks. Some of them will test you."',
      'Barney: "But I\'ve also seen this town carry a casserole three miles through a snowstorm for a family that cussed them out the week before. You come up here, you see both. Then you get to pick."',
    ],
    day1: 'First night at the cabin. Nobody wants anything from me. Nobody is angry at me. The quiet doesn\'t have an opinion. Something in the tall grass watched me carry my bag in, and it wasn\'t cruel. It was just curious. I forgot that was an option.',
    festival: 'Somebody at the festival made a crack about Elias, the crazy ranger, and before I could say anything, three people turned around and told him to hush. Not angry. Just: not here. Agnes gave me her brother\'s map.',
    keeper: 'He came home. Nobody threw it in his face. Nobody made him crawl. They just set a plate for him. I came up here because I thought kindness was a thing people only did for show. I was wrong. It was here the whole time, waiting.',
    photo: 'A dog-eared print of a stranger on a subway giving their coat to someone sleeping on a bench. You took it on your phone years ago. It\'s the one thing you printed when you left.',
    inspector: { label: 'People here look after each other. That\'s rare.', reply: 'Pruitt glances at Barney, who\'s straightening his old uniform cap. "...Yeah. It is." He writes something down and underlines it. "Twenty-four specimens and that festival. Show me."' },
    finale: { option: 'Nobody down there will be cruel to you. I came here to find that out.', reply: '"...You think they\'ll forgive me." Not a question. Then, softer: "Agnes would. Mabel would feed me first and yell after. Gideon..." A pause. "Gideon would hand me a hammer and say nothing. That\'s his way of it."' },
    radio: '...fire-watch, there\'s more kindness in this hollow than I gave it credit for. I forgot that, up here alone. Don\'t you forget it. Goodnight.',
  },
  noise: {
    label: 'The noise of it all.',
    said: 'The noise. The phone, the news, everybody shouting all day, every day. I couldn\'t hear myself think. I couldn\'t remember what I sounded like.',
    barney: [
      'Barney reaches over and turns the radio up. Static. Just static, all the way across the dial.',
      'Barney: "That\'s the Quiet Zone. Government keeps it quiet for the big telescope over in Green Bank, so it can hear the stars. Your phone\'s a paperweight from here on."',
      'Barney: "Folks come up here to listen to the universe. You might hear yourself, too. That\'s further away."',
    ],
    day1: 'First night at the cabin. The quiet is so loud my ears ring. Then they stop ringing, and I can hear the creek, and an owl, and my own heartbeat, and something walking very carefully around the porch. My heart doesn\'t race. I just listen.',
    festival: 'Fiddles, a banjo, a hundred people talking at once, and it didn\'t hurt my ears, because nobody was selling anything and nobody was angry. It was just noise people make when they\'re glad. Agnes gave me her brother\'s map.',
    keeper: 'He came home. Everything stopped at the Crossroads, every sound in the Barrens, and in the silence I heard the thing I came up here for. It wasn\'t quiet. It was somebody answering.',
    photo: 'A long-exposure photo of the night sky over Green Bank, the radio dishes white against the stars. Somebody at the Observatory gift shop gave it to you for free. You looked like you needed it, they said.',
    inspector: { label: 'This is the last quiet place. People need it.', reply: 'Pruitt looks up at the hills, quiet but for a crow. "...My phone hasn\'t buzzed in two hours. Huh." He writes. "Twenty-four specimens and that festival. Show me."' },
    finale: { option: 'I came here to find quiet. You found too much of it. Come down.', reply: 'A soft laugh through the static. "Three years of talking to nobody. You\'re right. There\'s quiet, and then there\'s just hiding with the lights off." A pause. "I\'d like to hear Agnes argue with Barney again."' },
    radio: '...fire-watch, Clara says you\'re the only one in town who doesn\'t mind the static. It\'s not empty, is it. It just takes a while to hear. Goodnight.',
  },
};

/* ------------------------------------------------------------------ */
/* What you lost or left writes back, halfway through the year          */
/* ------------------------------------------------------------------ */

export interface PastChoice {
  key: string;
  label: string;
  reply: string[];
  /** A line for the ranger's log. */
  log: string;
  /** A line for the epilogue. */
  epilogue: string;
  /** Days you're away from Pine Hollow (the town carries on without you). */
  away?: number;
  /** Coins it costs. */
  cost?: number;
  /** Something you keep. */
  keep?: string;
}

export interface PastEvent {
  title: string;
  lines: string[];
  choices: PastChoice[];
}

export const PAST_EVENTS: Record<Past, PastEvent> = {
  spouse: {
    title: 'The ring',
    lines: [
      'Ruth Haddix is at the Miners\' Memorial with a bunch of ramps, the way she is most evenings. She sees you and makes room on the bench.',
      'RUTH: "Earl\'s been gone nine years." She holds up her left hand: a thin gold band, worn smooth. "Still on. People ask when I\'ll take it off, like it\'s a coat I forgot I had on."',
      'She looks at your hand, then at your face. RUTH: "Yours is still on too. Nobody\'s got a right to tell you what to do with it. But I\'ll sit here while you decide, if you like."',
    ],
    choices: [
      { key: 'keep', label: 'Keep wearing it.', reply: ['You turn the ring once on your finger and leave it where it is.', 'RUTH: "Good. Mine\'s staying too. We\'ll be two old fools together." She pats your knee. "Earl would\'ve liked you."'], log: 'Sat with Ruth at the memorial. The ring stays on. Ruth says we\'ll be two old fools together. I can think of worse company.', epilogue: 'You still wear the ring. On Sundays, you and Ruth compare whose has worn thinner.' },
      { key: 'memorial', label: 'Leave it here, with Earl.', reply: ['You slip it off. Your hand feels strange and light. You set it in the cleft of the memorial stone, beside Ruth\'s ramps.', 'RUTH, very softly: "Earl will keep it safe. He was always good with small things." She takes your hand, the bare one, and holds it until the streetlights come on.'], log: 'I left the ring at the Miners\' Memorial, with Earl Haddix and fourteen men and Danny Vance. Good company. My hand feels like someone else\'s. Maybe that\'s all right.', epilogue: 'Your ring sits in the cleft of the Miners\' Memorial. Ruth dusts it on Sundays with the names.' },
      { key: 'shelf', label: 'Take it home, for the shelf.', reply: ['You slide it off and close your fist around it. Not gone. Just put down.', 'RUTH: "That\'s a good middle." She nods, like a judge at a pie table. "Put it somewhere the morning light hits. That\'s what I\'d do."'], log: 'Took the ring off and carried it home. It\'s on the shelf where the morning light comes in. I say good morning to it. That\'s allowed.', epilogue: 'Your ring rests on the cabin shelf, where the morning light comes in first.', keep: 'wedding_ring' },
    ],
  },
  sibling: {
    title: 'The headstone',
    lines: [
      'A letter in your mother\'s handwriting, forwarded twice, the envelope soft from travel.',
      '"The stone is finally set. It took this long because I couldn\'t choose the words, and then I chose the ones you two used to yell across the yard. Eleven minutes. You\'ll see."',
      '"We\'re having a small unveiling on the first Sunday of next month. Just family. I know you\'ve gone up a mountain. I know why. But I\'d like both my children there, the one in the ground and the one who isn\'t. -Mom"',
    ],
    choices: [
      { key: 'go', label: 'Go home for it. (2 days away)', reply: ['You ask Barney to drive you to the depot. He doesn\'t ask why. He hands you a sack of Mabel\'s pepperoni rolls for the train.', 'Two days. A small gray stone, a few words. Your mother holding your hand so hard it aches. On the ride back, the hills look like somewhere you\'re going home to.', 'Barney\'s truck is waiting at the Elkins depot, and Agnes is in the passenger seat with a thermos. AGNES: "Elias never went to Danny\'s. Not once." She squeezes your arm. "You went. Good."'], log: 'Went home for the stone. Mom held on so hard. On the way back I realized I was going home, not away. Agnes rode down to meet the bus. I think she\'s proud of me. I think I\'m proud of me.', epilogue: 'You went home for the stone, and you came back. Agnes keeps the program from the unveiling in Danny\'s drawer at the Society.', away: 2 },
      { key: 'write', label: 'Write back instead.', reply: ['You sit at the cabin table until the candle\'s half gone. You can\'t go. You can say why.', 'You write about the cabin, the creek, a man who lost a brother and hid on a mountain. You write: "I\'m not hiding, Mom. I promise. I\'m learning not to." You sign it with both your names, the way you used to.'], log: 'Couldn\'t go back for the stone. Wrote to Mom instead, eight pages. I signed it with both our names. She\'ll understand. She always did.', epilogue: 'Your mother writes every month now. You write back. You always sign it with both names.' },
      { key: 'silent', label: 'Put it in the drawer.', reply: ['You fold the letter back into its envelope and slide it into the table drawer, under Elias\'s burned journal. Not now. Maybe not ever.', 'That night, you don\'t sleep. Somewhere out on the ridge, a radio clicks, as if someone up there knows exactly what a drawer full of unanswered letters weighs.'], log: 'Mom wrote about the stone. I put the letter in the drawer with Elias\'s journal. Two people who didn\'t answer. I know how that story goes. I should do something about that.', epilogue: 'Your mother\'s letter is still in the drawer. Elias found it one morning, and didn\'t say anything, and left a stamp on top of it.' },
    ],
  },
  child: {
    title: 'The birthday',
    lines: [
      'It\'s their birthday today. You knew it would be. You\'ve known it for weeks, the way you know a step is missing in the dark.',
      'There\'s a knock. Pippa and Sam are on your porch in their Junior Cryptid Club sashes, holding a crayon drawing of you and something enormous and white, holding hands.',
      'PIPPA: "We made you a ranger badge picture. For no reason. Can we come in and see your Dex?" SAM: "We wiped our feet." They didn\'t.',
    ],
    choices: [
      { key: 'in', label: 'Let them in.', reply: ['You let them in. They track mud across the floor and sit on the rug and go through every page of your Dex, arguing over which cryptid is the best.', 'At some point you are laughing. You notice it the way you\'d notice rain starting. You let it rain.', 'SAM, leaving: "Same time next week?" You hear yourself say yes.'], log: 'Their birthday. Pippa and Sam came by and I let them in. I laughed. I didn\'t know I still could on this day. I think you\'d have liked them. I think you\'d have been the boss of them.', epilogue: 'Pippa and Sam visit every week. They have never once wiped their feet. You have never once minded.' },
      { key: 'tell', label: 'Tell them why today is hard.', reply: ['You sit down on the step, so you\'re their height, and you tell them. Not all of it. Enough.', 'Sam goes very still. Pippa, the president, considers this with her whole face. Then she sits down next to you and leans on your arm, and after a second Sam does the same on the other side.', 'PIPPA: "We can be quiet. We\'re good at quiet. It\'s in the handbook." They are. For a whole hour.'], log: 'Told Pippa and Sam about you, today. They sat with me on the porch, one on each side, quiet for an hour. "It\'s in the handbook," Pippa said. Your birthday. I didn\'t spend it alone.', epilogue: 'Every year on one particular day, two kids in Junior Cryptid Club sashes turn up on your porch and sit quietly, one on each side. It\'s in the handbook.' },
      { key: 'not_today', label: '"Not today, you two."', reply: ['You crouch down and take the drawing. "It\'s perfect. Not today, though. Okay?"', 'They look at each other. Then Pippa nods, very serious, and Sam salutes, and they go. You watch them all the way down the trail. At the bend, they both turn around and wave.', 'You tape the drawing inside the cupboard door, next to the old one Elias kept. Two crayon rangers. Two white monsters.'], log: 'Their birthday. The kids came, and I couldn\'t, not today. They waved at the bend. I put their drawing next to Elias\'s old one. Some days you just get through. I got through.', epilogue: 'Inside your cupboard door there are now eleven crayon drawings. The kids keep count. You do too.' },
    ],
  },
  friend: {
    title: 'One bar of signal',
    lines: [
      'High on the bald, at the very edge of the Quiet Zone, your dead phone buzzes against your hip. One bar. The first in months.',
      'One new notification. No: one old one. A voicemail, eleven months old. The one you never listened to. The one from that night.',
      'The wind comes over the bald. The bar flickers. You might lose it any second.',
    ],
    choices: [
      { key: 'listen', label: 'Listen to it.', reply: ['You hold the phone to your ear. Wind, traffic, and then their voice, so ordinary it nearly knocks you down.', '"Hey, it\'s me. Nothing\'s wrong, I just... wanted to hear somebody. Call me back whenever. Love you, idiot."', 'Nothing\'s wrong. It wasn\'t a cry for help. It was just them, wanting to hear somebody. You sit down in the grass and laugh and cry at the same time, and the bar of signal winks out, and that\'s all right.'], log: 'Listened to the voicemail on the High Bald. "Nothing\'s wrong, I just wanted to hear somebody." That\'s all it was. Eleven months I\'ve been afraid of it. Love you too, idiot.', epilogue: 'On clear days you climb the High Bald and stand where the bar of signal comes and goes, just to say hello to someone.' },
      { key: 'delete', label: 'Delete it without listening.', reply: ['Your thumb hovers. You think about everything it might say, and everything it might not. Then you press DELETE.', 'The phone asks if you\'re sure. You are. You aren\'t. You press it again.', 'You expect to feel worse. Instead you feel like you\'ve set down something heavy at the top of a long climb. The wind takes the signal, and the phone goes back to being a paperweight.'], log: 'Deleted the voicemail on the bald without listening. I\'ll never know what it said. I decided I don\'t have to. I remember the voice. That\'s mine. The rest can belong to the wind.', epilogue: 'You never did listen to the voicemail. You remember the voice anyway, every time the wind comes over the bald.' },
      { key: 'tape', label: 'Save it for Clara to put on tape.', reply: ['You hit SAVE, and then you climb down the bald with the phone held to your chest like something alive.', 'Clara doesn\'t ask what\'s on it. She threads a fresh reel and patches your phone into the board and turns all the meters away so she can\'t see the levels.', 'CLARA: "There. Quarter-inch tape will outlast both of us. Play it when you\'re ready. Or don\'t. It\'s yours either way." She puts the reel in your hands like a cup of something hot.'], log: 'Clara put the voicemail on tape. I haven\'t played it yet. It\'s on the shelf, in a little cardboard box with my friend\'s name in Clara\'s handwriting. I will. Someday soon.', epilogue: 'The reel of tape sits on your shelf. One night in the second winter, you finally played it. You never told anyone what it said. You smiled for a week.', keep: 'voicemail_reel' },
    ],
  },
  /* ---------------------------- mistakes ---------------------------- */
  crash: {
    title: 'A letter from Paul',
    lines: [
      'The envelope is addressed in shaky capitals. You know the name before you open it. Paul Ostrowski. The man on the bicycle.',
      '"My physical therapist says I should write the letters I\'m angry about and then not send them. This isn\'t one of those. I\'ve written you nine of those. This is the tenth."',
      '"I\'m walking with a cane now. I can do the stairs to my apartment. My daughter got married and I walked her halfway down the aisle, and she walked me the rest. I want you to know I\'m all right. And I need to know you\'re doing something with the life you got to keep. -Paul"',
    ],
    choices: [
      { key: 'honest', label: 'Write back: tell him everything.', reply: ['You write for three nights. About the cabin, about the creatures you sit with in the dark until they trust you. You write: "You\'ll think I\'ve lost my mind." You write: "I think about the second I looked down every single day."', 'Two weeks later, his answer: "I don\'t think you\'ve lost your mind. I think you found something. Send me a picture of one of your monsters. The nice ones. -P."', 'You send him your best Gold print. He writes back that it\'s on his refrigerator now, next to his granddaughter\'s drawings.'], log: 'Paul wrote back. He wants pictures of my monsters, the nice ones. My Jackalope is on his refrigerator. I don\'t know what to call this. Not forgiveness. Something on the way to it.', epilogue: 'Paul Ostrowski\'s refrigerator is covered in your Gold prints. Every Christmas he sends a card with a hand-drawn monster on it. They\'re getting better.' },
      { key: 'print', label: 'Send a Gold print and nothing else.', reply: ['You can\'t find the words. Every draft sounds like an excuse. So you send the one thing you made that you\'re proud of: a Gold print of something wild and gentle, trusting you in the dark.', 'On the back you write only: "This is what I do now. I\'m sorry. I\'m trying."', 'A month later, a postcard: a city skyline, and four words. "Keep trying. I am. -P."'], log: 'Sent Paul a Gold print with three sentences on the back. He sent a postcard: "Keep trying. I am." I put it on the wall by the bed, where I see it every morning.', epilogue: 'A postcard from Paul hangs by your bed: "Keep trying. I am." You both are.' },
      { key: 'none', label: 'You can\'t answer. Not yet.', reply: ['You read it four times. Then you put it in your coat pocket, where it stays, soft at the folds, for weeks.', 'You carry it into the bog, up the ridge, into the old growth. Some nights, when a wild thing finally comes close enough to take bait from your hand, you touch the pocket. You don\'t know why.', 'One day you\'ll write back. You will. You just need to be someone who can, first.'], log: 'Paul\'s letter is still in my coat pocket. I carry it everywhere. I haven\'t answered. When I\'m somebody worth answering it, I will. I\'m getting closer. I think I\'m getting closer.', epilogue: 'Paul\'s letter is still in your coat pocket. You finally answered it on the morning Elias came home. You wrote: "I think I know now. Let me tell you about a man named Elias."' },
    ],
  },
  theft: {
    title: 'Dale',
    lines: [
      'A letter on the company\'s letterhead, which makes your stomach drop before you\'ve read a word. But it isn\'t from the company. It\'s from Dale, who worked the register beside you for six years.',
      '"They let me go too. They said they couldn\'t prove I didn\'t help you, and that was enough. My wife\'s working doubles. I\'m not writing to make you feel bad. I\'m writing because I\'m tired of everyone thinking I\'m a thief."',
      '"You could write them a letter. Tell them it was only you. It won\'t cost you anything you haven\'t already lost. -Dale"',
    ],
    choices: [
      { key: 'confess', label: 'Write the confession. All of it.', reply: ['You write it plainly, every date, every amount, every lie. It takes four pages. It\'s the hardest thing you\'ve ever written, and the truest.', 'You mail it to the company, with a copy to their lawyer and a copy to Dale. Barney weighs it on the station scale and doesn\'t say a word.', 'A month later, Dale writes again: "They hired me back. Same register. Thank you. I mean it." Under it, in different handwriting: "From his wife: thank you."'], log: 'Wrote the confession. All of it, every date. Dale got his job back. His wife wrote "thank you" at the bottom. I didn\'t know two words could be that heavy and that light at the same time.', epilogue: 'Dale got his register back. His family sends you a Christmas card every year. You keep them all.' },
      { key: 'money', label: 'Send Dale money, anonymously. (1,000g)', reply: ['You can\'t do the letter. Not yet. But you can do this. You count out the coin, every bit you can spare, and Barney turns it into a money order without asking whose name goes where.', 'You send it with no return address. A month later the Gazette prints a strange little note from a reader out of state: "To whoever sent it: we know. Thank you. But we\'d rather have the letter."'], log: 'Sent Dale every coin I could spare, no name on it. They knew anyway. They wrote: "We\'d rather have the letter." Of course they would. Money was always the easy part.', epilogue: 'The Wrights thanked you for the money, and asked again for the letter. In the end, you wrote that too.', cost: 1000 },
      { key: 'quiet', label: 'Stay quiet.', reply: ['You put Dale\'s letter in the stove and watch it go.', 'It doesn\'t go. Not really. You find yourself counting the till twice at Gideon\'s, and three times, and checking the cash box at the festival stall long after anyone could have taken anything.', 'Gideon notices. He doesn\'t say anything. He leaves you alone with the till anyway. Somehow that\'s worse.'], log: 'I burned Dale\'s letter. It\'s still in my head. Gideon keeps trusting me and I keep counting the till three times. You can\'t burn a thing you\'ve taken. Barney was right.', epilogue: 'You never answered Dale. Gideon still leaves you alone with the till. You still count it three times.' },
    ],
  },
  gambling: {
    title: 'The comp suite',
    lines: [
      'Glossy envelope, gold foil, a riverboat casino three hours south. "WE MISS YOU! Your VIP suite awaits. Enjoy $500 in FREE PLAY on us."',
      'They found you. Even here, in the Quiet Zone, where nothing else can reach you, they found your address. They always do.',
      'Your hands are shaking a little. You notice that. You notice that you\'ve already done the math on the bus fare.',
    ],
    choices: [
      { key: 'burn', label: 'Burn it in the stove.', reply: ['You open the stove door and feed it in, foil and all. It burns green at the edges.', 'You sit on the floor and watch until there\'s nothing left. Your hands stop shaking somewhere around the end.', 'That night you write a letter to your family: no promises, just the creek, the garden, a monster that ate your clover. Three weeks later, a reply. A crayon drawing of a house. A new house. "Come see."'], log: 'Burned the casino mailer. Wrote home about the creek instead. They wrote back: a drawing of the new rental. "Come see." Not yet. But I will.', epilogue: 'Your family visited in the second summer. They stayed a week. Nobody mentioned the old house once. Everybody mentioned the monsters.' },
      { key: 'drawer', label: 'Keep it. Just in case.', reply: ['You don\'t throw it out. You put it in the drawer. You won\'t use it. You just want to know it\'s there.', 'You know exactly what that thought is. You\'ve had it before, a hundred times, at three in the morning.', 'For days afterward, every time you pass the table, you can feel it in there, like a stove left on.'], log: 'Kept the mailer. In the drawer. Just in case. I know what "just in case" means. I know exactly what it means. I need to talk to somebody.', epilogue: 'The mailer sat in your drawer for a whole season before you finally gave it to Mabel, who used it to start the diner stove. She never asked. She knew.' },
      { key: 'mabel', label: 'Bring it to Mabel.', reply: ['You don\'t trust yourself alone with it. So you walk it into town and set it on the diner counter, face down.', 'Mabel turns it over, reads it, and tears it in half, and then in quarters, and drops the pieces in the coffee grounds.', 'MABEL: "My first husband. Same thing. Ponies at Charles Town." She pours you a cup. "Come by in the morning when it\'s bad, hon. I\'ll be up. I\'m always up."'], log: 'Took the casino mailer to Mabel. She tore it up and put it in the coffee grounds and told me about her first husband. Come by in the morning when it\'s bad, she said. I did. Twice. It helped.', epilogue: 'Some mornings are still bad. On those mornings, Mabel has a cup poured before you get to the counter.' },
    ],
  },
  /* ------------------------------ away ------------------------------ */
  city: {
    title: 'The old firm',
    lines: [
      'A letter forwarded from your old address, on heavy cream paper. Your old firm wants you back. Double the salary. A corner office with a view of other corner offices.',
      '"We know you needed a break. Everyone does. But a talent like yours shouldn\'t be wasted up a mountain. Start date in two weeks. We need your answer."',
      'Double. You\'d be able to pay everything off. You\'d never have to worry again. You\'d never know your neighbors\' names again, either.',
    ],
    choices: [
      { key: 'decline', label: 'Decline. You live here now.', reply: ['You write two lines: "Thank you. No."', 'At the station, Barney weighs the envelope and grins. BARNEY: "Turned somebody down, huh? Good paper. Expensive." He stamps it with extra force.', 'That evening, every porch light on Main Street seems to be on.'], log: 'They offered double. I wrote "Thank you. No." Barney stamped it like he was putting out a fire. Mabel gave me free pie. I think Barney told everyone. Of course he did.', epilogue: 'Your old firm still sends a card every Christmas. You pin it on the diner corkboard, where Mabel draws a mustache on the CEO.' },
      { key: 'visit', label: 'Go back for a weekend to see. (2 days away)', reply: ['You take the bus down from Elkins. The city is exactly as loud as you remember. The office is beautiful and cold and nobody looks up when you walk in.', 'Sunday night, on your old street, you realize you don\'t know where to buy a pepperoni roll here. You don\'t know anyone\'s birthday. You don\'t know who keeps the ramps at the memorial.', 'At the Elkins depot, Barney\'s truck is idling at the curb. BARNEY: "Figured you\'d be on this one." He doesn\'t ask. He already knows.'], log: 'Went back to the city for two days. It was fine. It was loud and fine and nobody knew my name. Barney met the bus. He figured. Of course he did. I\'m home.', epilogue: 'You went back once, to be sure. You never needed to go again.', away: 2 },
      { key: 'ignore', label: 'Let the deadline pass.', reply: ['You set the letter on the windowsill. You think about it every day for two weeks. You don\'t answer.', 'Then the start date comes and goes, and you\'re in the bog at dusk, waiting on a Van Meter Visitor, and you realize you forgot. You actually forgot.', 'You laugh so loud the visitor flaps off into the dark.'], log: 'The start date came and went. I forgot. I was in the bog. I actually forgot. Best thing I ever didn\'t do.', epilogue: 'The firm\'s letter is still on the windowsill, faded by two summers of sun. You keep meaning to throw it out.' },
    ],
  },
  cruelty: {
    title: 'The man on the platform',
    lines: [
      'There\'s a stranger on the station platform waiting for his ride, in a good coat, on his phone, though there\'s no signal. Barney is sweeping the platform in his old stationmaster\'s cap.',
      'STRANGER: "You still playing dress-up, old man? There\'s no trains. This whole town\'s a museum. You\'re an exhibit." He laughs, loud, for nobody.',
      'Barney keeps sweeping. His ears have gone red. You know this exact moment. You\'ve lived it a thousand times, from both sides. It\'s why you came here.',
    ],
    choices: [
      { key: 'stand', label: 'Step in. Stand by Barney.', reply: ['You walk over and take the other broom from the rack without a word, and start sweeping beside Barney.', 'The stranger watches you for a while. Then he goes quiet, and then he goes inside the waiting room.', 'BARNEY, after: "Didn\'t have to do that." You: "Yeah, I did." He sweeps a while. "...Thank you." His ears are still red. So are yours.'], log: 'A stranger was cruel to Barney on the platform. I picked up a broom and stood next to him. That\'s all. It was enough. I used to watch and do nothing. I don\'t, anymore.', epilogue: 'There are two brooms on the station rack now, and one of them is yours.' },
      { key: 'kind', label: 'Bring the stranger a coffee.', reply: ['You go to the diner, come back with two coffees, and hand one to the stranger.', 'He stares at you. You say, "Long trip?" And he deflates like a sail with no wind. His mother is in hospice in Elkins. He hasn\'t slept. He doesn\'t know why he said that to the old man.', 'When his ride pulls up, he stops in front of Barney and apologizes, awkward and real. Barney shakes his hand. Neither of them notices you, which is how you wanted it.'], log: 'A stranger was cruel to Barney. I brought him a coffee instead of a fight. His mother is dying. He apologized. Cruelty is mostly just pain with nowhere to go. I forgot that, for a long time.', epilogue: 'A man named Doug from Elkins sends Barney a Christmas card every year now. Neither of them can explain it to anyone else.' },
      { key: 'away', label: 'Walk away. Not your fight.', reply: ['You turn around and walk back toward the diner. It isn\'t your business. You came here to stop carrying other people\'s cruelty.', 'Behind you, you hear Mabel\'s voice, carrying all the way from the diner door: "Barnaby Finch, you get in here, I\'ve got pie." And Toby, from the store porch: "Hey, mister. Your ride\'s late. Everything\'s late up here." The stranger has nothing to say to that.', 'You didn\'t have to step in. The town did. That\'s the thing about here. It isn\'t only on you.'], log: 'A stranger was cruel to Barney and I walked away. Before I got ten steps, Mabel and Toby had him covered. Nobody here is alone in a moment like that. Not even me.', epilogue: 'You learned that in Pine Holler, nobody faces a mean moment alone. Next time, you stepped in first. Mabel said it was about time.' },
    ],
  },
  noise: {
    title: '917 notifications',
    lines: [
      'High on the bald, at the very edge of the Quiet Zone, your dead phone shudders against your hip. One bar of signal. Then it starts buzzing and doesn\'t stop.',
      '917 notifications. Headlines. Arguments. Somebody is wrong about something. Somebody is furious about something else. Sales. Alerts. Twelve people want you to know their opinion right now.',
      'Down below, the creek. A hawk. Walter\'s voice, faint, singing something in German to his herbs. The phone buzzes and buzzes in your hand like a trapped bee.',
    ],
    choices: [
      { key: 'read', label: 'Read them. Just to catch up.', reply: ['You scroll. And scroll. Twenty minutes pass. Your jaw is clenched. Your shoulders are up around your ears. You haven\'t thought about the hawk in a while.', 'The signal drops. You look up. The hawk is gone. Walter has stopped singing. You can\'t remember the last thing you read.', 'You walk down slower than you came up. That night you sleep badly. Then, the night after, well again. It\'s a choice, you realize. Every day.'], log: 'Read 917 notifications on the bald. Didn\'t remember a single one by supper. Missed the hawk. Note to self: the world will tell me if it needs me. It hasn\'t yet.', epilogue: 'You still climb the bald now and then, check the phone, and come down. Most days you forget to look at it at all.' },
      { key: 'toby', label: 'Turn it off. Give it to Toby for parts.', reply: ['You hold the power button until the screen goes black. The quiet comes back like water filling a footprint.', 'Toby is delighted. TOBY: "A whole phone? The copper alone -- and the battery -- I could run the Static Radio off this for a week!" He takes it apart right there on the store counter.', 'A week later, he shows you: your old phone, gutted, wired into the porch radio as a better amplifier. It finally does something useful. You listen to the creek through it.'], log: 'Gave my phone to Toby. He turned it into an amplifier for the porch radio. Best upgrade it ever got. Now it only brings me things worth hearing.', epilogue: 'Your old phone lives inside the porch radio now, amplifying the creek and the wind and Agnes saying goodnight.' },
      { key: 'spring', label: 'Throw it in the Sulphur Spring.', reply: ['You walk all the way down to the Glades with it buzzing in your pocket the whole way. At the steaming spring, you hold it over the water.', 'It\'s only a phone. It\'s not the world. But it was the door the world came in through, shouting, every hour of every day.', 'You let go. It sinks with a little burp of sulfur. For a second, you swear, the spring hums a little louder. Like it approves.'], log: 'Threw my phone in the Sulphur Spring. A little dramatic. A lot satisfying. The spring hummed. I swear it hummed.', epilogue: 'Somewhere at the bottom of the Sulphur Spring, a phone with 917 notifications is slowly turning into a mineral. The spring has never hummed so contentedly.' },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* Echoes in heart scenes and townsfolk talk                            */
/* ------------------------------------------------------------------ */

/** A line added to the end of a heart scene, by what you lost or left. */
export const HEART_ECHO: Record<string, Partial<Record<Past, string>>> = {
  agnes3: {
    sibling: 'AGNES: "Barney told me. About your twin." She takes her hand off the bronze and puts it on your arm. "Being the one who was left is its own job, isn\'t it. Nobody trains you for it."',
    spouse: 'AGNES: "You know what it is to stand at a name." It isn\'t a question. "Ruth will want to sit with you sometime. Let her. She\'s good at it."',
    child: 'AGNES, very gently: "Mabel says you go quiet when the kids come in the diner. Then you smile at them anyway. That\'s the bravest thing I see anybody do in this town."',
  },
  walter2: {
    crash: 'OPA WALTER looks at you a long moment. "You know this weight. The one who walked away, and the one who did not. I see it in how you carry yourself." He nods. "We carry it together, then. It is lighter with two."',
    friend: 'OPA WALTER: "Danny traded with me like a sandwich. Some kindnesses we only understand afterward, when we cannot say thank you." He looks at you. "You also have someone you did not get to thank."',
  },
  ruth2: {
    spouse: 'RUTH: "Earl\'s tag and your ring. We\'re a pair, you and me." She closes your fingers over the tag a moment before taking it back. "Two old fools holding on."',
  },
  mabel2: {
    gambling: 'MABEL: "And you, hon." She doesn\'t look up from the clean table. "You come by early, when it\'s bad. I know that look. I married that look, once."',
    child: 'MABEL: "I lost one too, you know. Long before Gideon. Long time ago." She folds the rag. "There\'s no getting over it. There\'s only getting on with it. Eat your supper."',
  },
  gideon1: {
    theft: 'GIDEON: "Elias lied to me to get those irons. Took me a year to quit counting my chain." He looks at you. "Barney told me about you. I leave you alone with the till anyway. You know why? Because you counted it twice and gave me back a nickel I\'d dropped."',
    crash: 'GIDEON: "A man does one terrible thing. Then he has to decide if that\'s who he is." He drops the melted iron in the quench bucket. "I don\'t think it\'s who you are."',
  },
  barney3: {
    cruelty: 'BARNEY: "You know, I watched you at the platform that first day. Flinching every time somebody raised their voice. You don\'t flinch so much now." He looks pleased with himself. "Mountains."',
    city: 'BARNEY: "Told you everybody\'d know your name by Sunday." He grins. "Took \'em till Tuesday. Slow week."',
  },
  clara2: {
    noise: 'CLARA: "You\'re the only person I\'ve ever played the raw static for who didn\'t ask me to turn it off." She smiles. "You hear it, don\'t you. There\'s something in there."',
  },
  kids3: {
    child: 'PIPPA, solemn: "This is your official Club strap. Members look out for each other. That\'s rule four." SAM: "We made up rule four this morning. For you."',
  },
};

/** Something a townsperson says once, after a couple of hearts, about the thing you carry. */
export const PAST_BARKS: Record<Past, Array<{ npc: string; line: string }>> = {
  spouse: [{ npc: 'ruth', line: 'Earl would\'ve said you work too hard. Then he\'d have worked right alongside you.' }, { npc: 'barnaby', line: 'Set out two cups this morning again. Drank \'em both. You do that too, I\'d bet.' }],
  sibling: [{ npc: 'agnes', line: 'You and me, dear. The ones who were left. We\'ll keep each other company.' }, { npc: 'gideon', line: 'Danny Vance had a laugh you could hear across the creek. Your laugh\'s a bit like that. Thought you\'d want to know.' }],
  child: [{ npc: 'pippa', line: 'Sam says you\'re sad sometimes. I said everybody is. Want a sticker?' }, { npc: 'mabel', line: 'Kids were asking after you. Said to tell you they saved you the good booth.' }],
  friend: [{ npc: 'clara', line: 'Every call into the station, I pick up. Even the static ones. Somebody\'s always on the other end.' }, { npc: 'toby', line: 'You\'re a good friend, ranger. I mean it. I asked around.' }],
  crash: [{ npc: 'walter', line: 'The ones who walk out carry the most. Remember to set it down sometimes.' }, { npc: 'gideon', line: 'Hammer\'s always free if you need to hit something that can take it.' }],
  theft: [{ npc: 'gideon', line: 'Till came out to the penny again. Not that I count.' }, { npc: 'barnaby', line: 'My mother\'d be proud of you. Being somebody else. Looks good on you.' }],
  gambling: [{ npc: 'mabel', line: 'Coffee\'s on at five. If it\'s a bad morning. You know.' }, { npc: 'walter', line: 'My brother played cards in the camps. Lost his boots once. Came home barefoot in December. He laughed about it after. Much after.' }],
  city: [{ npc: 'mabel', line: 'Black, one sugar, extra hot. See? Told you I\'d know by Tuesday.' }, { npc: 'ruth', line: 'Our ranger! Come sit. You\'re ours now, you know. No take-backs.' }],
  cruelty: [{ npc: 'barnaby', line: 'Folks are kinder than they let on, up here. Takes a while to see it. You\'re seeing it.' }, { npc: 'liesl', line: 'Mean people are just people who are hungry somewhere. Here. Take a donut.' }],
  noise: [{ npc: 'clara', line: 'You can hear the creek from the diner if you listen for it. Most people never do.' }, { npc: 'walter', line: 'Listen. That bird. A wood thrush. In the city you would never hear him. He sings for you now.' }],
};

/* ------------------------------------------------------------------ */
/* The bonfire toast                                                   */
/* ------------------------------------------------------------------ */

export const TOAST_ASK: readonly string[] = [
  'The fiddles stop. Mabel bangs a ladle on a pie tin until the whole park is quiet, and then everybody is looking at you.',
  'MABEL: "Well? The museum\'s full, the county\'s come round, and that\'s your doing. Say a few words, hon. Raise a glass."',
];

export function toastChoices(past: Past | null): Array<{ key: string; label: string; said: string }> {
  const personal = past ? REASON_OF[past] : 'away';
  const mine = {
    loss: { key: 'gone', label: '"To the ones who aren\'t here."', said: 'To the ones who aren\'t here. Danny. Earl. Junie. And mine. We carry them, so they\'re here too.' },
    mistakes: { key: 'second', label: '"To second chances."', said: 'To second chances. And to the people who hand them out without being asked. That\'s every one of you.' },
    away: { key: 'quiet', label: '"To quiet places."', said: 'To quiet places. And to the people who keep them quiet and still leave the porch light on.' },
  }[personal];
  return [
    { key: 'town', label: '"To Pine Holler."', said: 'To Pine Holler. Two hundred and twelve people and a whole lot of stories. Long may they both last.' },
    { key: 'elias', label: '"To Elias, wherever he is."', said: 'To Elias Vance. Wherever he is tonight, I hope he can see this fire.' },
    mine,
  ];
}

/** What the town says back, and who quotes it later. */
export const TOAST_REPLY: Record<string, string> = {
  town: 'A roar goes up, and two hundred cups, and Barney blows the old conductor\'s whistle until Agnes makes him stop.',
  elias: 'For a second nobody makes a sound. Then Agnes lifts her cup, and her hand shakes, and the whole park lifts theirs with her. Somewhere up on the ridge, a single lamp is burning.',
  gone: 'Nobody cheers. Everybody drinks. Ruth puts her hand on her heart. Barney takes off his cap. It\'s the quietest toast the festival has ever had, and the one they talk about for years.',
  second: 'Gideon is the first to raise his cup, which surprises everybody, and then Toby, and then the whole park. "SECOND CHANCES!" roars Mabel, and somebody starts the fiddles again.',
  quiet: 'Clara whoops. Walter raises his cup to the stars. For a moment the whole park goes still enough to hear the creek, and then the fiddles come back in, softly.',
};

/** Someone quotes your toast back to you, once, later in the year. */
export const TOAST_ECHO: Record<string, { npc: string; line: string }> = {
  town: { npc: 'barnaby', line: '"Long may they both last." I wrote it in the station log. First entry since \'79.' },
  elias: { npc: 'agnes', line: 'I keep thinking about your toast. "I hope he can see this fire." He could, dear. Clara says the warden cabin\'s lamp blinked three times.' },
  gone: { npc: 'ruth', line: 'I put Earl\'s name on your toast in my prayer book. Hope you don\'t mind. "The ones who aren\'t here."' },
  second: { npc: 'gideon', line: 'Second chances. Hm. I\'ve been thinking about that toast. About Elias. About a few people.' },
  quiet: { npc: 'clara', line: '"To quiet places." I used it as the station\'s sign-off this week. Twelve listeners wrote in. TWELVE.' },
};

/** For saves from before the backstory was rewritten: Barney asks again. */
export const REASK: readonly string[] = [
  'Barney: "Say, ranger. I\'ve been meaning to ask. On the drive up, you said why you came, and I nodded like an old fool and didn\'t ask the rest of it."',
  'Barney: "You don\'t have to tell me. But I\'d listen, if you wanted. Why\'d you really come up here?"',
];
