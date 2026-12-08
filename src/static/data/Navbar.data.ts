import {
  BookOpen,
  Folder,
  Home,
  Mail,
  Settings,
  type LucideIcon,
} from "lucide-react";

import Icon from "@src/assets/icons/icon.svg";
import { scrollToSection } from "@src/utils/scrollToSection";

export interface NavbarLogo {
  src: string;
  action: () => void;
}

export interface NavbarLink {
  id: string;
  text: string;
  action: () => void;
  icon: LucideIcon;
}

export interface NavbarData {
  logo: NavbarLogo;
  links: NavbarLink[];
}

export const NAVBAR_DATA: NavbarData = {
  logo: {
    src: Icon,
    action: () => scrollToSection("home"),
  },
  links: [
    {
      id: "home",
      text: "navbar.nav.home",
      icon: Home,
      action: () => scrollToSection("home"),
    },
    {
      id: "about",
      text: "navbar.nav.about",
      icon: BookOpen,
      action: () => scrollToSection("about"),
    },
    {
      id: "skills",
      text: "navbar.nav.skills",
      icon: Settings,
      action: () => scrollToSection("skills"),
    },
    {
      id: "projects",
      text: "navbar.nav.projects",
      icon: Folder,
      action: () => scrollToSection("projects"),
    },
    {
      id: "contact",
      text: "navbar.nav.contact",
      icon: Mail,
      action: () => scrollToSection("contact"),
    },
  ],
};
