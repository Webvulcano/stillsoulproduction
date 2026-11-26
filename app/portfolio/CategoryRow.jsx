"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FaPlay } from "react-icons/fa";
import { useLanguage } from "../i18n/LanguageProvider";
import { thumbUrl, itemTitle } from "./data";
import CoverImage from "./CoverImage";

// Egy kategória-szekció: cím + vízszintesen léptető kártya-sor.
// - léptet pontosan 1 kártyányit: CSS transform-transition a belső sávon (a böngésző külön szálon
//   animál, mobilon nem akad), a végén a transform → scrollLeft csere egy képkockán belül; majd szünet
// - a képek jobbra vándorolnak (scrollLeft csökken); balról jönnek be az újak
// - VÉGTELENÍTETT: a kártyák többszörözve (REPS) → seamless loop, egy referencia többször látszik
// - hover / fókusz / húzás alatt megáll, utána folytatódik
// - swipe / drag-to-scroll pointer-eseményekkel; a húzás nem süti el a klikket
// Hányszor ismételjük a listát a seamless loophoz: a lehető legkevesebb (min. 2), de annyi,
// hogy a [2*step, 2*step+wrap) sávban mozogva mindig legyen tartalom a látható rész mögött
// (alsó határ 2*step: egy bal lépés után se érjen a sor elejére, ahol a px-8 térköz üresen látszana).
// Becslés a legrosszabb esetre: desktop kártya 360+16 px, max. konténer 1200 px.
const EST_STEP = 376;
const EST_VIEW = 1200;
const repsFor = (n) => Math.max(2, 1 + Math.ceil((3 * EST_STEP + EST_VIEW) / (Math.max(1, n) * EST_STEP)));
const GLIDE_MS = 1400; // egy lépés hossza (lassú, kimért mozgás)
const PAUSE_MS = 1500; // szünet két lépés között
const GAP_PX = 16; // gap-4
const DRAG_THRESHOLD = 6; // px — efölött húzásnak számít, klikk elnyomva

