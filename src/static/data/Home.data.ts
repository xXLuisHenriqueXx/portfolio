import { scrollToSection } from "@src/utils/scrollToSection";

export interface HomeButton {
  id: string;
  href: string;
  label: string;
  variant: "outline" | "default";
  action: () => void;
}

interface HomeData {
  roles: string[];
  buttons: HomeButton[];
}

export const HOME_DATA: HomeData = {
  roles: [
    "home.roles.frontend",
    "home.roles.mobile",
    "home.roles.backend",
    "home.roles.fullstack",
    "home.roles.freelancer",
  ],
  buttons: [
    {
      id: "projects",
      href: "#projects",
      label: "home.buttons.projects",
      variant: "outline",
      action: () => scrollToSection("projects"),
    },
    {
      id: "contact",
      href: "#contact",
      label: "home.buttons.contact",
      variant: "default",
      action: () => scrollToSection("contact"),
    },
  ],
};
