/* agent-frontmatter:start
AGENT: React Frontend Entry
PURPOSE: Mount React application to DOM
USAGE: Entry point imported by index.html
EXPORTS: None (side effects only)
FEATURES:
  - React 18 createRoot
  - App component mounting
SEARCHABLE: react, frontend, entry, mount
agent-frontmatter:end */

import { createRoot } from "react-dom/client";

import App from "./app";

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

createRoot(root).render(<App />);
