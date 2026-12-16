import { describe, expect, it } from "vitest";
import { createTestPresentation } from "../data";
import { deepClone } from "../domain/lib/deepClone";
import { addImageObject } from "../domain/lib/objects";
import { moveObjects, resizeFromCorner } from "../domain/lib/objectGeometry";
import { toSlidePoint } from "../widgets/Workspace/toSlidePoint";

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

describe("Изменение размера за правый нижний угол", () => {
  const slide = addImageObject(
    createTestPresentation().slides[0]!, "photo.png", 200, 180, 100, 90,
  );
  const text = slide.objects[0]!;
  const image = slide.objects[2]!;
  const start = { x: 300, y: 270 };

  it("меняет только размеры выбранного изображения", () => {
    const result = resizeFromCorner(slide, image, start, { x: 340, y: 255 });
    const expected = deepClone(image);
    expected.width = 140;
    expected.height = 75;
    expect(result.objects[2]).toEqual(expected);
    expect(result.objects[0]).toEqual(text);
    expect(result.objects[0]).not.toBe(text);
    expect(image).toMatchObject({ width: 100, height: 90 });
  });

  it.each([
    [-500, 10, 30, 70],
    [40, -100, 440, 30],
    [-500, -100, 30, 30],
  ])("ограничивает ширину и высоту отдельно при сдвиге (%i, %i)", (dx, dy, width, height) => {
    const current = { x: start.x + dx, y: start.y + dy };
    const result = resizeFromCorner(slide, text, start, current);
    const expected = deepClone(text);
    expected.width = width;
    expected.height = height;
    expect(result.objects[0]).toEqual(expected);
    expect(result.objects[2]).toEqual(image);
    expect(result.objects[2]).not.toBe(image);
  });

  it("использует исходные размеры при возврате от минимального размера", () => {
    const small = resizeFromCorner(slide, image, start, { x: 0, y: 0 });
    const next = resizeFromCorner(small, image, start, { x: 310, y: 290 });
    const expected = deepClone(image);
    expected.width = 110;
    expected.height = 110;
    expect(next.objects[2]).toEqual(expected);
  });

  it("оставляет доступным объект за левым и верхним краями слайда", () => {
    const positioned = deepClone(slide);
    const outside = positioned.objects[2]!;
    outside.x = -50;
    outside.y = -40;
    const result = resizeFromCorner(positioned, outside, start, { x: 0, y: 0 });
    const expected = deepClone(outside);
    expected.width = 62;
    expected.height = 52;
    expect(result.objects[2]).toEqual(expected);
  });

  it("не создаёт новую версию слайда без смещения", () => {
    expect(resizeFromCorner(slide, text, start, start)).toBe(slide);
  });

  it("увеличивает высоту под все строки при сужении надписи", () => {
    const measure = (width: number) => ({ width, height: width < 320 ? 77 : 39 });
    const result = resizeFromCorner(slide, text, start, { x: 100, y: 210 }, measure);
    expect(result.objects[0]).toMatchObject({ width: 200, height: 77 });
    expect(text).toMatchObject({ width: 400, height: 60 });
    const wide = resizeFromCorner(result, result.objects[0]!, start, { x: 500, y: 200 }, measure);
    expect(wide.objects[0]).toMatchObject({ width: 400, height: 39 });
  });

  it("останавливает сужение, когда следующая строка не поместится на слайде", () => {
    const measure = (width: number) => ({ width, height: width < 93 ? 320 : 280 });
    const result = resizeFromCorner(slide, text, start, { x: -80, y: 200 }, measure);
    expect(result.objects[0]).toMatchObject({ width: 93, height: 280 });
  });

  it("сохраняет заданную высоту и оставляет место для широкой буквы", () => {
    const measure = () => ({ width: 52, height: 61 });
    const result = resizeFromCorner(slide, text, start, { x: -80, y: 330 }, measure);
    expect(result.objects[0]).toMatchObject({ width: 52, height: 120 });
  });

  it("не создаёт шаг, если текст уже занимает всю высоту", () => {
    const measure = (width: number) => ({ width, height: text.height });
    expect(resizeFromCorner(slide, text, start, { x: 300, y: 200 }, measure)).toBe(slide);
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
    const expected = deepClone(slide);
    for (const index of [0, 2]) {
      expected.objects[index]!.x += 35;
      expected.objects[index]!.y -= 15;
    }
    expect(result).toEqual(expected);
    expect(result.objects[1]).not.toBe(slide.objects[1]);
    expect(slide.objects[2]).toMatchObject({ x: 200, y: 180 });
  });

  it("считает каждое смещение от места захвата", () => {
    const first = moveObjects(slide, [text], start, { x: 120, y: 90 });
    const next = moveObjects(first, [text], start, { x: 130, y: 100 });
    expect(next.objects[0]).toMatchObject({ x: text.x + 30, y: text.y + 25 });
  });

  it("считает смещение всей группы от исходной позиции до отпускания мыши", () => {
    const selected = [text, image];
    const first = moveObjects(slide, selected, start, { x: 120, y: 90 });
    const next = moveObjects(first, selected, start, { x: 130, y: 100 });
    expect(next).toEqual(moveObjects(slide, selected, start, { x: 130, y: 100 }));
    expect(first.objects[2]).toMatchObject({ x: 220, y: 195 });
    expect(image).toMatchObject({ x: 200, y: 180 });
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
