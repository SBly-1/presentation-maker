import { slideHeight, slideWidth } from "../../shared/lib/slideLayout";
import type { Presentation } from "../../shared/types/presentation";
import { presentationFileName } from "./presentationFileName";

async function exportPdf(presentation: Presentation, signal: AbortSignal): Promise<void> {
  if (!presentation.slides.length || signal.aborted) return;

  const [{ jsPDF }, { renderSlide }] = await Promise.all([
    import("jspdf"),
    import("./renderSlide"),
  ]);
  if (signal.aborted) return;
  const format = [slideWidth, slideHeight];
  const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format, compress: true });
  pdf.setProperties({ title: presentation.name });

  for (const [index, slide] of presentation.slides.entries()) {
    const canvas = await renderSlide(slide);
    if (signal.aborted) return;
    if (index > 0) pdf.addPage(format, "landscape");
    pdf.addImage(canvas, "PNG", 0, 0, slideWidth, slideHeight, undefined, "FAST");
    canvas.width = canvas.height = 0;
  }

  await pdf.save(presentationFileName(presentation.name, "pdf"), { returnPromise: true });
}

export { exportPdf };
