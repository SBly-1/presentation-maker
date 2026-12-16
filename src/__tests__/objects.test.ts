import { describe, it, expect, vi } from "vitest";
import { deepClone } from "../domain/lib/deepClone";
import {
  addTextObject,
  addImageObject,
  removeObject,
  removeObjects,
  moveObject,
  moveObjectsBy,
  resizeObject,
  getTextAlignment,
  updateTextAlignment,
  updateTextObjectContent,
  updateTextObjectStyle,
} from "../domain/lib/objects";
import { loadPresentation, savePresentation } from "../domain/lib/presentation";
import type { Slide } from "../domain/types/slide";

function createTestSlide(): Slide {
  return {
    id: "slide-1",
    name: "Тестовый слайд",
    background: {
      type: "gradient",
      colors: ["#ff0000", "#0000ff"],
      angle: 45,
    },
    objects: [
      {
        id: "object-1",
        type: "TextObject",
        text: "Первый текст",
        x: 10,
        y: 20,
        width: 300,
        height: 80,
        fontFamily: "Arial",
        fontSize: 24,
        fontColor: "#112233",
      },
      {
        id: "object-10",
        type: "ImageObject",
        imageUrl: "images/photo.png",
        x: 40,
        y: 100,
        width: 200,
        height: 150,
      },
      {
        id: "object-2",
        type: "TextObject",
        text: "Второй текст",
        x: 50,
        y: 60,
        width: 120,
        height: 40,
        fontFamily: "Verdana",
        fontSize: 16,
        fontColor: "#445566",
      },
    ],
  };
}

describe("addTextObject", () => {
  it.each([true, false])(
    "добавляет текст в конец списка (список пуст: %s)",
    (empty) => {
      const original = createTestSlide();
      if (empty) {
        original.objects = [];
      }
      const before = JSON.stringify(original);
      const content = 'Новый текст с "кавычками"\nи переносом строки';
      const updated = addTextObject(
        original,
        content,
        15,
        25,
        320,
        90,
        "Georgia",
        28,
        "#abcdef",
      );
      const newObject = updated.objects[original.objects.length];
      expect(updated).not.toBe(original);
      expect(updated.objects).not.toBe(original.objects);
      expect(updated.id).toBe(original.id);
      expect(updated.name).toBe(original.name);
      expect(updated.background).toEqual(original.background);
      expect(updated.objects.length).toBe(original.objects.length + 1);
      expect(updated.objects.slice(0, original.objects.length)).toEqual(
        original.objects,
      );
      expect(typeof newObject?.id).toBe("string");
      expect(newObject?.id).not.toBe("");
      expect(
        original.objects.some((object) => object.id === newObject?.id),
      ).toBe(false);
      expect(newObject).toEqual({
        id: newObject?.id,
        type: "TextObject",
        text: content,
        x: 15,
        y: 25,
        width: 320,
        height: 90,
        fontFamily: "Georgia",
        fontSize: 28,
        fontColor: "#abcdef",
      });
      expect(JSON.stringify(original)).toBe(before);
    },
  );

  it("создаёт отдельный текстовый объект с новым ID при каждом вызове", () => {
    const original = createTestSlide();
    const before = JSON.stringify(original);
    const first = addTextObject(
      original,
      "Текст",
      0,
      0,
      100,
      50,
      "Arial",
      20,
      "#000000",
    );
    const second = addTextObject(
      original,
      "Текст",
      0,
      0,
      100,
      50,
      "Arial",
      20,
      "#000000",
    );
    const index = original.objects.length;
    expect(first.objects[index]?.id).not.toBe(second.objects[index]?.id);
    expect(first.objects[index]).not.toBe(second.objects[index]);
    expect(first.objects).not.toBe(second.objects);
    expect(JSON.stringify(original)).toBe(before);
  });
});

