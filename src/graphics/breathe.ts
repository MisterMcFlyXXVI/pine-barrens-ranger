/**
 * Idle breathing for animals standing still: on each in-breath the top of the
 * sprite (back and shoulders) rises one pixel, then settles. Cheap: the sprite
 * drawn in two slices, timed by the clock and a per-animal seed.
 */
export function drawBreathing(g: CanvasRenderingContext2D, img: HTMLCanvasElement, dx: number, dy: number, time: number, seed: number, slow = false): void {
  const per = slow ? 3.6 : 2.4;
  const k = ((time / per + seed * 7.3) % 1 + 1) % 1;
  if (k > 0.42) { g.drawImage(img, dx, dy); return; }
  const w = img.width, h = img.height, cut = Math.round(h * 0.55);
  g.drawImage(img, 0, cut, w, h - cut, dx, dy + cut, w, h - cut);
  // One row stretches to fill the gap, so the outline never doubles up.
  g.drawImage(img, 0, 0, w, cut + 1, dx, dy - 1, w, cut + 1);
}
