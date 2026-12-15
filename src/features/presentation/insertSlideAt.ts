import type { Presentation } from "../../shared/types/presentation";
import { addSlide, moveSlide } from "../../shared/lib/slide";

function insertSlideAt(
  presentation: Presentation,
  index: number,
): Presentation {
  const updated = addSlide(presentation);
  const newSlide = updated.slides[updated.slides.length - 1];
  if (newSlide === undefined) {
    return updated;
  }
  return moveSlide(updated, newSlide.id, index);
}

export { insertSlideAt };
