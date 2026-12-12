import { NextRequest, NextResponse } from "next/server";

// Mail goes out through the Resend API (domain zjav.sk verified in Resend).
// RESEND_API_KEY and CONTACT_TO_EMAIL live in the hosting environment.
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_ADDRESS = "hello@zjav.sk";
// Where new enquiries land; falls back to the studio mailbox.
const ADMIN_EMAIL = process.env.CONTACT_TO_EMAIL || FROM_ADDRESS;

type Mail = { from: string; to: string; subject: string; html: string; replyTo?: string };

async function sendMail(mail: Mail): Promise<void> {
  if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY is not set");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: mail.from,
      to: [mail.to],
      subject: mail.subject,
      html: mail.html,
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

// Simple in-memory rate limiter: max 3 submissions per IP per 10 minutes
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 3) return false;
  entry.count++;
  return true;
}

// Honeypot + time-based antispam check
function isSpam(body: {
  honeypot?: string;
  formLoadedAt?: number;
  name: string;
  email: string;
  message: string;
}): boolean {
  // Filled honeypot = bot
  if (body.honeypot) return true;
  // Submitted too fast (under 3 seconds) = bot
  if (body.formLoadedAt && Date.now() - body.formLoadedAt < 3000) return true;
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Príliš veľa pokusov. Skúste to znova o chvíľu." },
      { status: 429 }
    );
  }

  const body = await req.json();
  const { name, email, phone, company, website, industry, needs, message, packageName, honeypot, formLoadedAt } = body;

  if (isSpam({ honeypot, formLoadedAt, name, email, message })) {
    // Return 200 so bots think it worked
    return NextResponse.json({ ok: true });
  }

  if (typeof name !== "string" || typeof email !== "string" || !name.trim() || !email.trim()) {
    return NextResponse.json(
      { error: "Vyplňte prosím meno a email." },
      { status: 400 }
    );
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return NextResponse.json({ error: "Neplatná emailová adresa." }, { status: 400 });
  }

  const str = (v: unknown, max = 500) => (typeof v === "string" ? escapeHtml(v.trim().slice(0, max)) : "");
  const safeName = str(name, 120);
  const safeEmail = str(email, 200);
  const safePhone = str(phone, 40);
  const safeCompany = str(company, 160);
  const safeWebsite = str(website, 200);
  const safeIndustry = str(industry, 80);
  const safeNeeds = Array.isArray(needs)
    ? needs.filter((n): n is string => typeof n === "string").slice(0, 10).map((n) => str(n, 60)).join(", ")
    : "";
  const safeMessage = str(message, 4000);
  const safePackageName = str(packageName, 120);

  const row = (label: string, value: string, color = "#f0f4ff") =>
    value
      ? `<tr><td style="color:#a0abcb; padding:8px 0; width:120px; vertical-align:top;">${label}:</td><td style="color:${color}; white-space:pre-line;">${value}</td></tr>`
      : "";

  try {
    // 1) Admin notification
    await sendMail({
      from: `ZJAV_ Web <${FROM_ADDRESS}>`,
      to: ADMIN_EMAIL,
      replyTo: email,
      subject: safePackageName
        ? `Dopyt k balíku ${safePackageName} od ${safeName} — zjav.sk`
        : `Nový dopyt od ${safeName} — zjav.sk`,
      html: `
        <div style="font-family: monospace; background:#0a0f1a; color:#f0f4ff; padding:32px; border-radius:8px; max-width:600px;">
          <div style="border-bottom:1px solid #1e3a5f; padding-bottom:16px; margin-bottom:24px;">
            <span style="font-size:24px; font-weight:700; color:#00cfe8;">ZJAV_</span>
            <span style="color:#a0abcb; font-size:12px; margin-left:8px;">nový dopyt</span>
          </div>
          <table style="width:100%; border-collapse:collapse;">
            ${row("Balík", safePackageName, "#00e5a0")}
            ${row("Meno", safeName)}
            <tr><td style="color:#a0abcb; padding:8px 0;">Email:</td><td><a href="mailto:${safeEmail}" style="color:#00cfe8;">${safeEmail}</a></td></tr>
            ${safePhone ? `<tr><td style="color:#a0abcb; padding:8px 0;">Telefón:</td><td><a href="tel:${safePhone.replace(/\s/g, "")}" style="color:#00cfe8;">${safePhone}</a></td></tr>` : ""}
            ${row("Firma / web", safeCompany)}
            ${row("Súčasný web", safeWebsite)}
            ${row("Zameranie", safeIndustry)}
            ${row("Potrebuje", safeNeeds, "#00e5a0")}
            ${row("Poznámka", safeMessage)}
          </table>
          <div style="margin-top:24px; padding-top:16px; border-top:1px solid #1e3a5f; color:#a0abcb; font-size:11px;">
            Odoslané cez zjav.sk · ${new Date().toLocaleString("sk-SK")}
          </div>
        </div>
      `,
    });

    // 2) Customer confirmation — best effort: the enquiry is already delivered,
    // so a failed confirmation must not show the visitor an error.
    await sendMail({
      from: `Jakub — ZJAV_ <${FROM_ADDRESS}>`,
      to: email,
      subject: `Dostal som váš dopyt, ${safeName.split(" ")[0]}!`,
      html: `
        <div style="font-family: monospace; background:#0a0f1a; color:#f0f4ff; padding:32px; border-radius:8px; max-width:600px;">
          <div style="border-bottom:1px solid #1e3a5f; padding-bottom:16px; margin-bottom:24px;">
            <span style="font-size:24px; font-weight:700; color:#00cfe8;">ZJAV_</span>
          </div>
          <p style="color:#f0f4ff; font-size:16px; line-height:1.7;">Ahoj <strong>${safeName.split(" ")[0]}</strong>,</p>
          <p style="color:#a0abcb; line-height:1.7;">
            dostal som váš dopyt a ozvem sa do <span style="color:#00e5a0;">24 hodín</span>.
            Medzitým si pripravím náhľad webu, aby sme mali hneď čo prebrať.
          </p>
          <p style="color:#a0abcb; line-height:1.7;">Ak sa chcete ozvať vy, napíšte priamo sem:
            <a href="mailto:hello@zjav.sk" style="color:#00cfe8;">hello@zjav.sk</a>
          </p>
          <div style="margin-top:32px; padding:16px; border:1px solid #1e3a5f; border-radius:4px;">
            <p style="color:#a0abcb; font-size:12px; margin:0 0 8px;">Váš dopyt:</p>
            <table style="width:100%; border-collapse:collapse;">
              ${row("Firma / web", safeCompany)}
              ${row("Zameranie", safeIndustry)}
              ${row("Potrebujete", safeNeeds)}
              ${row("Poznámka", safeMessage)}
            </table>
          </div>
          <p style="color:#a0abcb; margin-top:32px;">Jakub<br/><span style="color:#00cfe8;">zjav.sk</span></p>
          <div style="margin-top:24px; padding-top:16px; border-top:1px solid #1e3a5f; color:#4a5568; font-size:11px;">
            ZJAV_ · zjav.sk
          </div>
        </div>
      `,
    }).catch((err) => console.error("[contact API] confirmation email failed:", err));

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact API] email error:", err);
    return NextResponse.json(
      { error: "Odoslanie zlyhalo. Skúste znova alebo napíšte priamo na hello@zjav.sk" },
      { status: 500 }
    );
  }
}
