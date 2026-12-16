import { moveObject, moveObjectsBy, resizeObject } from "./objects";
import { slideHeight, slideWidth } from "./slideLayout";
import type { SlideObject } from "../types/objects";
import type { Slide } from "../types/slide";

type Point = {
  x: number;
  y: number;
};

const minVisibleSize = 12;
const minObjectSize = 30;

function moveObjects(
  slide: Slide,
  objects: SlideObject[],
  start: Point,
  current: Point,
): Slide {
  let dx = Math.round(current.x - start.x);
  let dy = Math.round(current.y - start.y);

  for (const object of objects) {
    const visibleWidth = Math.min(minVisibleSize, object.width);
    const visibleHeight = Math.min(minVisibleSize, object.height);
    dx = Math.max(visibleWidth - object.width - object.x, dx);
    dx = Math.min(slideWidth - visibleWidth - object.x, dx);
    dy = Math.max(visibleHeight - object.height - object.y, dy);
    dy = Math.min(slideHeight - visibleHeight - object.y, dy);
  }

  if (dx === 0 && dy === 0) return slide;
  const first = objects[0];
  if (objects.length === 1 && first) {
    return moveObject(slide, first.id, first.x + dx, first.y + dy);
  }
  return moveObjectsBy(slide, objects, dx, dy);
}

function resizeFromCorner(
  slide: Slide,
  object: SlideObject,
  start: Point,
  current: Point,
): Slide {
  const width = Math.max(
    minObjectSize,
    minVisibleSize - object.x,
    object.width + Math.round(current.x - start.x),
  );
  const height = Math.max(
    minObjectSize,
    minVisibleSize - object.y,
    object.height + Math.round(current.y - start.y),
  );

  if (width === object.width && height === object.height) return slide;
  return resizeObject(slide, object.id, width, height);
}

export { moveObjects, resizeFromCorner };
export type { Point };
