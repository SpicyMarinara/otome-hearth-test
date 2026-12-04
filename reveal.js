// The page arrives as it scrolls into view, in the game's own motion (style.css, "Arrivals"). This marks what is
// below the fold when the page opens (.rv) and shows each part (.in) once it is in view, or as soon as something in
// it takes keyboard focus. What is already on screen stays as it is. Parts that arrive together come one after
// another: a card first, then its lines, and a row of screenshots whole, so the swipe row on phones is ready to
// swipe. With reduced motion, nothing is marked.
const PARTS = "main .head > *, main .card, .lead, .features li, .steps li, .shots li, main .body.center, .footer p";

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const waiting = new Set();
  for (const part of document.querySelectorAll(PARTS)) {
    if (part.getBoundingClientRect().top < innerHeight) continue;
    part.classList.add("rv");
    waiting.add(part);
  }
  // Each part with its card and the rest of its row, in page order, 90 ms apart.
  const arrive = (parts) => {
    const arriving = new Set();
    for (const part of parts) {
      arriving.add(part);
      arriving.add(part.parentElement.closest(".rv"));
      for (const sibling of part.parentElement.children) if (sibling.offsetTop === part.offsetTop) arriving.add(sibling);
    }
    let step = 0;
    for (const part of waiting) {
      if (!arriving.has(part)) continue;
      part.style.setProperty("--rv-delay", `${Math.min(step++, 6) * 90}ms`);
      part.classList.add("in");
      waiting.delete(part);
      observer.unobserve(part);
    }
  };
  const observer = new IntersectionObserver(
    (entries) => arrive(entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target)),
    { threshold: 0.1 },
  );
  for (const part of waiting) observer.observe(part);
  document.addEventListener("focusin", (event) => {
    const part = event.target.closest?.(".rv:not(.in)");
    if (part) arrive([part]);
  });
}
