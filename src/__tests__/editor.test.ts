import { describe, expect, it } from "vitest";
import { createTestPresentation } from "../data";
import {
  changeSlide,
  getEditorView,
  getState,
  setActiveSlideId,
  setImageStatus,
  setInitialState,
  setPreviewSlideIndex,
  setSelectedTextId,
  setSlideMenu,
} from "../editor";
import { addTextObject } from "../domain/lib/objects";
import { createDefaultSlide, savePresentation } from "../domain/lib/presentation";
import { setSlideBackgroundGradient } from "../domain/lib/slide";
import { selectWorkspace } from "../view/editorView";

describe("Состояние интерфейса", () => {
  it("показывает черновик отдельно от сохраняемого документа", () => {
    const model = createTestPresentation();
    const slide = model.slides[1]!;
    const json = savePresentation(model);
    setInitialState(model);
    setActiveSlideId(slide.id);
    setImageStatus("loading");
    setSlideMenu({ slideId: slide.id, x: 24, y: 40 });
    const draft = setSlideBackgroundGradient(slide, ["#ffffff", "#777777"], 90);
    changeSlide(draft, "preview");
    const view = getEditorView();
    const workspace = selectWorkspace(model, view);
    expect(workspace.activeIndex).toBe(1);
    expect(workspace.activeSlide).toEqual(draft);
    expect(workspace.activeSlide?.objects).not.toBe(draft.objects);
    view.draftSlide!.objects.length = 0;
    view.slideMenu!.x = 60;
    expect(getEditorView().draftSlide).toEqual(draft);
    expect(getEditorView().slideMenu?.x).toBe(24);
    expect(savePresentation(getState()!)).toBe(json);
    expect(getState()).toEqual(model);
  });
});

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
    expect(getState()).toEqual(presentation);
  });

  it("игнорирует переход за границы презентации", () => {
    const presentation = createTestPresentation();
    setInitialState(presentation);
    setPreviewSlideIndex(0);
    setPreviewSlideIndex(-1);
    setPreviewSlideIndex(presentation.slides.length);
    expect(getEditorView().previewSlideIndex).toBe(0);

    setInitialState({ id: presentation.id, name: presentation.name, slides: [] });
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
