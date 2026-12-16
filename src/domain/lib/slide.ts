import type { Background, GradientType, Slide } from "../types/slide";
import type { Presentation } from "../types/presentation";
import { deepClone } from "./deepClone";
import { generateId } from "./generateId";
import { createDefaultSlide } from "./presentation";

function insertSlideAt(
  presentation: Presentation,
  index: number,
  slideName?: string,
): Presentation {
  const updated = deepClone(presentation);
  const slide = createDefaultSlide(
    slideName || `Слайд ${updated.slides.length + 1}`,
  );
  const position = Number.isInteger(index) && index >= 0
    ? index
    : updated.slides.length;
  updated.slides.splice(position, 0, slide);
  return updated;
}

function addSlide(presentation: Presentation, slideName?: string): Presentation {
  return insertSlideAt(presentation, presentation.slides.length, slideName);
}

function removeSlides(
  presentation: Presentation,
  slideIds: string[],
): Presentation {
  const ids = new Set(slideIds);
  const slides = presentation.slides.filter((slide) => !ids.has(slide.id));
  if (slides.length === presentation.slides.length) return presentation;
  return deepClone({ id: presentation.id, name: presentation.name, slides });
}

function moveSlide(
  presentation: Presentation,
  slideId: string,
  newIndex: number,
): Presentation {
  const currentIndex = presentation.slides.findIndex(
    (slide) => slide.id === slideId,
  );
  if (
    currentIndex === -1 ||
    !Number.isInteger(newIndex) ||
    newIndex < 0 ||
    newIndex >= presentation.slides.length ||
    currentIndex === newIndex
  ) {
    return presentation;
  }
  const updated = deepClone(presentation);
  const [slide] = updated.slides.splice(currentIndex, 1);
  if (!slide) return presentation;
  updated.slides.splice(newIndex, 0, slide);
  return updated;
}

function duplicateSlide(
  presentation: Presentation,
  slideId: string,
): Presentation {
  const index = presentation.slides.findIndex((slide) => slide.id === slideId);
  const source = presentation.slides[index];
  if (!source) return presentation;

  const updated = deepClone(presentation);
  const copy = deepClone(source);
  copy.id = generateId();
  copy.name = `${source.name} (копия)`;
  for (const object of copy.objects) {
    object.id = generateId();
  }
  updated.slides.splice(index + 1, 0, copy);
  return updated;
}

function setBackground(slide: Slide, background: Background): Slide {
  const { id, name, objects } = slide;
  return deepClone({ id, name, background, objects });
}

function setSlideBackgroundColor(slide: Slide, color: string): Slide {
  const { background } = slide;
  if (background.type === "color" && background.color === color) return slide;
  return setBackground(slide, { type: "color", color });
}

function setSlideBackgroundImage(slide: Slide, src: string): Slide {
  const { background } = slide;
  if (background.type === "image" && background.src === src) return slide;
  return setBackground(slide, { type: "image", src });
}

function setSlideBackgroundGradient(
  slide: Slide,
  colors: string[],
  angle = 0,
  gradientType: GradientType = "linear",
): Slide {
  const { background } = slide;
  const degrees = Number.isNaN(angle) ? 0 : Math.min(360, Math.max(0, angle));
  if (
    background.type === "gradient" &&
    background.gradientType === gradientType &&
    background.angle === degrees &&
    background.colors.length === colors.length &&
    colors.every((color, index) => color === background.colors[index])
  ) {
    return slide;
  }
  return setBackground(slide, {
    type: "gradient",
    gradientType,
    colors,
    angle: degrees,
  });
}

function clearSlideBackground(slide: Slide): Slide {
  if (slide.background.type === "none") return slide;
  return setBackground(slide, { type: "none" });
}

export {
  addSlide,
  insertSlideAt,
  removeSlides,
  moveSlide,
  duplicateSlide,
  setSlideBackgroundColor,
  setSlideBackgroundImage,
  setSlideBackgroundGradient,
  clearSlideBackground,
};
