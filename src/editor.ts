import type { Presentation } from "./shared/types/presentation";
import type { Slide } from "./shared/types/slide";
import { removeObject } from "./shared/lib/objects";
import { replaceSlide } from "./shared/lib/presentation";

type Modifier<P> = (model: Presentation, params: P) => Presentation;
type HistoryEntry = {
  presentation: Presentation;
  activeSlideId: string | null;
};
type SlideMenu = { slideId: string; x: number; y: number };
type EditPhase = "preview" | "commit" | "cancel";
type EditorView = {
  activeSlideId: string | null;
  draftSlide: Slide | null;
  selectedTextId: string | null;
  slideMenu: SlideMenu | null;
  previewSlideIndex: number | null;
  imageStatus: "idle" | "loading" | "error";
};

let currentPresentation: Presentation | null = null;
let activeSlideId: string | null = null;
let draftSlide: Slide | null = null;
let selectedTextId: string | null = null;
let slideMenu: SlideMenu | null = null;
let previewSlideIndex: number | null = null;
let imageStatus: EditorView["imageStatus"] = "idle";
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
  draftSlide = null;
  currentPresentation = presentation;
  activeSlideId = presentation.slides[0]?.id ?? null;
  selectedTextId = null;
  slideMenu = null;
  previewSlideIndex = null;
  imageStatus = "idle";
  notifyChange();
}

function getState(): Presentation | null {
  return currentPresentation;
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

function restoreHistory(from: HistoryEntry[], to: HistoryEntry[]): void {
  if (!currentPresentation || previewSlideIndex !== null) return;
  if (draftSlide) {
    draftSlide = null;
    notifyChange();
    return;
  }
  const entry = from.pop();
  if (!entry) return;

  to.push({ presentation: currentPresentation, activeSlideId });
  currentPresentation = entry.presentation;
  activeSlideId = entry.activeSlideId;
  slideMenu = null;
  const slide = currentPresentation.slides.find((item) => item.id === activeSlideId);
  if (!slide?.objects.some((object) => object.id === selectedTextId)) {
    selectedTextId = null;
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
  if (currentPresentation === null) {
    console.error("Состояние редактора не инициализировано");
    return;
  }
  if (selectSlide) {
    finishTextEditing();
  }
  draftSlide = null;
  const updated = modifier(currentPresentation, params);
  if (updated !== currentPresentation) {
    past.push({ presentation: currentPresentation, activeSlideId });
    future.length = 0;
    currentPresentation = updated;
  }
  slideMenu = null;
  if (selectSlide) {
    activeSlideId = selectSlide(currentPresentation);
  }
  if (!currentPresentation.slides.some((slide) => slide.id === activeSlideId)) {
    activeSlideId = currentPresentation.slides[0]?.id ?? null;
    selectedTextId = null;
  }
  notifyChange();
}

function changeSlide(slide: Slide, phase: EditPhase = "commit"): void {
  if (slide.id !== activeSlideId) return;
  if (phase === "commit") {
    dispatch(replaceSlide, slide);
    return;
  }
  draftSlide = phase === "preview" ? slide : null;
  notifyChange();
}

function applyTextLayout(slide: Slide): void {
  if (!currentPresentation || slide.id !== activeSlideId) return;
  currentPresentation = replaceSlide(currentPresentation, slide);
  notifyChange();
}

function getEditorView(): EditorView {
  return {
    activeSlideId,
    draftSlide,
    selectedTextId,
    slideMenu,
    previewSlideIndex,
    imageStatus,
  };
}

function setImageStatus(status: EditorView["imageStatus"]): void {
  imageStatus = status;
  notifyChange();
}

function finishTextEditing(): void {
  draftSlide = null;
  if (!currentPresentation || selectedTextId === null) return;

  const slide = currentPresentation.slides.find((item) => item.id === activeSlideId);
  const object = slide?.objects.find((item) => item.id === selectedTextId);
  if (slide && object?.type === "TextObject" && !object.text.trim()) {
    const cleaned = removeObject(slide, object.id);
    const previous = past[past.length - 1]?.presentation.slides.find(
      (item) => item.id === slide.id,
    );
    if (
      previous && previous.background === cleaned.background &&
      previous.objects.length === cleaned.objects.length &&
      previous.objects.every((item, index) => item === cleaned.objects[index])
    ) {
      past.pop();
    }
    currentPresentation = replaceSlide(currentPresentation, cleaned);
  }
  selectedTextId = null;
}

function setSelectedTextId(id: string | null): void {
  if (selectedTextId === id) return;
  finishTextEditing();
  selectedTextId = id;
  notifyChange();
}

function setPreviewSlideIndex(index: number | null): void {
  if (index !== null && !currentPresentation?.slides[index]) return;
  if (previewSlideIndex === index) return;
  finishTextEditing();
  slideMenu = null;
  previewSlideIndex = index;
  notifyChange();
}

function setSlideMenu(menu: SlideMenu | null): void {
  if (menu === slideMenu) {
    return;
  }
  slideMenu = menu;
  notifyChange();
}

function setActiveSlideId(slideId: string): void {
  if (currentPresentation === null) {
    return;
  }
  const slideExists = currentPresentation.slides.some(
    (slide) => slide.id === slideId,
  );
  if (!slideExists || activeSlideId === slideId) {
    return;
  }
  finishTextEditing();
  activeSlideId = slideId;
  slideMenu = null;
  notifyChange();
}

export {
  setInitialState,
  getState,
  dispatch,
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
export type { EditorView, EditPhase };
