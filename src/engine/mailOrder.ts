/**
 * Mail-order seeds from the Porch Workbench catalog. Orders are paid when
 * placed and come on the morning mail truck: a parcel on the cabin porch
 * (O.SCENERY, meta 'parcel'), or, if you never made it to bed (passed out
 * or knocked out on the trail), Gideon brings it to you in person.
 */
import type { Game } from './game';
import { ITEMS } from '../data/items';
import { STANDING_ORDERS } from '../data/economy';
import { O } from '../data/tiles';
import { sfx } from '../audio/sfx';
import { voice } from '../data/voice';
import { Dialog } from '../ui/menus';

export type OrderLine = [string, number];
export interface Orders { pending: OrderLine[]; porch: OrderLine[]; hand: OrderLine[]; standing: string[] }

/** The porch tile beside the cabin door where the parcel waits. */
export const PARCEL_AT: readonly [number, number] = [29, 19];

function lines(v: unknown): OrderLine[] {
  if (!Array.isArray(v)) return [];
  return v.filter((l): l is OrderLine => Array.isArray(l) && typeof l[0] === 'string' && !!ITEMS[l[0]] && typeof l[1] === 'number' && l[1] > 0);
}
export function loadOrders(d: unknown): Orders {
  const o = (d ?? {}) as Partial<Orders>;
  const standing = Array.isArray(o.standing) ? o.standing.filter((id): id is string => typeof id === 'string' && STANDING_ORDERS.some((s) => s.id === id)) : [];
  return { pending: lines(o.pending), porch: lines(o.porch), hand: lines(o.hand), standing: [...new Set(standing)] };
}

function add(list: OrderLine[], id: string, n: number): void {
  const l = list.find((x) => x[0] === id);
  if (l) l[1] += n; else list.push([id, n]);
}
function describe(list: OrderLine[]): string {
  return list.map(([id, n]) => `${n} ${ITEMS[id].name}`).join(', ');
}

/** Pay now; it comes tomorrow morning. */
export function mailOrder(game: Game, id: string, cost: number, qty = 1): boolean {
  if (game.gold < cost) { sfx.error(); game.toast(voice('gold')); return false; }
  game.gold -= cost;
  add(game.progress.orders.pending, id, qty);
  sfx.coin();
  game.toast(`Ordered ${ITEMS[id].name}. It comes on the morning mail truck.`);
  return true;
}

/** Is this daily standing order switched on? */
export function standingActive(game: Game, id: string): boolean { return game.progress.orders.standing.includes(id); }

/** Start or stop a daily standing order from Mabel or Ruth. */
export function toggleStanding(game: Game, id: string): void {
  const s = STANDING_ORDERS.find((x) => x.id === id);
  if (!s) return;
  const o = game.progress.orders;
  const i = o.standing.indexOf(id);
  if (i >= 0) { o.standing.splice(i, 1); sfx.cancel(); game.toast(`${s.name} stopped. No more deliveries.`); }
  else { o.standing.push(id); sfx.confirm(); game.toast(`${s.name} starts tomorrow morning. ${s.cost}g a morning, paid when it's packed.`); }
}

/** The diner counter / Mabel / Ruth dialog for daily standing orders. */
export function openStandingOrders(game: Game, who?: 'mabel' | 'ruth'): void {
  const list = who ? STANDING_ORDERS.filter((s) => s.id === who) : STANDING_ORDERS;
  const pages = [
    'DAILY STANDING ORDERS. Mabel and Ruth will pack a breakfast basket with the morning mail truck. It comes to your porch like any mail-order parcel; you pay when it is packed, each night.',
    ...list.map((s) => `${s.name} (${s.cost}g a morning): ${s.desc}`),
  ];
  const choices = [
    ...list.map((s) => ({
      label: `${standingActive(game, s.id) ? 'Stop' : 'Start'} ${s.name} (${s.cost}g a morning)`,
      fn: () => { toggleStanding(game, s.id); openStandingOrders(game, who); },
    })),
    { label: 'Never mind', fn: () => undefined },
  ];
  game.openOverlay(new Dialog(pages, choices));
}

