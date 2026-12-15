import { describe, expect, it } from "vitest";
import { createTestPresentation } from "../data";
import {
  getEditorView,
  getState,
  setActiveSlideId,
  setInitialState,
  setPreviewSlideIndex,
  setSelectedTextId,
} from "../editor";
import { addTextObject } from "../shared/lib/objects";
import { createDefaultSlide } from "../shared/lib/presentation";

describe("Предпросмотр", () => {
  it("перелистывает слайды, сохраняя выбор в редакторе и саму презентацию", () => {
    const presentation = createTestPresentation();
    const second = presentation.slides[1]!;
    setInitialState(presentation);
    setActiveSlideId(second.id);
    setPreviewSlideIndex(1);
    setPreviewSlideIndex(2);
    expect(getEditorView().previewSlideIndex).toBe(2);
    setPreviewSlideIndex(null);
    expect(getEditorView().activeSlideId).toBe(second.id);
    expect(getEditorView().previewSlideIndex).toBeNull();
    expect(getState()).toBe(presentation);
  });

  it("игнорирует переход за границы презентации", () => {
    const presentation = createTestPresentation();
    setInitialState(presentation);
    setPreviewSlideIndex(0);
    setPreviewSlideIndex(-1);
    setPreviewSlideIndex(presentation.slides.length);
    expect(getEditorView().previewSlideIndex).toBe(0);

    setInitialState({ ...presentation, slides: [] });
    setPreviewSlideIndex(0);
    expect(getEditorView().previewSlideIndex).toBeNull();
  });

  it("завершает редактирование и удаляет пустую надпись при запуске показа", () => {
    const slide = addTextObject(
      createDefaultSlide("Первый"), " ", 50, 50, 100, 40, "Arial", 20, "#333333",
    );
    setInitialState({ id: "demo", name: "Тест", slides: [slide] });
    setSelectedTextId(slide.objects[0]!.id);
    setPreviewSlideIndex(0);
    expect(getEditorView().selectedTextId).toBeNull();
    expect(getState()?.slides[0]?.objects).toEqual([]);
    expect(slide.objects).toHaveLength(1);
  });
});
