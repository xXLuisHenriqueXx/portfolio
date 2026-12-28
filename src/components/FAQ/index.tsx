import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";

import Header from "@src/components/ui/Header";
import { useScrollReveal } from "@src/hooks/useScrollReveal";
import { MOTION_STAGGER } from "@src/constants/motion";
import { cn } from "@src/lib/utils";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ = () => {
  const { t } = useTranslation();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const listRef = useRef<HTMLDivElement | null>(null);

  const rawItems = t("faq.items", { returnObjects: true });
  const items: FaqItem[] = Array.isArray(rawItems)
    ? (rawItems as FaqItem[])
    : [];

  useScrollReveal(listRef, {
    selector: "[data-faq-item]",
    stagger: MOTION_STAGGER.list,
  });

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="faq"
      className="flex flex-col gap-y-10 items-center w-full py-24 px-6"
      aria-label={t("faq-a11y.section")}
    >
      <Header
        title={t("faq.header.title")}
        description={t("faq.header.description")}
      />

      <div
        ref={listRef}
        className="flex flex-col gap-y-3 w-full max-w-4xl"
      >
        {items.map((item, index) => {
          const isOpen = openIndex === index;
          const buttonId = `faq-question-${index}`;
          const panelId = `faq-answer-${index}`;

          return (
            <div
              key={buttonId}
              data-faq-item
              className={cn(
                "rounded-2xl sm:rounded-3xl border bg-card transition-colors duration-200 motion-reduce:transition-none",
                isOpen
                  ? "border-primary/40"
                  : "border-border hover:border-primary/30",
              )}
            >
              <h3 className="m-0">
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => handleToggle(index)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left text-sm sm:text-base font-semibold text-foreground rounded-2xl sm:rounded-3xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span className="leading-snug">{item.question}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background/60 transition-colors duration-200 motion-reduce:transition-none",
                      isOpen && "border-primary/40 text-primary",
                    )}
                  >
                    <ChevronDown
                      className={cn(
                        "size-4 transition-transform duration-300 ease-out motion-reduce:transition-none",
                        isOpen && "rotate-180",
                      )}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                aria-hidden={!isOpen}
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 text-sm sm:text-base leading-relaxed text-foreground/75">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FAQ;