/** How many of this are on order or waiting for you (for the catalog's OWNED line). */
export function onOrder(game: Game, id: string): number {
  const o = game.progress.orders;
  return [...o.pending, ...o.porch, ...o.hand].reduce((a, [i, n]) => a + (i === id ? n : 0), 0);
}

/**
 * The mail truck comes in the night. Asleep in your own bed: it goes on the
 * porch. Not (collapsed on the trail, knocked out): Gideon keeps it to hand
 * over himself. Away on the Rail Pass: it waits at the post office.
 * Daily standing orders are packed and paid for first, then ride the same truck.
 */
export function ordersOvernight(game: Game, passOut: boolean, inBed: boolean): string[] {
  const o = game.progress.orders;
  const out: string[] = [];
  // Anything Gideon couldn't hand over yesterday, he left on the porch.
  if (o.hand.length) { for (const [id, n] of o.hand) add(o.porch, id, n); o.hand = []; }
  if (!game.progress.flags.has('rail_away')) {
    for (const id of o.standing) {
      const s = STANDING_ORDERS.find((x) => x.id === id);
      if (!s) continue;
      if (game.gold < s.cost) { out.push(`${s.name} is on hold: not enough gold for this morning's standing order.`); continue; }
      game.gold -= s.cost;
      for (const [iid, n] of s.items) add(o.pending, iid, n);
    }
  }
  if (!o.pending.length || game.progress.flags.has('rail_away')) return out;
  if (passOut || !inBed) {
    for (const [id, n] of o.pending) add(o.hand, id, n);
    out.push('The mail truck came while you were out. Gideon signed for your parcel; he will bring it by.');
  } else {
    for (const [id, n] of o.pending) add(o.porch, id, n);
    out.push(`The mail truck came in the night: a parcel is on the porch (${describe(o.pending)}).`);
  }
  o.pending = [];
  return out;
}

/** Put the parcel on the porch, or take it away once it's opened. */
export function applyParcel(game: Game): void {
  const m = game.getMap('CABIN_YARD');
  const i = m.idx(PARCEL_AT[0], PARCEL_AT[1]);
  const want = game.progress.orders.porch.length > 0;
  const there = m.objects[i] === O.SCENERY;
  if (want) {
    if (!there && m.objects[i] !== O.NONE) return;
    m.def.meta = m.def.meta ?? new Map();
    m.def.meta.set(i, 'parcel');
    if (!there) m.placeObject(i, O.SCENERY);
  } else if (!want && there) m.removeObject(i);
}

function receive(game: Game, list: OrderLine[]): string {
  for (const [id, n] of list) { const left = game.inv.add(id, n); if (left) game.storage.add(id, left); }
  return describe(list);
}

/** A on the porch parcel. */
export function parcelInteract(game: Game, tx: number, ty: number): boolean {
  const o = game.progress.orders;
  if (game.cur.id !== 'CABIN_YARD' || tx !== PARCEL_AT[0] || ty !== PARCEL_AT[1] || !o.porch.length) return false;
  const got = receive(game, o.porch);
  o.porch = [];
  applyParcel(game);
  sfx.harvest();
  game.openOverlay(new Dialog([`You cut the twine on the parcel. Inside, packed in shredded newspaper: ${got}. (Anything your bag can't hold goes in the Storage Crate.)`]));
  return true;
}

let summoning = false;

/** Gideon brings a parcel he signed for, wherever you are in the yard or town, 7 AM to 6 PM. */
export function deliveryTick(game: Game): void {
  const o = game.progress.orders, c = game.clock;
  if (!o.hand.length || summoning || game.overlays.length) return;
  if (game.cur.id !== 'CABIN_YARD' && game.cur.id !== 'PINE_HOLLOW_TOWN') return;
  if (c.minutes < 7 * 60 || c.minutes > 18 * 60) return;
  summoning = true;
  game.townsfolk.summon(game, ['gideon'], () => {
    summoning = false;
    if (!o.hand.length) return;
    const got = receive(game, o.hand);
    o.hand = [];
    sfx.harvest();
    game.openOverlay(new Dialog([
      `GIDEON: "Mail truck couldn't raise you last night, so I signed for this." He hands over a parcel tied with twine.`,
      `Inside: ${got}. (Anything your bag can't hold goes in the Storage Crate.)`,
    ]));
  });
}
