import posthog from "posthog-js";
import { createRoot } from "react-dom/client";
import { Game } from "./Game.tsx";

const posthogKey = import.meta.env.VITE_POSTHOG_KEY;
if (posthogKey) {
  posthog.init(posthogKey, { api_host: "https://m.nadam.dev", defaults: "2026-01-30" });
}

const appElement = document.getElementById("app")!;
createRoot(appElement).render(<Game date={appElement.dataset.date!} />);
