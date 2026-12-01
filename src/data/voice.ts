/**
 * The game's own voice for its everyday system lines: a dry, kindly field-guide
 * narrator who has spent a lot of nights in these woods. Each line keeps the
 * plain fact (bag full, not enough gold) and varies only the way it's said.
 */
const LINES = {
  bag: [
    'Your bag is full. Your pockets have opinions about one more thing.',
    'Your bag is full. Something has to come out before anything goes in.',
    'Your bag is full. Even a good ranger can only carry so much holler.',
  ],
  gold: [
    'Not enough gold. The till does not take promises.',
    'Not enough gold. Your wallet makes a small, sad sound.',
    'Not enough gold. Maybe next time, after a good shipping day.',
  ],
  ingredients: [
    'Missing ingredients. Short a little something and a good idea.',
    'Missing ingredients. Check the Materials List.',
  ],
  tired: [
    'You feel worn out. Your legs have filed a grievance. Time to rest soon.',
    'You feel worn out. Even the crickets think you should sit down.',
  ],
  full: [
    'You\'re not hungry right now. Save it for the trail.',
    'You\'re not hungry right now. Your stomach declines, politely.',
  ],
  refill: [
    'Watering can refilled. Cold, clear, and heavier than it looks.',
    'Watering can refilled.',
  ],
  saved: [
    'Field journal saved. The ink is still wet.',
    'Field journal saved.',
  ],
} as const;

export type VoiceKey = keyof typeof LINES;

let turn = 0;
/** One of the narrator's ways of saying it (rotates, so it never repeats twice running). */
export function voice(k: VoiceKey): string {
  const l = LINES[k];
  turn++;
  return l[turn % l.length];
}
