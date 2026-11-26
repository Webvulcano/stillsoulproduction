"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "../i18n/LanguageProvider";
import { SERVICE_PAGES_PUBLIC } from "@/lib/features";
import { SERVICE_LINKS } from "./serviceLinks";

// section = főoldali horgony (scroll-spy), route = külön oldal (pl. portfólió)
const navItems = [
  { key: "rolunk", section: "rolunk" },
  { key: "portfolio", route: "/portfolio" },
  // children: lenyíló a szolgáltatás-aloldalakkal (csak ha nyilvánosak)
  { key: "szolgaltatasok", section: "szolgaltatasok", children: SERVICE_PAGES_PUBLIC },
  { key: "arajanlat", section: "arajanlat" },
  { key: "kapcsolat", section: "kapcsolat" },
];

const DONE_EVENT = "ssp:introdone";

export default function Navbar() {
  const { t, locale, setLocale } = useLanguage();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [active, setActive] = useState("");
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [subOpen, setSubOpen] = useState(false); // mobil: szolgáltatás-almenü nyitva

  // egy menüpont célja: route ha külön oldal, különben főoldali horgony.
  // Nem a főoldalon a horgony "/#szekcio" — előbb a főoldalra navigál.
  const hrefFor = (item) =>
    item.route ? item.route : isHome ? `#${item.section}` : `/#${item.section}`;
  const onServicePage = SERVICE_LINKS.some((l) => pathname === l.href);
  const isActive = (item) =>
    item.route
      ? pathname.startsWith(item.route)
      : (item.children && onServicePage) || active === `#${item.section}`;

  // intro-handoff: a logó csak akkor jelenik meg, ha az intro lefutott.
  // Nem a főoldalon nincs intro → azonnal látszik.
  useEffect(() => {
    if (!isHome) {
      setReady(true);
      return;
    }
    const onDone = () => setReady(true);
    window.addEventListener(DONE_EVENT, onDone);
    return () => window.removeEventListener(DONE_EVENT, onDone);
  }, [isHome]);

  useEffect(() => {
    // Nem a főoldalon nincs hero: fix fekete sáv, a menü mindig látszik.
    if (!isHome) {
      setScrolled(true);
      setAtTop(false);
      return;
    }
    const onScroll = () => {
      const y = window.scrollY;
      // hero = h-screen (100vh); fekete amint elhagyjuk a herot
      setScrolled(y > window.innerHeight - 80);
      // tetőn csak a logó; menü egy kis görgetésre jön elő
      setAtTop(y < 80);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  useEffect(() => {
    // scroll-spy: melyik szekció van épp nézetben (csak a horgonyos itemekre)
    if (!isHome) return;
    const ids = navItems.filter((i) => i.section).map((i) => i.section);
    const els = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive("#" + visible[0].target.id);
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  // body scroll-lock + Esc a nyitott mobil menühöz
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const linkClass = (item) =>
    `group relative text-white text-sm uppercase tracking-wider transition-opacity duration-200 ${
      isActive(item) ? "opacity-100" : "opacity-80 hover:opacity-100"
    }`;

  const underlineClass = (item) =>
    `pointer-events-none absolute -bottom-1.5 left-0 h-px w-full bg-white origin-left transition-transform duration-300 ease-out ${
      isActive(item) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
    }`;

  const flagClass = (lang) =>
    `leading-none transition-all duration-200 hover:scale-110 cursor-pointer ${
      locale === lang ? "opacity-100 scale-110" : "opacity-50 hover:opacity-100"
    }`;

  // mobil overlay stagger: nyitáskor egyenként, záráskor azonnal
  const staggerStyle = (i) => ({
    transitionDelay: menuOpen ? `${100 + i * 60}ms` : "0ms",
  });
  const itemClass = `transition-all duration-300 ease-out ${
    menuOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
  }`;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-6 transition-colors duration-300 ${
          scrolled ? "bg-black" : "bg-transparent"
        }`}
      >
        <Link
          href="/"
          onClick={(e) => {
            // főoldalon nincs navigáció → kézzel görgetünk a tetejére
            if (isHome) {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          aria-label="Vissza a főoldal tetejére"
          className={`flex items-center gap-3 transition-opacity duration-500 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        >
          <Image
            src="/logo.png"
            alt="StillSoul Production logó"
            width={40}
            height={40}
            className="h-10 w-10 object-contain"
            priority
          />
          <span className="text-white text-base sm:text-lg font-semibold uppercase tracking-widest">
            Stillsoul Production
          </span>
        </Link>

        {/* Desktop menü */}
        <nav
          className={`hidden min-[1136px]:flex items-center gap-8 transition-all duration-300 ${
            atTop
              ? "opacity-0 -translate-y-2 pointer-events-none"
              : "opacity-100 translate-y-0"
          }`}
        >
          {navItems.map((item) =>
            item.children ? (
              // Lenyíló: hoverre és billentyűzet-fókuszra (focus-within) nyílik
              <div key={item.key} className="group/dd relative">
                <Link href={hrefFor(item)} className={`${linkClass(item)} inline-flex items-center gap-1.5`}>
                  <span data-cms={`home.nav.${item.key}`}>{t.nav[item.key]}</span>
                  <svg
                    aria-hidden
                    viewBox="0 0 10 6"
                    className="h-1.5 w-2.5 transition-transform duration-200 group-hover/dd:rotate-180 group-focus-within/dd:rotate-180"
                  >
                    <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" />
                  </svg>
                  <span className={underlineClass(item)} />
                </Link>
                <div className="invisible absolute left-1/2 top-full -translate-x-1/2 pt-5 opacity-0 transition-all duration-200 group-hover/dd:visible group-hover/dd:opacity-100 group-focus-within/dd:visible group-focus-within/dd:opacity-100">
                  <ul className="min-w-60 border border-white/10 bg-black">
                    {SERVICE_LINKS.map((l) => (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          aria-current={pathname === l.href ? "page" : undefined}
                          className={`block whitespace-nowrap px-6 py-2.5 text-xs uppercase tracking-wider transition-colors hover:bg-white/10 hover:text-white ${
                            pathname === l.href ? "text-white" : "text-white/70"
                          }`}
                        >
                          {t.serviceMenu[l.key]}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <Link
                key={item.key}
                href={hrefFor(item)}
                className={linkClass(item)}
              >
                <span data-cms={`home.nav.${item.key}`}>{t.nav[item.key]}</span>
                <span className={underlineClass(item)} />
              </Link>
            )
          )}

          <span className="mx-1 h-4 w-px bg-white/30" aria-hidden />

          <button
            type="button"
            onClick={() => setLocale("hu")}
            className={`text-base ${flagClass("hu")}`}
            aria-label="Magyar"
            aria-pressed={locale === "hu"}
          >
            🇭🇺
          </button>
          <button
            type="button"
            onClick={() => setLocale("en")}
            className={`text-base ${flagClass("en")}`}
            aria-label="English"
            aria-pressed={locale === "en"}
          >
            🇬🇧
          </button>
        </nav>
      </header>

      {/* Mobil morpholó toggle (hamburger ↔ X, helyben) */}
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        className={`min-[1136px]:hidden fixed top-8 right-8 z-[70] flex h-6 w-7 flex-col items-center justify-center gap-[5px] transition-opacity duration-500 ${
          ready ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        aria-label={menuOpen ? "Menü bezárása" : "Menü megnyitása"}
        aria-expanded={menuOpen}
      >
        <span
          className={`block h-0.5 w-7 bg-white transition-all duration-300 ease-in-out ${
            menuOpen ? "translate-y-[7px] rotate-45" : ""
          }`}
        />
        <span
          className={`block h-0.5 w-7 bg-white transition-all duration-300 ease-in-out ${
            menuOpen ? "opacity-0" : "opacity-100"
          }`}
        />
        <span
          className={`block h-0.5 w-7 bg-white transition-all duration-300 ease-in-out ${
            menuOpen ? "-translate-y-[7px] -rotate-45" : ""
          }`}
        />
      </button>

      {/* Mobil overlay menü */}
      <div
        className={`min-[1136px]:hidden fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center transition-all duration-500 ease-in-out ${
          menuOpen
            ? "opacity-100 scale-100 pointer-events-auto"
            : "opacity-0 scale-95 pointer-events-none"
        }`}
      >
        <nav className="flex flex-col items-center gap-7">
          {navItems.map((item, i) => {
            const link = (
              <Link
                key={item.key}
                href={hrefFor(item)}
                onClick={() => setMenuOpen(false)}
                style={item.children ? undefined : staggerStyle(i)}
                className={`${item.children ? "" : itemClass} text-lg uppercase tracking-widest ${
                  isActive(item) ? "text-white" : "text-white/70"
                }`}
              >
                <span data-cms={`home.nav.${item.key}`}>{t.nav[item.key]}</span>
              </Link>
            );
            if (!item.children) return link;
            // Szolgáltatások: felirat → főoldali szekció, nyíl → almenü ki/be
            return (
              <div key={item.key} style={staggerStyle(i)} className={`${itemClass} flex flex-col items-center`}>
                <div className="flex items-center gap-3">
                  {link}
                  <button
                    type="button"
                    onClick={() => setSubOpen((v) => !v)}
                    className="p-1 text-white/70 transition-colors hover:text-white"
                    aria-label={subOpen ? "Szolgáltatások almenü bezárása" : "Szolgáltatások almenü megnyitása"}
                    aria-expanded={subOpen}
                  >
                    <svg aria-hidden viewBox="0 0 10 6" className={`h-2 w-3 transition-transform duration-200 ${subOpen ? "rotate-180" : ""}`}>
                      <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" />
                    </svg>
                  </button>
                </div>
                <div className={`grid transition-all duration-300 ease-out ${subOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <ul className="flex flex-col items-center gap-3 overflow-hidden pt-4">
                    {SERVICE_LINKS.map((l) => (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          tabIndex={subOpen ? undefined : -1}
                          onClick={() => setMenuOpen(false)}
                          className={`text-sm uppercase tracking-widest underline-offset-4 transition-colors hover:text-white hover:underline ${
                            pathname === l.href ? "text-white" : "text-white/50"
                          }`}
                        >
                          {t.serviceMenu[l.key]}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}

          <div
            style={staggerStyle(navItems.length)}
            className={`${itemClass} mt-6 flex items-center gap-6 text-xl`}
          >
            <button
              type="button"
              onClick={() => setLocale("hu")}
              className={flagClass("hu")}
              aria-label="Magyar"
              aria-pressed={locale === "hu"}
            >
              🇭🇺
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={flagClass("en")}
              aria-label="English"
              aria-pressed={locale === "en"}
            >
              🇬🇧
            </button>
          </div>
        </nav>
      </div>
    </>
  );
}
