import type { Slide } from "../../shared/types/slide";
import { addTextObject } from "../../shared/lib/objects";
import { getTextBoxPosition } from "../../shared/lib/slideLayout";

function insertText(slide: Slide): Slide {
  const { x, y, width, height } = getTextBoxPosition(slide);
  return addTextObject(slide, "", x, y, width, height, "Arial", 20, "#333333");
}

export { insertText };
