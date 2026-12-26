import { useRef, useState, lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";

import Header from "@src/components/ui/Header";
import Filter from "./Filter";
import ProjectsList from "./ProjectsList";

const Modal = lazy(() => import("./Modal"));

import {
  PROJECTS_DATA,
  type ProjectItem,
} from "@src/static/data/Projects.data";
import { scrollToSection } from "@src/utils/scrollToSection";

const Projects = () => {
  const { t } = useTranslation();
  const { projects, buttons } = PROJECTS_DATA;

  const sectionRef = useRef<HTMLElement | null>(null);
  const [filter, setFilter] = useState<string>("");
  const [showModal, setShowModal] = useState<boolean>(false);
  const [hasOpenedModal, setHasOpenedModal] = useState<boolean>(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem>();

  const filteredProjects = projects.filter((project) => {
    return project.type.toLowerCase().includes(filter.toLowerCase());
  });

  const handleSetFilter = (nextFilter: string) => {
    if (nextFilter === filter) return;
    setFilter(nextFilter);

    requestAnimationFrame(() => {
      const rect = sectionRef.current?.getBoundingClientRect();
      if (rect && (rect.top < -20 || rect.top > window.innerHeight * 0.5)) {
        scrollToSection("projects");
      }
    });
  };

  const handleSetShowModal = (next: boolean) => {
    if (next) setHasOpenedModal(true);
    setShowModal(next);
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative w-full"
      aria-label={t("projects-a11y.section")}
    >
      <ProjectsList
        header={
          <Header
            title={t("projects.header.title")}
            description={t("projects.header.description")}
          />
        }
        filterBar={
          <Filter filter={filter} setFilter={handleSetFilter} items={buttons} />
        }
        data={filteredProjects}
        filterKey={filter}
        setShowModal={handleSetShowModal}
        setSelectedProject={setSelectedProject}
      />

      {hasOpenedModal && (
        <Suspense fallback={null}>
          <Modal
            open={showModal}
            onClose={() => setShowModal(false)}
            data={selectedProject}
          />
        </Suspense>
      )}
    </section>
  );
};

export default Projects;
