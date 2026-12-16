import { describe, it, expect } from "vitest";
import { deepClone } from "../domain/lib/deepClone";
import {
  createPresentation,
  updatePresentationName,
  replaceSlide,
  savePresentation,
  loadPresentation,
} from "../domain/lib/presentation";
import { addSlide } from "../domain/lib/slide";
import type { Presentation } from "../domain/types/presentation";
import type { Slide } from "../domain/types/slide";

function createTestPresentation(): Presentation {
  return {
    id: "presentation-1",
    name: "Учебная презентация",
    slides: [
      {
        id: "slide-1",
        name: "Первый слайд",
        background: {
          type: "gradient",
          colors: ["#ff0000", "#0000ff"],
          angle: 45,
        },
        objects: [
          {
            id: "text-1",
            type: "TextObject",
            text: 'Текст с "кавычками"\nи переносом строки',
            x: 10,
            y: 20,
            width: 300,
            height: 80,
            fontFamily: "Arial",
            fontSize: 24,
            fontColor: "#112233",
          },
          {
            id: "image-1",
            type: "ImageObject",
            imageUrl: "images/photo.png",
            x: 40,
            y: 100,
            width: 200,
            height: 150,
          },
        ],
      },
      {
        id: "slide-2",
        name: "Второй слайд",
        background: { type: "image", src: "images/background.png" },
        objects: [],
      },
    ],
  };
}

describe("createPresentation", () => {
  it("создаёт презентацию с переданным названием", () => {
    const presentation = createPresentation("Моя презентация");
    expect(presentation.name).toBe("Моя презентация");
    expect(typeof presentation.id).toBe("string");
    expect(presentation.id).not.toBe("");
    expect(presentation.slides.length).toBe(1);
    expect(typeof presentation.slides[0]?.id).toBe("string");
    expect(presentation.slides[0]?.id).not.toBe("");
    expect(presentation.slides[0]?.id).not.toBe(presentation.id);
    expect(presentation.slides[0]?.name).toBe("Слайд 1");
    expect(presentation.slides[0]?.background).toEqual({ type: "none" });
    expect(presentation.slides[0]?.objects).toEqual([]);
  });
  it("создаёт независимые презентации", () => {
    const first = createPresentation("Моя презентация");
    const before = JSON.stringify(first);
    const second = createPresentation("Моя презентация");
    expect(first.id).not.toBe(second.id);
    expect(first.slides[0]?.id).not.toBe(second.slides[0]?.id);
    expect(first.slides).not.toBe(second.slides);
    expect(first.slides[0]).not.toBe(second.slides[0]);
    expect(first.slides[0]?.background).not.toBe(second.slides[0]?.background);
    expect(first.slides[0]?.objects).not.toBe(second.slides[0]?.objects);
    expect(JSON.stringify(first)).toBe(before);
  });
});

describe("updatePresentationName", () => {
  it("не создаёт новую версию для прежнего названия", () => {
    const original = createTestPresentation();
    expect(updatePresentationName(original, original.name)).toBe(original);
  });

  it("изменяет название, сохраняя исходную презентацию", () => {
    const original = createTestPresentation();
    const before = JSON.stringify(original);
    const updated = updatePresentationName(original, "Новое название");
    expect(updated).not.toBe(original);
    expect(updated.name).toBe("Новое название");
    expect(updated.id).toBe(original.id);
    expect(updated.slides).toEqual(original.slides);
    expect(updated.slides).not.toBe(original.slides);
    const slide = updated.slides[0]!;
    if (slide.background.type !== "gradient") throw new Error("Ожидался градиент");
    slide.background.colors[0] = "#abcdef";
    slide.objects[0]!.x = 500;
    expect(JSON.stringify(original)).toBe(before);
  });

  it("позволяет установить пустое название", () => {
    const original = createTestPresentation();
    const before = JSON.stringify(original);
    const updated = updatePresentationName(original, "");
    expect(updated).not.toBe(original);
    const expected = createTestPresentation();
    expected.name = "";
    expect(updated).toEqual(expected);
    expect(JSON.stringify(original)).toBe(before);
  });
});

