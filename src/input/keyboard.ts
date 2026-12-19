import type { Action, Input } from './input';

const KEYMAP: Record<string, Action> = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  Space: 'a', KeyE: 'a', Enter: 'a', KeyZ: 'a', NumpadEnter: 'a',
  ShiftLeft: 'b', ShiftRight: 'b', Escape: 'b', KeyX: 'b', Backspace: 'b', KeyQ: 'b',
  Tab: 'dex', KeyJ: 'dex',
  KeyI: 'bag', KeyB: 'bag',
  KeyP: 'map',
  // Journal pages: Campaign, Field Manual, Field Journal, Quest Log, Materials List.
  KeyC: 'campaign', KeyH: 'manual', KeyG: 'journal', KeyK: 'quests', KeyL: 'materials',
  KeyM: 'mute',
  // The Deep Seam: headlamp shutter, Sounding Bar, refill the carbide.
  KeyF: 'shutter', KeyT: 'tap', KeyR: 'refill',
  // Storage, bag and selling: split a stack with the slider.
  KeyV: 'split',
  // Field Manual: search pages, or cycle the recent-updates view.
  Slash: 'search', KeyN: 'newer',
  // Bag: set a stack (or part of it) down on the ground.
  KeyO: 'drop',
};

/** Binds WASD/Arrows, Space/E interact, Shift/Esc cancel+sprint, 1-9 hotbar, Tab dex, M mute. */
export function bindKeyboard(input: Input, onGesture: () => void): void {
  // Let text fields (the account sign-in form) receive their keys untouched.
  const typing = (e: KeyboardEvent) => e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
  // A key-up the browser never delivers leaves a direction (or Shift = run) "held" forever. The modifier
  // flags on any key or pointer event are always current, so use them to drop a Shift whose key-up went missing.
  const syncShift = (e: { shiftKey: boolean }) => { if (!e.shiftKey) input.releaseKeys((c) => c === 'ShiftLeft' || c === 'ShiftRight'); };
  window.addEventListener('keydown', (e) => {
    syncShift(e);
    // macOS sends no key-up for keys released while Cmd is down, and Cmd+key shortcuts swallow them too:
    // let go of everything so a direction can't stay stuck.
    if (e.metaKey || e.key === 'Meta' || e.key === 'OS') input.releaseKeys();
    if (typing(e)) { input.releaseKeys(); return; }
    // Leave browser shortcuts (Ctrl/Cmd+R, W, S, A, Q, Alt+...) to the browser.
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    onGesture();
    if (e.code.startsWith('Digit') && e.code.length === 6) {
      const n = Number(e.code.slice(5));
      if (n >= 1 && n <= 9) { if (!e.repeat) input.hotbar.push(n - 1); e.preventDefault(); return; }
    }
    const a = KEYMAP[e.code];
    if (!a) return;
    e.preventDefault();
    input.press(a, `k:${e.code}`);
  });
  window.addEventListener('keyup', (e) => {
    // Always release, even from a text field: focus can move into one while a key is still down.
    syncShift(e);
    if (e.key === 'Meta' || e.key === 'OS') input.releaseKeys();
    const a = KEYMAP[e.code];
    if (a) input.release(a, `k:${e.code}`);
  });
  window.addEventListener('pointerdown', (e) => syncShift(e));
  window.addEventListener('pointermove', (e) => syncShift(e));
  // Anything that can steal focus or the key-up: switching windows or tabs, a context menu, a page restore.
  const dropKeys = () => input.releaseKeys();
  window.addEventListener('blur', () => input.releaseAll());
  window.addEventListener('focus', dropKeys);
  window.addEventListener('pagehide', dropKeys);
  window.addEventListener('contextmenu', dropKeys);
  document.addEventListener('visibilitychange', () => { if (document.hidden) input.releaseAll(); else dropKeys(); });
}
