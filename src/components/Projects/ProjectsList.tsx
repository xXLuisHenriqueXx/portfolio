import { useRef } from "react";

import { useScrollReveal } from "@src/hooks/useScrollReveal";
import { MOTION_STAGGER } from "@src/constants/motion";
import ProjectCard from "./ProjectCard";

import type { ProjectItem } from "@src/static/data/Projects.data";

interface Props {
  data: ProjectItem[];
  filterKey: string;
  setShowModal: (showModal: boolean) => void;
  setSelectedProject: (project: ProjectItem) => void;
}

const ProjectsList = ({
  data,
  filterKey,
  setShowModal,
  setSelectedProject,
}: Props) => {
  const listRef = useRef<HTMLUListElement | null>(null);

  useScrollReveal(listRef, {
    selector: "[data-project-card]",
    stagger: MOTION_STAGGER.cards,
    batch: true,
    dependencies: [filterKey],
  });

  return (
    <ul
      ref={listRef}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full"
    >
      {data.map((item) => (
        <ProjectCard
          key={item.id}
          data={item}
          setShowModal={setShowModal}
          setSelectedProject={setSelectedProject}
        />
      ))}
    </ul>
  );
};

export default ProjectsList;
