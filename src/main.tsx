import { ErrorBoundary } from './components/ErrorBoundary';

import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import "./index.css";
import "./styles/premium-experience.css";
import "./styles/home-editorial.css";

const root = document.getElementById("root")!;
// Text in the wrong language, or for another address, was kept out of sight.
if (root.style.visibility) { root.replaceChildren(); root.style.visibility = ''; }

createRoot(root).render(
  <HelmetProvider>
    <ErrorBoundary><App /></ErrorBoundary>
  </HelmetProvider>
);
