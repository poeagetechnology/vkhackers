import { createRoot } from "react-dom/client";
import "@fontsource-variable/sofia-sans-extra-condensed";
import "@fontsource-variable/figtree";
import "lenis/dist/lenis.css";
import "./styles.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(<App />);
