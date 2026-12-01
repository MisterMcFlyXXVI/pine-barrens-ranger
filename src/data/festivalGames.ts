/** Prizes for the festival mini-games (src/ui/festivalGames.ts). Must not import items.ts. */
import type { ItemDef } from './items';

export const FESTIVAL_ITEMS: readonly ItemDef[] = [
  { id: 'golden_trowel', name: 'Golden Ramp Trowel', kind: 'keepsake', price: 0, stack: 1, desc: 'The Ramp Feed\'s prize, a brass trowel with a ramp leaf etched on the blade. Wild ramps you forage come up two at a time.' },
  { id: 'copper_ladle', name: 'Copper Ladle Trophy', kind: 'keepsake', price: 0, stack: 1, desc: 'The Stir-Off trophy: a long copper ladle, mounted, with every winner\'s name scratched on the handle. Yours is at the bottom. Your apple butter kettle makes one more jar a batch.' },
  { id: 'grange_ribbon', name: 'Grange Blue Ribbon', kind: 'keepsake', price: 0, stack: 1, desc: 'Best Display, Buckwheat Festival. Agnes pinned it on you herself.' },
  { id: 'derby_ribbon', name: 'Fishing Derby Ribbon', kind: 'keepsake', price: 0, stack: 1, desc: 'First place, Buckwheat Festival Fishing Derby. Barney says nobody has beaten his cast since 1987. Somebody has now.' },
  { id: 'pewter_bell', name: 'Pewter Hand Bell', kind: 'keepsake', price: 0, stack: 1, desc: 'From Reverend Garrett, for carrying the carol on Old Christmas. Ring the chapel bell rope and the calm of the service settles on you for the day.' },
  { id: 'rare_lure', name: 'Rare Variant Lure', kind: 'material', price: 120, stack: 9, desc: 'Clara\'s quiz prize: a vial of something that smells like ozone and moonlight. Uncork it from your hotbar and rare variants are three times as likely until morning.' },
];
