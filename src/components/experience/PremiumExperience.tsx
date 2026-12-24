import { useEffect } from "react";
import { motion, useScroll, useReducedMotion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { useData } from "../../context/DataContext";

export function PremiumExperience() {
  const { pathname } = useLocation();
  const { loading, secondaryLoading } = useData();
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".rq-premium");
    if (!root) return;
    const cards = [...root.querySelectorAll<HTMLElement>("[data-rq-tilt]")];
    cards
      .filter((card) => card.classList.contains("rq-service-card"))
      .forEach((card, index) => {
        card.dataset.rqIndex = String(index + 1).padStart(2, "0");
      });
    const sections = [
      ...root.querySelectorAll<HTMLElement>("[data-rq-reveal]"),
    ];
    if (reduced || !("IntersectionObserver" in window)) {
      sections.forEach((element) => element.classList.add("rq-is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("rq-is-visible");
            observer.unobserve(entry.target);
          }
      },
      { threshold: 0.04, rootMargin: "0px 0px -25px 0px" },
    );
    sections.forEach((element, index) => {
      element.style.setProperty(
        "--rq-delay",
        `${Math.min(index % 3, 2) * 65}ms`,
      );
      observer.observe(element);
    });
    root.classList.add("rq-motion-ready");
    let frame = 0;
    let active: HTMLElement | null = null;
    const move = (event: PointerEvent) => {
      if (
        event.pointerType !== "mouse" ||
        !matchMedia("(hover: hover) and (pointer: fine)").matches
      )
        return;
      const target = (event.target as Element).closest<HTMLElement>(
        "[data-rq-tilt]",
      );
      if (!target || !root.contains(target)) return;
      if (active && active !== target) reset(active);
      active = target;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = target.getBoundingClientRect();
        const x = Math.max(
          0,
          Math.min(1, (event.clientX - box.left) / box.width),
        );
        const y = Math.max(
          0,
          Math.min(1, (event.clientY - box.top) / box.height),
        );
        target.style.setProperty("--rq-rx", `${(0.5 - y) * 6}deg`);
        target.style.setProperty("--rq-ry", `${(x - 0.5) * 7}deg`);
        target.style.setProperty("--rq-x", `${x * 100}%`);
        target.style.setProperty("--rq-y", `${y * 100}%`);
        target.classList.add("rq-pointer-active");
      });
    };
    function reset(target: HTMLElement) {
      target.style.setProperty("--rq-rx", "0deg");
      target.style.setProperty("--rq-ry", "0deg");
      target.classList.remove("rq-pointer-active");
    }
    const leave = (event: PointerEvent) => {
      if (
        active &&
        (!event.relatedTarget || !active.contains(event.relatedTarget as Node))
      ) {
        reset(active);
        active = null;
        cancelAnimationFrame(frame);
      }
    };
    root.addEventListener("pointermove", move, { passive: true });
    cards.forEach((card) => card.addEventListener("pointerleave", leave));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", move);
      cards.forEach((card) => card.removeEventListener("pointerleave", leave));
      if (active) reset(active);
    };
  }, [pathname, loading, secondaryLoading, reduced]);
  return (
    <>
      <motion.div
        className="rq-reading-progress"
        style={{ scaleX: scrollYProgress }}
        aria-hidden="true"
      />
      <div className="rq-ambient-grid" aria-hidden="true" />
      <div className="rq-ambient-orb rq-ambient-orb-one" aria-hidden="true" />
      <div className="rq-ambient-orb rq-ambient-orb-two" aria-hidden="true" />
    </>
  );
}
