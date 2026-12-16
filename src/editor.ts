import { deepClone } from "./domain/lib/deepClone";
import { removeObject, updateTextObjectContent } from "./domain/lib/objects";
import { replaceSlide, updatePresentationName } from "./domain/lib/presentation";
import { createTextBox } from "./domain/lib/insertText";
import type { Presentation } from "./domain/types/presentation";
import type { Slide } from "./domain/types/slide";
import { createEditorView, selectWorkspace } from "./view/editorView";
import type { EditorView, EditPhase, SlideMenu } from "./view/editorView";

type Modifier<P> = (model: Presentation, params: P) => Presentation;
type HistoryEntry = {
  presentation: Presentation;
  activeSlideId: string | null;
};

let currentPresentation: Presentation | null = null;
let view = createEditorView(null);
const past: HistoryEntry[] = [];
const future: HistoryEntry[] = [];
const changeHandlers = new Set<() => void>();

function addEditorChangeHandler(handler: () => void): () => void {
  changeHandlers.add(handler);
  return () => {
    changeHandlers.delete(handler);
  };
}

function notifyChange(): void {
  for (const handler of changeHandlers) handler();
}

function setInitialState(presentation: Presentation): void {
  past.length = 0;
  future.length = 0;
  currentPresentation = deepClone(presentation);
  view = createEditorView(presentation.slides[0]?.id ?? null);
  notifyChange();
}

function getState(): Presentation | null {
  return currentPresentation;
}

function getEditorView(): EditorView {
  return deepClone(view);
}

function getCanUndo(): boolean {
  return past.length > 0;
}

function getCanRedo(): boolean {
  return future.length > 0;
}

function getHistoryState() {
  return { canUndo: getCanUndo(), canRedo: getCanRedo() };
}

function snapshot(presentation: Presentation): HistoryEntry {
  return deepClone({ presentation, activeSlideId: view.activeSlideId });
}

function restoreHistory(from: HistoryEntry[], to: HistoryEntry[]): void {
  if (!currentPresentation || view.previewSlideIndex !== null) return;
  if (view.draftSlide) {
    view.draftSlide = null;
    notifyChange();
    return;
  }
  const entry = from.pop();
  if (!entry) return;

  to.push(snapshot(currentPresentation));
  currentPresentation = entry.presentation;
  view.pendingText = null;
  view.activeSlideId = entry.activeSlideId;
  view.slideMenu = null;
  if (!selectWorkspace(currentPresentation, view).selectedText) {
    view.selectedTextId = null;
  }
  notifyChange();
}

function undo(): void {
  restoreHistory(past, future);
}

function redo(): void {
  restoreHistory(future, past);
}

function dispatch<P>(
  modifier: Modifier<P>,
  params: P,
  selectSlide?: (presentation: Presentation) => string | null,
): void {
  if (!currentPresentation) {
    console.error("Состояние редактора не инициализировано");
    return;
  }
  if (selectSlide) finishTextEditing();
  view.draftSlide = null;
  const updated = modifier(currentPresentation, params);
  if (updated !== currentPresentation) {
    past.push(snapshot(currentPresentation));
    future.length = 0;
    currentPresentation = updated;
  }
  view.slideMenu = null;
  if (selectSlide) view.activeSlideId = selectSlide(currentPresentation);
  if (!currentPresentation.slides.some((slide) => slide.id === view.activeSlideId)) {
    view.activeSlideId = currentPresentation.slides[0]?.id ?? null;
    finishTextEditing();
  }
  notifyChange();
}

function commitName(name: string): void {
  if (currentPresentation && currentPresentation.name !== name) {
    if (view.pendingText) finishTextEditing();
    dispatch(updatePresentationName, name);
  }
}

function startTextInsertion(): void {
  const slide = currentPresentation?.slides.find((item) => item.id === view.activeSlideId);
  if (!slide) return;
  view.draftSlide = null;
  view.pendingText = createTextBox(slide);
  view.selectedTextId = view.pendingText.id;
  notifyChange();
}

function commitText(objectId: string, text: string, contentHeight: number): void {
  if (!currentPresentation) return;
  const { activeSlide, selectedText } = selectWorkspace(currentPresentation, view);
  if (!activeSlide || selectedText?.id !== objectId || selectedText.text === text) return;

  if (!text.trim()) {
    if (view.pendingText) {
      finishTextEditing();
      notifyChange();
    } else {
      view.selectedTextId = null;
      dispatch(replaceSlide, removeObject(activeSlide, objectId));
    }
    return;
  }
  view.pendingText = null;
  dispatch(replaceSlide, updateTextObjectContent(activeSlide, objectId, text, contentHeight));
}

function changeSlide(slide: Slide, phase: EditPhase = "commit"): void {
  if (slide.id !== view.activeSlideId) return;
  if (phase !== "commit") {
    view.draftSlide = phase === "preview" ? deepClone(slide) : null;
    notifyChange();
  } else if (view.pendingText) {
    const pending = slide.objects.find((item) => item.id === view.pendingText?.id);
    view.pendingText = pending?.type === "TextObject" ? deepClone(pending) : null;
    view.draftSlide = null;
    notifyChange();
  } else {
    dispatch(replaceSlide, slide);
  }
}

function applyTextLayout(slide: Slide): void {
  if (!currentPresentation || slide.id !== view.activeSlideId) return;
  if (view.draftSlide) changeSlide(slide, "preview");
  else if (view.pendingText) changeSlide(slide);
  else {
    currentPresentation = replaceSlide(currentPresentation, slide);
    notifyChange();
  }
}

function setImageStatus(status: EditorView["imageStatus"]): void {
  view.imageStatus = status;
  notifyChange();
}

function finishTextEditing(): void {
  view.draftSlide = null;
  view.pendingText = null;
  view.selectedTextId = null;
}

function setSelectedTextId(id: string | null): void {
  if (view.selectedTextId === id) return;
  finishTextEditing();
  view.selectedTextId = id;
  notifyChange();
}

function setPreviewSlideIndex(index: number | null): void {
  if (index !== null && !currentPresentation?.slides[index]) return;
  if (view.previewSlideIndex === index) return;
  finishTextEditing();
  view.slideMenu = null;
  view.previewSlideIndex = index;
  notifyChange();
}

function setSlideMenu(menu: SlideMenu | null): void {
  if (!menu && !view.slideMenu) return;
  view.slideMenu = deepClone(menu);
  notifyChange();
}

function setActiveSlideId(slideId: string): void {
  if (view.activeSlideId === slideId) return;
  if (!currentPresentation?.slides.some((slide) => slide.id === slideId)) return;
  finishTextEditing();
  view.activeSlideId = slideId;
  view.slideMenu = null;
  notifyChange();
}

export {
  setInitialState,
  getState,
  dispatch,
  commitName,
  startTextInsertion,
  commitText,
  changeSlide,
  applyTextLayout,
  getCanUndo,
  getCanRedo,
  getHistoryState,
  undo,
  redo,
  addEditorChangeHandler,
  getEditorView,
  setActiveSlideId,
  setSelectedTextId,
  setSlideMenu,
  setPreviewSlideIndex,
  setImageStatus,
};
