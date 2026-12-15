import { createTestPresentation } from "./data";
import {
  setInitialState,
  getState,
  getEditorView,
  addEditorChangeHandler,
} from "./editor";
import { createRoot } from "react-dom/client";
import { App } from "./components/App";

const initialData = createTestPresentation();
setInitialState(initialData);

const rootElement = document.getElementById("root");
if (rootElement === null) {
  throw new Error("Корневой элемент не найден");
}
const root = createRoot(rootElement);

function renderApp(): void {
  const presentation = getState();
  if (presentation === null) {
    return;
  }
  root.render(<App presentation={presentation} view={getEditorView()} />);
}
renderApp();
addEditorChangeHandler(renderApp);
