"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { X, ArrowRight, ArrowLeft, Check, AlertCircle, Loader2, Send } from "lucide-react";
import { hasMarketingConsent } from "./cookie-consent";
import { trackFunnel } from "@/lib/web-analytics";
import type { ModalContext } from "./modal-provider";
import s from "./contact-modal.module.css";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  context: ModalContext;
}

type Status = "idle" | "sending" | "success" | "error";
type Step = 0 | 1 | 2;

const INDUSTRIES = [
  "Služby a poradenstvo",
  "Remeslo a stavebníctvo",
  "Gastro a ubytovanie",
  "Zdravie a krása",
  "Obchod / e-shop",
  "Iné",
];

const NEEDS = [
  "Nový web",
  "Redizajn webu",
  "E-shop",
  "SEO a viditeľnosť",
  "Správa a údržba",
  "Niečo iné",
];

const STEPS = [
  { label: "O vás", kicker: "Krok 1 — kontakt", title: "Komu sa ozvem?", sub: "Stačia 3 údaje. Ozvem sa do 24 hodín." },
  { label: "Firma", kicker: "Krok 2 — firma", title: "Pre koho bude web?", sub: "Nech viem, s čím prídem do rozhovoru." },
  { label: "Potreba", kicker: "Krok 3 — zadanie", title: "Čo potrebujete?", sub: "Vyberte jedno alebo viac. Detaily doladíme spolu." },
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  company: "",
  website: "",
  industry: "",
  needs: [] as string[],
  message: "",
  honeypot: "", // hidden — bots fill this
};
type Form = typeof EMPTY_FORM;
type Errors = Partial<Record<keyof Form, string>>;

// Reflects the modal's state in the URL (?form=open / ?form=submitted) so
// Google Analytics can pick it up as a trackable pageview/history change,
// without disturbing any existing query params (e.g. UTM) or browser history.
function setFormUrlParam(value: "open" | "submitted" | null) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (value) {
    url.searchParams.set("form", value);
  } else {
    url.searchParams.delete("form");
  }
  window.history.replaceState(window.history.state, "", url.toString());
}

// Fires the Meta Pixel "Lead" event client-side and mirrors it to the
// Conversions API with the same event ID for deduplication. Best-effort —
// never blocks or fails the actual form submission.
function trackLeadEvent(email: string, phone: string, contentName: string) {
  if (typeof window === "undefined" || !hasMarketingConsent()) return;
  const eventId = crypto.randomUUID();
  const eventSourceUrl = window.location.href;

  const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq;
  fbq?.("track", "Lead", { content_name: contentName }, { eventID: eventId });

  fetch("/api/fb-events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      eventName: "Lead",
      eventId,
      eventSourceUrl,
      contentName,
      email,
      phone,
    }),
  }).catch(() => {});
}

// Custom Pixel event so Meta can build a "opened the form but did not send
// it" audience (FormOpen minus Lead) for retargeting.
function trackFormOpen(contentName: string) {
  if (typeof window === "undefined" || !hasMarketingConsent()) return;
  const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq;
  fbq?.("trackCustom", "FormOpen", { content_name: contentName });
}

function validateStep(step: Step, form: Form): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (form.name.trim().length < 2) e.name = "Napíšte meno a priezvisko.";
    if (!EMAIL_RE.test(form.email.trim())) e.email = "Skontrolujte email.";
    const digits = form.phone.replace(/\D/g, "");
    if (form.phone.trim() && digits.length < 9) e.phone = "Číslo vyzerá neúplné.";
  }
  if (step === 1) {
    if (form.company.trim().length < 2) e.company = "Napíšte názov firmy alebo webu.";
    if (!form.industry) e.industry = "Vyberte zameranie.";
  }
  if (step === 2) {
    if (form.needs.length === 0) e.needs = "Vyberte aspoň jednu možnosť.";
  }
  return e;
}

function CheckMark() {
  return <Check aria-hidden="true" strokeWidth={3} />;
}

