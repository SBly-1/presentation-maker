import html2canvas from "html2canvas";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { slideHeight, slideWidth } from "../../domain/lib/slideLayout";
import type { Slide } from "../../domain/types/slide";
import { SlideContent } from "../../shared/ui/SlidePreview";

function getCanvasImageStyle(
  frame: Pick<DOMRect, "width" | "height">,
  image: Pick<HTMLImageElement, "naturalWidth" | "naturalHeight">,
) {
  const scale = Math.min(frame.width / image.naturalWidth, frame.height / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  return {
    width: `${width}px`,
    height: `${height}px`,
    marginLeft: `${(frame.width - width) / 2}px`,
    marginTop: `${(frame.height - height) / 2}px`,
  };
}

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
    const images = host.querySelectorAll("img");
    const pending = Array.from(images, (image) => image.decode());
    if (slide.background.type === "image") {
      const background = new Image();
      background.crossOrigin = "anonymous";
      background.src = slide.background.src;
      pending.push(background.decode());
    }
    await Promise.all([document.fonts.ready, ...pending]);
    for (const image of images) {
      Object.assign(image.style, getCanvasImageStyle(image.getBoundingClientRect(), image));
    }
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

export { renderSlide, getCanvasImageStyle };
