import type { Presentation } from "./types/presentation";
type Modifier<P> = (model: Presentation, params: P) => Presentation;
let currentPresentation: Presentation | null = null;
let editorChangeHandler: (() => void) | null = null;

function setInitialState(presentation: Presentation): void {
  currentPresentation = presentation;
}

function getState(): Presentation | null {
  return currentPresentation;
}

function dispatch<P>(modifier: Modifier<P>, params: P): void {
  if (currentPresentation === null) {
    console.error("Состояние редактора не инициализировано");
    return;
  }
  currentPresentation = modifier(currentPresentation, params);
  if (editorChangeHandler) {
    editorChangeHandler();
  }
}

function addEditorChangeHandler(handler: () => void): void {
  editorChangeHandler = handler;
}

export { setInitialState, getState, dispatch, addEditorChangeHandler };
