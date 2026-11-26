export const dict = {
  hu: {
    nav: {
      rolunk: "Rólunk",
      portfolio: "Portfolio",
      szolgaltatasok: "Szolgáltatások",
      arajanlat: "Árajánlat",
      kapcsolat: "Kapcsolat",
    },
    // Szolgáltatás-aloldalak rövid nevei: navbar lenyíló (app/components/serviceLinks.js)
    serviceMenu: {
      eskuvoiVideo: "Esküvői videózás",
      eskuvoiFoto: "Esküvői fotózás",
      portre: "Portré fotózás",
      rendezveny: "Rendezvény fotó & videó",
      videoklip: "Videoklip készítés",
      reklamfilm: "Reklámfilm készítés",
    },
    about: {
      title: "Rólunk",
      p1: "A StillSoul Production egy kreatív tartalmakat gyártó csapat. Legyen szó márka megkeresésről, reklámfilmről, social média tartalom gyártásáról, kreatív fotózásról vagy céges eseményről, fordulj felénk bizalommal. Az ország bármely pontjára vagy határon kívülre is elmegyünk. Nálunk a vevői igények az elsők, ezért az árazásunk is mindig személyre szabott.",
      p2: "",
      p3: "Minden munkánk alapja az alkotás szeretete, az őszinte kapcsolódás és a maradandó vizuális élmények létrehozása.",
    },
    clients: {
      title: "Akikkel dolgoztunk",
    },
    reviews: {
      title: "Rólunk mondták",
    },
    services: {
      label: "— Szolgáltatások —",
      weddingLink: "Esküvői videózás — csomagok és árak →",
      weddingPhotoLink: "Esküvői fotózás — csomagok és árak →",
      portraitLink: "Portré fotózás →",
      eventLink: "Rendezvényfotózás és -videózás →",
      musicVideoLink: "Videoklip készítés →",
      commercialLink: "Reklámfilm készítés →",
      items: [
        { title: "Digitális és analóg fotózás" },
        { title: "Videóklippek & reklámanyagok" },
        { title: "Kreatív tartalomgyártás & short videók" },
        { title: "Események és rendezvények" },
        {
          title: "Eseti megkeresések filmes munkákban",
          details:
            "(vágó, rendezőasszisztens, gyártásvezető, világosító, látványtervező, art director, berendező)",
        },
        { title: "Dokumentumfilm és fikciós játékfilmek" },
        { title: "Termékfotózás" },
      ],
    },
    packages: {
      button: "Kész csomagjaink",
      teaser: "Esküvő 200 000 Ft-tól",
      close: "Bezárás",
      label: "— Kész csomagjaink —",
      download: "PDF",
      note: "Fotó + videó együtt → a fotós csomag árából 25% kedvezmény.",
      custom: "Nem találod, amit keresel? Írj nekünk",
    },
    contact: {
      label: "— Árajánlat —",
      categoryLabel: "Kategória",
      categoryPlaceholder: "Válassz kategóriát…",
      categories: [
        "Magánszemély fotózás",
        "Kisállat fotózás",
        "Céges fotózás",
        "Esemény fotózás",
        "Esemény videózás",
        "Reklámfilm készítés",
        "Social média tartalomgyártás",
        "Márka megkeresés",
        "Analóg",
        "Egyéb",
      ],
      emailLabel: "Válasz e-mail",
      emailPlaceholder: "pelda@email.com",
      messageLabel: "Üzenet",
      messagePlaceholder:
        "Ide írd le kérlek, hogy mivel keresnél meg minket",
      submit: "Küldés",
      sending: "Küldés…",
      success: "Köszönjük! Megkaptuk az üzeneted, hamarosan válaszolunk.",
      error: "Hiba történt a küldés során. Kérlek próbáld újra.",
      // jogi szöveg, szándékosan nem CMS-szerkeszthető
      privacyBefore: "Az elküldéssel tudomásul veszed az ",
      privacyLink: "adatkezelési tájékoztatót",
      privacyAfter: ".",
    },
    contactInfo: {
      label: "— Kapcsolat —",
    },
    legal: {
      privacy: "Adatkezelési tájékoztató",
      imprint: "Impresszum",
      madeBy: "Készítette:",
    },
    portfolio: {
      label: "— Portfólió —",
      galleryTitle: "PORTFÓLIÓ",
      // Fotó-sorok címei (a videó-sorok címe a services.items-ből jön)
      rowTitles: {
        portre: "Portréfotózás",
        esemenyfoto: "Eseményfotózás",
        kisallat: "Kisállatfotózás",
        analog: "Analóg fotózás",
      },
      searchPlaceholder: "Keresés a referenciák között…",
      allCategories: "Összes",
      clear: "Szűrők törlése",
      noResults: "Nincs a szűrésnek megfelelő referencia.",
      // {n} = találatok száma
      resultsCount: "{n} referencia",
      // referencia-címek (a data.js titleKey-jei ide mutatnak)
      items: {
        "artisans-cine": { title: "7Artisans Cine - short" },
        "om-tg7": { title: "OM System TG-7 - short" },
        "joby": { title: "JOBY táska - short" },
        "om-adventure": { title: "OM-5 Mark II Adventure Pack - short" },
        "trauner-shortmood": {
          title: "Alexander Trauner Art/Film Festival - short",
        },
        "trauner-aftermovie": {
          title: "Alexander Trauner Art/Film Festival — Aftermovie",
        },
        "trauner-interju": {
          title: "Alexander Trauner Art/Film Festival — Interjú",
        },
        "fanni-gabor": { title: "Fanni & Gábor esküvője" },
        "bences-bal": { title: "X. Bencés Bál, 2023" },
        "egy-napra": { title: "Egy napra a boldogságtól, 2024" },
        parduc: { title: "Párduc, 2025" },
        szirenek: { title: "Szirének, 2025" },
        maradekorszag: { title: "Maradékország, 2026" },
      },
    },
  },

  en: {
    nav: {
      rolunk: "About",
      portfolio: "Portfolio",
      szolgaltatasok: "Services",
      arajanlat: "Get a Quote",
      kapcsolat: "Contact",
    },
    serviceMenu: {
      eskuvoiVideo: "Wedding videography",
      eskuvoiFoto: "Wedding photography",
      portre: "Portrait photography",
      rendezveny: "Event photo & video",
      videoklip: "Music videos",
      reklamfilm: "Commercials",
    },
    about: {
      title: "About us",
      p1: "StillSoul Production is a creative content studio. Whether it's a brand collaboration, a commercial, social media content, creative photography or a corporate event — reach out to us. Your needs come first, so our pricing is always tailored to you.",
      p2: "",
      p3: "All our work is rooted in the love of creating, honest connection, and crafting lasting visual experiences.",
    },
    clients: {
      title: "Clients we've worked with",
    },
    reviews: {
      title: "What our clients say",
    },
    services: {
      label: "— Services —",
      weddingLink: "Wedding videography — packages & prices →",
      weddingPhotoLink: "Wedding photography — packages & prices →",
      portraitLink: "Portrait photography →",
      eventLink: "Event photography & videography →",
      musicVideoLink: "Music video production →",
      commercialLink: "Commercial production →",
      items: [
        { title: "Digital & analog photography" },
        { title: "Video clips & promotional materials" },
        { title: "Creative content production & short videos" },
        { title: "Events & functions" },
        {
          title: "Film crew support",
          details:
            "(editor, assistant director, line producer, gaffer, set designer, art director, set dresser)",
        },
        { title: "Documentary & fiction filmmaking" },
        { title: "Product photography" },
      ],
    },
    packages: {
      button: "Our packages",
      teaser: "Weddings from 200 000 HUF",
      close: "Close",
      label: "— Our Packages —",
      download: "PDF",
      note: "Photo + video together → 25% off the photography package.",
      custom: "Can't find what you need? Write to us",
    },
    contact: {
      label: "— Get a Quote —",
      categoryLabel: "Category",
      categoryPlaceholder: "Choose a category…",
      categories: [
        "Personal photography",
        "Pet photography",
        "Corporate photography",
        "Event photography",
        "Event videography",
        "Commercial production",
        "Social media content",
        "Brand collaboration",
        "Analog",
        "Other",
      ],
      emailLabel: "Reply e-mail",
      emailPlaceholder: "example@email.com",
      messageLabel: "Message",
      messagePlaceholder:
        "Tell us what you'd like to work on and what budget you have in mind…",
      submit: "Send",
      sending: "Sending…",
      success: "Thank you! We've received your message and will get back to you soon.",
      error: "Something went wrong. Please try again.",
      privacyBefore: "By sending, you acknowledge our ",
      privacyLink: "Privacy Policy",
      privacyAfter: ".",
    },
    contactInfo: {
      label: "— Contact —",
    },
    legal: {
      privacy: "Privacy Policy",
      imprint: "Legal notice",
      madeBy: "Made by",
    },
    portfolio: {
      label: "— Portfolio —",
      galleryTitle: "PORTFOLIO",
      // Photo row titles (video rows get titles from services.items)
      rowTitles: {
        portre: "Portrait photography",
        esemenyfoto: "Event photography",
        kisallat: "Pet photography",
        analog: "Analog photography",
      },
      searchPlaceholder: "Search the references…",
      allCategories: "All",
      clear: "Clear filters",
      noResults: "No references match your filters.",
      // {n} = number of results
      resultsCount: "{n} references",
      // reference titles (data.js titleKeys point here)
      items: {
        "artisans-cine": { title: "7Artisans Cine - short" },
        "om-tg7": { title: "OM System TG-7 - short" },
        "joby": { title: "JOBY bag - short" },
        "om-adventure": { title: "OM-5 Mark II Adventure Pack - short" },
        "trauner-shortmood": {
          title: "Alexander Trauner Art/Film Festival — Short mood",
        },
        "trauner-aftermovie": {
          title: "Alexander Trauner Art/Film Festival — Aftermovie",
        },
        "trauner-interju": {
          title: "Alexander Trauner Art/Film Festival — Interview",
        },
        "fanni-gabor": { title: "Fanni & Gábor's wedding" },
        "bences-bal": { title: "10th Benedictine Ball, 2023" },
        "egy-napra": { title: "A Day Away from Happiness, 2024" },
        parduc: { title: "Panther, 2025" },
        szirenek: { title: "Sirens, 2025" },
        maradekorszag: { title: "Remnant Country, 2026" },
      },
    },
  },
};
