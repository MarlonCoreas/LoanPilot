import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "../app/App";
import { resolveRoute } from "../app/routes";
import { registerAgentTools } from "../app/webmcp";
import "../app/globals.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("LoanPilot root element was not found");
}

// createRoot, not hydrateRoot: index.html carries a build-time snapshot of the
// page (see entry-server.tsx) whose dates and figures are stale by definition,
// so React discards it and renders against today's date.
root.replaceChildren();

createRoot(root).render(
  <StrictMode>
    <App pathname={window.location.pathname} />
  </StrictMode>,
);

// Once, and outside React: StrictMode renders twice in development, and a tool
// registered twice under one name is an error. See app/webmcp.ts.
registerAgentTools(resolveRoute(window.location.pathname).lang);
