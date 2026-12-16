import type { Slide } from "../types/slide";
import type { TextObject } from "../types/objects";
import { deepClone } from "./deepClone";
import { generateId } from "./generateId";
import { getTextBoxPosition } from "./slideLayout";

function createTextBox(slide: Slide): TextObject {
  const { x, y, width, height } = getTextBoxPosition(slide);
  return {
    id: generateId(),
    type: "TextObject",
    text: "",
    x,
    y,
    width,
    height,
    fontFamily: "Arial",
    fontSize: 20,
    fontColor: "#333333",
  };
}

function insertText(slide: Slide, object = createTextBox(slide)): Slide {
  const updated = deepClone(slide);
  updated.objects.push(deepClone(object));
  return updated;
}

export { createTextBox, insertText };
