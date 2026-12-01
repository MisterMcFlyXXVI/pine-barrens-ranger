/**
 * The circuit rider and the old churchyard.
 *
 * Pine Hollow's Methodist Episcopal chapel has been locked since the mine
 * closed, so the Elk circuit sends Reverend D. Garrett when it can. He holds
 * the service outdoors, among the headstones, and rides on after dinner. The
 * sermon rotates weekly; the hymns are old and public-domain, as hymns are.
 */

export const SERVICE_START = 11 * 60;
/** He keeps preaching until the last of the dinner crowd drifts off (the clock moves fast). */
export const SERVICE_END = 12 * 60 + 40;
/** Where he stands: on the chapel walk, in front of the churchyard seats. */
export const SERVICE_SPOT: readonly [number, number] = [27, 21];
/** The service is called for in real weather (nobody sits in the rain for a locked chapel). */
export const serviceHour = (minutes: number): boolean => minutes >= SERVICE_START - 5 && minutes < SERVICE_END;

export interface Sermon {
  title: string;
  /** The reverend's text, in his own voice, one page per line. */
  lines: string[];
  /** Retold once the town has roofed the chapel (the padlock is gone from the text). */
  afterRoof?: string[];
}

export const SERMONS: readonly Sermon[] = [
  {
    title: "The Widow's Oil",
    lines: [
      'REVEREND GARRETT: "The widow came to Elisha with one jar of oil and a debt she could not pay. And he did not hand her money. He asked her what she had in the house."',
      'REVEREND GARRETT: "One jar. That was the whole answer. So they poured it out into every vessel the neighbours would lend, and it did not run dry until every vessel was full. Now I look at this town and I count jars. Mabel\'s oven. Gideon\'s anvil. Agnes\'s ledgers. Barney\'s rusted track. One jar apiece, and no two the same."',
      'REVEREND GARRETT: "The chapel door behind me is padlocked, and has been since \'79. I want to say plainly: that is not where the church is. The church is out here, in the grass, with the names on these stones behind you. Pour out what you have. It will not run dry before the vessels are full."',
    ],
    afterRoof: [
      'REVEREND GARRETT: "The widow came to Elisha with one jar of oil and a debt she could not pay. And he did not hand her money. He asked her what she had in the house."',
      'REVEREND GARRETT: "One jar. That was the whole answer. So they poured it out into every vessel the neighbours would lend, and it did not run dry until every vessel was full. Now I look at this town and I count jars. Mabel\'s oven. Gideon\'s anvil. Agnes\'s ledgers. Barney\'s rusted track. One jar apiece, and no two the same."',
      'REVEREND GARRETT: "The roof is on, and the door is open, and I rang that bell this morning with nobody here to hear it but me and the swallows. I will say the same thing I said when it was padlocked: this building is not the church. The church is the jars. But I will tell you, it is a good deal easier to hear one another out of the rain."',
    ],
  },
  {
    title: 'Consider the Lilies',
    lines: [
      'REVEREND GARRETT: "Consider the lilies of the field, how they grow. They do not labour, and they are not afraid. I have preached in four counties, and I have noticed that the people who live closest to the woods are the ones least inclined to be afraid of them."',
      'REVEREND GARRETT: "Now some of you have things in these hills that I have not seen and would not know how to name. I have heard the reports on Dr. Okafor\'s radio, and I have buried two men who swore to what they saw. I am not going to stand in this yard and tell you the Lord made a world with no room in it for mystery."',
      'REVEREND GARRETT: "What I will tell you is this. Fear is a poor shepherd. It scatters the flock every time. Whatever walks on the ridge, it was given this valley the same as we were, and it has been here longer. Go out with a light and a steady hand, and leave it its room."',
    ],
  },
  {
    title: 'The Ninety and Nine',
    lines: [
      'REVEREND GARRETT: "A man had a hundred sheep and lost one, and he left the ninety and nine in the open country and went after the one until he found it. I have always thought that was a foolish way to run a flock. I have also always thought it was the whole of the gospel."',
      'REVEREND GARRETT: "There is a stone in this yard that says THE ONES WHO WERE NEVER BROUGHT UP. Eleven names above it, and a space beneath. I read them every time I come. It takes a while. It ought to."',
      'REVEREND GARRETT: "Danny Vance is not in this yard, because there was nothing to put here. His brother walked out of that funeral and kept walking for three years. I am not going to pretend I know where Danny is. I know that he is not forgotten, and I know that the Shepherd does not count by hundreds. He counts by ones."',
    ],
  },
];

