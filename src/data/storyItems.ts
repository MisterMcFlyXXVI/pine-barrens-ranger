/**
 * Things the story hands you: keepsakes from your past and from Harlan's,
 * and the salve for the Sheepsquatch's old iron wound. Icons in digSprites.ts.
 * Must not import items.ts.
 */
import type { ItemDef } from './items';

export const STORY_ITEMS: readonly ItemDef[] = [
  { id: 'wedding_ring', name: 'Your Wedding Ring', kind: 'keepsake', price: 0, stack: 1, desc: 'Worn smooth on the inside. It lives on the shelf now, where the morning light comes in first.' },
  { id: 'voicemail_reel', name: 'A Reel of Tape', kind: 'keepsake', price: 0, stack: 1, desc: 'Quarter-inch tape in a little cardboard box. Amara wrote your friend\'s name on the label. Play it when you\'re ready.' },
  { id: 'rusted_irons', name: 'Harlan\'s Last Irons', kind: 'keepsake', price: 0, stack: 1, desc: 'A leg-hold trap and three feet of C&O chain, rusted nearly shut. There is white fleece in the jaws, gone yellow with sulfur.' },
  { id: 'freight_ledger', name: 'Station Freight Book', kind: 'keepsake', price: 0, stack: 1, desc: 'Artie\'s freight book for the last three autumns, in pencil and block capitals: a chain signed for as a culvert, a survey crew\'s stakes left on the platform, a collector\'s name against the Society\'s cases.' },
  { id: 'danny_tag', name: 'Danny Vance\'s Lamp Tag', kind: 'keepsake', price: 0, stack: 1, desc: 'A brass check, No. 3 mine: D. VANCE. Found under the \'78 fall, forty-odd years after the morning he went down.' },
  { id: 'check_312', name: 'Check 312', kind: 'keepsake', price: 0, stack: 1, desc: 'Opa Walter\'s brass lamp check, off the lamp-house board where it hung since the morning of the cave-in.' },
  { id: 'knit_salve', name: 'Bone-Knit Salve', kind: 'material', price: 30, stack: 10, desc: 'Opa Walter\'s comfrey and bee-balm salve in a tin. "For old wounds that will not close," he says. Hold it when you log a hurt creature.' },
];
