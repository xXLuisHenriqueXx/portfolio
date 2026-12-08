import { useTranslation } from "react-i18next";

import Header from "@src/components/ui/Header";
import SkillsList from "./SkillsList";

import { SKILLS_DATA } from "@src/static/data/Skills.data";

const Skills = () => {
  const { t } = useTranslation();

  return (
    <section
      id="skills"
      className="relative flex flex-col items-center gap-y-10 w-full py-24 px-6 bg-linear-to-b from-background via-card to-background"
      aria-label={t("skills-a11y.section")}
    >
      <Header
        title={t("skills.header.title")}
        description={t("skills.header.description")}
      />

      <div className="flex flex-col items-center gap-y-10 w-full max-w-5xl">
        {SKILLS_DATA.map((skill) => (
          <SkillsList key={skill.title} data={skill} />
        ))}
      </div>
    </section>
  );
};

export default Skills;