/** A different sermon each week (the circuit comes round every seventh day). */
export const sermonFor = (day: number): Sermon => SERMONS[Math.floor((day - 1) / 7) % SERMONS.length];

export interface Hymn {
  id: string;
  title: string;
  lines: string[];
}

/** Traditional hymns, all long out of copyright. */
export const HYMNS: readonly Hymn[] = [
  {
    id: 'amazing_grace',
    title: 'Amazing Grace',
    lines: [
      'You sing the old one, and the yard picks it up in four different keys. Ruth sings harmony a third above everybody, and does not care what anybody thinks.',
      '"Amazing grace, how sweet the sound / that saved a wretch like me. / I once was lost, but now am found, / was blind, but now I see."',
    ],
  },
  {
    id: 'wayfaring_stranger',
    title: 'Wayfaring Stranger',
    lines: [
      'Barnaby starts it too low and the reverend patiently brings it up. By the second line the whole churchyard is in, and somebody behind you is crying quietly and singing anyway.',
      '"I am a poor wayfaring stranger / while traveling through this world of woe; / yet there\'s no sickness, toil nor danger / in that bright land to which I go."',
    ],
  },
  {
    id: 'shall_we_gather',
    title: 'Shall We Gather at the River',
    lines: [
      'The children know this one best, and sing it twice as loud as anybody, which is the correct way to sing it.',
      '"Shall we gather at the river, / where bright angel feet have trod; / with its crystal tide forever / flowing by the throne of God?"',
    ],
  },
];

export const SERVICE_OPEN: readonly string[] = [
  'The chapel door is still padlocked, so the service is held in the churchyard, among the leaning stones. Folding chairs have been carried out from somewhere; the front row is a plank on two buckets.',
  'A tin bucket by the walk holds a few sprigs of mountain mint, and somebody has set a fresh candle in the chapel window. The bell rope is still taken in.',
];

export const SERVICE_BLESSING: readonly string[] = [
  'REVEREND GARRETT: "Now go home and eat something. That is also a sacrament, whatever Mabel tells you."',
  'He shakes every hand at the gate, including yours, and holds it a moment longer than the others. "Come back when the roof is on," he says. "I want to see this town ring that bell."',
];

/* ------------------------------------------------------------------ */
/* After the town roofs the chapel (Restoration Ledger P5)             */
/* ------------------------------------------------------------------ */

/** The service moves inside when it rains, so the opening reads differently. */
export const SERVICE_OPEN_ROOF: readonly string[] = [
  'The chapel door stands open for the first time since \'79. New tin on the roof, the boards down off the windows, and the pews pushed back to make room for the folding chairs.',
  'The bell rope hangs by the door where anybody can reach it. Somebody has set a fresh candle in every window, and the whole nave smells of pine sawdust and candle smoke.',
];

export const SERVICE_BLESSING_ROOF: readonly string[] = [
  'REVEREND GARRETT: "Now go home and eat something. That is also a sacrament, whatever Mabel tells you."',
  'He shakes every hand at the gate, then goes back up the walk and climbs to the bell. The rope is stiff with age; he puts his whole back into it, and the bell goes out over the town -- one, two, three, and a fourth for the ones who are not here to hear it.',
  '(The chapel is open now: rain no longer calls off the service, and the bell rings at the end of it.)',
];

/** Reading the chapel door once the roof is on. */
export const CHAPEL_DOOR_ROOF = 'The chapel door is unlatched. New tin on the roof, the boards down off the windows, and the bell rope hanging where anyone can reach it. "PINE HOLLOW METHODIST EPISCOPAL -- SERVICES SUNDAY 11. RAIN OR SHINE." The nave smells of sawdust and candle smoke.';

/** The old sign by the walk, rewritten on the morning after the roof goes on. */
export const CHAPEL_SIGN_ROOF = 'REV. D. GARRETT -- ELK CIRCUIT. Sunday service at eleven, inside the chapel now, rain or shine. (The trustees saw to the roof. The yard is still the church; the building is simply dry.) A hand-lettered line beneath, in the reverend\'s own careful capitals: "ALL WELCOME. NO COLLECTION PLATE. BELL RUNG AT THE CLOSE."';

