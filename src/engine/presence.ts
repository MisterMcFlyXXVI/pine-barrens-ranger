/**
 * Cryptids between encounters (data in presence.ts): night sounds at the
 * cabin, porch evidence in the morning, listener calls on Clara's show, and a
 * line in the Dex for the ones you've only heard about.
 */
import type { Game } from './game';
import type { CryptidDef } from '../data/cryptids';
import { PRESENCE } from '../data/presence';
import { CRYPTID_BY_ID } from '../data/cryptids';
import { sfx } from '../audio/sfx';

/** Unlogged species that could plausibly be about tonight (by season and how far you've come). */
function candidates(game: Game): string[] {
  const p = game.progress;
  return Object.keys(PRESENCE).filter((id) => {
    const c = CRYPTID_BY_ID[id];
    if (!c || game.dex[id]?.logged) return false;
    if (id === 'wendigo' && game.clock.season !== 'Winter') return false;
    return c.tier <= Math.min(4, 1 + p.act);
  });
}

const pickOne = <T>(xs: T[], seed: number): T | undefined => xs.length ? xs[Math.abs(Math.floor(seed)) % xs.length] : undefined;

let soundT = 40;

/** At the cabin after dark, now and then, something out there makes itself heard. */
export function nightSoundTick(game: Game, dt: number): void {
  const id = game.cur.id;
  if (id !== 'CABIN_YARD' && id !== 'CABIN_INTERIOR') return;
  const ph = game.clock.phase();
  if ((ph !== 'night' && ph !== 'witching') || game.overlays.length) return;
  soundT -= dt;
  if (soundT > 0) return;
  soundT = 70 + Math.random() * 70;
  const p = game.progress;
  if ((p.days.nightsound ?? 0) >= game.clock.day * 10 + 2) return; // two a night at most
  const sp = pickOne(candidates(game), Math.random() * 999);
  if (!sp) return;
  p.days.nightsound = Math.max(p.days.nightsound ?? 0, game.clock.day * 10) + 1;
  const pr = PRESENCE[sp];
  const pan = Math.random() < 0.5 ? -0.7 : 0.7;
  sfx.spatial(pan, 0.55, () => {
    switch (pr.sfx) {
      case 'howl': sfx.creature('predator'); break;
      case 'chitter': sfx.creature('skittish'); break;
      case 'creak': sfx.creak(); break;
      case 'roof': case 'thump': sfx.stalkStep(); break;
      case 'splash': sfx.plop(); break;
      case 'wing': sfx.brush(); break;
    }
  });
  const pet = p.pet ? ` ${p.pet.name} lifts ${p.pet.kind === 'raven' ? 'a wing' : 'its head'} toward the window.` : '';
  game.toast(`${pr.sound}${pet}`);
}

/** Overnight: sometimes, something leaves a sign on the porch. */
export function porchOvernight(game: Game): string[] {
  const p = game.progress, day = game.clock.day;
  if (Math.random() > 0.22 || (p.days.porch ?? -9) > day - 3) return [];
  const sp = pickOne(candidates(game).filter((id) => p.days[`ev_${id}`] === undefined), day * 7 + 3);
  if (!sp) return [];
  p.days.porch = day;
  p.days[`ev_${sp}`] = day;
  return [`On the porch this morning: ${PRESENCE[sp].porch} (Noted in your Field Journal as UNEXPLAINED.)`];
}

/** First time you log a species: anything it left on your porch is explained. */
export function evidenceSolved(game: Game, def: CryptidDef): string | null {
  const k = `ev_${def.id}`;
  if (game.progress.days[k] === undefined) return null;
  delete game.progress.days[k];
  return `That explains ${PRESENCE[def.id].short}. It was the ${def.name}.`;
}

/** Unexplained porch evidence, for the Field Journal. */
export function unexplained(game: Game): string[] {
  return Object.keys(game.progress.days).filter((k) => k.startsWith('ev_')).map((k) => PRESENCE[k.slice(3)]?.porch).filter((s): s is string => !!s);
}

/** A listener call for Clara's show (an unlogged species). */
export function listenerCall(game: Game): string | null {
  const sp = pickOne(candidates(game), game.clock.day * 13 + 5);
  return sp ? `CLARA (WKPB): "Phones are lit up tonight. ${PRESENCE[sp].call} Keep 'em coming, Pine Hollow."` : null;
}

/** A rumor line for a species you've never seen. */
export function rumorLine(id: string): string | null {
  return PRESENCE[id]?.call ?? null;
}
