/** Reusable per-scope enhancement; callers can dispose before a future page swap. */
export function mountMotion(root: ParentNode = document) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (!("IntersectionObserver" in window)) return () => {};

  const once = new IntersectionObserver((entries, observer) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (!reduced.matches) target.setAttribute("data-entered", "");
    }
  }, { rootMargin: "0px 0px -3% 0px" });
  const activity = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) target.toggleAttribute("data-in-view", isIntersecting);
  });
  const oneShots = root.querySelectorAll("[data-reveal], [data-odometer]");
  const moving = root.querySelectorAll("[data-marquee], [data-ambient]");
  for (const node of oneShots) once.observe(node);
  for (const node of moving) activity.observe(node);
  return () => { once.disconnect(); activity.disconnect(); };
}