export default function CategoryRow({ title, items, onSelect, reverse = false, id, titleAs: Title = "h2", links = [], soloOnMobile = false }) {
  const { locale } = useLanguage();
  const scrollerRef = useRef(null);
  const trackRef = useRef(null); // a kártyákat tartó belső sáv (ezt mozgatja a transform)
  const stopGlideRef = useRef(() => {}); // futó lépés azonnali leállítása (érintés/húzás)
  const [linksOpen, setLinksOpen] = useState(false); // mobil: cím alatti aloldal-linkek nyitva
  const pausedRef = useRef(false);
  const offCenterRef = useRef(false); // soloOnMobile: a sor nincs a képernyő közepén → áll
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
    let timer = 0;
    let glideTimer = 0;

    const measure = () => {
      const first = el.querySelector("[data-card]");
      const cardW = first ? first.getBoundingClientRect().width : 320;
      stepRef.current = cardW + GAP_PX;
      wrapRef.current = items.length * stepRef.current;
    };

    const normalize = () => normalizeBand();

    // Egy lépés: a belső sávot transformmal toljuk el (kompozitor-animáció, nincs képkockánkénti JS),
    // a végén ugyanabban a képkockában transform → scrollLeft. Megszakításkor (érintés/húzás)
    // az aktuális eltolást váltjuk át scrollLeftre, így a natív görgetés onnan folytatja.
    const glide = (dist) =>
      new Promise((res) => {
        const track = trackRef.current;
        if (!track) return res();
        let finished = false;
        const commit = (shift) => {
          track.style.transition = "none";
          track.style.transform = "";
          track.style.willChange = "";
          el.scrollLeft += shift;
        };
        const done = () => {
          if (finished) return;
          finished = true;
          clearTimeout(glideTimer);
          track.removeEventListener("transitionend", done);
          stopGlideRef.current = () => {};
          commit(dist);
          res();
        };
        stopGlideRef.current = () => {
          if (finished) return;
          finished = true;
          clearTimeout(glideTimer);
          track.removeEventListener("transitionend", done);
          stopGlideRef.current = () => {};
          // aktuális (félúton lévő) eltolás kiolvasása
          const m = new DOMMatrixReadOnly(getComputedStyle(track).transform);
          commit(-m.m41);
          res();
        };
        track.style.willChange = "transform";
        track.style.transition = `transform ${GLIDE_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`;
        track.addEventListener("transitionend", done);
        glideTimer = setTimeout(done, GLIDE_MS + 200); // biztonsági háló, ha nincs transitionend
        // következő képkockában indul, hogy a transition biztosan érvényesüljön
        requestAnimationFrame(() => {
          if (!finished) track.style.transform = `translate3d(${-dist}px, 0, 0)`;
        });
      });

    const sleep = (ms) =>
      new Promise((res) => {
        timer = setTimeout(res, ms);
      });

    const waitWhileBlocked = async () => {
      while (!cancelled && (pausedRef.current || dragRef.current.active || offCenterRef.current)) {
        await sleep(120);
      }
    };

    const run = async () => {
      // várjunk a layoutra / képek méretére
      await sleep(60);
      measure();
      el.scrollLeft = wrapRef.current; // induló pozíció: a 2. példány eleje (balra is van kártya)
      normalize();

      while (!cancelled) {
        await waitWhileBlocked();
        if (cancelled) break;
        // reverse=false → scrollLeft csökken (képek jobbra); reverse=true → ellentétes
        await glide(reverse ? stepRef.current : -stepRef.current);
        if (cancelled) break;
        // érintés/húzás közben ne ugorjunk (a natív görgetés viszi; utána ők normalizálnak)
        if (!touchingRef.current && !dragRef.current.active) normalize();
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
      clearTimeout(timer);
      clearTimeout(glideTimer);
      stopGlideRef.current();
      clearTimeout(touchTimerRef.current);
      window.removeEventListener("resize", onResize);
    };
  }, [items, reverse]);

  // soloOnMobile: mobilon egyszerre csak egy sor mozog — az, amelyik a képernyő közepén van.
  // Vékony sáv a viewport közepén (2%); a sorok közti térköz nagyobb, így max. egy sor metszi.
  useEffect(() => {
    if (!soloOnMobile) return;
    const el = scrollerRef.current?.closest("section");
    if (!el) return;
    const mq = window.matchMedia("(max-width: 639px)");
    let observer = null;
    const setup = () => {
      observer?.disconnect();
      observer = null;
      if (!mq.matches) {
        offCenterRef.current = false;
        return;
      }
      offCenterRef.current = true;
      observer = new IntersectionObserver(
        ([entry]) => {
          offCenterRef.current = !entry.isIntersecting;
        },
        { rootMargin: "-49% 0px -49% 0px" }
      );
      observer.observe(el);
    };
    setup();
    mq.addEventListener("change", setup);
    return () => {
      observer?.disconnect();
      mq.removeEventListener("change", setup);
      offCenterRef.current = false;
    };
  }, [soloOnMobile]);

  const pause = () => {
    pausedRef.current = true;
  };
  const resume = () => {
    pausedRef.current = false;
  };

  // scrollLeft a [2*step, 2*step+wrap) sávban marad; ott a tartalom ismétlődik → seamless ugrás.
  // (A repsFor() garantálja, hogy a sáv széléről egy lépést mindkét irányba is van tartalom.)
  function normalizeBand() {
    const el = scrollerRef.current;
    const wrap = wrapRef.current;
    const step = stepRef.current;
    if (!el || wrap <= 0) return;
    while (el.scrollLeft < 2 * step) el.scrollLeft += wrap;
    while (el.scrollLeft >= 2 * step + wrap) el.scrollLeft -= wrap;
  }

  // Egér-drag (csak egérre; érintésnél a natív görgetés viszi — lásd touch-action).
  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = scrollerRef.current;
    if (!el) return;
    stopGlideRef.current(); // futó lépés → scrollLeft, a húzás onnan indul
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

  // Érintés: natív görgetés (pan-x pan-y: a böngésző az ujj iránya szerint dönt — vízszintesen a sor, függőlegesen az oldal mozog). Az auto-step szünetel érintés
  // alatt, és a momentum lecsengése után (kis késleltetés) folytatódik.
  const onTouchStart = () => {
    stopGlideRef.current(); // futó lépés → scrollLeft, a natív görgetés onnan viszi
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
  const reps = repsFor(items.length);
  for (let r = 0; r < reps; r++) {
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
        style={{ touchAction: "pan-x pan-y", cursor: "grab", scrollBehavior: "auto" }}
      >
        <div ref={trackRef} className="flex shrink-0 items-start gap-4">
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
      </div>
    </section>
  );
}
