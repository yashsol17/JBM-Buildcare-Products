const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * Eases the page from its current scroll position to whatever `targetNow()`
 * reports, re-read on every frame since the target can move while scrolling
 * (the mobile menu collapsing, an image finishing loading).
 *
 * The browser's own `behavior: "smooth"` is fast and its speed can't be
 * tuned, so this drives the scroll itself. It stops the moment the visitor
 * scrolls, touches or presses a key, and jumps straight there for anyone who
 * has asked their device to reduce motion.
 */
function animateScrollTo(targetNow: () => number) {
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

/** Scrolls the page so `el` sits at the top (respecting its scroll-margin, so
 *  a sticky header doesn't cover it), easing in and out over roughly a second. */
export function smoothScrollToElement(el: HTMLElement) {
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  animateScrollTo(() =>
    Math.max(0, el.getBoundingClientRect().top + window.scrollY - margin)
  );
}

/** Same easing as smoothScrollToElement, for returning to the very top of the
 *  page — e.g. the header logo, which otherwise jumps instantly. */
export function smoothScrollToTop() {
  animateScrollTo(() => 0);
}
