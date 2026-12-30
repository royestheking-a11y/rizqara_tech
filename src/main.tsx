import { ErrorBoundary } from './components/ErrorBoundary';

import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App, { preloadPage } from "./App.tsx";
import "./index.css";
import "./styles/premium-experience.css";
import "./styles/home-editorial.css";

const root = document.getElementById("root")!;
const start = () => {
  // Text in the wrong language, or for another address, was kept out of sight.
  if (root.style.visibility) { root.replaceChildren(); root.style.visibility = ''; }
  createRoot(root).render(
    <HelmetProvider>
      <ErrorBoundary><App /></ErrorBoundary>
    </HelmetProvider>,
  );
};
const page = preloadPage(location.pathname.replace(/\/$/, ""));
if (page) page.then(start, start); else start();
