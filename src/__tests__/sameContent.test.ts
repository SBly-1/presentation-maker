import { describe, expect, it } from "vitest";
import { sameContent } from "../domain/lib/sameContent";

describe("Сравнение данных презентации", () => {
  it("учитывает порядок цветов, но не порядок полей", () => {
    const first = { colors: ["red", "blue"], angle: 90 };
    expect(sameContent(first, { angle: 90, colors: ["red", "blue"] })).toBe(true);
    expect(sameContent(first, { angle: 90, colors: ["blue", "red"] })).toBe(false);
  });

  it("отличает массив от объекта с такими же ключами", () => {
    expect(sameContent(["red"], { 0: "red" })).toBe(false);
  });
});