describe("replaceSlide", () => {
  const updatedSlide: Slide = {
    id: "slide-2",
    name: "Обновлённый слайд",
    background: { type: "color", color: "#ff0000" },
    objects: [],
  };

  it("заменяет слайд по ID, сохраняя порядок и исходную презентацию", () => {
    const original = createTestPresentation();
    const before = JSON.stringify(original);
    const updated = replaceSlide(original, updatedSlide);

    expect(updated).not.toBe(original);
    expect(updated.slides).not.toBe(original.slides);
    expect(updated.id).toBe(original.id);
    expect(updated.name).toBe(original.name);
    expect(updated.slides).toHaveLength(2);
    expect(updated.slides[0]).toEqual(original.slides[0]);
    expect(updated.slides[0]).not.toBe(original.slides[0]);
    expect(updated.slides[0]?.objects[0]).not.toBe(original.slides[0]?.objects[0]);
    expect(updated.slides[1]).toEqual(updatedSlide);
    expect(updated.slides[1]).not.toBe(updatedSlide);
    expect(updated.slides[1]?.background).not.toBe(updatedSlide.background);
    expect(updated.slides[1]?.objects).not.toBe(updatedSlide.objects);
    expect(JSON.stringify(original)).toBe(before);
  });

  it("не создаёт новую версию при передаче того же слайда", () => {
    const original = createTestPresentation();
    expect(replaceSlide(original, original.slides[0]!)).toBe(original);
    expect(replaceSlide(original, deepClone(original.slides[0]!))).toBe(original);
  });

  it("сохраняет содержимое презентации при неизвестном ID", () => {
    const original = createTestPresentation();
    const missing = deepClone(updatedSlide);
    missing.id = "slide-20";
    expect(replaceSlide(original, missing)).toBe(original);
  });

  it("не добавляет слайд в пустую презентацию", () => {
    const original = createTestPresentation();
    original.slides = [];
    const updated = replaceSlide(original, updatedSlide);
    expect(updated.slides).toEqual([]);
  });
});

describe("savePresentation", () => {
  it("сохраняет все данные презентации в JSON без изменения исходных данных", () => {
    const original = createTestPresentation();
    const before = JSON.stringify(original);
    const json = savePresentation(original);
    expect(typeof json).toBe("string");
    expect(JSON.parse(json)).toEqual(original);
    expect(JSON.stringify(original)).toBe(before);
  });

  it("сохраняет презентацию без слайдов", () => {
    const original = createTestPresentation();
    original.slides = [];
    const before = JSON.stringify(original);
    const json = savePresentation(original);
    expect(JSON.parse(json)).toEqual(original);
    expect(JSON.stringify(original)).toBe(before);
  });
});