describe("addImageObject", () => {
  it.each([true, false])(
    "добавляет изображение в конец списка (список пуст: %s)",
    (empty) => {
      const original = createTestSlide();
      if (empty) {
        original.objects = [];
      }
      const before = JSON.stringify(original);
      const updated = addImageObject(
        original,
        "images/new-photo.png",
        15,
        25,
        320,
        180,
      );
      const newObject = updated.objects[original.objects.length];
      expect(updated).not.toBe(original);
      expect(updated.objects).not.toBe(original.objects);
      expect(updated.id).toBe(original.id);
      expect(updated.name).toBe(original.name);
      expect(updated.background).toEqual(original.background);
      expect(updated.objects.length).toBe(original.objects.length + 1);
      expect(updated.objects.slice(0, original.objects.length)).toEqual(
        original.objects,
      );
      expect(typeof newObject?.id).toBe("string");
      expect(newObject?.id).not.toBe("");
      expect(
        original.objects.some((object) => object.id === newObject?.id),
      ).toBe(false);
      expect(newObject).toEqual({
        id: newObject?.id,
        type: "ImageObject",
        imageUrl: "images/new-photo.png",
        x: 15,
        y: 25,
        width: 320,
        height: 180,
      });
      expect(JSON.stringify(original)).toBe(before);
    },
  );
  it("создаёт отдельное изображение с новым ID при каждом вызове", () => {
    const original = createTestSlide();
    const before = JSON.stringify(original);
    const first = addImageObject(original, "images/photo.png", 0, 0, 100, 50);
    const second = addImageObject(original, "images/photo.png", 0, 0, 100, 50);
    const index = original.objects.length;
    expect(first.objects[index]?.id).not.toBe(second.objects[index]?.id);
    expect(first.objects[index]).not.toBe(second.objects[index]);
    expect(first.objects).not.toBe(second.objects);
    expect(JSON.stringify(original)).toBe(before);
  });
});
describe("removeObject", () => {
  it.each([
    { objectId: "object-1", remainingIds: ["object-10", "object-2"] },
    { objectId: "object-10", remainingIds: ["object-1", "object-2"] },
    { objectId: "object-2", remainingIds: ["object-1", "object-10"] },
  ])(
    "удаляет только точное совпадение ID $objectId",
    ({ objectId, remainingIds }) => {
      const original = createTestSlide();
      const before = JSON.stringify(original);
      const updated = removeObject(original, objectId);
      expect(updated).not.toBe(original);
      expect(updated.objects).not.toBe(original.objects);
      expect(updated.id).toBe(original.id);
      expect(updated.name).toBe(original.name);
      expect(updated.background).toEqual(original.background);
      expect(updated.objects.map((object) => object.id)).toEqual(remainingIds);
      expect(updated.objects).toEqual(
        remainingIds.map((id) =>
          original.objects.find((object) => object.id === id),
        ),
      );
      expect(JSON.stringify(original)).toBe(before);
    },
  );

  it("не меняет слайд при неизвестном ID", () => {
    const original = createTestSlide();
    expect(removeObject(original, "object-100")).toBe(original);
  });

  it("позволяет удалить последний объект", () => {
    const original = createTestSlide();
    original.objects.length = 1;
    const before = JSON.stringify(original);
    const updated = removeObject(original, "object-1");
    const expected = createTestSlide();
    expected.objects = [];
    expect(updated).toEqual(expected);
    expect(JSON.stringify(original)).toBe(before);
  });

  it("обрабатывает пустой список объектов", () => {
    const original = createTestSlide();
    original.objects = [];
    const before = JSON.stringify(original);
    expect(removeObject(original, "missing")).toEqual(original);
    expect(JSON.stringify(original)).toBe(before);
  });
});

