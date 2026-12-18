/**
 * Valley Resonance story beats: the Choir's full-awake fountain night.
 */
import type { Beat } from './storyBeats';
import { say } from './storyBeats';
import { townAwake } from './resonance';

const CHOIR_AWAKE: Beat = {
  id: 'choir_awake',
  map: 'PINE_HOLLOW_TOWN',
  near: [37, 30, 10],
  when: (t) => t.minutes >= 23 * 60 || t.minutes < 60,
  req: (g) => townAwake(g),
  run: (g) => {
    g.progress.flags.add('choir_awake');
    say(g, [
      'You come into the Town Square at eleven and stop at the edge of the lamplight. The whole town is here.',
      'Every lamp around the square burns violet-green. The old fountain is a shrine now: the white-oak moth on its post, the dark oak hound at its foot, candles on the rim. The Choir stands in a ring around it, all fifteen of them, masked and hooded and humming.',
      'Agnes is singing flat. Mabel is passing paper cups of coffee between verses. Gideon stands with his hat over his heart, and Elias is beside him, his lantern lit, his eyes closed. On the benches and the grass, the ridge\'s quiet people have come down to listen: a Jackalope asleep against a bench leg, something tall and pale folded under the gazebo, a ring of small luminous eyes at the edge of the dark.',
      'The hum rises. The fountain water shivers in the basin, and the candle flames lean as if a wind had found them. For a moment you can hear the whole valley in it: the creek, the ridge, the old mine, every living thing keeping the same slow time.',
      'The song settles. Agnes opens her eyes and finds you in the crowd. She smiles, and pats the empty stone beside her. You sit. The fountain hums on, and the town is awake.',
    ]);
  },
};

export const RESONANCE_BEATS: Beat[] = [CHOIR_AWAKE];
