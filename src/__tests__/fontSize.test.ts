import { describe, expect, it } from "vitest";
import { readFontSize } from "../features/slide/fontSize";

describe("Размер шрифта", () => {
  it.each([8, 12, 36, 200])("применяет допустимый размер %i сразу", (size) => {
    expect(readFontSize(String(size), "input")).toBe(size);
    expect(readFontSize(String(size), "commit")).toBe(size);
  });

  it("позволяет набрать 120 по одной цифре", () => {
    expect(readFontSize("1", "input")).toBeNull();
    expect(readFontSize("12", "input")).toBe(12);
    expect(readFontSize("120", "input")).toBe(120);
  });

  it.each([
    ["-5", 8],
    ["7", 8],
    ["201", 200],
  ] as const)("ограничивает %s при завершении ввода", (input, expected) => {
    expect(readFontSize(input, "input")).toBeNull();
    expect(readFontSize(input, "commit")).toBe(expected);
  });

  it.each(["", " ", "abc", "1e999"])("пропускает некорректный ввод «%s»", (input) => {
    expect(readFontSize(input, "input")).toBeNull();
    expect(readFontSize(input, "commit")).toBeNull();
  });
});
