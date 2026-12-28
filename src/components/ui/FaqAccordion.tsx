import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@src/lib/utils";

export interface FaqAccordionItem {
  question: string;
  answer: string;
}

interface Props {
  items: FaqAccordionItem[];
  idPrefix: string;
  defaultOpenIndex?: number | null;
  itemDataAttr?: string;
}

const FaqAccordion = ({
  items,
  idPrefix,
  defaultOpenIndex = 0,
  itemDataAttr,
}: Props) => {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className="w-full border-y border-border divide-y divide-border">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const buttonId = `${idPrefix}-question-${index}`;
        const panelId = `${idPrefix}-answer-${index}`;
        const itemNumber = String(index + 1).padStart(2, "0");

        return (
          <div
            key={buttonId}
            {...(itemDataAttr ? { [itemDataAttr]: "" } : {})}
            className={cn(
              "relative transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              isOpen ? "bg-card/85" : "bg-transparent hover:bg-card/45",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-y-0 left-0 w-0.5 bg-primary origin-top transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                isOpen ? "scale-y-100 opacity-100" : "scale-y-0 opacity-0",
              )}
            />

            <h3 className="m-0">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => handleToggle(index)}
                className="group flex w-full min-h-14 items-center justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5 text-left cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/70 active:bg-card/90 motion-reduce:transition-none"
              >
                <span className="flex items-baseline gap-3 sm:gap-4 min-w-0">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "shrink-0 text-xs font-medium tabular-nums transition-colors duration-200 motion-reduce:transition-none",
                      isOpen
                        ? "text-foreground dark:text-primary"
                        : "text-foreground/50 group-hover:text-foreground/75",
                    )}
                  >
                    {itemNumber}
                  </span>
                  <span className="text-sm sm:text-base font-medium leading-snug text-foreground">
                    {item.question}
                  </span>
                </span>

                <ChevronDown
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className={cn(
                    "size-4.5 shrink-0 transition-[transform,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    isOpen
                      ? "rotate-180 text-foreground dark:text-primary"
                      : "rotate-0 text-foreground/55 group-hover:text-foreground",
                  )}
                />
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!isOpen}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                isOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <p
                  className={cn(
                    "pl-11 pr-4 pb-5 sm:pl-14 sm:pr-12 sm:pb-6 pt-0 text-sm sm:text-[15px] leading-relaxed text-foreground/75 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:transform-none",
                    isOpen ? "translate-y-0" : "-translate-y-1",
                  )}
                >
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FaqAccordion;
