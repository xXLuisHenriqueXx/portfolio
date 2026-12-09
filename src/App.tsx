import { lazy, Suspense, useEffect, useState } from "react";
import LogoLoop from "./components/ui/LogoLoop";
import GradualBlur from "./components/ui/GradualBlur";
import Navbar from "./components/Navbar";
import Home from "./components/Home";

import { MEDIA_QUERIES } from "./constants/motion";
import { SECTION_IDS, useActiveSection } from "./hooks/useActiveSection";
import { useLenisScroll } from "./hooks/useLenisScroll";
import { LOOP_LOGOS } from "./static/data/LogoLoop.data";

const About = lazy(() => import("./components/About"));
const Skills = lazy(() => import("./components/Skills"));
const Projects = lazy(() => import("./components/Projects"));
const Contact = lazy(() => import("./components/Contact"));
const CustomCursor = lazy(() => import("./components/ui/CustomCursor"));

function App() {
  const activeScreen = useActiveSection(SECTION_IDS);
  const [enableCursor, setEnableCursor] = useState(false);

  useLenisScroll();

  useEffect(() => {
    if (typeof window === "undefined") return;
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
  }, []);

  return (
    <main className="relative flex flex-col min-w-full min-h-screen overflow-x-clip">
      <Navbar activeScreen={activeScreen} />

      <Home />

      <div className="relative text-primary [&_svg]:size-12 overflow-hidden">
        <LogoLoop
          className="py-16"
          logos={LOOP_LOGOS}
          direction="left"
          gap={64}
          fadeOut
          fadeOutColor="var(--background)"
        />
      </div>

      <Suspense fallback={null}>
        <About />
      </Suspense>
      <Suspense fallback={null}>
        <Skills />
      </Suspense>
      <Suspense fallback={null}>
        <Projects />
      </Suspense>
      <Suspense fallback={null}>
        <Contact />
      </Suspense>
      {enableCursor && (
        <Suspense fallback={null}>
          <CustomCursor />
        </Suspense>
      )}

      <GradualBlur target="page" position="bottom" height="4rem" />
    </main>
  );
}

export default App;
