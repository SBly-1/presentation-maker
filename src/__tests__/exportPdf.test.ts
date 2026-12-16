import { beforeEach, describe, expect, it, vi } from "vitest";
import { createTestPresentation } from "../data";
import { exportPdf } from "../features/presentation/exportPdf";
import { presentationFileName } from "../features/presentation/presentationFileName";
import { renderSlide } from "../features/presentation/renderSlide";
import { slideHeight, slideWidth } from "../domain/lib/slideLayout";

const pdf = vi.hoisted(() => ({
  addPage: vi.fn(),
  addImage: vi.fn(),
  setProperties: vi.fn(),
  save: vi.fn(),
}));

vi.mock("jspdf", () => ({
  jsPDF: class {
    constructor() {
      return pdf;
    }
  },
}));

vi.mock("../features/presentation/renderSlide", () => ({ renderSlide: vi.fn() }));

describe("Экспорт PDF", () => {
  const presentation = createTestPresentation();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(renderSlide).mockImplementation(async () => ({} as HTMLCanvasElement));
  });

  it("помещает слайды на отдельные страницы в исходном порядке", async () => {
    await exportPdf(presentation, new AbortController().signal);
    expect(vi.mocked(renderSlide).mock.calls.map(([slide]) => slide)).toEqual(presentation.slides);
    expect(pdf.addPage).toHaveBeenCalledTimes(presentation.slides.length - 1);
    expect(pdf.addImage).toHaveBeenCalledTimes(presentation.slides.length);
    for (const call of pdf.addImage.mock.calls) {
      expect(call.slice(1, 6)).toEqual(["PNG", 0, 0, slideWidth, slideHeight]);
    }
    expect(pdf.save).toHaveBeenCalledTimes(1);
    expect(pdf.save.mock.calls[0]?.[0]).toBe("Тестовая презентация.pdf");
  });

  it("не создаёт пустой PDF без слайдов", async () => {
    await exportPdf({ id: presentation.id, name: presentation.name, slides: [] }, new AbortController().signal);
    expect(renderSlide).not.toHaveBeenCalled();
    expect(pdf.save).not.toHaveBeenCalled();
  });

  it("не сохраняет неполный файл при ошибке изображения", async () => {
    vi.mocked(renderSlide).mockRejectedValueOnce(new Error("Ошибка чтения"));
    await expect(exportPdf(presentation, new AbortController().signal)).rejects.toThrow("Ошибка чтения");
    expect(pdf.save).not.toHaveBeenCalled();
  });

  it("останавливает экспорт при отмене", async () => {
    const controller = new AbortController();
    vi.mocked(renderSlide).mockImplementationOnce(async () => {
      controller.abort();
      return {} as HTMLCanvasElement;
    });
    await exportPdf(presentation, controller.signal);
    expect(renderSlide).toHaveBeenCalledTimes(1);
    expect(pdf.save).not.toHaveBeenCalled();
  });

  it("обрабатывает пустое название и недопустимые символы так же, как при сохранении JSON", () => {
    expect(presentationFileName("   ", "pdf")).toBe("Презентация.pdf");
    expect(presentationFileName("Итоги: 1/2", "pdf")).toBe("Итоги_ 1_2.pdf");
    expect(presentationFileName("Итоги: 1/2", "json")).toBe("Итоги_ 1_2.json");
  });
});
