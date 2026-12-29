import { createRoot } from "react-dom/client";
import { Game } from "./Game.tsx";

const appElement = document.getElementById("app")!;
createRoot(appElement).render(<Game date={appElement.dataset.date!} />);
