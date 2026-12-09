import LogoLoop from "./ui/LogoLoop";
import { LOOP_LOGOS } from "@src/static/data/LogoLoop.data";

const TechMarquee = () => {
  return (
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
  );
};

export default TechMarquee;