/* ------------------------------------------------------------------ */
/* Where the service is held                                           */
/* ------------------------------------------------------------------ */

export type OutdoorReason = 'graveside' | 'decoration' | 'homecoming';
export interface Venue { where: 'yard' | 'chapel'; reason?: OutdoorReason }
export interface VenueCtx {
  roofed: boolean;
  wet: boolean;
  day: number;
  /** The day the Deep Seam was sealed, if it has been. */
  sealedDay: number | undefined;
  gravesideDone: boolean;
}

/**
 * Before the roof the service is in the churchyard, in dry weather. After it,
 * the service is in the chapel every Sunday, in any weather, unless there is a
 * reason to be outdoors: a graveside service for the twelve (the first Sunday
 * after the Deep Seam is sealed; rain does not move it), Decoration Day (Spring
 * 21) and Homecoming (Summer 14), both only in fair weather.
 */
export function serviceVenue(c: VenueCtx): Venue {
  if (!c.roofed) return { where: 'yard' };
  if (c.sealedDay !== undefined && !c.gravesideDone && c.day > c.sealedDay && c.day - c.sealedDay <= 14) return { where: 'yard', reason: 'graveside' };
  const dos = ((c.day - 1) % 28) + 1, season = Math.floor((c.day - 1) / 28) % 4;
  if (!c.wet && season === 0 && dos === 21) return { where: 'yard', reason: 'decoration' };
  if (!c.wet && season === 1 && dos === 14) return { where: 'yard', reason: 'homecoming' };
  return { where: 'chapel' };
}

/** The opening for a service held outdoors for a reason. */
export const OUTDOOR_OPEN: Record<OutdoorReason, readonly string[]> = {
  graveside: [
    'The chapel stands open behind you, and nobody has gone in. The whole town is out among the stones in their good clothes, because today the yard is where the church needs to be.',
    'Twelve brass checks hang from a wire along the front of the fieldstone marker. Somebody has set a candle at the foot of it. Ruth has her arm through Walter\'s.',
  ],
  decoration: [
    'Decoration Day. The roof is on and the chapel is dry, but the service is out in the yard today, the way it has always been: every grave swept, every jar filled with peonies and mountain laurel, dinner on the grounds afterward.',
    'Somebody has laid a plank table across two sawhorses by the gate. It is already holding more pies than the town has people.',
  ],
  homecoming: [
    'Homecoming. Folks who moved off the hill have driven back for the day, and the chapel would not hold them, so the service is outdoors under the oaks, with every window of the nave propped open to let the hymns out.',
    'There are card tables, folding chairs, a washtub of lemonade, and a great many people who are all, somehow, Ruth\'s cousins.',
  ],
};

/** Later services in the roofed chapel get a shorter opening than the first. */
export const SERVICE_OPEN_NAVE: readonly string[] = [
  'The pews are full. The bell has gone quiet in the tower, and the stove ticks as the room warms. Garrett is already at the lectern, turning pages.',
];

/** For the graveside service, in place of the week's sermon. */
export const GRAVESIDE_SERMON: Sermon = {
  title: 'The Ones Brought Up',
  lines: [
    'REVEREND GARRETT: "I have read the names on that stone more Sundays than I can count. This week you are holding a different kind of list: twelve brass checks, and every one of them hung where it belongs."',
    'REVEREND GARRETT: "A hundred and ten years is a long time to wait for a roll call. I will not tell you where they have been. I will tell you where they are now, which is in the memory of everyone standing in this yard, and I have rarely seen a better-attended congregation."',
    'REVEREND GARRETT: "The Shepherd counts by ones. Today you have done the counting for him. Say the names, if you can bear to. Say them out loud and let the hill hear."',
  ],
};
export const GRAVESIDE_BLESSING: readonly string[] = [
  'The reverend reads the twelve names, slowly, and after each one the yard answers him: here. When he comes to the end, nobody moves for a long time.',
  'Then he goes up the walk, takes the bell rope in both hands, and rings it twelve times. The town stands and counts every one.',
];
