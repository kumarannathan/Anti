// Scroll reveal: elements with data-reveal fade up once as they enter the viewport (see home.css).
// One shared observer; use as a ref callback: <div ref={reveal} data-reveal>.
let io: IntersectionObserver | null = null;

export function reveal(el: Element | null) {
  if (!el) return;
  if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.classList.add('is-in'); return; }
  io ??= new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io?.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  io.observe(el);
}
