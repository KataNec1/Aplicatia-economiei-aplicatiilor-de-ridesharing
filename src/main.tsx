import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { AppShell } from "@/components/app-shell";
import { HomePage } from "@/pages/home";
import "./index.css";

// Punctul de intrare. MemoryRouter nu modifică adresa din bară, așa că aplicația
// merge la fel deschisă de pe disc, de pe GitHub Pages sau încorporată într-un iframe.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="*" element={<HomePage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </MotionConfig>
  </StrictMode>,
);
