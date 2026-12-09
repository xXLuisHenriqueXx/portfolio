import type { MouseEvent, RefObject } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@src/lib/utils";
import { HOME_DATA } from "@src/static/data/Home.data";
import { scrollToSection } from "@src/utils/scrollToSection";
import UserActions from "./UserActions";

export type HeroPhraseVariant = "question" | "answer";

export interface HeroPhraseProps {
  variant: HeroPhraseVariant;
  text: string;
  srContext?: string;
  interactive: boolean;
  reducedMotion: boolean;
  textRef: RefObject<HTMLElement | null>;
  isCtaFocused?: boolean;
  onCtaFocusChange?: (focused: boolean) => void;
  hoveredAction: string | null;
  focusedAction: string | null;
  onHoverAction?: (key: string | null) => void;
  onFocusAction?: (key: string | null) => void;
}

const PHRASE_TYPOGRAPHY =
  "inline-block max-w-[14ch] text-balance font-extrabold leading-[0.98] tracking-[-0.04em] text-[clamp(2.75rem,8.5vw,7.5rem)]";

const HeroPhrase = ({
  variant,
  text,
  srContext,
  interactive,
  textRef,
  isCtaFocused = false,
  onCtaFocusChange,
  hoveredAction,
  focusedAction,
  onHoverAction,
  onFocusAction,
}: HeroPhraseProps) => {
  const { t } = useTranslation();
  const isAnswer = variant === "answer";

  const handleContactClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!interactive) return;
    event.preventDefault();
    scrollToSection("contact");
  };

  return (
    <div
      className={cn(
        "relative flex min-h-svh w-full items-center justify-center px-6 py-28 text-center sm:px-10 lg:px-16",
        isAnswer
          ? "bg-primary text-primary-foreground"
          : "bg-background text-foreground",
      )}
    >
      {interactive && isAnswer ? (
        <h1 className="m-0">
          <span className="sr-only">{t("home.seoTitle")} — </span>
          <a
            ref={textRef as RefObject<HTMLAnchorElement | null>}
            href="#contact"
            onClick={handleContactClick}
            onFocus={() => onCtaFocusChange?.(true)}
            onBlur={() => onCtaFocusChange?.(false)}
            className={cn(
              PHRASE_TYPOGRAPHY,
              "rounded-2xl px-3 py-2 decoration-primary-foreground/35 decoration-[0.055em] underline-offset-[0.14em] transition-[text-decoration-color,opacity] duration-150 hover:decoration-primary-foreground focus-visible:outline-4 focus-visible:outline-offset-8 focus-visible:outline-primary-foreground",
            )}
          >
            {srContext && <span className="sr-only">{srContext} </span>}
            {text}
          </a>
        </h1>
      ) : (
        <span
          ref={textRef as RefObject<HTMLSpanElement | null>}
          className={cn(
            PHRASE_TYPOGRAPHY,
            "rounded-2xl px-3 py-2",
            isCtaFocused && "outline-4 outline-offset-8 outline-foreground",
          )}
        >
          {text}
        </span>
      )}

      {isAnswer && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-128 bg-linear-to-b from-transparent to-background sm:h-36"
        />
      )}

      <div className="absolute inset-x-0 bottom-20 z-10 flex justify-center px-6">
        <UserActions
          items={HOME_DATA.buttons}
          theme={variant}
          interactive={interactive}
          hoveredKey={hoveredAction}
          focusedKey={focusedAction}
          onHoverKey={onHoverAction}
          onFocusKey={onFocusAction}
        />
      </div>
    </div>
  );
};

export default HeroPhrase;
