// CMS manifest for StillSoul Production (Ügyfél Admin). Structure comes from
// lib/cms-schema.js; defaults = current live content. Sync from the admin repo:
//   npx tsx scripts/sync-manifest.mjs <this repo>/cms.manifest.js --print-payload
import { SECTIONS, defaultFor } from "./lib/cms-schema.js";
import { LIVE_SERVICES } from "./lib/cms-live-snapshot.js";
import { SERVICE_PAGES } from "./lib/service-pages-schema.js";

const PAGES = [
  { key: "home", label: "Főoldal", path: "/" },
  { key: "portfolio", label: "Portfólió", path: "/portfolio" },
  // Szolgáltatás-aloldalak — szöveg: lib/service-pages-schema.js (alapérték: az aloldal content.js-e).
  ...SERVICE_PAGES.map(({ key, label, path }) => ({ key, label, path })),
];

export default {
  site: {
    slug: "stillsoulproduction",
    name: "StillSoul Production",
    url: "https://stillsoulproduction.hu",
    previewUrl: "https://stillsoulproduction.hu",
  },
  // Portfólió = Ügyfél Admin galéria modul. A kategóriákat a főoldali szolgáltatás-csempékhez
  // lehet kötni (link key = a csempe slugja, ld. app/portfolio/categories.js CATEGORIES).
  gallery: {
    label: "Portfólió",
    maxWidth: 2000,
    aspect: "16/9", // a kártyák aránya (CategoryRow / PortfolioGrid aspect-video) → admin előnézet
    links: LIVE_SERVICES.map((s, i) => ({ key: s.slug, label: `${i + 1}. csempe — ${s.title_hu}` })),
  },
  // Értékelések = Ügyfél Admin értékelés-modul (Értékelések menü) → szekció a Szolgáltatások és az Árajánlat között.
  reviews: { label: "Értékelések" },
  // Csomagok = Ügyfél Admin csomag-modul (Csomagok menü) → „Kész csomagjaink” popup az Árajánlat űrlap fölött.
  packages: { label: "Csomagok" },
  // Vercel Web Analytics → admin Analitika oldal (a token az admin szerverén van).
  // Konverzió = eseménynevek (ld. track() hívások: ContactInfo.jsx, Contact.jsx).
  analytics: {
    vercel: {
      projectId: "prj_84xqmyv9XDjTbv3Tc8clZAZ5ZE7m",
      teamId: "team_3e4PonEWGDktxZ3jN5cVjuN8",
      conversions: ["Árajánlat-kérés", "Telefonhívás", "Email"],
      // SEO-oldal „Gombok” szekciója: élő előnézet + kattintásszám. A gombon data-cta="<event>" van.
      ctaButtons: [
        { event: "Árajánlat-kérés", label: "Árajánlat küldése", path: "/", kind: "form" },
        { event: "Telefonhívás", label: "Telefonszám", path: "/", kind: "phone" },
        { event: "Email", label: "E-mail cím", path: "/", kind: "email" },
        { event: "Esküvői oldal: ajánlatkérés", label: "Esküvői videó – ajánlatkérés", path: "/eskuvoi-videozas", kind: "quote" },
        { event: "Esküvői fotós oldal: ajánlatkérés", label: "Esküvői fotó – ajánlatkérés", path: "/eskuvoi-fotozas", kind: "quote" },
        { event: "Rendezvény oldal: ajánlatkérés", label: "Rendezvény – ajánlatkérés", path: "/rendezveny-fotozas-videozas", kind: "quote" },
        { event: "Reklámfilm oldal: ajánlatkérés", label: "Reklámfilm – ajánlatkérés", path: "/reklamfilm-keszites", kind: "quote" },
        { event: "Videoklip oldal: ajánlatkérés", label: "Videoklip – ajánlatkérés", path: "/videoklip-keszites", kind: "quote" },
        { event: "Portré oldal: ajánlatkérés", label: "Portré – ajánlatkérés", path: "/portre-fotozas", kind: "quote" },
      ],
    },
  },
  locales: [
    { code: "hu", label: "Magyar" },
    { code: "en", label: "English" },
  ],
  pages: PAGES.map((page) => ({
    ...page,
    sections: SECTIONS.filter((s) => s.page === page.key).map((section) => ({
      key: section.key,
      label: section.label,
      fields: section.fields.map((f) => ({
        key: f.key,
        label: f.label,
        type: f.type,
        ...(f.help && { help: f.help }),
        ...(f.lines && { lines: true }),
        ...(f.itemFields && { itemFields: f.itemFields }),
        default: defaultFor("hu", f, section),
        translations: { en: defaultFor("en", f, section) },
      })),
      images: (section.images ?? []).map((img) => ({
        key: img.key,
        label: img.label,
        ...(img.kind && { kind: img.kind }),
        ...(img.help && { help: img.help }),
        maxWidth: img.maxWidth,
        ...(img.maxHeight && { maxHeight: img.maxHeight }),
        ...(img.quality && { quality: img.quality }),
        ...(img.maxItems && { maxItems: img.maxItems }),
        aspect: img.aspect,
        ...(img.src && { default: { src: img.src, alt: img.alt } }),
      })),
    })),
  })),
};
