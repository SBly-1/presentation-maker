import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  addEditorChangeHandler,
  applyTextLayout,
  changeName,
  changeSlide,
  changeText,
  dispatch,
  endTyping,
  getCanRedo,
  getCanUndo,
  getEditorView,
  getHistoryState,
  getState,
  redo,
  setActiveSlideId,
  setInitialState,
  setPreviewSlideIndex,
  setSelectedTextId,
  undo,
} from "../editor";
import { insertText } from "../domain/lib/insertText";
import { deepClone } from "../domain/lib/deepClone";
import { resizeObject, updateTextObjectContent } from "../domain/lib/objects";
import {
  createPresentation,
  replaceSlide,
  updatePresentationName,
} from "../domain/lib/presentation";
import {
  addSlide,
  removeSlides,
  setSlideBackgroundColor,
  setSlideBackgroundGradient,
} from "../domain/lib/slide";

describe("История редактора", () => {
  const original = createPresentation("Проект");
  const first = original.slides[0]!;

  beforeEach(() => setInitialState(original));

  it("изолирует загруженный документ, обе части истории и вложенные цвета", () => {
    const gradient = setSlideBackgroundGradient(first, ["#ff0000", "#0000ff"], 45);
    const source = replaceSlide(original, gradient);
    const expected = deepClone(source);
    setInitialState(source);
    source.slides.length = 0;
    const before = getState()!;
    expect(before).toEqual(expected);
    dispatch(updatePresentationName, "План");
    const after = getState()!;
    const background = before.slides[0]!.background;
    if (background.type !== "gradient") throw new Error("Ожидался градиент");
    background.colors[0] = "#ffffff";
    undo();
    expect(getState()).toEqual(expected);
    expect(getState()!.slides[0]!.background).not.toBe(background);
    after.slides.length = 0;
    redo();
    expect(getState()).toEqual(updatePresentationName(expected, "План"));
  });

  it("объединяет набор названия до потери фокуса и начинает новый ввод после отмены", () => {
    changeName("П");
    changeName("План");
    endTyping();
    changeName("План 2");
    undo();
    expect(getState()?.name).toBe("План");
    changeName("План 3");
    expect(getCanRedo()).toBe(false);
    undo();
    expect(getState()?.name).toBe("План");
    undo();
    expect(getState()).toEqual(original);
    expect(getCanUndo()).toBe(false);
  });

  it("убирает пустую правку, когда название вернули к исходному за один ввод", () => {
    changeName("Черновик");
    changeName(original.name);
    expect(getCanUndo()).toBe(false);
    changeName("Доклад");
    undo();
    expect(getState()).toEqual(original);
  });

  it("отменяет набор текста вместе с изменением высоты, отдельно от вставки", () => {
    const slide = insertText(first);
    const id = slide.objects[0]!.id;
    changeSlide(slide);
    setSelectedTextId(id);
    changeText(id, "Т");
    changeText(id, "Текст");
    applyTextLayout(resizeObject(getState()!.slides[0]!, id, 300, 80));
    const result = getState();
    undo();
    expect(getState()?.slides[0]).toEqual(slide);
    undo();
    expect(getState()).toEqual(original);
    redo();
    redo();
    expect(getState()).toEqual(result);
  });

  it("не возвращает брошенную пустую надпись с изменёнными размерами", () => {
    const slide = insertText(first);
    const id = slide.objects[0]!.id;
    dispatch(updatePresentationName, "Доклад");
    changeSlide(slide);
    setSelectedTextId(id);
    changeSlide(resizeObject(slide, id, 240, 100));
    setSelectedTextId(null);
    expect(getState()?.slides[0]).toEqual(first);
    undo();
    expect(getState()).toEqual(original);
    expect(getCanUndo()).toBe(false);
  });

  it("сохраняет повторы при подтверждении равной копии слайда", () => {
    changeSlide(setSlideBackgroundColor(first, "#123456"));
    undo();
    changeSlide(deepClone(first));
    expect(getHistoryState()).toEqual({ canUndo: false, canRedo: true });
  });

  it("сбрасывает обе части истории при загрузке другой презентации", () => {
    dispatch(updatePresentationName, "План");
    dispatch(addSlide, "Итоги");
    undo();
    expect(getHistoryState()).toEqual({ canUndo: true, canRedo: true });

    const next = createPresentation("Доклад");
    setInitialState(next);
    expect(getHistoryState()).toEqual({ canUndo: false, canRedo: false });
    undo();
    redo();
    expect(getState()).toEqual(next);
  });

  it("отменяет действия в обратном порядке и повторяет в исходном", () => {
    dispatch(updatePresentationName, "План");
    const renamed = getState();
    dispatch(replaceSlide, setSlideBackgroundColor(first, "#abcdef"));
    const colored = getState();
    expect(getCanUndo()).toBe(true);
    expect(getCanRedo()).toBe(false);

    undo();
    expect(getState()).toEqual(renamed);
    undo();
    expect(getState()).toEqual(original);
    expect(getCanUndo()).toBe(false);
    expect(getCanRedo()).toBe(true);
    redo();
    expect(getState()).toEqual(renamed);
    redo();
    expect(getState()).toEqual(colored);
    expect(getCanRedo()).toBe(false);
  });

  it("очищает повторы после новой правки, сохраняя более ранние действия", () => {
    dispatch(updatePresentationName, "План");
    dispatch(addSlide, "Итоги");
    undo();
    dispatch(updatePresentationName, "Отчёт");
    expect(getCanRedo()).toBe(false);
    redo();
    expect(getState()?.name).toBe("Отчёт");
    expect(getState()?.slides).toHaveLength(1);
    undo();
    expect(getState()?.name).toBe("План");
    undo();
    expect(getState()).toEqual(original);
  });

  it("отменяет каждое перетаскивание угла градиента целиком", () => {
    const colors = ["#ffffff", "#111111"];
    const gradient = (angle: number) => setSlideBackgroundGradient(first, colors, angle);
    const start = replaceSlide(original, gradient(135));
    setInitialState(start);
    for (const angle of [190, 246, 289, 311]) {
      changeSlide(gradient(angle), "preview");
      expect(getEditorView().draftSlide).toEqual(gradient(angle));
      expect(getState()).toEqual(start);
      expect(getCanUndo()).toBe(false);
    }
    changeSlide(gradient(311), "commit");
    expect(getEditorView().draftSlide).toBeNull();
    changeSlide(gradient(240), "preview");
    changeSlide(gradient(0), "commit");
    undo();
    expect(getState()?.slides[0]).toEqual(gradient(311));
    undo();
    expect(getState()).toEqual(start);
    expect(getCanUndo()).toBe(false);
    redo();
    expect(getState()?.slides[0]).toEqual(gradient(311));
    redo();
    expect(getState()?.slides[0]).toEqual(gradient(0));
    expect(getCanRedo()).toBe(false);
  });

  it("сохраняет итог палитры и восстанавливает весь предыдущий градиент", () => {
    const base = setSlideBackgroundGradient(first, ["#145670", "#fe4e72"], 219);
    const start = replaceSlide(original, base);
    setInitialState(start);
    for (const color of ["#aa1111", "#990033", "#ff1122"]) {
      changeSlide(setSlideBackgroundColor(base, color), "preview");
    }
    const chosen = setSlideBackgroundColor(base, "#ff1122");
    changeSlide(chosen, "commit");
    undo();
    expect(getState()).toEqual(start);
    expect(getCanUndo()).toBe(false);
    redo();
    expect(getState()?.slides[0]).toEqual(chosen);
  });

  it("не трогает историю при отмене палитры или возврате к исходному значению", () => {
    const end = setSlideBackgroundColor(first, "#454545");
    changeSlide(end);
    undo();
    changeSlide(setSlideBackgroundColor(first, "#ab03ed"), "preview");
    changeSlide(setSlideBackgroundColor(first, "#ffffff"), "cancel");
    expect(getEditorView().draftSlide).toBeNull();
    expect(getState()).toEqual(original);
    expect(getHistoryState()).toEqual({ canUndo: false, canRedo: true });
    redo();
    expect(getState()?.slides[0]).toEqual(end);
  });

  it("сохраняет повтор при навигации, показе и операции без изменений", () => {
    const presentation = addSlide(original);
    setInitialState(presentation);
    dispatch(updatePresentationName, "План");
    undo();
    setActiveSlideId(presentation.slides[1]!.id);
    setPreviewSlideIndex(0);
    setPreviewSlideIndex(null);
    dispatch((current) => current, null);
    expect(getHistoryState()).toEqual({ canUndo: false, canRedo: true });
    redo();
    expect(getState()?.name).toBe("План");
  });

  it("восстанавливает активный слайд при добавлении и удалении", () => {
    dispatch(addSlide, "Итоги", (updated) => updated.slides[1]!.id);
    const secondId = getState()!.slides[1]!.id;
    undo();
    expect(getEditorView().activeSlideId).toBe(first.id);
    redo();
    expect(getEditorView().activeSlideId).toBe(secondId);
    dispatch(removeSlides, [secondId], () => first.id);
    undo();
    expect(getEditorView().activeSlideId).toBe(secondId);
    redo();
    expect(getEditorView().activeSlideId).toBe(first.id);
  });

  it("возвращает единственный слайд после удаления и снова убирает его", () => {
    dispatch(removeSlides, [first.id], () => null);
    undo();
    expect(getState()).toEqual(original);
    expect(getEditorView().activeSlideId).toBe(first.id);
    redo();
    expect(getState()?.slides).toEqual([]);
    expect(getEditorView().activeSlideId).toBeNull();
  });

  it("не оставляет шаг для пустой надписи, убранной при снятии выделения", () => {
    dispatch(updatePresentationName, "Доклад");
    const slide = insertText(first);
    dispatch(replaceSlide, slide);
    setSelectedTextId(slide.objects[0]!.id);
    setSelectedTextId(null);
    expect(getState()?.slides[0]).toEqual(first);
    undo();
    expect(getState()).toEqual(original);
    expect(getCanUndo()).toBe(false);
  });

  it("отменяет ввод и автоматическое увеличение высоты за один шаг", () => {
    const slide = insertText(first);
    const text = slide.objects[0]!;
    const initial = replaceSlide(original, slide);
    setInitialState(initial);
    setSelectedTextId(text.id);
    const edited = updateTextObjectContent(slide, text.id, "Первая\nВторая\nТретья");
    const resized = resizeObject(edited, text.id, text.width, 100);
    dispatch(replaceSlide, edited);
    applyTextLayout(resized);
    undo();
    expect(getState()).toEqual(initial);
    expect(getCanUndo()).toBe(false);
    redo();
    expect(getState()?.slides[0]).toEqual(resized);
  });

  it("не меняет презентацию и историю во время показа", () => {
    dispatch(updatePresentationName, "План");
    dispatch(updatePresentationName, "Доклад");
    undo();
    setPreviewSlideIndex(0);
    undo();
    expect(getState()?.name).toBe("План");
    redo();
    expect(getState()?.name).toBe("План");
    setPreviewSlideIndex(null);
    redo();
    expect(getState()?.name).toBe("Доклад");
  });

  it("позволяет независимо подписаться на изменения и отписаться", () => {
    const render = vi.fn();
    const sync = vi.fn(getHistoryState);
    const stopRender = addEditorChangeHandler(render);
    const stopSync = addEditorChangeHandler(sync);
    try {
      dispatch(updatePresentationName, "План");
      expect(sync).toHaveLastReturnedWith({ canUndo: true, canRedo: false });
      undo();
      expect(sync).toHaveLastReturnedWith({ canUndo: false, canRedo: true });
      stopSync();
      redo();
      expect(render).toHaveBeenCalledTimes(3);
      expect(sync).toHaveBeenCalledTimes(2);
    } finally {
      stopRender();
      stopSync();
    }
  });
});
