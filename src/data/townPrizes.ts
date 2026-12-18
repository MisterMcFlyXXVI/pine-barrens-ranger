/** Keepsakes the town gives at its gatherings, for things you've done (engine: src/engine/townPrizes.ts). Must not import items.ts. */
import type { ItemDef } from './items';

export const PRIZE_ITEMS: readonly ItemDef[] = [
  { id: 'golden_trowel', name: 'Golden Ramp Trowel', kind: 'keepsake', price: 0, stack: 1, desc: 'From Esther at the Ramp Feed, for five Gold ramps: a brass trowel with a ramp leaf etched on the blade. Wild ramps you forage come up two at a time.' },
  { id: 'copper_ladle', name: 'Copper Ladle', kind: 'keepsake', price: 0, stack: 1, desc: 'The Stir-Off ladle, long and copper, with every keeper\'s name scratched on the handle. Yours is at the bottom. Your apple butter kettle makes one more jar a batch.' },
  { id: 'pewter_bell', name: 'Pewter Hand Bell', kind: 'keepsake', price: 0, stack: 1, desc: 'From Reverend Garrett on Old Christmas, for keeping the Sundays. Ring the chapel bell rope and the calm of the service settles on you for the day.' },
];

/** Gold ramps Esther wants; services you need to have heard. */
export const TROWEL_RAMPS = 5;
export const BELL_SERVICES = 8;