describe("Групповые операции", () => {
  it("удаляет несколько объектов с учётом повторных и неизвестных ID", () => {
    const original = createTestSlide();
    const result = removeObjects(original, ["object-1", "object-1", "missing", "object-2"]);
    expect(result.objects).toEqual([original.objects[1]]);
    expect(result.objects[0]).not.toBe(original.objects[1]);
    expect(result.background).not.toBe(original.background);
    expect(original).toEqual(createTestSlide());
  });

  it("вычисляет общее смещение от исходных объектов", () => {
    const original = createTestSlide();
    const group = [original.objects[0]!, original.objects[1]!];
    const moved = moveObjectsBy(original, group, 20, 50);
    const result = moveObjectsBy(moved, group, -5, 8);
    expect(result.objects[0]).toMatchObject({ x: 5, y: 28 });
    expect(result.objects[1]).toMatchObject({ x: 35, y: 108 });
    expect(result.objects[2]).toEqual(original.objects[2]);
    expect(result.objects[2]).not.toBe(original.objects[2]);
    expect(moved.objects[0]).toMatchObject({ x: 30, y: 70 });
    expect(original).toEqual(createTestSlide());
  });

  it("не создаёт новую версию слайда для пустого выделения или нулевого сдвига", () => {
    const original = createTestSlide();
    expect(removeObjects(original, [])).toBe(original);
    expect(moveObjectsBy(original, [], 10, 10)).toBe(original);
    expect(moveObjectsBy(original, original.objects, 0, 0)).toBe(original);
  });
});

describe("moveObject", () => {
  it.each([
    { label: "текст", objectId: "object-1", index: 0, newX: 100, newY: 200 },
    {
      label: "изображение",
      objectId: "object-10",
      index: 1,
      newX: 0,
      newY: -10.5,
    },
  ])(
    "перемещает $label, сохраняя содержимое, размеры и порядок",
    ({ objectId, index, newX, newY }) => {
      const original = createTestSlide();
      const before = JSON.stringify(original);
      const source = original.objects[index];
      const updated = moveObject(original, objectId, newX, newY);
      expect(updated).not.toBe(original);
      expect(updated.objects).not.toBe(original.objects);
      expect(updated.id).toBe(original.id);
      expect(updated.name).toBe(original.name);
      expect(updated.background).toEqual(original.background);
      expect(updated.objects.map((object) => object.id)).toEqual([
        "object-1",
        "object-10",
        "object-2",
      ]);
      expect(updated.objects[index]).not.toBe(source);
      const expected = deepClone(source!);
      expected.x = newX;
      expected.y = newY;
      expect(updated.objects[index]).toEqual(expected);
      expect(
        updated.objects.filter((object) => object.id !== objectId),
      ).toEqual(original.objects.filter((object) => object.id !== objectId));
      expect(JSON.stringify(original)).toBe(before);
    },
  );
  it("возвращает исходный слайд для неизвестного ID", () => {
    const original = createTestSlide();
    const before = JSON.stringify(original);
    expect(moveObject(original, "object-100", 10, 20)).toBe(original);
    expect(JSON.stringify(original)).toBe(before);
  });

  it("возвращает исходный слайд, если по найденному индексу нет объекта", () => {
    const original = createTestSlide();
    const before = JSON.stringify(original);
    const findIndex = vi
      .spyOn(original.objects, "findIndex")
      .mockReturnValueOnce(original.objects.length);
    try {
      expect(moveObject(original, "object-1", 100, 200)).toBe(original);
      expect(JSON.stringify(original)).toBe(before);
    } finally {
      findIndex.mockRestore();
    }
  });

  it("обрабатывает пустой список объектов", () => {
    const original = createTestSlide();
    original.objects = [];
    const before = JSON.stringify(original);
    expect(moveObject(original, "missing", 10, 20)).toBe(original);
    expect(JSON.stringify(original)).toBe(before);
  });
});