export function ContactModal({ isOpen, onClose, context }: ContactModalProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [step, setStep] = useState<Step>(0);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [shake, setShake] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const formLoadedAtRef = useRef<number>(0);
  const overlayRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const isPackage = context.type === "package";

  // ESC close + scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  // Reset on open + record form load time client-side
  useEffect(() => {
    if (isOpen) {
      setStatus("idle");
      setErrorMsg("");
      setStep(0);
      setDir("fwd");
      setErrors({});
      setForm({
        ...EMPTY_FORM,
        needs: [],
        message: context.type === "package" ? `Mám záujem o balík ${context.packageName}.` : "",
      });
      formLoadedAtRef.current = Date.now();
      setFormUrlParam("open");
      trackFormOpen(context.type === "package" ? context.packageName : "Kontaktný formulár");
      trackFunnel("Formulár otvorený");

      return () => {
        setFormUrlParam(null);
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Focus the first field of each step once it has animated in
  useEffect(() => {
    if (!isOpen || status === "success") return;
    const t = window.setTimeout(() => {
      const el = bodyRef.current?.querySelector<HTMLElement>("input:not([tabindex='-1']), button[aria-pressed]");
      el?.focus({ preventScroll: true });
      bodyRef.current?.scrollTo({ top: 0 });
    }, 60);
    return () => window.clearTimeout(t);
  }, [isOpen, step, status]);

  const handleOverlayClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === overlayRef.current) onClose();
    },
    [onClose]
  );

  const set = (name: keyof Form, value: string | string[]) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    set(e.target.name as keyof Form, e.target.value);

  const toggleNeed = (need: string) =>
    set("needs", form.needs.includes(need) ? form.needs.filter((n) => n !== need) : [...form.needs, need]);

  const fail = (errs: Errors) => {
    setErrors(errs);
    setShaking(true);
    setShake((n) => n + 1);
  };

  const goBack = () => {
    if (step === 0) return;
    setDir("back");
    setShaking(false);
    setErrors({});
    setStep((step - 1) as Step);
  };

  const submit = async () => {
    if (status === "sending") return;
    setStatus("sending");
    setErrorMsg("");
    const packageName = isPackage ? context.packageName : undefined;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          name: form.name.trim(),
          email: form.email.trim(),
          packageName,
          formLoadedAt: formLoadedAtRef.current,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMsg(data.error || "Niečo sa pokazilo. Skúste to znova.");
        setStatus("error");
        return;
      }

      setStatus("success");
      setFormUrlParam("submitted");
      trackLeadEvent(form.email.trim(), form.phone, packageName ?? "Kontaktný formulár");
      trackFunnel("Dopyt odoslaný");
    } catch {
      setErrorMsg("Odoslanie zlyhalo. Skúste znova alebo napíšte priamo na hello@zjav.sk");
      setStatus("error");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateStep(step, form);
    if (Object.keys(errs).length) return fail(errs);
    if (step < 2) {
      setDir("fwd");
      setShaking(false);
      setStep((step + 1) as Step);
      return;
    }
    submit();
  };

  if (!isOpen) return null;

  const firstName = form.name.trim().split(/\s+/)[0] || "";
  const meta = STEPS[step];

  const field = (
    name: "name" | "email" | "phone" | "company" | "website",
    label: string,
    opts: { type?: string; placeholder: string; autoComplete?: string; inputMode?: "email" | "tel" | "url" | "text"; required?: boolean }
  ) => {
    const value = form[name];
    const valid =
      !errors[name] &&
      value.trim() !== "" &&
      Object.keys(validateStep(step, { ...form, [name]: value })).every((k) => k !== name);
    return (
      <div className={s.field}>
        <label className={s.label} htmlFor={`cf-${name}`}>
          <span>
            {label} {opts.required && <em>*</em>}
          </span>
          {!opts.required && <span className={s.opt}>nepovinné</span>}
        </label>
        <div className={s.control}>
          <input
            id={`cf-${name}`}
            name={name}
            type={opts.type ?? "text"}
            inputMode={opts.inputMode}
            autoComplete={opts.autoComplete}
            value={value}
            onChange={handleChange}
            placeholder={opts.placeholder}
            aria-invalid={!!errors[name]}
            aria-describedby={errors[name] ? `cf-${name}-err` : undefined}
            className={`${s.input} ${errors[name] ? s.invalid : ""}`}
          />
          {valid && (
            <svg className={s.ok} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
        {errors[name] && (
          <p id={`cf-${name}-err`} className={s.err} role="alert">
            {errors[name]}
          </p>
        )}
      </div>
    );
  };

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className={s.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Nezáväzný dopyt"
    >
      <div className={s.panel}>
        <div className={s.head}>
          <div className={s.brand}>
            <span className={s.logo}>
              ZJAV<span>_</span>
            </span>
            <span className={s.tag}>{isPackage ? `balík: ${context.packageName}` : "nezáväzný dopyt"}</span>
          </div>
          <button type="button" onClick={onClose} className={s.close} aria-label="Zavrieť">
            <X className="w-5 h-5" />
          </button>
        </div>

        {status === "success" ? (
          <div className={s.success} role="status" aria-live="polite">
            <div className={s.burst} aria-hidden="true">
              <span className={s.ring} />
              <span className={`${s.ring} ${s.two}`} />
              <span className={s.badge} />
              {Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={i}
                  className={s.particle}
                  style={{ "--a": `${i * 30}deg`, "--d": `${70 + (i % 3) * 14}px` } as React.CSSProperties}
                />
              ))}
              <svg className={s.check} viewBox="0 0 112 112" fill="none">
                <circle cx="56" cy="56" r="48" stroke="var(--zjav)" strokeWidth="3" transform="rotate(-90 56 56)" />
                <path d="M38 57.5l12 12L75 44" stroke="var(--signal)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className={s.sTitle}>Správa odoslaná</h3>
            <p className={s.sLede}>
              {firstName ? `Ďakujem, ${firstName}. ` : "Ďakujem. "}
              Ozvem sa do <strong>24 hodín</strong>. Potvrdenie som poslal na <strong>{form.email.trim()}</strong>.
            </p>
            <ol className={s.timeline}>
              <li>
                <span className={s.num}>01</span>
                <div>
                  <b>Ozvem sa do 24 hodín</b>
                  <span>{form.phone.trim() ? "Zavolám alebo napíšem email." : "Napíšem vám na email."}</span>
                </div>
              </li>
              <li>
                <span className={s.num}>02</span>
                <div>
                  <b>Pripravím náhľad zadarmo</b>
                  <span>Uvidíte návrh webu pre {form.company.trim() || "vašu firmu"} ešte pred rozhodnutím</span>
                </div>
              </li>
              <li>
                <span className={s.num}>03</span>
                <div>
                  <b>Rozhodnete sa vy</b>
                  <span>Bez záväzku. Pokračujeme, len ak sa vám to páči.</span>
                </div>
              </li>
            </ol>
            <button type="button" onClick={onClose} className={`${s.next} ${s.doneBtn}`}>
              Hotovo
            </button>
          </div>
        ) : (
          <>
            <div className={s.progress}>
              <div className={s.progressMeta}>
                <span>
                  <b>0{step + 1}</b> / 03 · {meta.label}
                </span>
                <span>{["~30 s", "~20 s", "posledný krok"][step]}</span>
              </div>
              <div className={s.bars} aria-hidden="true">
                {STEPS.map((_, i) => (
                  <span key={i} className={`${s.bar} ${i < step ? s.done : ""} ${i === step ? s.current : ""}`}>
                    <i />
                  </span>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className={s.form}>
              {/* Honeypot — hidden from real users */}
              <input
                type="text"
                name="honeypot"
                value={form.honeypot}
                onChange={handleChange}
                tabIndex={-1}
                aria-hidden="true"
                autoComplete="off"
                style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0, pointerEvents: "none" }}
              />

              <div className={s.body} ref={bodyRef}>
                <div
                  key={`${step}-${shake}`}
                  className={`${s.step} ${dir === "back" ? s.back : ""} ${shaking ? s.shake : ""}`}
                >
                  <div className={s.stagger}>
                    <p className={s.kicker}>{meta.kicker}</p>
                    <h3 className={s.title}>{meta.title}</h3>
                    <p className={s.sub}>{meta.sub}</p>

                    {step === 0 && (
                      <div className={s.fields}>
                        {isPackage && (
                          <div className={s.pkg}>
                            <Check className="w-3.5 h-3.5" /> Dopyt k balíku {context.packageName}
                          </div>
                        )}
                        {field("name", "Meno a priezvisko", { placeholder: "Ján Novák", autoComplete: "name", required: true })}
                        {field("email", "Email", { type: "email", inputMode: "email", placeholder: "jan@firma.sk", autoComplete: "email", required: true })}
                        {field("phone", "Telefón", { type: "tel", inputMode: "tel", placeholder: "+421 9xx xxx xxx", autoComplete: "tel" })}
                      </div>
                    )}

                    {step === 1 && (
                      <div className={s.fields}>
                        {field("company", "Názov firmy / webu", { placeholder: "Novák Stavby s.r.o.", autoComplete: "organization", required: true })}
                        {field("website", "Súčasný web", { inputMode: "url", placeholder: "www.vasafirma.sk — ak už máte", autoComplete: "url" })}
                        <div className={s.field}>
                          <span className={s.label}>
                            <span>
                              Zameranie <em>*</em>
                            </span>
                          </span>
                          <div className={s.chips} role="group" aria-label="Zameranie">
                            {INDUSTRIES.map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                className={s.chip}
                                aria-pressed={form.industry === opt}
                                onClick={() => set("industry", opt)}
                              >
                                {form.industry === opt ? <CheckMark /> : <span className={s.dot} />}
                                {opt}
                              </button>
                            ))}
                          </div>
                          {errors.industry && <p className={s.err} role="alert">{errors.industry}</p>}
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div className={s.fields}>
                        <div className={s.field}>
                          <div className={s.chips} role="group" aria-label="Čo potrebujete">
                            {NEEDS.map((opt) => {
                              const on = form.needs.includes(opt);
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  className={s.chip}
                                  aria-pressed={on}
                                  onClick={() => toggleNeed(opt)}
                                >
                                  {on ? <CheckMark /> : <span className={s.dot} />}
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          {errors.needs && <p className={s.err} role="alert">{errors.needs}</p>}
                        </div>
                        <div className={s.field}>
                          <label className={s.label} htmlFor="cf-message">
                            <span>Poznámka</span>
                            <span className={s.opt}>nepovinné</span>
                          </label>
                          <textarea
                            id="cf-message"
                            name="message"
                            value={form.message}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Termín, inšpirácia, čo vám na súčasnom webe chýba…"
                            className={s.input}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {status === "error" && step === 2 && (
                    <div className={s.formError} role="alert">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      {errorMsg}
                    </div>
                  )}
                </div>
              </div>

              <div className={s.foot}>
                {step > 0 && (
                  <button type="button" onClick={goBack} className={s.back} aria-label="Späť">
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                )}
                <p className={`${s.note} ${step > 0 ? s.noteHide : ""}`}>
                  Zadarmo · bez záväzku
                  <br />
                  odpoveď do 24 h
                </p>
                <button type="submit" disabled={status === "sending"} className={s.next}>
                  {status === "sending" ? (
                    <>
                      <Loader2 className={s.spin} />
                      Odosielam…
                    </>
                  ) : step < 2 ? (
                    <>
                      Ďalej
                      <ArrowRight />
                    </>
                  ) : (
                    <>
                      Odoslať dopyt
                      <Send />
                    </>
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
