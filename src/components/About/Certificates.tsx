import { useTranslation } from "react-i18next";

import SpotlightCard from "@src/components/ui/SpotlightCard";

import type { AboutCertificate } from "@src/static/data/About.data";
import { Card } from "../ui/Card";

interface Props {
  items: AboutCertificate[];
}

const Certificates = ({ items }: Props) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-y-2">
      <h2 className="text-sm font-semibold">{t("about.certificates.title")}</h2>

      <div className="flex flex-col gap-y-2">
        {items.map(({ image, name, duration, description }) => (
          <Card key={name} className="flex flex-row items-center">
            <img
              className="size-32 object-cover"
              src={image}
              alt={t(name)}
              loading="lazy"
              decoding="async"
              width={200}
              height={200}
            />

            <div className="flex flex-col items-center justify-center gap-y-2 bg-background/90 backdrop-blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-center">
              <h3 className="text-xs md:text-sm font-bold text-primary">
                {t(name)}
              </h3>
              <p className="text-[10px] md:text-xs text-nowrap">{duration}</p>
              <p className="text-[10px] md:text-xs">{t(description)}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Certificates;
