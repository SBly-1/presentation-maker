import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  addEditorChangeHandler,
  applyTextLayout,
  commitName,
  changeSlide,
  commitText,
  dispatch,
  startTextInsertion,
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
import {
  resizeObject,
  updateTextAlignment,
  updateTextObjectContent,
  updateTextObjectStyle,
} from "../domain/lib/objects";
import { listenForChange } from "../features/slide/listenForChange";
import { selectWorkspace } from "../view/editorView";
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

  it("сохраняет каждое подтверждённое название отдельным шагом", () => {
    commitName("План");
    commitName("План 2");
    undo();
    expect(getState()?.name).toBe("План");
    commitName("План 3");
    expect(getCanRedo()).toBe(false);
    undo();
    expect(getState()?.name).toBe("План");
    undo();
    expect(getState()).toEqual(original);
    expect(getCanUndo()).toBe(false);
  });

  it("не уведомляет подписчиков и сохраняет redo при подтверждении прежних значений", () => {
    const slide = insertText(first);
    const id = slide.objects[0]!.id;
    const saved = updateTextObjectContent(slide, id, "Сохранено");
    setInitialState(replaceSlide(original, saved));
    commitName("Доклад");
    undo();
    setSelectedTextId(id);
    const render = vi.fn();
    const unsubscribe = addEditorChangeHandler(render);
    try {
      commitName(original.name);
      commitText(id, "Сохранено", 120);
      expect(render).not.toHaveBeenCalled();
      expect(getState()?.slides[0]).toEqual(saved);
      expect(getHistoryState()).toEqual({ canUndo: false, canRedo: true });
    } finally {
      unsubscribe();
    }
  });

  it("сохраняет новую надпись с текстом и высотой одним действием", () => {
    startTextInsertion();
    const text = getEditorView().pendingText!;
    expect(getState()).toEqual(original);
    expect(getCanUndo()).toBe(false);
    const render = vi.fn();
    const unsubscribe = addEditorChangeHandler(render);
    try {
      commitText(text.id, "Первая\nВторая\nТретья", 90);
      expect(render).toHaveBeenCalledTimes(1);
    } finally {
      unsubscribe();
    }
    const result = getState();
    expect(result?.slides[0]!.objects[0]).toMatchObject({
      id: text.id, text: "Первая\nВторая\nТретья", height: 90,
    });
    expect(getEditorView().pendingText).toBeNull();
    undo();
    expect(getState()).toEqual(original);
    expect(getCanUndo()).toBe(false);
    redo();
    expect(getState()).toEqual(result);
  });

  it("сохраняет выравнивание черновика вместе с текстом и отдельно отменяет его смену", () => {
    startTextInsertion();
    const { activeSlide, selectedText } = selectWorkspace(original, getEditorView());
    const id = selectedText!.id;
    const center = { textAlign: "center", verticalAlign: "middle" } as const;
    changeSlide(updateTextAlignment(activeSlide!, id, center));
    expect(getState()).toEqual(original);
    expect(getCanUndo()).toBe(false);
    commitText(id, "Пример", 48);
    const saved = getState()!;
    expect(saved.slides[0]!.objects[0]).toMatchObject(center);
    changeSlide(updateTextAlignment(saved.slides[0]!, id, {
      textAlign: "center", verticalAlign: "bottom",
    }));
    const moved = getState();
    undo();
    expect(getState()).toEqual(saved);
    undo();
    expect(getState()).toEqual(original);
    expect(getCanUndo()).toBe(false);
    redo();
    redo();
    expect(getState()).toEqual(moved);
  });

  it("не меняет историю при изменении размеров и отмене пустой надписи", () => {
    commitName("Доклад");
    undo();
    startTextInsertion();
    const { activeSlide, selectedText } = selectWorkspace(original, getEditorView());
    changeSlide(resizeObject(activeSlide!, selectedText!.id, 240, 100));
    expect(getEditorView().pendingText).toMatchObject({ width: 240, height: 100 });
    expect(getState()).toEqual(original);
    setSelectedTextId(null);
    expect(getEditorView().pendingText).toBeNull();
    expect(getHistoryState()).toEqual({ canUndo: false, canRedo: true });
    redo();
    expect(getState()?.name).toBe("Доклад");
    expect(getState()?.slides[0]!.objects).toEqual([]);
  });

  it("отменяет переименование после пустой вставки с первого раза", () => {
    startTextInsertion();
    commitName("Доклад");
    expect(getEditorView().pendingText).toBeNull();
    expect(getState()?.name).toBe("Доклад");
    undo();
    expect(getState()).toEqual(original);
    expect(getHistoryState()).toEqual({ canUndo: false, canRedo: true });
  });

  it("при повторе действия не переносит пустую надпись в восстановленный слайд", () => {
    commitName("Доклад");
    undo();
    startTextInsertion();
    const id = getEditorView().pendingText!.id;
    redo();
    commitText(id, "Устаревшее поле", 70);
    expect(getEditorView().pendingText).toBeNull();
    expect(getEditorView().selectedTextId).toBeNull();
    expect(getState()).toEqual(updatePresentationName(original, "Доклад"));
  });

  it("отменяет очистку существующей надписи за одно действие", () => {
    const slide = insertText(first);
    const id = slide.objects[0]!.id;
    const initial = replaceSlide(original, updateTextObjectContent(slide, id, "Важно"));
    setInitialState(initial);
    setSelectedTextId(id);
    commitText(id, "  ", 48);
    expect(getState()?.slides[0]!.objects).toEqual([]);
    undo();
    expect(getState()).toEqual(initial);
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

  it("отменяет и повторяет подтверждённые углы градиента по одному", () => {
    const colors = ["#ffffff", "#111111"];
    const gradient = (angle: number) => setSlideBackgroundGradient(first, colors, angle);
    const start = replaceSlide(original, gradient(135));
    setInitialState(start);
    changeSlide(gradient(311));
    changeSlide(gradient(0));
    expect(getEditorView().draftSlide).toBeNull();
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

  it("применяет цвет текста только при подтверждении в палитре", () => {
    const slide = insertText(first);
    const text = slide.objects[0]!;
    if (text.type !== "TextObject") throw new Error("Ожидался текст");
    const base = updateTextObjectContent(slide, text.id, "Доклад");
    const start = replaceSlide(original, base);
    setInitialState(start);
    setSelectedTextId(text.id);
    const input = Object.assign(new EventTarget(), { value: text.fontColor });
    const stop = listenForChange(input, (color) => {
      changeSlide(updateTextObjectStyle(base, text.id, text.fontFamily, text.fontSize, color));
    });
    const render = vi.fn();
    const unsubscribe = addEditorChangeHandler(render);
    try {
      for (const color of ["#aa1111", "#990033", "#ff1122"]) {
        input.value = color;
        input.dispatchEvent(new Event("input"));
      }
      expect(render).not.toHaveBeenCalled();
      expect(getState()).toEqual(start);
      expect(getEditorView().draftSlide).toBeNull();
      expect(getCanUndo()).toBe(false);
      input.dispatchEvent(new Event("change"));
      expect(render).toHaveBeenCalledTimes(1);
    } finally {
      stop?.();
      unsubscribe();
    }
    const result = getState();
    expect(result?.slides[0]!.objects[0]).toMatchObject({ fontColor: "#ff1122" });
    undo();
    expect(getState()).toEqual(start);
    expect(getCanUndo()).toBe(false);
    redo();
    expect(getState()).toEqual(result);
  });

  it("отменяет выбор сплошного цвета и восстанавливает весь предыдущий градиент", () => {
    const base = setSlideBackgroundGradient(first, ["#145670", "#fe4e72"], 219);
    const start = replaceSlide(original, base);
    setInitialState(start);
    const chosen = setSlideBackgroundColor(base, "#ff1122");
    changeSlide(chosen);
    undo();
    expect(getState()).toEqual(start);
    expect(getCanUndo()).toBe(false);
    redo();
    expect(getState()?.slides[0]).toEqual(chosen);
  });

  it("сохраняет повтор при закрытии палитры без подтверждения", () => {
    const end = setSlideBackgroundColor(first, "#454545");
    changeSlide(end);
    undo();
    const input = Object.assign(new EventTarget(), { value: "#ab03ed" });
    const stop = listenForChange(input, (color) => changeSlide(setSlideBackgroundColor(first, color)));
    input.dispatchEvent(new Event("input"));
    input.dispatchEvent(new Event("blur"));
    stop?.();
    expect(getEditorView().draftSlide).toBeNull();
    expect(getState()).toEqual(original);
    expect(getHistoryState()).toEqual({ canUndo: false, canRedo: true });
    redo();
    expect(getState()?.slides[0]).toEqual(end);
  });

  it("отменяет предпросмотр размера шрифта без записи в историю", () => {
    const slide = insertText(first);
    const id = slide.objects[0]!.id;
    const base = updateTextObjectContent(slide, id, "Заголовок");
    const start = replaceSlide(original, base);
    setInitialState(start);
    const preview = updateTextObjectStyle(base, id, "Arial", 42, "#333333");
    changeSlide(preview, "preview");
    expect(getEditorView().draftSlide).toEqual(preview);
    expect(getState()).toEqual(start);
    expect(getCanUndo()).toBe(false);
    changeSlide(base, "cancel");
    expect(getEditorView().draftSlide).toBeNull();
    expect(getState()).toEqual(start);
    expect(getCanUndo()).toBe(false);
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
    startTextInsertion();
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
