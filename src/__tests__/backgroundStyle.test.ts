import { describe, expect, it } from "vitest";
import { getBackgroundStyle } from "../shared/ui/SlidePreview";

describe("Отрисовка фона слайда", () => {
  it("отображает белый цвет после сброса", () => {
    expect(getBackgroundStyle({ type: "none" })).toEqual({ backgroundColor: "#ffffff" });
  });

  it("использует сплошной цвет из палитры", () => {
    expect(getBackgroundStyle({ type: "color", color: "#fcbe93" })).toEqual({
      backgroundColor: "#fcbe93",
    });
  });

  it("использует адрес изображения в качестве фона", () => {
    const src = "data:image/png;base64,iVBORw0KGgo=";
    expect(getBackgroundStyle({ type: "image", src })).toEqual({
      backgroundImage: `url("${src}")`,
    });
  });

  it("учитывает угол и все цвета старого градиента без gradientType", () => {
    const style = getBackgroundStyle({
      type: "gradient",
      colors: ["#00ffff", "#ffffff", "#ffff00"],
      angle: 120,
    });
    expect(style.backgroundImage).toBe("linear-gradient(120deg, #00ffff, #ffffff, #ffff00)");
  });

  it("строит радиальный градиент без угла", () => {
    const style = getBackgroundStyle({
      type: "gradient",
      gradientType: "radial",
      colors: ["#abc123", "#def456"],
      angle: 45,
    });
    expect(style.backgroundImage).toBe("radial-gradient(#abc123, #def456)");
  });
});
