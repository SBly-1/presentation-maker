import type { Presentation } from "./domain/types/presentation";
import { createDefaultSlide, createPresentation } from "./domain/lib/presentation";
import { addTextObject } from "./domain/lib/objects";
import { setSlideBackgroundColor } from "./domain/lib/slide";

function createTestPresentation(): Presentation {
  const presentation = createPresentation("Тестовая презентация");
  let slide1 = presentation.slides[0];
  if (slide1 === undefined) {
    throw new Error("В новой презентации отсутствует первый слайд");
  }
  slide1 = setSlideBackgroundColor(slide1, "#f0f0f0");
  slide1 = addTextObject(
    slide1,
    "Добро пожаловать!",
    50,
    50,
    400,
    60,
    "Arial",
    32,
    "#333333",
  );
  slide1 = addTextObject(
    slide1,
    "Лабораторная работа #2",
    50,
    120,
    400,
    40,
    "Arial",
    20,
    "#666666",
  );

  let slide2 = createDefaultSlide("Список");
  slide2 = setSlideBackgroundColor(slide2, "#ffffff");
  slide2 = addTextObject(
    slide2,
    "Список задач:",
    50,
    50,
    300,
    40,
    "Arial",
    24,
    "#000000",
  );
  slide2 = addTextObject(
    slide2,
    "1. Разработать интерфейс",
    50,
    100,
    300,
    30,
    "Arial",
    18,
    "#333333",
  );
  slide2 = addTextObject(
    slide2,
    "2. Добавить интерактивность",
    50,
    140,
    300,
    30,
    "Arial",
    18,
    "#333333",
  );
  slide2 = addTextObject(
    slide2,
    "3. Выделить общие компоненты",
    50,
    180,
    300,
    30,
    "Arial",
    18,
    "#333333",
  );

  let slide3 = createDefaultSlide("Итоги");
  slide3 = setSlideBackgroundColor(slide3, "#e8f5e9");
  slide3 = addTextObject(
    slide3,
    "Итоги работы:",
    50,
    50,
    300,
    40,
    "Arial",
    24,
    "#2e7d32",
  );
  slide3 = addTextObject(
    slide3,
    "Готово!",
    50,
    120,
    200,
    60,
    "Arial",
    36,
    "#4caf50",
  );

  presentation.slides = [slide1, slide2, slide3];
  return presentation;
}

export { createTestPresentation };
