import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import localFont from "next/font/local";
import { caseStudies } from "@/lib/case-studies";
import { monthlyPricing } from "@/lib/pricing";
import { CaseStudiesMotion, ContactCta, ScrollNudge, ContentSeenTracker } from "./case-studies-motion";
import styles from "./case-studies.module.css";

// Standalone page: no zjav.sk navigation, footer or design tokens.

const archivo = localFont({
  src: "../fonts/archivo-var.woff2",
  weight: "300 800",
  variable: "--font-archivo",
  display: "swap",
});

const siteUrl = "https://zjav.sk";
const pageUrl = `${siteUrl}/case-studies`;
const mapUrl =
  "https://www.google.com/maps/search/?api=1&query=Such%C3%A1+Hora+143%2C+027+13+Such%C3%A1+Hora";
const instagramUrl = "https://www.instagram.com/zjavka.jakub/";
const title = "Case studies a projekty by zjav studio";
const description =
  "Značky a weby od zadania po ostrý web. Case studies a projekty: BUILDTECH, Avora Tatry, FINRO, SUSTCO, LYV, Well Space, TatraView a Austria Tara Transport — s odklikom na živý web.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title,
    description,
    images: caseStudies.map((cs) => ({ url: cs.cover, width: 2000, height: 1250, alt: cs.name })),
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport = { themeColor: "#000000" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  url: pageUrl,
  name: title,
  description,
  inLanguage: "sk-SK",
  author: { "@type": "Person", name: "Jakub Zjavka", sameAs: [instagramUrl] },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: caseStudies.map((cs, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "CreativeWork",
        name: cs.caseStudyUrl ? `${cs.name} — case study` : cs.name,
        headline: cs.headline,
        description: cs.description,
        url: cs.caseStudyUrl ?? cs.liveUrl,
        image: `${siteUrl}${cs.cover}`,
        about: cs.liveUrl,
      },
    })),
  },
};

// One wordmark everywhere: ZJAV bold + STUDIO thin, set solid, brand-blue dot.
function Wordmark({ small = false }: { small?: boolean }) {
  return (
    <span className={`${styles.wordmark} ${small ? styles.wordmarkSmall : ""}`} aria-label="zjav studio">
      <b>ZJAV</b>
      <span>STUDIO</span>
      <i aria-hidden="true" />
    </span>
  );
}

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4 12 12 4M5.5 4H12v6.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

