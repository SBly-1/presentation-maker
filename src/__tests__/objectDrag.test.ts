import { describe, expect, it } from "vitest";
import { createTestPresentation } from "../data";
import { addImageObject } from "../shared/lib/objects";
import { moveObjects, toSlidePoint } from "../widgets/Workspace/objectDrag";

describe("Координаты мыши на слайде", () => {
  it.each([0.5, 1, 2])("учитывает положение и масштаб %s", (scale) => {
    const bounds = { left: 240, top: 110, width: 640 * scale, height: 360 * scale };
    const mouse = { clientX: 240 + 95 * scale, clientY: 110 + 70 * scale };
    expect(toSlidePoint(mouse, bounds)).toEqual({ x: 95, y: 70 });
  });

  it("продолжает считать координаты за границами слайда", () => {
    const bounds = { left: 100, top: 50, width: 1280, height: 720 };
    expect(toSlidePoint({ clientX: 60, clientY: 850 }, bounds)).toEqual({
      x: -20,
      y: 400,
    });
  });
});

describe("Перемещение объектов", () => {
  const slide = addImageObject(
    createTestPresentation().slides[0]!, "photo.png", 200, 180, 100, 90,
  );
  const text = slide.objects[0]!;
  const image = slide.objects[2]!;
  const start = { x: 100, y: 75 };

  it("сдвигает текст и изображение одинаково, сохраняя остальные объекты", () => {
    const result = moveObjects(slide, [text, image], start, { x: 135, y: 60 });
    expect(result.objects[0]).toEqual({ ...text, x: text.x + 35, y: text.y - 15 });
    expect(result.objects[1]).toBe(slide.objects[1]);
    expect(result.objects[2]).toEqual({ ...image, x: image.x + 35, y: image.y - 15 });
    expect(slide.objects[2]).toMatchObject({ x: 200, y: 180 });
  });

  it("считает каждое смещение от места захвата", () => {
    const first = moveObjects(slide, [text], start, { x: 120, y: 90 });
    const next = moveObjects(first, [text], start, { x: 130, y: 100 });
    expect(next.objects[0]).toMatchObject({ x: text.x + 30, y: text.y + 25 });
  });

  it.each([-1000, 1000])("сохраняет видимую часть группы при сдвиге на %i", (delta) => {
    const result = moveObjects(slide, [text, image], start, { x: delta, y: delta });
    const movedText = result.objects[0]!;
    const movedImage = result.objects[2]!;
    expect(movedImage.x - movedText.x).toBe(image.x - text.x);
    expect(movedImage.y - movedText.y).toBe(image.y - text.y);
    for (const object of [movedText, movedImage]) {
      expect(object.x + object.width).toBeGreaterThanOrEqual(12);
      expect(object.y + object.height).toBeGreaterThanOrEqual(12);
      expect(object.x).toBeLessThanOrEqual(640 - 12);
      expect(object.y).toBeLessThanOrEqual(360 - 12);
    }
  });

  it("возвращает исходный слайд без смещения", () => {
    expect(moveObjects(slide, [text], start, start)).toBe(slide);
  });
});
