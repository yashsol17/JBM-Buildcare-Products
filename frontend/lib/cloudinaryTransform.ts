/**
 * Product photos are shot at inconsistent zoom — some fill their frame
 * nearly edge to edge, others sit in a sea of white margin — so the bags end
 * up visibly different sizes on the catalogue grid even though every image
 * container is the same aspect-square box.
 *
 * Rather than re-shooting or hand-cropping every photo, this leans on three
 * chained Cloudinary transformations applied to the existing URL (nothing is
 * re-uploaded):
 *   1. `e_trim` crops away the uniform white/near-white border around the
 *      bag, however much or little there was.
 *   2. `c_fit` scales that trimmed photo down to fit within an inner box
 *      smaller than the final canvas — this is what guarantees breathing
 *      room on every side, not just the two edges the bag's own aspect
 *      ratio happens to touch.
 *   3. `c_pad` centers that on the final square canvas, filling the rest
 *      with white.
 * The net effect: every product ends up at the same size with the same
 * margin around it, regardless of how tightly or loosely it was originally
 * photographed.
 */
export function normalizeProductImage(url: string, size = 1000): string {
  const marker = "/upload/";
  const i = url.indexOf(marker);
  if (i === -1) return url;

  const insertAt = i + marker.length;
  const innerSize = Math.round(size * 0.8);
  const transformation = `e_trim,b_white/c_fit,w_${innerSize},h_${innerSize}/c_pad,w_${size},h_${size},b_white`;
  return `${url.slice(0, insertAt)}${transformation}/${url.slice(insertAt)}`;
}
