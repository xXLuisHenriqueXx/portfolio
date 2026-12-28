import { lazy, Suspense, useEffect, useRef, useState } from "react";
import Navbar from "./components/Navbar";
import Home from "./components/Home";

import { MEDIA_QUERIES } from "./constants/motion";
import { SECTION_IDS, useActiveSection } from "./hooks/useActiveSection";
import { useLenisScroll } from "./hooks/useLenisScroll";
import { registerBelowFoldMount } from "./utils/scrollToSection";

const loadTechMarquee = () => import("./components/TechMarquee");
const loadAbout = () => import("./components/About");
const loadSkills = () => import("./components/Skills");
const loadProjects = () => import("./components/Projects");
const loadFAQ = () => import("./components/FAQ");
const loadContact = () => import("./components/Contact");
const loadFooter = () => import("./components/Footer");

const TechMarquee = lazy(loadTechMarquee);
const About = lazy(loadAbout);
const Skills = lazy(loadSkills);
const Projects = lazy(loadProjects);
const FAQ = lazy(loadFAQ);
const Contact = lazy(loadContact);
const Footer = lazy(loadFooter);
const CustomCursor = lazy(() => import("./components/ui/CustomCursor"));

function prefetchBelowFoldChunks() {
  void loadTechMarquee();
  void loadAbout();
  void loadSkills();
  void loadProjects();
  void loadFAQ();
  void loadContact();
  void loadFooter();
}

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
      prefetchBelowFoldChunks();
      activate();
      return () => registerBelowFoldMount(null);
    }

    // Start downloading below-fold chunks right after the first Hero paint
    // so mobile scrolling and navbar jumps never stall on a cold network fetch.
    const prefetchRafId = requestAnimationFrame(() => {
      prefetchBelowFoldChunks();
    });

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
        { threshold: 0.01 },
      );
      observer.observe(sentinelRef.current);
    }

    // Short idle fallback mounts below-fold sections quickly on mobile
    // without blocking the initial Hero paint.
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
        { timeout: 450 },
      );
    } else {
      fallbackTimer = setTimeout(() => {
        activate();
        cleanup();
      }, 300);
    }

    const cleanup = () => {
      cancelAnimationFrame(prefetchRafId);
      interactionEvents.forEach((evt) =>
        window.removeEventListener(evt, onInteract),
      );
      observer?.disconnect();
      if (
        idleId !== null &&
        typeof winWithIdle.cancelIdleCallback === "function"
      ) {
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
            <Suspense fallback={<div id="faq" className="min-h-96" />}>
              <FAQ />
            </Suspense>
            <Suspense fallback={<div id="contact" className="min-h-svh" />}>
              <Contact />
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
            <div id="faq" className="min-h-96" />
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