export default function CaseStudiesPage() {
  const total = pad(caseStudies.length);
  // Two rows for the drifting cover wall, each repeated so it never runs out.
  const rowA = [...caseStudies, ...caseStudies];
  const rowB = [...caseStudies.slice().reverse(), ...caseStudies.slice().reverse()];

  return (
    <div className={`${styles.page} ${archivo.variable}`} data-cs-root>
      {/* The root layout paints the zjav.sk background; this page is black edge to edge. */}
      <style>{`html,body{background:#000}`}</style>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CaseStudiesMotion />
      <ScrollNudge />
      <ContentSeenTracker />

      <header className={styles.bar}>
        <a href="#top" className={styles.brand}>
          <Wordmark />
        </a>
        <span className={styles.count} aria-hidden="true">
          <span data-cs-current>01</span> / {total}
        </span>
        <div className={styles.barEnd}>
          <a href={instagramUrl} target="_blank" rel="noopener" className={styles.barLink}>
            @zjavka.jakub
            <Arrow />
          </a>
          <ContactCta className={styles.barCta}>Nezáväzný dopyt</ContactCta>
        </div>
      </header>

      <main id="top">
        <section className={styles.hero}>
          <p className={styles.sign}>
            <b>{total}</b>
            <span>Case studies &amp; projekty</span>
          </p>

          <h1 className={styles.title}>
            <span className={styles.line}>
              <span className={styles.lineIn}>Značky a weby</span>
            </span>
            <span className={styles.line}>
              <strong className={styles.lineIn} style={{ "--d": "0.09s" } as CSSProperties}>
                v case studies.
              </strong>
            </span>
          </h1>

          <div className={styles.heroFoot}>
            <p className={`${styles.lede} ${styles.rise}`} style={{ "--d": "0.34s" } as CSSProperties}>
              {caseStudies.length} projektov od zadania po ostrý web. Živé weby, case studies a brand manuály na
              jeden klik.
            </p>

            <div className={`${styles.heroCta} ${styles.rise}`} style={{ "--d": "0.4s" } as CSSProperties}>
              <ContactCta className={`${styles.pill} ${styles.pillPrimary} ${styles.pillHero}`}>
                <span className={styles.pillLabel}>
                  <b>Nezáväzný dopyt</b>
                </span>
                <span className={styles.arrow}>
                  <Arrow />
                </span>
              </ContactCta>
              <p className={styles.heroNote}>
                Náhľad zadarmo do 24 hodín
                <br />
                <b>One page web od {monthlyPricing.web}&nbsp;€ mesačne</b>
                <br />
                Viazanosť {monthlyPricing.commitmentMonths} mesiacov, potom je váš
              </p>
            </div>

            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener"
              className={`${styles.profile} ${styles.rise}`}
              style={{ "--d": "0.44s" } as CSSProperties}
              aria-label="Instagram profil @zjavka.jakub"
            >
              <span className={styles.avatar}>
                <Image src="/case-studies/profile.jpg" alt="Jakub Zjavka" width={336} height={336} priority />
              </span>
              <span className={styles.profileText}>
                <span className={styles.handle}>@zjavka.jakub</span>
                <span className={styles.byline}>
                  Case studies by <Wordmark small />
                </span>
              </span>
              <span className={styles.arrow}>
                <Arrow />
              </span>
            </a>
          </div>
        </section>

        <div className={styles.wall} data-cs-wall aria-hidden="true">
          {[rowA, rowB].map((row, r) => (
            <div key={r} className={styles.wallRow}>
              {row.map((cs, i) => (
                <span key={`${cs.slug}-${i}`} className={styles.tile}>
                  <Image
                    src={cs.cover}
                    alt=""
                    fill
                    quality={50}
                    sizes="(min-width: 1478px) 340px, (min-width: 826px) 23vw, 190px"
                    // The first tiles of each row are in the first mobile
                    // viewport (and are the LCP element): load them eagerly.
                    loading={i < 4 ? "eager" : "lazy"}
                    fetchPriority={r === 0 && i < 2 ? "high" : "auto"}
                  />
                </span>
              ))}
            </div>
          ))}
        </div>

        <section className={styles.works} aria-labelledby="works-title">
          <div className={styles.worksHead}>
            <h2 id="works-title" className={styles.label} data-reveal>
              / Index
            </h2>
            <ol className={styles.index}>
              {caseStudies.map((cs, i) => (
                <li key={cs.slug} data-reveal style={{ "--d": `${i * 0.05}s` } as CSSProperties}>
                  <a href={`#${cs.slug}`}>
                    <span className={styles.indexNo}>{pad(i + 1)}</span>
                    <span className={styles.indexName}>{cs.name}</span>
                    <span className={styles.indexTag}>{cs.tag}</span>
                  </a>
                </li>
              ))}
              <li className={styles.indexMore} data-reveal>
                <span className={styles.indexNo}>+</span>
                <span className={styles.indexName}>Množstvo ďalších projektov…</span>
              </li>
            </ol>
          </div>

          <ol className={styles.stack}>
            {caseStudies.map((cs, i) => (
              <li
                key={cs.slug}
                id={cs.slug}
                className={styles.panel}
                data-cs-panel
                style={{ "--i": i } as CSSProperties}
              >
                <article className={styles.card} data-reveal>
                  <a
                    href={cs.caseStudyUrl ?? cs.liveUrl}
                    target="_blank"
                    rel="noopener"
                    className={styles.cover}
                    aria-label={cs.caseStudyUrl ? `Čítať case study ${cs.name}` : `Otvoriť web ${cs.name}`}
                  >
                    <Image
                      src={cs.cover}
                      alt={`Úvodná obrazovka webu ${cs.name}`}
                      fill
                      priority={i === 0}
                      sizes="(min-width: 1024px) 960px, 100vw"
                    />
                    <span className={styles.coverTag}>
                      {cs.caseStudyUrl ? "Čítať case study" : "Otvoriť web"}
                      <span className={styles.arrow}>
                        <Arrow />
                      </span>
                    </span>
                  </a>

                  <div className={styles.body}>
                    <p className={styles.meta}>
                      <span className={styles.dot} style={{ background: cs.accent }} aria-hidden="true" />
                      {cs.tag}
                      <span className={styles.metaIndex}>
                        {pad(i + 1)} / {total}
                      </span>
                    </p>
                    <h3 className={styles.name}>{cs.name}</h3>
                    <p className={styles.headline}>{cs.headline}</p>
                    <p className={styles.desc}>{cs.description}</p>

                    <ul className={styles.scope} aria-label="Rozsah práce">
                      {cs.scope.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>

                    <div className={styles.actions}>
                      <a href={cs.liveUrl} target="_blank" rel="noopener" className={`${styles.pill} ${styles.pillPrimary}`}>
                        <span className={styles.pillLabel}>
                          <b>Živý web</b>
                          <span>{cs.domain}</span>
                        </span>
                        <span className={styles.arrow}>
                          <Arrow />
                        </span>
                      </a>
                      {cs.caseStudyUrl && (
                        <a href={cs.caseStudyUrl} target="_blank" rel="noopener" className={`${styles.pill} ${styles.pillGhost}`}>
                          <span className={styles.pillLabel}>Case study</span>
                          <span className={styles.arrow}>
                            <Arrow />
                          </span>
                        </a>
                      )}
                      {cs.manualUrl && (
                        <a href={cs.manualUrl} target="_blank" rel="noopener" className={styles.manual}>
                          Brand manuál
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ol>

          <p className={styles.more} data-reveal>
            <span className={styles.moreNo}>+</span>
            Množstvo ďalších projektov…
          </p>
        </section>

        <section className={styles.outro} data-cs-outro>
          <p className={styles.label} data-reveal>
            / {pad(caseStudies.length + 1)}
          </p>
          <h2 className={styles.outroTitle} data-reveal>
            Ďalšia môže
            <strong>byť vaša.</strong>
          </h2>
          <p className={styles.outroText} data-reveal>
            Napíšte, čo predávate. Do 24 hodín pošlem nezáväzný náhľad webu. Zadarmo.
            One page web máte od {monthlyPricing.web}&nbsp;€ mesačne aj s hostingom a starostlivosťou. Čím
            zložitejší web, tým vyššia cena. Viazanosť je{" "}
            {monthlyPricing.commitmentMonths}&nbsp;mesiacov, potom web patrí vám.
          </p>
          <div className={styles.outroActions} data-reveal>
            <ContactCta className={`${styles.pill} ${styles.pillPrimary}`}>
              <span className={styles.pillLabel}>
                <b>Poslať nezáväzný dopyt</b>
              </span>
              <span className={styles.arrow}>
                <Arrow />
              </span>
            </ContactCta>
            <a href={instagramUrl} target="_blank" rel="noopener" className={`${styles.pill} ${styles.pillGhost}`}>
              <span className={styles.pillLabel}>Instagram</span>
              <span className={styles.arrow}>
                <Arrow />
              </span>
            </a>
          </div>
        </section>

        <footer className={styles.foot}>
          <span className={styles.footBrand}>
            © 2027 <Wordmark small />
          </span>
          <a href={mapUrl} target="_blank" rel="noopener">
            Suchá Hora 143 · Mapa
          </a>
          <a href={instagramUrl} target="_blank" rel="noopener">
            Instagram · @zjavka.jakub
          </a>
        </footer>
      </main>
    </div>
  );
}
