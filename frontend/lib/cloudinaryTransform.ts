/**
 * Product photos are shot at inconsistent zoom — some fill their frame
 * nearly edge to edge, others sit in a sea of white margin — so the bags end
 * up visibly different sizes on the catalogue grid even though every image
 * container is the same aspect-square box.
 *
 * Rather than re-shooting or hand-cropping every photo, this leans on
 * Cloudinary's on-the-fly transformations: `e_trim` crops away the uniform
 * white/near-white border around the bag, then `c_pad` re-centers it on a
 * fixed square canvas with a consistent margin — so every product ends up
 * filling the same proportion of its frame, however it was originally shot.
 * Nothing is re-uploaded; this only changes the URL used to fetch it.
 */
export function normalizeProductImage(url: string, size = 1000): string {
  const marker = "/upload/";
  const i = url.indexOf(marker);
  if (i === -1) return url;

  const insertAt = i + marker.length;
  const transformation = `e_trim,b_white/c_pad,w_${size},h_${size},b_white`;
  return `${url.slice(0, insertAt)}${transformation}/${url.slice(insertAt)}`;
}
