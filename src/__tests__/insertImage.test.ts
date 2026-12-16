import { describe, expect, it } from "vitest";
import { insertImage } from "../domain/lib/insertImage";
import { readImageFile } from "../features/slide/readImageFile";
import {
  createPresentation,
  loadPresentation,
  savePresentation,
} from "../domain/lib/presentation";
import { addSlide, removeSlides } from "../domain/lib/slide";

const image = { imageUrl: "data:image/png;base64,iVBORw0KGgo=", width: 1200, height: 800 };

describe("Выбор файла изображения", () => {
  it("отклоняет файл с неподходящим MIME-типом до чтения", async () => {
    const file = new File(["текст"], "photo.png", { type: "text/plain" });
    await expect(readImageFile(file)).rejects.toThrow("Выберите непустой файл изображения");
  });

  it("отклоняет пустое изображение", async () => {
    const file = new File([], "photo.png", { type: "image/png" });
    await expect(readImageFile(file)).rejects.toThrow("Выберите непустой файл изображения");
  });
});

describe("Вставка изображения", () => {
  const presentation = createPresentation("Пример");
  const slideId = presentation.slides[0]!.id;

  it.each([
    [1200, 800, 170, 80, 300, 200],
    [1200, 600, 170, 105, 300, 150],
    [400, 800, 270, 80, 100, 200],
  ])("центрирует изображение %i × %i без искажений", (w, h, x, y, width, height) => {
    const result = insertImage(presentation, {
      slideId,
      image: { imageUrl: image.imageUrl, width: w, height: h },
    });
    expect(result.slides[0]!.objects[0]).toMatchObject({
      type: "ImageObject",
      imageUrl: image.imageUrl,
      x, y, width, height,
    });
    expect(presentation.slides[0]!.objects).toHaveLength(0);
  });

  it("добавляет картинку на исходный слайд и сохраняет её в JSON", () => {
    const current = addSlide(presentation);
    const result = insertImage(current, { slideId, image });
    expect(result.slides[1]).toEqual(current.slides[1]);
    expect(result.slides[1]).not.toBe(current.slides[1]);
    const restored = loadPresentation(savePresentation(result));
    expect(restored.slides[0]!.objects[0]).toMatchObject({ imageUrl: image.imageUrl });
  });

  it("даёт копии того же файла отдельный ID", () => {
    const first = insertImage(presentation, { slideId, image });
    const second = insertImage(first, { slideId, image });
    const objects = second.slides[0]!.objects;
    expect(objects).toHaveLength(2);
    expect(objects[0]!.id).not.toBe(objects[1]!.id);
  });

  it("пропускает вставку, если слайд удалён за время чтения", () => {
    const current = removeSlides(addSlide(presentation), [slideId]);
    expect(insertImage(current, { slideId, image })).toBe(current);
    expect(insertImage(current, { slideId, image, target: "background" })).toBe(current);
  });

  it("сохраняет фон исходного слайда отдельно от его объектов", () => {
    const current = addSlide(insertImage(presentation, { slideId, image }));
    const result = insertImage(current, { slideId, image, target: "background" });
    expect(result.slides[0]!.objects).toEqual(current.slides[0]!.objects);
    expect(result.slides[0]!.objects).not.toBe(current.slides[0]!.objects);
    expect(result.slides[1]).toEqual(current.slides[1]);
    expect(result.slides[1]).not.toBe(current.slides[1]);
    expect(current.slides[0]!.background).toEqual({ type: "none" });
    const restored = loadPresentation(savePresentation(result));
    expect(restored.slides[0]!.background).toEqual({ type: "image", src: image.imageUrl });
  });
});
