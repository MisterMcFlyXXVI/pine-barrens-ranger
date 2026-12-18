/**
 * "What's new": a one-time note over the title after a new build.
 *
 * The release id lives in src/data/updates.ts; the note is remembered per id
 * in localStorage, so it appears once on the first launch after an update.
 * New players (no save yet) don't get a changelog; `?update=1` forces it for
 * checking a build.
 */
import { UPDATE, UPDATE_SEEN_KEY } from '../data/updates';
import { cryptidFrame } from '../graphics/cryptidSprites';
import { loadResume, loadSave } from '../engine/save';

const NAMES: Record<string, string> = {
  bolter: 'Slide-Rock Bolter',
  skunk_ape: 'Skunk Ape',
  grafton: 'Grafton Monster',
  sasquatch: 'Sasquatch (Elder)',
  black_shuck: 'Black Shuck',
  van_meter_visitor: 'Van Meter Visitor',
};

let root: HTMLDivElement | null = null;

export function updateNoticeOpen(): boolean { return root !== null; }

function seen(): boolean {
  try { return localStorage.getItem(UPDATE_SEEN_KEY) === UPDATE.id; } catch { return false; }
}

function markSeen(): void {
  try { localStorage.setItem(UPDATE_SEEN_KEY, UPDATE.id); } catch { /* storage blocked */ }
}

function close(): void {
  markSeen();
  root?.remove();
  root = null;
  document.removeEventListener('keydown', onKey, true);
}

function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  else e.stopImmediatePropagation(); // keep the title menu still underneath
}

export function openUpdateNotice(): void {
  if (root) return;
  root = document.createElement('div');
  root.className = 'acct-backdrop';
  root.addEventListener('pointerdown', (e) => { if (e.target === root) close(); });

  const card = document.createElement('div');
  card.className = 'acct upd';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'upd-h');
  card.innerHTML = `
    <h2 id="upd-h">WHAT'S NEW</h2>
    <p class="upd-kicker">${UPDATE.kicker}</p>
    <div class="upd-art"></div>
    <ul class="upd-list">${UPDATE.notes.map((n) => `<li>${n}</li>`).join('')}</ul>
    <p class="acct-small upd-once">This note appears once per update.</p>
    <button type="button" class="acct-btn primary" data-act="ok">GOT IT</button>`;

  const art = card.querySelector('.upd-art');
  const preview = UPDATE.preview ?? [];
  if (art && preview.length === 0) art.remove(); // text-only note: no empty strip
  if (art) {
    for (const id of preview) {
      const cv = document.createElement('canvas');
      cv.className = 'upd-sprite';
      cv.width = cv.height = 72;
      cv.setAttribute('role', 'img');
      cv.setAttribute('aria-label', NAMES[id] ?? 'Redrawn cryptid');
      const g = cv.getContext('2d');
      if (!g) continue;
      g.imageSmoothingEnabled = false;
      g.drawImage(cryptidFrame(id, 'normal', 0), 0, 0, cv.width, cv.height);
      art.append(cv);
    }
  }

  card.querySelector('[data-act="ok"]')?.addEventListener('click', close);
  root.append(card);
  document.body.appendChild(root);
  document.addEventListener('keydown', onKey, true);
  (card.querySelector('[data-act="ok"]') as HTMLButtonElement | null)?.focus();
}

/** Call once at startup. Waits for the title (and any account/install panel) before showing. */
export function startUpdateNotice(canShow: () => boolean): void {
  const forced = /[?&]update=1/.test(location.search);
  if (!forced && seen()) return;
  // A brand-new player has no history to catch up on (unless we're checking the note).
  if (!forced && !loadSave() && !loadResume()) return;
  if (navigator.webdriver && !forced) return; // automated test runs
  let tries = 0;
  const timer = setInterval(() => {
    if (root) { clearInterval(timer); return; }
    if (canShow()) { clearInterval(timer); openUpdateNotice(); return; }
    if (++tries > 75) clearInterval(timer); // the title never came up
  }, 400);
}
