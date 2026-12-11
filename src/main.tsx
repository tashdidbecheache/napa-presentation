import { createRoot } from "react-dom/client";
import App from "./App";
import { startDotField } from "./effects/dotField";
import { startSheen } from "./effects/sheen";
import "./App.css";

startDotField();
startSheen();

/* No StrictMode: the deck runs timed animations that should start once */
createRoot(document.getElementById("root")!).render(<App />);
