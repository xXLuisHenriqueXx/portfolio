import { useRef } from "react";
import { useTranslation } from "react-i18next";

import Header from "@src/components/ui/Header";
import FaqAccordion, {
  type FaqAccordionItem,
} from "@src/components/ui/FaqAccordion";
import { useScrollReveal } from "@src/hooks/useScrollReveal";
import { MOTION_STAGGER } from "@src/constants/motion";

const FAQ = () => {
  const { t } = useTranslation();
  const listRef = useRef<HTMLDivElement | null>(null);

  const rawItems = t("faq.items", { returnObjects: true });
  const items: FaqAccordionItem[] = Array.isArray(rawItems)
    ? (rawItems as FaqAccordionItem[])
    : [];

  useScrollReveal(listRef, {
    selector: "[data-faq-item]",
    stagger: MOTION_STAGGER.micro,
  });

  return (
    <section
      id="faq"
      className="flex flex-col gap-y-12 items-center w-full py-24 px-6"
      aria-label={t("faq-a11y.section")}
    >
      <Header
        title={t("faq.header.title")}
        description={t("faq.header.description")}
      />

      <div ref={listRef} className="w-full max-w-4xl">
        <FaqAccordion
          items={items}
          idPrefix="faq"
          defaultOpenIndex={0}
          itemDataAttr="data-faq-item"
        />
      </div>
    </section>
  );
};

export default FAQ;
