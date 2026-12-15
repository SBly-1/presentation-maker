import type { Presentation } from "./shared/types/presentation";
import { removeObject } from "./shared/lib/objects";
import { replaceSlide } from "./shared/lib/presentation";

type Modifier<P> = (model: Presentation, params: P) => Presentation;
type SlideMenu = { slideId: string; x: number; y: number };
type EditorView = {
  activeSlideId: string | null;
  selectedTextId: string | null;
  slideMenu: SlideMenu | null;
  previewSlideIndex: number | null;
  imageStatus: "idle" | "loading" | "error";
};

let currentPresentation: Presentation | null = null;
let activeSlideId: string | null = null;
let selectedTextId: string | null = null;
let slideMenu: SlideMenu | null = null;
let previewSlideIndex: number | null = null;
let imageStatus: EditorView["imageStatus"] = "idle";
let editorChangeHandler: (() => void) | null = null;

function setInitialState(presentation: Presentation): void {
  currentPresentation = presentation;
  activeSlideId = presentation.slides[0]?.id ?? null;
  selectedTextId = null;
  slideMenu = null;
  previewSlideIndex = null;
  imageStatus = "idle";
}

function getState(): Presentation | null {
  return currentPresentation;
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
  currentPresentation = modifier(currentPresentation, params);
  slideMenu = null;
  if (selectSlide) {
    activeSlideId = selectSlide(currentPresentation);
  }
  if (editorChangeHandler) {
    editorChangeHandler();
  }
}

function addEditorChangeHandler(handler: () => void): void {
  editorChangeHandler = handler;
}

function getEditorView(): EditorView {
  return {
    activeSlideId,
    selectedTextId,
    slideMenu,
    previewSlideIndex,
    imageStatus,
  };
}

function setImageStatus(status: EditorView["imageStatus"]): void {
  imageStatus = status;
  editorChangeHandler?.();
}

function finishTextEditing(): void {
  if (!currentPresentation || selectedTextId === null) return;

  const slide = currentPresentation.slides.find((item) => item.id === activeSlideId);
  const object = slide?.objects.find((item) => item.id === selectedTextId);
  if (slide && object?.type === "TextObject" && !object.text.trim()) {
    currentPresentation = replaceSlide(
      currentPresentation,
      removeObject(slide, object.id),
    );
  }
  selectedTextId = null;
}

function setSelectedTextId(id: string | null): void {
  if (selectedTextId === id) return;
  finishTextEditing();
  selectedTextId = id;
  editorChangeHandler?.();
}

function setPreviewSlideIndex(index: number | null): void {
  if (index !== null && !currentPresentation?.slides[index]) return;
  if (previewSlideIndex === index) return;
  finishTextEditing();
  slideMenu = null;
  previewSlideIndex = index;
  editorChangeHandler?.();
}

function setSlideMenu(menu: SlideMenu | null): void {
  if (menu === slideMenu) {
    return;
  }
  slideMenu = menu;
  editorChangeHandler?.();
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
  if (editorChangeHandler) {
    editorChangeHandler();
  }
}

export {
  setInitialState,
  getState,
  dispatch,
  addEditorChangeHandler,
  getEditorView,
  setActiveSlideId,
  setSelectedTextId,
  setSlideMenu,
  setPreviewSlideIndex,
  setImageStatus,
};
export type { EditorView };
