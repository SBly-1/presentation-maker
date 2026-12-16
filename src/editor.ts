import { deepClone } from "./domain/lib/deepClone";
import { removeObject, updateTextObjectContent } from "./domain/lib/objects";
import { replaceSlide, updatePresentationName } from "./domain/lib/presentation";
import { sameContent } from "./domain/lib/sameContent";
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
let typingField: string | null = null;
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
  endTyping();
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
  endTyping();
  if (view.draftSlide) {
    view.draftSlide = null;
    notifyChange();
    return;
  }
  const entry = from.pop();
  if (!entry) return;

  to.push(snapshot(currentPresentation));
  currentPresentation = entry.presentation;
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
  field: string | null = null,
): void {
  if (!currentPresentation) {
    console.error("Состояние редактора не инициализировано");
    return;
  }
  if (selectSlide) finishTextEditing();
  view.draftSlide = null;
  const updated = modifier(currentPresentation, params);
  if (updated !== currentPresentation) {
    const previous = past[past.length - 1];
    if (field === null || field !== typingField) {
      past.push(snapshot(currentPresentation));
    } else if (previous && sameContent(previous.presentation, updated)) {
      past.pop();
      field = null;
    }
    typingField = field;
    future.length = 0;
    currentPresentation = updated;
  }
  view.slideMenu = null;
  if (selectSlide) view.activeSlideId = selectSlide(currentPresentation);
  if (!currentPresentation.slides.some((slide) => slide.id === view.activeSlideId)) {
    view.activeSlideId = currentPresentation.slides[0]?.id ?? null;
    view.selectedTextId = null;
  }
  notifyChange();
}

function endTyping(): void {
  typingField = null;
}

function changeName(name: string): void {
  dispatch(updatePresentationName, name, undefined, "name");
}

function changeText(objectId: string, text: string): void {
  if (!currentPresentation) return;
  const slide = currentPresentation.slides.find((item) => item.id === view.activeSlideId);
  if (!slide) return;
  const updated = updateTextObjectContent(slide, objectId, text);
  dispatch(replaceSlide, updated, undefined, `text:${objectId}`);
}

function changeSlide(slide: Slide, phase: EditPhase = "commit"): void {
  if (slide.id !== view.activeSlideId) return;
  if (phase === "commit") {
    dispatch(replaceSlide, slide);
    return;
  }
  view.draftSlide = phase === "preview" ? deepClone(slide) : null;
  notifyChange();
}

function applyTextLayout(slide: Slide): void {
  if (!currentPresentation || slide.id !== view.activeSlideId) return;
  if (view.draftSlide) view.draftSlide = deepClone(slide);
  else currentPresentation = replaceSlide(currentPresentation, slide);
  notifyChange();
}

function setImageStatus(status: EditorView["imageStatus"]): void {
  view.imageStatus = status;
  notifyChange();
}

function finishTextEditing(): void {
  endTyping();
  view.draftSlide = null;
  if (!currentPresentation || view.selectedTextId === null) return;

  const { activeSlide, selectedText } = selectWorkspace(currentPresentation, view);
  if (activeSlide && selectedText && !selectedText.text.trim()) {
    const cleaned = removeObject(activeSlide, selectedText.id);
    currentPresentation = replaceSlide(currentPresentation, cleaned);
    discardEmptyTextSteps(currentPresentation, activeSlide.id, selectedText.id);
  }
  view.selectedTextId = null;
}

function discardEmptyTextSteps(current: Presentation, slideId: string, textId: string): void {
  while (past.length) {
    const entry = past[past.length - 1];
    const slide = entry?.presentation.slides.find((item) => item.id === slideId);
    if (!entry || !slide) return;
    const text = slide.objects.find((item) => item.id === textId);
    if (text) {
      if (text.type !== "TextObject" || text.text.trim()) return;
      entry.presentation = replaceSlide(entry.presentation, removeObject(slide, textId));
    }
    if (!sameContent(current, entry.presentation)) return;
    past.pop();
    if (!text) return;
  }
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
  changeName,
  changeText,
  endTyping,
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
