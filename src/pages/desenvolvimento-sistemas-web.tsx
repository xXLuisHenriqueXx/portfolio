import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@src/index.css";
import "@src/i18n";
import ServicePage from "@src/components/ServicePage";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ServicePage pageKey="desenvolvimento-sistemas-web" />
  </StrictMode>,
);
