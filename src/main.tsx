import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "@fontsource-variable/fredoka";
import "./index.css";
import App from "./App";
import { AppProvider } from "./lib/app-state";

createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <AppProvider>
      <App />
    </AppProvider>
  </HashRouter>,
);
