import { describe, expect, it } from "vitest";
import {
  getImagePosition,
  getTextBoxPosition,
  slideHeight,
  slideWidth,
} from "../shared/lib/slideLayout";
import { createTestPresentation } from "../data";
import { addImageObject } from "../shared/lib/objects";
import { createDefaultSlide } from "../shared/lib/presentation";

describe("Вставка объектов на слайд", () => {
  it.each([
    [1920, 1080],
    [300, 600],
    [100, 100],
  ])("сохраняет пропорции изображения %i × %i и не закрывает текст", (w, h) => {
    for (const slide of createTestPresentation().slides) {
      const { x, y, width, height } = getImagePosition(slide, w, h);
      expect(width / height).toBeCloseTo(w / h);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + width).toBeLessThanOrEqual(slideWidth);
      expect(y + height).toBeLessThanOrEqual(slideHeight);
      for (const object of slide.objects) {
        expect(
          x >= object.x + object.width ||
          x + width <= object.x ||
          y >= object.y + object.height ||
          y + height <= object.y,
        ).toBe(true);
      }
    }
  });

  it("оставляет новый объект в пределах слайда, даже если свободного места нет", () => {
    const slide = addImageObject(
      createDefaultSlide("Слайд"),
      "photo.png",
      0, 0, slideWidth, slideHeight,
    );
    for (const box of [getImagePosition(slide, 800, 600), getTextBoxPosition(slide)]) {
      expect(box.x + box.width).toBeLessThanOrEqual(slideWidth);
      expect(box.y + box.height).toBeLessThanOrEqual(slideHeight);
    }
  });
});
