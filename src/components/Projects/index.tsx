import { useState, lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";

import Header from "@src/components/ui/Header";
import Filter from "./Filter";
import ProjectsList from "./ProjectsList";

const Modal = lazy(() => import("./Modal"));

import {
  PROJECTS_DATA,
  type ProjectItem,
} from "@src/static/data/Projects.data";

const Projects = () => {
  const { t } = useTranslation();
  const { projects, buttons } = PROJECTS_DATA;

  const [filter, setFilter] = useState<string>("");
  const [showModal, setShowModal] = useState<boolean>(false);
  const [hasOpenedModal, setHasOpenedModal] = useState<boolean>(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem>();

  const filteredProjects = projects.filter((project) => {
    return project.type.toLowerCase().includes(filter.toLowerCase());
  });

  const handleSetShowModal = (next: boolean) => {
    if (next) setHasOpenedModal(true);
    setShowModal(next);
  };

  return (
    <section
      id="projects"
      className="relative flex flex-col justify-center self-center gap-y-10 w-full max-w-6xl py-24 px-6"
      aria-label={t("projects-a11y.section")}
    >
      <Header
        title={t("projects.header.title")}
        description={t("projects.header.description")}
      />

      <Filter filter={filter} setFilter={setFilter} items={buttons} />

      <ProjectsList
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
