"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowRight } from "lucide-react";
import { useModal } from "./modal-provider";

export function ScrollToTop() {
  const { openModal } = useModal();
  // The floating CTA is mobile-only across the site; /case-studies has no
  // navigation, so there it stays visible on desktop too — parked beside the
  // scroll-to-top button so it does not cover the case study panels.
  const pathname = usePathname() ?? "/";
  const ctaOnDesktop = pathname === "/case-studies" || pathname.startsWith("/case-studies/");
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!mounted) return null;

  const scrollUp = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <>
      {/* Floating CTA — centered; mobile only except on /case-studies */}
      <button
        onClick={() => openModal()}
        aria-label="Náhľad zadarmo"
        className={`fixed bottom-[max(1.5rem,var(--cookie-banner-h,0px))] left-1/2 -translate-x-1/2 z-50 ${ctaOnDesktop ? "sm:left-auto sm:right-[5.25rem] sm:translate-x-0" : "sm:hidden"} flex items-center gap-2 px-6 h-12 rounded-lg bg-zjav hover:bg-zjav-dark text-background font-medium text-sm glow-zjav transition-all duration-300 motion-reduce:transition-none ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        Náhľad zadarmo
        <ArrowRight className="w-4 h-4" />
      </button>

      {/* Scroll to top */}
      <button
        onClick={scrollUp}
        aria-label="Scroll to top"
        className={`fixed bottom-[max(1.5rem,var(--cookie-banner-h,0px))] right-6 z-50 w-11 h-11 flex items-center justify-center rounded-lg border border-zjav/40 bg-background text-zjav glow-zjav transition-all duration-300 hover:bg-zjav hover:text-background ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <ArrowUp className="w-4 h-4" />
      </button>
    </>
  );
}