describe("resizeObject", () => {
  it.each([
    {
      label: "текст",
      objectId: "object-1",
      index: 0,
      newWidth: 500,
      newHeight: 160,
    },
    {
      label: "изображение",
      objectId: "object-10",
      index: 1,
      newWidth: 50.5,
      newHeight: 25.5,
    },
  ])(
    "изменяет размеры объекта ($label), сохраняя остальные поля",
    ({ objectId, index, newWidth, newHeight }) => {
      const original = createTestSlide();
      const before = JSON.stringify(original);
      const source = original.objects[index];
      const updated = resizeObject(original, objectId, newWidth, newHeight);
      expect(updated).not.toBe(original);
      expect(updated.objects).not.toBe(original.objects);
      expect(updated.id).toBe(original.id);
      expect(updated.name).toBe(original.name);
      expect(updated.background).toEqual(original.background);
      expect(updated.objects.map((object) => object.id)).toEqual([
        "object-1",
        "object-10",
        "object-2",
      ]);
      expect(updated.objects[index]).not.toBe(source);
      const expected = deepClone(source!);
      expected.width = newWidth;
      expected.height = newHeight;
      expect(updated.objects[index]).toEqual(expected);
      expect(
        updated.objects.filter((object) => object.id !== objectId),
      ).toEqual(original.objects.filter((object) => object.id !== objectId));
      expect(JSON.stringify(original)).toBe(before);
    },
  );

  it("возвращает исходный слайд для неизвестного ID", () => {
    const original = createTestSlide();
    const before = JSON.stringify(original);

    expect(resizeObject(original, "object-100", 100, 50)).toBe(original);
    expect(JSON.stringify(original)).toBe(before);
  });

  it("обрабатывает пустой список объектов", () => {
    const original = createTestSlide();
    original.objects = [];
    const before = JSON.stringify(original);

    expect(resizeObject(original, "missing", 100, 50)).toBe(original);
    expect(JSON.stringify(original)).toBe(before);
  });
});

describe("updateTextObjectContent", () => {
  it.each(["  Первая строка\nВторая строка  ", ""])(
    "заменяет только текст выбранного объекта на %j",
    (text) => {
      const original = createTestSlide();
      const before = JSON.stringify(original);
      const updated = updateTextObjectContent(original, "object-2", text);
      expect(updated).not.toBe(original);
      expect(updated.objects).not.toBe(original.objects);
      const expected = createTestSlide();
      const target = expected.objects[2];
      if (target?.type !== "TextObject") throw new Error("Ожидался текст");
      target.text = text;
      expect(updated).toEqual(expected);
      expect(JSON.stringify(original)).toBe(before);
    },
  );

  it.each([
    { label: "изображения", objectId: "object-10", text: "Новый текст" },
    { label: "неизвестного ID", objectId: "missing", text: "Новый текст" },
    { label: "прежнего текста", objectId: "object-1", text: "Первый текст" },
  ])("возвращает исходный слайд для $label", ({ objectId, text }) => {
    const original = createTestSlide();
    const before = JSON.stringify(original);
    expect(updateTextObjectContent(original, objectId, text)).toBe(original);
    expect(JSON.stringify(original)).toBe(before);
  });
});

describe("Выравнивание надписи", () => {
  const centered = { textAlign: "center", verticalAlign: "middle" } as const;

  it("оставляет прежние надписи слева сверху без новой версии слайда", () => {
    const slide = createTestSlide();
    const text = slide.objects[0]!;
    if (text.type !== "TextObject") throw new Error("Ожидался текст");
    const initial = getTextAlignment(text);
    expect(initial).toEqual({ textAlign: "left", verticalAlign: "top" });
    expect(updateTextAlignment(slide, text.id, initial)).toBe(slide);
  });

  it("меняет только положение текста внутри выбранной рамки", () => {
    const slide = createTestSlide();
    const expected = deepClone(slide);
    const text = expected.objects[0]!;
    if (text.type !== "TextObject") throw new Error("Ожидался текст");
    text.textAlign = "center";
    text.verticalAlign = "middle";
    const result = updateTextAlignment(slide, text.id, centered);
    expect(result).toEqual(expected);
    expect(result.objects[0]).not.toBe(slide.objects[0]);
    expect(slide).toEqual(createTestSlide());
    expect(updateTextAlignment(result, text.id, centered)).toBe(result);
  });

  it("не применяет выравнивание к картинке или неизвестному объекту", () => {
    const slide = createTestSlide();
    expect(updateTextAlignment(slide, "object-10", centered)).toBe(slide);
    expect(updateTextAlignment(slide, "missing", centered)).toBe(slide);
  });

  it("сохраняет выравнивание при форматировании, изменении размеров и загрузке JSON", () => {
    const id = "object-1";
    const alignment = { textAlign: "right", verticalAlign: "bottom" } as const;
    const aligned = updateTextAlignment(createTestSlide(), id, alignment);
    const styled = updateTextObjectStyle(aligned, id, "Georgia", 18, "#112233");
    const edited = updateTextObjectContent(styled, id, "Первая\nВторая", 94);
    const resized = resizeObject(edited, id, 220, 140);
    const json = savePresentation({ id: "doc", name: "Доклад", slides: [resized] });
    const loaded = loadPresentation(json);
    expect(loaded.slides[0]?.objects[0]).toMatchObject(alignment);
    expect(loaded.slides[0]).toEqual(resized);
  });
});