describe("loadPresentation", () => {
  it("не переносит выбранный слайд из старого файла в модель и сохранённый JSON", () => {
    const original = createTestPresentation();
    const { id, name, slides } = original;
    const legacy = { id, name, slides, activeSlideId: "slide-2" };
    const loaded = loadPresentation(JSON.stringify(legacy));
    expect(loaded).toEqual(original);
    expect(JSON.parse(savePresentation(loaded))).toEqual(original);
    expect(JSON.parse(savePresentation(legacy))).toEqual(original);
  });

  it("переносит imageUrl старого фона в src, сохраняя объекты и градиент", () => {
    const original = createTestPresentation();
    const json = JSON.stringify(original, (key, value) =>
      key === "background" && value.type === "image"
        ? { type: "image", imageUrl: value.src }
        : value,
    );
    const loaded = loadPresentation(json);
    expect(loaded).toEqual(original);
    expect(JSON.parse(savePresentation(loaded))).toEqual(original);
  });

  it("предпочитает src, если у фона есть оба поля", () => {
    const original = createTestPresentation();
    const json = JSON.stringify(original, (key, value) =>
      key === "background" && value.type === "image"
        ? { type: "image", src: value.src, imageUrl: "images/old.png" }
        : value,
    );
    expect(loadPresentation(json)).toEqual(original);
  });

  it("загружает фон, текст и изображения из JSON", () => {
    const original = createTestPresentation();
    const json = JSON.stringify(original);
    const loaded = loadPresentation(json);
    expect(loaded).toEqual(original);
    expect(loaded).not.toBe(original);
    expect(loaded.slides).not.toBe(original.slides);
    expect(loaded.slides[0]?.background).not.toBe(
      original.slides[0]?.background,
    );
    expect(loaded.slides[0]?.objects).not.toBe(original.slides[0]?.objects);
    expect(JSON.stringify(original)).toBe(json);
  });

  it("загружает презентацию без слайдов", () => {
    const original = createTestPresentation();
    original.slides = [];
    const json = JSON.stringify(original);
    const loaded = loadPresentation(json);
    expect(loaded).toEqual(original);
    expect(loaded.slides).not.toBe(original.slides);
    expect(JSON.stringify(original)).toBe(json);
  });

  it("восстанавливает презентацию после сохранения без потери данных", () => {
    const original = createTestPresentation();
    const before = JSON.stringify(original);
    const loaded = loadPresentation(savePresentation(original));
    expect(loaded).toEqual(original);
    expect(loaded).not.toBe(original);
    expect(loaded.slides).not.toBe(original.slides);
    expect(JSON.stringify(original)).toBe(before);
  });

  it("выбрасывает SyntaxError при некорректном JSON", () => {
    expect(() => loadPresentation("{invalid json}")).toThrow(SyntaxError);
  });
});

describe("addSlide", () => {
  it("добавляет слайд с переданным именем в конец списка", () => {
    const original = createTestPresentation();
    const before = JSON.stringify(original);
    const updated = addSlide(original, "Заключение");
    const newSlide = updated.slides[original.slides.length];
    expect(updated).not.toBe(original);
    expect(updated.slides).not.toBe(original.slides);
    expect(updated.id).toBe(original.id);
    expect(updated.name).toBe(original.name);
    expect(updated.slides.length).toBe(3);
    expect(updated.slides.slice(0, original.slides.length)).toEqual(
      original.slides,
    );
    expect(typeof newSlide?.id).toBe("string");
    expect(newSlide?.id).not.toBe("");
    expect(original.slides.some((slide) => slide.id === newSlide?.id)).toBe(
      false,
    );
    expect(newSlide?.name).toBe("Заключение");
    expect(newSlide?.background).toEqual({ type: "none" });
    expect(newSlide?.objects).toEqual([]);
    expect(JSON.stringify(original)).toBe(before);
  });

  it("задаёт имя по количеству существующих слайдов, если имя не передано", () => {
    const original = createTestPresentation();
    const before = JSON.stringify(original);
    const updated = addSlide(original);
    expect(updated).not.toBe(original);
    expect(updated.slides).not.toBe(original.slides);
    expect(updated.slides.length).toBe(3);
    expect(updated.slides[2]?.name).toBe("Слайд 3");
    expect(updated.slides.slice(0, 2)).toEqual(original.slides);
    expect(JSON.stringify(original)).toBe(before);
  });

  it("добавляет первый слайд в презентацию с пустым списком слайдов", () => {
    const original = createTestPresentation();
    original.slides = [];
    const before = JSON.stringify(original);
    const updated = addSlide(original);
    expect(updated).not.toBe(original);
    expect(updated.slides).not.toBe(original.slides);
    expect(updated.id).toBe(original.id);
    expect(updated.name).toBe(original.name);
    expect(updated.slides.length).toBe(1);
    expect(updated.slides[0]?.name).toBe("Слайд 1");
    expect(updated.slides[0]?.background).toEqual({ type: "none" });
    expect(updated.slides[0]?.objects).toEqual([]);
    expect(JSON.stringify(original)).toBe(before);
  });
});
