import type { Slide } from "../types/slide";
import { addTextObject } from "./objects";
import { getTextBoxPosition } from "./slideLayout";

function insertText(slide: Slide): Slide {
  const { x, y, width, height } = getTextBoxPosition(slide);
  return addTextObject(slide, "", x, y, width, height, "Arial", 20, "#333333");
}

export { insertText };
