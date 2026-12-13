"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { ScrollToTop } from "./scroll-to-top";
import { CookieBanner, CookieSettings } from "./cookie-consent";
import { captureAttribution } from "@/lib/web-analytics";

// "package": opened from a pricing-package/care-plan CTA — the form is
// personalized to that package instead of asking generic qualifying
// questions. "generic": every other CTA on the site — asks company,
// industry and needs
// to qualify the lead.
export type ModalContext =
  | { type: "package"; packageName: string }
  | { type: "generic" };

const GENERIC_CONTEXT: ModalContext = { type: "generic" };

interface ModalContextValue {
  openModal: (context?: ModalContext) => void;
  openCookieSettings: () => void;
}

const ModalContext = createContext<ModalContextValue>({
  openModal: () => {},
  openCookieSettings: () => {},
});

export function useModal() {
  return useContext(ModalContext);
}

// The enquiry form is code-split out of the initial bundle: it is fetched
// when the browser goes idle (so opening it stays instant) and is only
// mounted once a visitor opens it for the first time.
const ContactModal = dynamic(() => import("./contact-modal").then((m) => m.ContactModal), {
  ssr: false,
});

// Renders all floating overlays into document.body via a portal so they never
// participate in the SSR tree and cannot shift Radix's fiber ID counter.
function Overlays({
  isOpen,
  modalContext,
  onClose,
  cookieSettingsOpen,
  onCloseCookieSettings,
  onOpenCookieSettings,
}: {
  isOpen: boolean;
  modalContext: ModalContext;
  onClose: () => void;
  cookieSettingsOpen: boolean;
  onCloseCookieSettings: () => void;
  onOpenCookieSettings: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [modalUsed, setModalUsed] = useState(false);
  useEffect(() => {
    setMounted(true);
    captureAttribution();
  }, []);
  useEffect(() => {
    if (isOpen) setModalUsed(true);
  }, [isOpen]);
  useEffect(() => {
    const prefetch = () => void import("./contact-modal");
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(prefetch, { timeout: 4000 });
    else window.setTimeout(prefetch, 2500);
  }, []);
  if (!mounted) return null;

  return createPortal(
    <>
      {(isOpen || modalUsed) && <ContactModal isOpen={isOpen} onClose={onClose} context={modalContext} />}
      <ScrollToTop />
      <CookieBanner onOpenSettings={onOpenCookieSettings} suppressed={isOpen} />
      <CookieSettings isOpen={cookieSettingsOpen} onClose={onCloseCookieSettings} />
    </>,
    document.body
  );
}

export function ModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [modalContext, setModalContext] = useState<ModalContext>(GENERIC_CONTEXT);
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);

  const openModal = useCallback((context?: ModalContext) => {
    setModalContext(context ?? GENERIC_CONTEXT);
    setIsOpen(true);
  }, []);
  const closeModal = useCallback(() => setIsOpen(false), []);

  // Deep link for retargeting ads: ?dopyt=1 opens the enquiry form shortly
  // after the page has painted, so the visitor still sees where they landed.
  // The param is stripped right away so a reload or share doesn't reopen it.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("dopyt") !== "1") return;
    url.searchParams.delete("dopyt");
    window.history.replaceState(window.history.state, "", url.toString());
    const t = window.setTimeout(() => openModal(), 700);
    return () => window.clearTimeout(t);
  }, [openModal]);
  const openCookieSettings = useCallback(() => setCookieSettingsOpen(true), []);
  const closeCookieSettings = useCallback(() => setCookieSettingsOpen(false), []);

  return (
    <ModalContext.Provider value={{ openModal, openCookieSettings }}>
      {children}
      <Overlays
        isOpen={isOpen}
        modalContext={modalContext}
        onClose={closeModal}
        cookieSettingsOpen={cookieSettingsOpen}
        onCloseCookieSettings={closeCookieSettings}
        onOpenCookieSettings={openCookieSettings}
      />
    </ModalContext.Provider>
  );
}
