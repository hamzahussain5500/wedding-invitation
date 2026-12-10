// Scroll-linked motion with GSAP + ScrollTrigger:
//  - [data-reveal]      rises in with a soft blur-to-sharp, staggered in batches
//  - [data-parallax=n]  drifts at a different speed while scrolling (n = strength)
//  - [data-spin]        turns slowly as you scroll past (gota medallions)
// Everything is skipped for "reduce motion"; content is fully visible without it.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function initMotion(root: HTMLElement): () => void {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);
    gsap.set(reveals, { autoAlpha: 0, y: 34, filter: "blur(8px)" });
    ScrollTrigger.batch(reveals, {
      start: "top 88%",
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.1, ease: "power3.out", stagger: 0.12, clearProps: "filter" }),
    });

    gsap.utils.toArray<HTMLElement>("[data-parallax]", root).forEach((el) => {
      const k = Number(el.dataset.parallax) || 0.2;
      gsap.fromTo(
        el,
        { yPercent: -k * 50 },
        { yPercent: k * 50, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } },
      );
    });

    gsap.utils.toArray<HTMLElement>("[data-spin]", root).forEach((el) => {
      gsap.fromTo(
        el,
        { rotate: -40 },
        { rotate: 140, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.8 } },
      );
    });

    // the hero settles in after the doors open
    const hero = root.querySelector<HTMLElement>(".hero");
    if (hero) {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(hero.querySelectorAll(".hero-arch, .bismillah"), { autoAlpha: 0, scale: 0.92, duration: 1.4, stagger: 0.15 })
        .from(hero.querySelectorAll(".invited-line, .names, .dateline"), { autoAlpha: 0, y: 24, filter: "blur(6px)", duration: 1.1, stagger: 0.14, clearProps: "filter" }, "-=0.9")
        .from(hero.querySelectorAll(".hero__bougain"), { autoAlpha: 0, y: -40, duration: 1.6, stagger: 0.1 }, 0);
    }
    return () => {};
  });

  ScrollTrigger.refresh();
  return () => {
    mm.revert();
    ScrollTrigger.getAll().forEach((t) => t.kill());
  };
}
