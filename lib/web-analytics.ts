"use client";

import { track } from "@vercel/analytics";

// Funnel events for Vercel Web Analytics (cookieless, so they count every
// visitor, unlike the consent-gated Meta Pixel). Each event carries the
// first-touch traffic source of the session so the dashboard can be
// filtered to ad traffic: zdroj = utm_source (e.g. "meta"), or "priamo".

const KEY = "zjav_attribution";

type Attribution = { zdroj: string; kampan: string; reklama: string };

function readParams(): Attribution | null {
  const p = new URLSearchParams(window.location.search);
  const src = p.get("utm_source") || (p.has("fbclid") ? "meta" : "");
  if (!src) return null;
  return {
    zdroj: src.slice(0, 40),
    kampan: (p.get("utm_campaign") || "").slice(0, 80),
    reklama: (p.get("utm_content") || "").slice(0, 80),
  };
}

// Call once on every page load: the first tagged landing of the session wins.
export function captureAttribution() {
  if (typeof window === "undefined") return;
  try {
    if (sessionStorage.getItem(KEY)) return;
    const a = readParams();
    if (a) sessionStorage.setItem(KEY, JSON.stringify(a));
  } catch {}
}

function attribution(): Attribution {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Attribution;
  } catch {}
  return readParams() ?? { zdroj: "priamo", kampan: "", reklama: "" };
}

export type FunnelEvent = "Obsah videný" | "Formulár otvorený" | "Dopyt odoslaný";

export function trackFunnel(name: FunnelEvent, extra: Record<string, string> = {}) {
  if (typeof window === "undefined") return;
  try {
    track(name, { ...attribution(), stranka: window.location.pathname, ...extra });
  } catch {}
}

// Fires an event at most once per browser session (e.g. "content seen").
export function trackFunnelOnce(name: FunnelEvent, extra?: Record<string, string>) {
  try {
    const k = `zjav_ev_${name}_${window.location.pathname}`;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, "1");
  } catch {}
  trackFunnel(name, extra);
}
