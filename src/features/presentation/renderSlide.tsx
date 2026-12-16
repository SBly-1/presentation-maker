import html2canvas from "html2canvas";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { slideHeight, slideWidth } from "../../shared/lib/slideLayout";
import type { Slide } from "../../shared/types/slide";
import { SlideContent } from "../../shared/ui/SlidePreview";

async function renderSlide(slide: Slide): Promise<HTMLCanvasElement> {
  const host = document.createElement("div");
  host.inert = true;
  Object.assign(host.style, {
    position: "fixed",
    top: "0",
    left: `-${slideWidth}px`,
    width: `${slideWidth}px`,
    height: `${slideHeight}px`,
  });
  document.body.append(host);
  const root = createRoot(host);
  try {
    flushSync(() => root.render(<SlideContent slide={slide} />));
    const images = Array.from(host.querySelectorAll("img"));
    if (slide.background.type === "image") {
      const background = new Image();
      background.crossOrigin = "anonymous";
      background.src = slide.background.src;
      images.push(background);
    }
    await Promise.all([document.fonts.ready, ...images.map((image) => image.decode())]);
    return await html2canvas(host, {
      scale: 3,
      useCORS: true,
      logging: false,
      ignoreElements: (element) => element.parentElement === document.body && element !== host,
    });
  } finally {
    root.unmount();
    host.remove();
  }
}

export { renderSlide };
