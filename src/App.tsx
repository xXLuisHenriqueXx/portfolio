import { lazy, Suspense, useEffect, useRef, useState } from "react";
import Navbar from "./components/Navbar";
import Home from "./components/Home";

import { MEDIA_QUERIES } from "./constants/motion";
import { SECTION_IDS, useActiveSection } from "./hooks/useActiveSection";
import { useLenisScroll } from "./hooks/useLenisScroll";
import { registerBelowFoldMount } from "./utils/scrollToSection";

const TechMarquee = lazy(() => import("./components/TechMarquee"));
const About = lazy(() => import("./components/About"));
const Skills = lazy(() => import("./components/Skills"));
const Projects = lazy(() => import("./components/Projects"));
const Contact = lazy(() => import("./components/Contact"));
const Footer = lazy(() => import("./components/Footer"));
const GradualBlur = lazy(() => import("./components/ui/GradualBlur"));
const CustomCursor = lazy(() => import("./components/ui/CustomCursor"));

function App() {
  const activeScreen = useActiveSection(SECTION_IDS);
  const [belowFoldReady, setBelowFoldReady] = useState(false);
  const [enableCursor, setEnableCursor] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useLenisScroll();

  useEffect(() => {
    const activate = () => setBelowFoldReady(true);
    registerBelowFoldMount(activate);

    if (
      typeof window === "undefined" ||
      window.scrollY > 0 ||
      window.location.hash
    ) {
      activate();
      return () => registerBelowFoldMount(null);
    }

    const interactionEvents: Array<keyof WindowEventMap> = [
      "pointermove",
      "pointerdown",
      "touchstart",
      "wheel",
      "keydown",
      "scroll",
    ];

    const onInteract = () => {
      activate();
      cleanup();
    };

    let observer: IntersectionObserver | null = null;
    if (sentinelRef.current && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            activate();
            cleanup();
          }
        },
        { threshold: 0.15 },
      );
      observer.observe(sentinelRef.current);
    }

    // Idle fallback guarantees headless crawlers mount below-fold sections
    // without blocking initial paint or TBT.
    let idleId: number | null = null;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    const winWithIdle = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        options?: { timeout?: number },
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof winWithIdle.requestIdleCallback === "function") {
      idleId = winWithIdle.requestIdleCallback(
        () => {
          activate();
          cleanup();
        },
        { timeout: 2200 },
      );
    } else {
      fallbackTimer = setTimeout(() => {
        activate();
        cleanup();
      }, 1800);
    }

    const cleanup = () => {
      interactionEvents.forEach((evt) =>
        window.removeEventListener(evt, onInteract),
      );
      observer?.disconnect();
      if (idleId !== null && typeof winWithIdle.cancelIdleCallback === "function") {
        winWithIdle.cancelIdleCallback(idleId);
        idleId = null;
      }
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    };

    interactionEvents.forEach((evt) =>
      window.addEventListener(evt, onInteract, { passive: true, once: true }),
    );

    return () => {
      cleanup();
      registerBelowFoldMount(null);
    };
  }, []);

  useEffect(() => {
    if (!belowFoldReady || typeof window === "undefined") return;
    const fineMq = window.matchMedia(MEDIA_QUERIES.finePointer);
    const reducedMq = window.matchMedia(MEDIA_QUERIES.reducedMotion);
    const sync = () => setEnableCursor(fineMq.matches && !reducedMq.matches);
    sync();
    fineMq.addEventListener("change", sync);
    reducedMq.addEventListener("change", sync);
    return () => {
      fineMq.removeEventListener("change", sync);
      reducedMq.removeEventListener("change", sync);
    };
  }, [belowFoldReady]);

  return (
    <div className="relative flex flex-col min-w-full min-h-screen overflow-x-clip">
      <Navbar activeScreen={activeScreen} />

      <main className="relative flex flex-col min-w-full flex-1">
        <Home />

        <div ref={sentinelRef} className="w-full min-h-44">
          {belowFoldReady && (
            <Suspense fallback={null}>
              <TechMarquee />
            </Suspense>
          )}
        </div>

        {belowFoldReady ? (
          <>
            <Suspense fallback={<div id="about" className="min-h-svh" />}>
              <About />
            </Suspense>
            <Suspense fallback={<div id="skills" className="min-h-svh" />}>
              <Skills />
            </Suspense>
            <Suspense fallback={<div id="projects" className="min-h-svh" />}>
              <Projects />
            </Suspense>
            <Suspense fallback={<div id="contact" className="min-h-svh" />}>
              <Contact />
            </Suspense>
            <Suspense fallback={null}>
              <GradualBlur target="page" position="bottom" height="4rem" />
            </Suspense>
            {enableCursor && (
              <Suspense fallback={null}>
                <CustomCursor />
              </Suspense>
            )}
          </>
        ) : (
          <>
            <div id="about" className="min-h-svh" />
            <div id="skills" className="min-h-svh" />
            <div id="projects" className="min-h-svh" />
            <div id="contact" className="min-h-svh" />
          </>
        )}
      </main>

      {belowFoldReady && (
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      )}
    </div>
  );
}

export default App;
