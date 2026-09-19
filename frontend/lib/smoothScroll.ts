const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * Scrolls the page so `el` sits at the top (respecting its scroll-margin, so
 * a sticky header doesn't cover it), easing in and out over roughly a second.
 *
 * The browser's own `behavior: "smooth"` is fast and its speed can't be
 * tuned, so this drives the scroll itself. It stops the moment the visitor
 * scrolls, touches or presses a key, and jumps straight there for anyone who
 * has asked their device to reduce motion.
 */
export function smoothScrollToElement(el: HTMLElement) {
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  // Read fresh on every use: the element can move while we scroll (the mobile
  // menu collapsing, an image finishing loading), and a target measured once
  // at the start would then land in the wrong place.
  const targetNow = () =>
    Math.max(0, el.getBoundingClientRect().top + window.scrollY - margin);

  const startY = window.scrollY;
  const distance = targetNow() - startY;

  if (Math.abs(distance) < 2) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo(0, targetNow());
    return;
  }

  // Deliberately unhurried: never under a second, and longer trips take a
  // little longer, up to a cap.
  const duration = Math.min(1600, Math.max(1000, Math.abs(distance) * 1.1));
  const startTime = performance.now();
  let cancelled = false;

  const stop = () => {
    cancelled = true;
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("keydown", stop);
  };
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("keydown", stop);

  const step = (now: number) => {
    if (cancelled) return;
    const progress = Math.min(1, (now - startTime) / duration);
    window.scrollTo(0, startY + (targetNow() - startY) * easeInOutCubic(progress));
    if (progress < 1) requestAnimationFrame(step);
    else stop();
  };
  requestAnimationFrame(step);
}
