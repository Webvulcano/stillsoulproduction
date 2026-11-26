// Szolgáltatás-aloldalak menülinkjei (navbar lenyíló). Szöveg: dict.js serviceMenu.*
// Csak akkor jelennek meg, ha az aloldalak nyilvánosak (lib/features.js SERVICE_PAGES_PUBLIC).
export const SERVICE_LINKS = [
  { key: "eskuvoiVideo", href: "/eskuvoi-videozas" },
  { key: "eskuvoiFoto", href: "/eskuvoi-fotozas" },
  { key: "portre", href: "/portre-fotozas" },
  { key: "rendezveny", href: "/rendezveny-fotozas-videozas" },
  { key: "videoklip", href: "/videoklip-keszites" },
  { key: "reklamfilm", href: "/reklamfilm-keszites" },
];

// Portfólió-sorok → kapcsolódó aloldalak (kategória-slug → SERVICE_LINKS kulcsok).
// A /portfolio oldalon a sor címe mellett jelennek meg. Új sorhoz: ide egy új bejegyzés.
export const CATEGORY_SERVICE_LINKS = {
  portre: ["portre"],
  esemenyfoto: ["rendezveny"],
  esemenyek: ["eskuvoiVideo", "rendezveny"],
  kreativ: ["reklamfilm"],
  "videoklippek-reklamanyagok": ["videoklip", "reklamfilm"],
  // nincs hozzá aloldal: kisallat, analog, termekfotozas, film
};
