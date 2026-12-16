import { describe, expect, it } from "vitest";
import { getCanvasImageStyle } from "../features/presentation/renderSlide";

describe("Изображение в рамке при экспорте в PDF", () => {
  const frame = { width: 300, height: 200 };

  it("центрирует широкую картинку по вертикали без растягивания", () => {
    const image = { naturalWidth: 600, naturalHeight: 200 };
    expect(getCanvasImageStyle(frame, image)).toEqual({
      width: "300px", height: "100px", marginLeft: "0px", marginTop: "50px",
    });
  });

  it("центрирует высокую картинку по горизонтали при увеличении", () => {
    const image = { naturalWidth: 50, naturalHeight: 100 };
    expect(getCanvasImageStyle(frame, image)).toEqual({
      width: "100px", height: "200px", marginLeft: "100px", marginTop: "0px",
    });
  });

  it("заполняет рамку целиком при совпадении пропорций", () => {
    const image = { naturalWidth: 900, naturalHeight: 600 };
    expect(getCanvasImageStyle(frame, image)).toEqual({
      width: "300px", height: "200px", marginLeft: "0px", marginTop: "0px",
    });
  });
});