describe("updateTextObjectStyle", () => {
  it.each([
    { objectId: "object-1", index: 0 },
    { objectId: "object-2", index: 2 },
  ])("обновляет только оформление текста $objectId", ({ objectId, index }) => {
    const original = createTestSlide();
    const before = JSON.stringify(original);
    const source = original.objects[index];
    const updated = updateTextObjectStyle(
      original,
      objectId,
      "Georgia",
      36,
      "#abcdef",
    );
    expect(updated).not.toBe(original);
    expect(updated.objects).not.toBe(original.objects);
    expect(updated.id).toBe(original.id);
    expect(updated.name).toBe(original.name);
    expect(updated.background).toEqual(original.background);
    expect(updated.objects.map((object) => object.id)).toEqual([
      "object-1",
      "object-10",
      "object-2",
    ]);
    expect(updated.objects[index]).not.toBe(source);
    const expected = deepClone(source);
    if (expected?.type !== "TextObject") throw new Error("Ожидался текст");
    expected.fontFamily = "Georgia";
    expected.fontSize = 36;
    expected.fontColor = "#abcdef";
    expect(updated.objects[index]).toEqual(expected);
    expect(updated.objects.filter((object) => object.id !== objectId)).toEqual(
      original.objects.filter((object) => object.id !== objectId),
    );
    expect(JSON.stringify(original)).toBe(before);
  });

  it("возвращает исходный слайд при переданном ID изображения", () => {
    const original = createTestSlide();
    const before = JSON.stringify(original);
    const updated = updateTextObjectStyle(
      original,
      "object-10",
      "Georgia",
      36,
      "#abcdef",
    );
    expect(updated).toBe(original);
    expect(JSON.stringify(original)).toBe(before);
  });

  it("возвращает исходный слайд для неизвестного ID", () => {
    const original = createTestSlide();
    const before = JSON.stringify(original);
    expect(
      updateTextObjectStyle(original, "object-100", "Georgia", 36, "#abcdef"),
    ).toBe(original);
    expect(JSON.stringify(original)).toBe(before);
  });

  it("обрабатывает пустой список объектов", () => {
    const original = createTestSlide();
    original.objects = [];
    const before = JSON.stringify(original);
    expect(
      updateTextObjectStyle(original, "missing", "Georgia", 36, "#abcdef"),
    ).toBe(original);
    expect(JSON.stringify(original)).toBe(before);
  });
});

describe("Независимость версий слайда", () => {
  it("не оставляет общих объектов и цветов градиента при изменении слайда", () => {
    const original = createTestSlide();
    const versions = [
      addTextObject(original, "Надпись", 0, 0, 50, 50, "Arial", 16, "#222222"),
      addImageObject(original, "picture.png", 0, 0, 100, 50),
      removeObject(original, "object-1"),
      moveObject(original, "object-1", 80, 50),
      resizeObject(original, "object-1", 200, 70),
      updateTextObjectContent(original, "object-1", "Правка"),
      updateTextObjectStyle(original, "object-1", "Arial", 36, "#222222"),
    ];
    for (const version of versions) {
      const image = version.objects.find((object) => object.id === "object-10")!;
      image.x = 555;
      if (version.background.type !== "gradient") throw new Error("Ожидался градиент");
      version.background.colors[0] = "#abcdef";
      expect(original).toEqual(createTestSlide());
    }
  });

  it("сохраняет версию при повторе положения, размера и оформления", () => {
    const original = createTestSlide();
    expect(moveObject(original, "object-1", 10, 20)).toBe(original);
    expect(resizeObject(original, "object-1", 300, 80)).toBe(original);
    expect(updateTextObjectStyle(original, "object-1", "Arial", 24, "#112233")).toBe(original);
  });
});
