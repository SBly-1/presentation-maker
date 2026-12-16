import type { SlideObject } from "../types/objects";
import type { Slide } from "../types/slide";
import { deepClone } from "./deepClone";
import { generateId } from "./generateId";

function addTextObject(
  slide: Slide,
  content: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fontFamily: string,
  fontSize: number,
  fontColor: string,
): Slide {
  const updated = deepClone(slide);
  updated.objects.push({
    id: generateId(),
    type: "TextObject",
    text: content,
    x,
    y,
    width,
    height,
    fontFamily,
    fontSize,
    fontColor,
  });
  return updated;
}

function addImageObject(
  slide: Slide,
  imageUrl: string,
  x: number,
  y: number,
  width: number,
  height: number,
): Slide {
  const updated = deepClone(slide);
  updated.objects.push({
    id: generateId(),
    type: "ImageObject",
    imageUrl,
    x,
    y,
    width,
    height,
  });
  return updated;
}

function removeObjects(slide: Slide, objectIds: string[]): Slide {
  const ids = new Set(objectIds);
  const objects = slide.objects.filter((object) => !ids.has(object.id));
  if (objects.length === slide.objects.length) return slide;
  const { id, name, background } = slide;
  return deepClone({ id, name, background, objects });
}

function removeObject(slide: Slide, objectId: string): Slide {
  return removeObjects(slide, [objectId]);
}

function updateObjectById(
  slide: Slide,
  objectId: string,
  update: (object: SlideObject) => boolean,
): Slide {
  const index = slide.objects.findIndex((object) => object.id === objectId);
  if (index === -1) return slide;
  const updated = deepClone(slide);
  const object = updated.objects[index];
  return object && update(object) ? updated : slide;
}

function moveObject(
  slide: Slide,
  objectId: string,
  newX: number,
  newY: number,
): Slide {
  return updateObjectById(slide, objectId, (object) => {
    if (object.x === newX && object.y === newY) return false;
    object.x = newX;
    object.y = newY;
    return true;
  });
}

function moveObjectsBy(
  slide: Slide,
  objects: SlideObject[],
  dx: number,
  dy: number,
): Slide {
  const origins = new Map(objects.map((object) => [object.id, object]));
  const updated = deepClone(slide);
  let changed = false;
  for (const object of updated.objects) {
    const origin = origins.get(object.id);
    if (!origin) continue;
    const x = origin.x + dx;
    const y = origin.y + dy;
    if (object.x === x && object.y === y) continue;
    object.x = x;
    object.y = y;
    changed = true;
  }
  return changed ? updated : slide;
}

function resizeObject(
  slide: Slide,
  objectId: string,
  newWidth: number,
  newHeight: number,
): Slide {
  return updateObjectById(slide, objectId, (object) => {
    if (object.width === newWidth && object.height === newHeight) return false;
    object.width = newWidth;
    object.height = newHeight;
    return true;
  });
}

function updateTextObjectContent(
  slide: Slide,
  objectId: string,
  text: string,
): Slide {
  return updateObjectById(slide, objectId, (object) => {
    if (object.type !== "TextObject" || object.text === text) return false;
    object.text = text;
    return true;
  });
}

function updateTextObjectStyle(
  slide: Slide,
  objectId: string,
  fontFamily: string,
  fontSize: number,
  fontColor: string,
): Slide {
  return updateObjectById(slide, objectId, (object) => {
    if (object.type !== "TextObject") return false;
    if (
      object.fontFamily === fontFamily &&
      object.fontSize === fontSize &&
      object.fontColor === fontColor
    ) {
      return false;
    }
    object.fontFamily = fontFamily;
    object.fontSize = fontSize;
    object.fontColor = fontColor;
    return true;
  });
}

export {
  addTextObject,
  addImageObject,
  removeObject,
  removeObjects,
  moveObject,
  moveObjectsBy,
  resizeObject,
  updateTextObjectContent,
  updateTextObjectStyle,
};
