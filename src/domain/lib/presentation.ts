import type { Presentation } from "../types/presentation";
import type { Slide } from "../types/slide";
import { deepClone } from "./deepClone";
import { generateId } from "./generateId";
import { sameContent } from "./sameContent";

function createDefaultSlide(name: string): Slide {
  return {
    id: generateId(),
    name,
    background: { type: "none" },
    objects: [],
  };
}

function createPresentation(name: string): Presentation {
  const defaultSlide = createDefaultSlide("Слайд 1");
  return {
    id: generateId(),
    name,
    slides: [defaultSlide],
  };
}

function updatePresentationName(
  presentation: Presentation,
  name: string,
): Presentation {
  if (presentation.name === name) return presentation;
  const updated = deepClone(presentation);
  updated.name = name;
  return updated;
}

function replaceSlide(
  presentation: Presentation,
  updatedSlide: Slide,
): Presentation {
  const { id, name, slides } = presentation;
  const previous = slides.find((slide) => slide.id === updatedSlide.id);
  if (!previous || sameContent(previous, updatedSlide)) return presentation;
  return deepClone({
    id,
    name,
    slides: slides.map((slide) => slide === previous ? updatedSlide : slide),
  });
}

function savePresentation({ id, name, slides }: Presentation): string {
  return JSON.stringify({ id, name, slides }, null, 2);
}

function loadPresentation(json: string): Presentation {
  const { id, name, slides } = JSON.parse(json) as Presentation;
  for (const slide of slides) {
    const background = slide.background;
    if (
      background.type === "image" &&
      "imageUrl" in background &&
      typeof background.imageUrl === "string"
    ) {
      slide.background = {
        type: "image",
        src: background.src ?? background.imageUrl,
      };
    }
  }
  return { id, name, slides };
}

export {
  createPresentation,
  updatePresentationName,
  replaceSlide,
  createDefaultSlide,
  savePresentation,
  loadPresentation,
};
