import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Локально вшитые шрифты: отдаются мгновенно с localhost без скачков Google Fonts
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-garamond/600-italic.css";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import "@fontsource/caveat/600.css";
import "@fontsource/caveat/700.css";

import "./shared/styles/tokens.css";
import "./shared/styles/global.css";
import "./shared/styles/sections.css";
import { App } from "./app/App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
