import "./global.css";
import { createRoot } from "react-dom/client";
import App from "./App";

const container = document.getElementById("root")!;
const root = createRoot(container);
root.render(<App />);

if ((import.meta as any).hot) {
  (import.meta as any).hot.accept?.();
}
