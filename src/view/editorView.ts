import { insertText } from "../domain/lib/insertText";
import type { TextObject } from "../domain/types/objects";
import type { Presentation } from "../domain/types/presentation";
import type { Slide } from "../domain/types/slide";

type SlideMenu = {
  slideId: string;
  x: number;
  y: number;
};

type EditPhase = "preview" | "commit" | "cancel";

type EditorView = {
  activeSlideId: string | null;
  draftSlide: Slide | null;
  pendingText: TextObject | null;
  selectedTextId: string | null;
  slideMenu: SlideMenu | null;
  previewSlideIndex: number | null;
  imageStatus: "idle" | "loading" | "error";
};

function createEditorView(activeSlideId: string | null): EditorView {
  return {
    activeSlideId,
    draftSlide: null,
    pendingText: null,
    selectedTextId: null,
    slideMenu: null,
    previewSlideIndex: null,
    imageStatus: "idle",
  };
}

function selectWorkspace(presentation: Presentation, view: EditorView) {
  const activeIndex = presentation.slides.findIndex(
    (slide) => slide.id === view.activeSlideId,
  );
  const savedSlide = presentation.slides[activeIndex];
  const activeSlide = view.draftSlide ?? (
    savedSlide && view.pendingText ? insertText(savedSlide, view.pendingText) : savedSlide
  );
  const selected = activeSlide?.objects.find(
    (object) => object.id === view.selectedTextId,
  );
  const selectedText = selected?.type === "TextObject" ? selected : undefined;
  return { activeIndex, activeSlide, selectedText };
}

export { createEditorView, selectWorkspace };
export type { EditorView, EditPhase, SlideMenu };
