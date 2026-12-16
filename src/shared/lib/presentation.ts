import type { Presentation } from "../types/presentation";
import type { Slide } from "../types/slide";

function generateId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${randomPart}`;
}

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
  return {
    ...presentation,
    name,
  };
}

function replaceSlide(
  presentation: Presentation,
  updatedSlide: Slide,
): Presentation {
  return {
    ...presentation,
    slides: presentation.slides.map((slide) =>
      slide.id === updatedSlide.id ? updatedSlide : slide,
    ),
  };
}

function savePresentation(presentation: Presentation): string {
  return JSON.stringify(presentation, null, 2);
}

function loadPresentation(json: string): Presentation {
  const presentation = JSON.parse(json) as Presentation;
  for (const slide of presentation.slides) {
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
  return presentation;
}

export {
  generateId,
  createPresentation,
  updatePresentationName,
  replaceSlide,
  createDefaultSlide,
  savePresentation,
  loadPresentation,
};
