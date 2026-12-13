"use client";

import { useEffect, useState } from "react";
import { useModal } from "@/components/landing/modal-provider";
import styles from "./case-studies.module.css";
import { trackFunnelOnce } from "@/lib/web-analytics";

// Progressive enhancement for /case-studies. The page is fully readable
// without this: it only adds scroll reveals, the drifting cover wall, the
// scale-down of stacked panels and the running "03 / 07" counter.
export function CaseStudiesMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-cs-root]");
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-cs-panel]"));
    const counter = root.querySelector<HTMLElement>("[data-cs-current]");
    const wall = root.querySelector<HTMLElement>("[data-cs-wall]");
    const pad = (n: number) => String(n).padStart(2, "0");

    // Reveals
    let observer: IntersectionObserver | undefined;
    if (!reduced) {
      root.dataset.motion = "on";
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            (entry.target as HTMLElement).dataset.in = "";
            observer?.unobserve(entry.target);
          }
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );
      root.querySelectorAll("[data-reveal]").forEach((el) => observer?.observe(el));
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;

      if (wall && !reduced) {
        const rect = wall.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < vh) {
          wall.style.setProperty("--shift", `${((vh - rect.top) * 0.16).toFixed(1)}px`);
        }
      }

      let current = 1;
      panels.forEach((panel, i) => {
        const rect = panel.getBoundingClientRect();
        if (rect.top < vh * 0.55) current = i + 1;
        if (reduced) return;
        const next = panels[i + 1];
        const sticky = getComputedStyle(panel).position === "sticky";
        let covered = 0;
        if (next && sticky) {
          covered = 1 - (next.getBoundingClientRect().top - rect.top) / rect.height;
          covered = Math.min(1, Math.max(0, covered));
        }
        panel.style.setProperty("--covered", covered.toFixed(3));
      });
      if (counter) counter.textContent = pad(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
      delete root.dataset.motion;
    };
  }, []);

  return null;
}

export function ContactCta({ className, children }: { className?: string; children: React.ReactNode }) {
  const { openModal } = useModal();
  return (
    <button type="button" className={className} onClick={() => openModal()}>
      {children}
    </button>
  );
}

const NUDGE_KEY = "zjav_cs_nudge_closed";

// Slide-up bar for ad visitors who scroll the work but never tap the header
// CTA. Appears after ~1.2 screens of scrolling, steps aside while the outro
// (which has its own big CTA) is on screen, and stays closed for the rest of
// the session once dismissed.
// "Obsah videný": the visitor scrolled through at least half of the page
// (past the cover wall into the case studies themselves). Once per session.
export function ContentSeenTracker() {
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const doc = document.documentElement;
      if (window.scrollY + window.innerHeight >= doc.scrollHeight * 0.5) {
        trackFunnelOnce("Obsah videný");
        window.removeEventListener("scroll", onScroll);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}

export function ScrollNudge() {
  const { openModal } = useModal();
  const [shown, setShown] = useState(false);
  const [closed, setClosed] = useState(true);

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(NUDGE_KEY) === "1";
    } catch {}
    if (dismissed) return;
    setClosed(false);

    const outro = document.querySelector<HTMLElement>("[data-cs-outro]");
    let outroVisible = false;
    const io = outro
      ? new IntersectionObserver(([e]) => {
          outroVisible = e.isIntersecting;
          check();
        })
      : undefined;
    if (outro && io) io.observe(outro);

    let frame = 0;
    function check() {
      frame = 0;
      const past = window.scrollY > Math.max(700, window.innerHeight * 1.2);
      setShown(past && !outroVisible);
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    check();
    return () => {
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  if (closed) return null;

  const dismiss = () => {
    setClosed(true);
    try {
      sessionStorage.setItem(NUDGE_KEY, "1");
    } catch {}
  };

  return (
    <div className={`${styles.nudge} ${shown ? styles.nudgeOn : ""}`} aria-hidden={!shown}>
      <button type="button" className={styles.nudgeMain} onClick={() => openModal()} tabIndex={shown ? 0 : -1}>
        <span className={styles.nudgeDot} aria-hidden="true" />
        <span className={styles.nudgeText}>
          <b>Chcete taký web?</b>
          <span>Nezáväzný dopyt · zadarmo · do 24 h</span>
        </span>
        <span className={styles.nudgeGo} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      <button type="button" className={styles.nudgeClose} onClick={dismiss} aria-label="Zavrieť" tabIndex={shown ? 0 : -1}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
