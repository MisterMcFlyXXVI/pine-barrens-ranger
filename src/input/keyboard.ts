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
  window.addEventListener('keydown', (e) => {
    if (typing(e)) return;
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
    if (typing(e)) return;
    const a = KEYMAP[e.code];
    if (a) input.release(a, `k:${e.code}`);
  });
  window.addEventListener('blur', () => input.releaseAll());
  document.addEventListener('visibilitychange', () => { if (document.hidden) input.releaseAll(); });
}
