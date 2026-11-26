"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FaPlay } from "react-icons/fa";
import { useLanguage } from "../i18n/LanguageProvider";
import { thumbUrl, itemTitle } from "./data";
import CoverImage from "./CoverImage";

// Egy kategória-szekció: cím + vízszintesen léptető kártya-sor.
// - léptet pontosan 1 kártyányit (sima ~0.4s glide), majd 1s szünet, ismét
// - a képek jobbra vándorolnak (scrollLeft csökken); balról jönnek be az újak
// - VÉGTELENÍTETT: a kártyák többszörözve (REPS) → seamless loop, egy referencia többször látszik
// - hover / fókusz / húzás alatt megáll, utána folytatódik
// - swipe / drag-to-scroll pointer-eseményekkel; a húzás nem süti el a klikket
const REPS = 4; // hányszor ismételjük a listát a seamless loophoz
const GLIDE_MS = 800; // egy lépés hossza
const PAUSE_MS = 1500; // szünet két lépés között
const GAP_PX = 16; // gap-4
const DRAG_THRESHOLD = 6; // px — efölött húzásnak számít, klikk elnyomva

const easeInOut = (t) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export default function CategoryRow({ title, items, onSelect, reverse = false, id, titleAs: Title = "h2", links = [] }) {
  const { locale } = useLanguage();
  const scrollerRef = useRef(null);
  const [linksOpen, setLinksOpen] = useState(false); // mobil: cím alatti aloldal-linkek nyitva
  const pausedRef = useRef(false);
  const dragRef = useRef({ active: false, moved: false, startX: 0, startLeft: 0 });
  const stepRef = useRef(320); // egy kártya + gap (mérve)
  const wrapRef = useRef(0); // egy teljes kör szélessége = items.length * step
  const touchTimerRef = useRef(0); // érintés utáni resume késleltetés
  const touchingRef = useRef(false); // ujj a képernyőn (natív görgetés aktív)

  // Léptető vezérlő: glide egy kártyát → 1s várakozás → ismét, végtelenítve.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    let cancelled = false;
    let raf = 0;
    let timer = 0;

    const measure = () => {
      const first = el.querySelector("[data-card]");
      const cardW = first ? first.getBoundingClientRect().width : 320;
      stepRef.current = cardW + GAP_PX;
      wrapRef.current = items.length * stepRef.current;
    };

    // scrollLeft a [wrap, 2*wrap] sávban marad; ott a tartalom azonos → seamless.
    const normalize = () => {
      const wrap = wrapRef.current;
      if (wrap <= 0) return;
      while (el.scrollLeft < wrap) el.scrollLeft += wrap;
      while (el.scrollLeft >= 2 * wrap) el.scrollLeft -= wrap;
    };

    const glide = (dist) =>
      new Promise((res) => {
        const start = el.scrollLeft;
        let t0 = null;
        let last = null;
        const frame = (ts) => {
          // érintésnél a natív görgetés viszi → szakítsuk meg a lépést
          if (cancelled || dragRef.current.active || touchingRef.current)
            return res();
          if (t0 == null) {
            t0 = ts;
            last = ts;
          }
          // Érintés/hover alatt fagyasszuk be a lépést: az eltelt időt ne számítsuk.
          if (pausedRef.current) {
            t0 += ts - last;
            last = ts;
            raf = requestAnimationFrame(frame);
            return;
          }
          last = ts;
          const p = Math.min(1, (ts - t0) / GLIDE_MS);
          el.scrollLeft = start + dist * easeInOut(p);
          if (p < 1) raf = requestAnimationFrame(frame);
          else res();
        };
        raf = requestAnimationFrame(frame);
      });

    const sleep = (ms) =>
      new Promise((res) => {
        timer = setTimeout(res, ms);
      });

    const waitWhileBlocked = async () => {
      while (!cancelled && (pausedRef.current || dragRef.current.active)) {
        await sleep(120);
      }
    };

    const run = async () => {
      // várjunk a layoutra / képek méretére
      await sleep(60);
      measure();
      el.scrollLeft = wrapRef.current; // induló pozíció a sáv alján

      while (!cancelled) {
        await waitWhileBlocked();
        if (cancelled) break;
        // reverse=false → scrollLeft csökken (képek jobbra); reverse=true → ellentétes
        await glide(reverse ? stepRef.current : -stepRef.current);
        if (cancelled) break;
        normalize();
        await sleep(PAUSE_MS);
      }
    };

    run();

    const onResize = () => {
      measure();
      normalize();
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      clearTimeout(touchTimerRef.current);
      window.removeEventListener("resize", onResize);
    };
  }, [items, reverse]);

  const pause = () => {
    pausedRef.current = true;
  };
  const resume = () => {
    pausedRef.current = false;
  };

  const normalizeBand = () => {
    const el = scrollerRef.current;
    const wrap = wrapRef.current;
    if (!el || wrap <= 0) return;
    while (el.scrollLeft < wrap) el.scrollLeft += wrap;
    while (el.scrollLeft >= 2 * wrap) el.scrollLeft -= wrap;
  };

  // Egér-drag (csak egérre; érintésnél a natív görgetés viszi — lásd touch-action: pan-x).
  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = scrollerRef.current;
    if (!el) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startLeft: el.scrollLeft,
    };
    pause();
  };
  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (!d.active) return;
    const el = scrollerRef.current;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > DRAG_THRESHOLD) d.moved = true;
    el.scrollLeft = d.startLeft - dx;
  };
  const endDrag = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    normalizeBand(); // húzás után vissza a seamless sávba
    resume();
  };

  // Érintés: natív vízszintes görgetés (pan-x). Az auto-step szünetel érintés
  // alatt, és a momentum lecsengése után (kis késleltetés) folytatódik.
  const onTouchStart = () => {
    if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
    touchingRef.current = true; // azonnal állítsa le az animációt
    pause();
  };
  const onTouchEnd = () => {
    touchingRef.current = false;
    if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
    // momentum lecsengése után folytatjuk, friss pozícióból
    touchTimerRef.current = setTimeout(() => {
      normalizeBand();
      resume();
    }, 900);
  };

  // Kártya-klikk: ha épp húztunk, ne nyíljon modal. A sor listáját + indexet
  // is átadjuk (fotó-lightbox soron belüli lapozásához).
  const handleClick = (item) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    onSelect(item, items, items.indexOf(item));
  };

  // Végtelenített lista: az itemeket REPS-szer ismételjük.
  const loop = [];
  for (let r = 0; r < REPS; r++) {
    for (const it of items) loop.push({ it, rep: r });
  }

  return (
    <section id={id} className="mb-14 scroll-mt-28">
      {/* titleAs: aloldalon h3 (a szekció h2 alatt); cím nélkül nincs fejléc */}
      {/* links: kapcsolódó aloldalak (csak a /portfolio oldalon adjuk át).
          Desktop: a cím mellett jobbra. Mobil: a cím lenyíló, koppintásra nyílnak a linkek. */}
      {title && (
        <div className="mb-4 px-8">
          <div className="flex items-baseline justify-between gap-6">
            <Title
              onClick={links.length > 0 ? () => setLinksOpen((v) => !v) : undefined}
              className={`text-lg font-medium tracking-wide text-white/90 sm:text-xl ${
                links.length > 0 ? "cursor-pointer sm:cursor-auto" : ""
              }`}
            >
              {title}
              {links.length > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLinksOpen((v) => !v);
                  }}
                  className="ml-2 inline-flex p-1 align-middle text-white/60 transition-colors hover:text-white sm:hidden"
                  aria-label={linksOpen ? "Kapcsolódó oldalak bezárása" : "Kapcsolódó oldalak megnyitása"}
                  aria-expanded={linksOpen}
                >
                  <svg aria-hidden viewBox="0 0 10 6" className={`h-2 w-3 transition-transform duration-200 ${linksOpen ? "rotate-180" : ""}`}>
                    <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" />
                  </svg>
                </button>
              )}
            </Title>
            {links.length > 0 && (
              <div className="hidden flex-wrap justify-end gap-x-6 gap-y-1 sm:flex">
                {links.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="text-xs uppercase tracking-widest text-white/60 underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    {l.label} →
                  </Link>
                ))}
              </div>
            )}
          </div>
          {links.length > 0 && (
            <div
              className={`grid transition-all duration-300 ease-out sm:hidden ${
                linksOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <ul className="flex flex-col overflow-hidden">
                {links.map((l, i) => (
                  <li key={l.href} className={i === 0 ? "pt-3" : ""}>
                    <Link
                      href={l.href}
                      tabIndex={linksOpen ? undefined : -1}
                      className="block py-2 text-xs uppercase tracking-widest text-white/60 underline-offset-4 transition-colors hover:text-white hover:underline"
                    >
                      {l.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div
        ref={scrollerRef}
        onMouseEnter={pause}
        onMouseLeave={() => {
          endDrag();
          resume();
        }}
        onFocusCapture={pause}
        onBlurCapture={resume}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
        data-cms="@gallery"
        className="flex items-start gap-4 overflow-x-auto px-8 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ touchAction: "pan-x", cursor: "grab", scrollBehavior: "auto" }}
      >
        {loop.map(({ it, rep }) => {
          const isVideo = it.kind !== "photo";
          const isPhoto = !isVideo;
          // Videónál a felirat a CMS kétnyelvű címe; fotónál nincs felirat, az alt a kép leírása
          // (ha nincs, a sor címe).
          const label = isPhoto ? (locale === "en" ? it.alt_en ?? it.alt_hu : it.alt_hu) || title : itemTitle(it, locale);
          const isClone = rep > 0;
          return (
            <button
              key={`${it.id}-${rep}`}
              type="button"
              data-card
              onClick={() => handleClick(it)}
              className="group shrink-0 text-left"
              style={{ width: "clamp(260px, 78vw, 360px)" }}
              aria-label={label}
              aria-hidden={isClone || undefined}
              tabIndex={isClone ? -1 : undefined}
            >
              <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-white/5">
                <CoverImage
                  src={thumbUrl(it)}
                  alt={label}
                  fit={it.fit}
                  objectPosition={it.objectPosition}
                  sizes="(max-width: 640px) 78vw, 360px"
                />
                {isVideo && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-black">
                      <FaPlay className="ml-0.5" />
                    </span>
                  </span>
                )}
              </div>
              {/* Fotónál nincs felirat; videónál fix 2 soros hely (a thumbnail nem csúszik) */}
              {isVideo && (
                <h3 className="mt-3 line-clamp-2 min-h-[2.5rem] text-sm font-semibold uppercase leading-5 tracking-wider text-white">
                  {label}
                </h3>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
