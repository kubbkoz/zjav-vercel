// Case studies and projects listed on /case-studies. Each case study lives on
// the project's own domain (single source of truth) — this list only links
// out to it. A project without a written case study has just a live site.
// The page is standalone: it does not use the zjav.sk navigation or design.
// To add a case study: append an entry and drop a 16:10 cover into
// public/case-studies/.

export type CaseStudy = {
  slug: string;
  name: string;
  domain: string;
  liveUrl: string;
  /** Omitted for projects shown without a written case study. */
  caseStudyUrl?: string;
  manualUrl?: string;
  tag: string;
  year: string;
  headline: string;
  description: string;
  scope: string[];
  cover: string;
  /** Brand accent of the project, shown as a small marker on its card. */
  accent: string;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "buildtech",
    name: "BUILDTECH",
    domain: "buildtech.zjav.sk",
    liveUrl: "https://buildtech.zjav.sk/",
    caseStudyUrl: "https://buildtech.zjav.sk/case-study/",
    manualUrl: "https://buildtech.zjav.sk/case-study/manual",
    tag: "Generálny dodávateľ stavieb",
    year: "2026",
    headline: "Zo šablóny značka s postojom.",
    description:
      "Weby stavebných firiem sa podobajú: čierna, červená, prilba a slogan o kvalite. BUILDTECH namiesto toho sľubuje čísla — pevnú cenu v zmluve, termín s penále a online denník stavby. Stratégia, identita, dvojjazyčné texty a motion web postavený na jedinom motíve: Red Cut.",
    scope: ["Brand analýza", "Logo a identita", "Brand manuál", "UX copy SK/EN", "Motion web"],
    cover: "/case-studies/buildtech.jpg",
    accent: "#E3121B",
  },
  {
    slug: "avora",
    name: "Avora Tatry",
    domain: "avora.zjav.sk",
    liveUrl: "https://avora.zjav.sk/",
    caseStudyUrl: "https://avora.zjav.sk/case-study/",
    manualUrl: "https://avora.zjav.sk/case-study/manual/",
    tag: "Horské túry s vodcom",
    year: "2026",
    headline: "Cena, pravidlá a vodca skôr než prvý krok.",
    description:
      "Turistu pred tatranským štítom nestraší výška, ale neistota: zvládnem to, smiem tam ísť, koľko to stojí? Značka a web Avora odpovedajú na všetky tri otázky ešte pred tlačidlom Rezervovať — cena za skupinu, pravidlá TANAP a čo je a nie je v cene.",
    scope: ["Výskum a insighty", "Symbol a identita", "Brand manuál", "Cenník 2027", "Web"],
    cover: "/case-studies/avora.jpg",
    accent: "#F1FC86",
  },
  {
    slug: "finro",
    name: "FINRO",
    domain: "finro.sk",
    liveUrl: "https://finro.sk/",
    caseStudyUrl: "https://finro.sk/case-study/",
    manualUrl: "https://finro.sk/case-study/manual/",
    tag: "Aplikácia na financie domácnosti",
    year: "2026",
    headline: "Z bločkov, výpisov a dohadovania jedno číslo.",
    description:
      "Peniaze domácnosti ležia na troch miestach: bloček v peňaženke, výpis v banke, zvyšok v hlave. FINRO ich dá do jedného prehľadu pre celú rodinu. Case study ukazuje landing aj appku: F z troch tyčí, štyri farby v pomere 60 · 28 · 10 · 2, výdavky bez červenej a AI agenta Kompass ako jediný fialový prvok.",
    scope: ["Insighty", "Symbol a identita", "Brand manuál", "Landing", "Appka SK/EN"],
    cover: "/case-studies/finro.jpg",
    accent: "#10B981",
  },
  {
    slug: "sustco",
    name: "SUSTCO",
    domain: "sustco.zjav.sk",
    liveUrl: "https://sustco.zjav.sk/",
    caseStudyUrl: "https://sustco.zjav.sk/case-study/",
    manualUrl: "https://sustco.zjav.sk/case-study/manual/",
    tag: "Udržateľná výstavba",
    year: "2026",
    headline: "Ekológia v číslach, nie v prívlastkoch.",
    description:
      "Stavebníctvo trpí greenwashingom: slová „eko“ a „zelený“ bez dôkazu nič nepredajú. SUSTCO preto stojí na mriežke zo stavebného výkresu, každé tvrdenie má jednotku a každá stavba vlastný uhlíkový pas. Trojjazyčný web s 12 projektmi v 3 krajinách, interaktívnymi 3D pôdorysmi a pohybom, ktorý stavia ako stavbyvedúci — bez jediného frameworku.",
    scope: ["Brand analýza", "Symbol a identita", "Brand manuál", "Web SK/EN/PL", "3D pôdorysy"],
    cover: "/case-studies/sustco.jpg",
    accent: "#22993A",
  },
  {
    slug: "lyv",
    name: "LYV",
    domain: "lyv.zjav.sk",
    liveUrl: "https://lyv.zjav.sk/",
    caseStudyUrl: "https://lyv.zjav.sk/case-study/",
    manualUrl: "https://lyv.zjav.sk/case-study/manual/",
    tag: "Koncept značky elektrických áut",
    year: "2026",
    headline: "Toto auto neexistuje. Jeho web áno.",
    description:
      "Elektrické auto je tiché, jeho weby väčšinou nie: veľa čísel, veľa farieb a všetko rovnako nahlas. LYV (čítaj „live“) je koncept značky a promo web pre jej prvý model LYV 7 — jedna akcentová farba, ostré rohy a vety, ktoré povedia číslo a skončia. Od mena cez brand manuál po konfigurátor s pätnástimi rendermi auta, v troch jazykoch a bez buildu.",
    scope: ["Meno značky", "Symbol a identita", "Brand manuál", "Promo web EN/SK/PL", "Konfigurátor"],
    cover: "/case-studies/lyv.jpg",
    accent: "#B9EF16",
  },
  {
    slug: "wellspace",
    name: "Well Space",
    domain: "wellspace.zjav.sk",
    liveUrl: "https://wellspace.zjav.sk/",
    caseStudyUrl: "https://wellspace.zjav.sk/case-study",
    manualUrl: "https://wellspace.zjav.sk/brand",
    tag: "Koncept realitného štúdia",
    year: "2026",
    headline: "Predávať domov, nie metre štvorcové.",
    description:
      "Realitný web, ktorý pôsobí draho, ale nehovorí nič konkrétne: claim bez obsahu, čísla bez opory, šedé texty a jeden jazyk. Well Space je koncept značky pre Bratislavu, Krakov a Tatry — hranaté srdce z dvoch striech ako symbol, jedna modrá pre akciu a jedna cesta ku kontaktu. Deväť projektov, tri jazyky a web bez buildu.",
    scope: ["Symbol a identita", "Brand manuál", "Web EN/SK/PL", "9 projektov", "Kontaktný formulár"],
    cover: "/case-studies/wellspace.jpg",
    accent: "#2A36FF",
  },
  {
    slug: "tatraview",
    name: "TatraView",
    domain: "tatraview.zjav.sk",
    liveUrl: "https://tatraview.zjav.sk/sk",
    caseStudyUrl: "https://tatraview.zjav.sk/case-study",
    manualUrl: "https://tatraview.zjav.sk/case-study/manual",
    tag: "Sprievodca Vysokými Tatrami",
    year: "2026",
    headline: "Ku každému výhľadu overené číslo.",
    description:
      "Ľudia nehľadajú krajšie fotky Tatier, hľadajú, čo je dnes otvorené. TatraView preto ku každému miestu pridáva výšku, čas túry tam a späť a stav sezónnej uzávery, ktorý sa počíta z dnešného dátumu. Symbol hrebeňa jedným ťahom, krém, atrament a jediný akcent vo farbe plesa. 26 miest, 11 skrytých klenotov a 90 statických stránok v troch jazykoch.",
    scope: ["Desk research", "Symbol a identita", "Brand manuál", "Design systém", "Web SK/EN/PL"],
    cover: "/case-studies/tatraview.jpg",
    accent: "#9CC3D5",
  },
  {
    slug: "austria-tara-transport",
    name: "Austria Tara Transport",
    domain: "austriataratransport.com",
    liveUrl: "https://austriataratransport.com/de",
    tag: "Chauffeur služba vo Viedni",
    year: "2026",
    headline: "Cena skôr než rezervácia.",
    description:
      "Redizajn staršieho webu viedenskej chauffeur služby. Kalkulačka s fixnou cenou podľa trasy a vozidla je hneď na úvodnej obrazovke. Web v nemčine a angličtine predstavuje flotilu Mercedes-Benz, letiskové transfery a denné výlety. SEO: jazykové verzie, štruktúrované dáta firmy a texty podľa toho, čo ľudia vo Viedni hľadajú.",
    scope: ["Redizajn webu", "SEO optimalizácia", "Cenová kalkulačka", "Web DE/EN"],
    cover: "/case-studies/austriatara.jpg",
    accent: "#D4A24C",
  },
  {
    slug: "mtsport",
    name: "MTSPORT",
    domain: "mtsport.sk",
    liveUrl: "https://mtsport.sk/",
    tag: "E-shop s bicyklami a e-bikami",
    year: "2026",
    headline: "E-shop postavený od základov.",
    description:
      "Kompletný vývoj e-commerce obchodu na mieru. Headless frontend v Nuxte nad Shopware backendom, migrácia produktov, zákazníkov a objednávok z WooCommerce a vlastné pluginy pre to, čo štandard nepokrýva. K tomu SEO: štruktúra kategórií, rýchlosť a presmerovania zo starého obchodu. Bicykle, e-biky a doplnky online, servis v predajni v Lokci.",
    scope: ["E-shop na mieru", "Headless Nuxt", "Shopware", "Migrácia z WooCommerce", "Custom pluginy", "SEO"],
    cover: "/case-studies/mtsport.jpg",
    accent: "#E0121B",
  },
];
