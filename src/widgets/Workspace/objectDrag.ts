import { moveObject, resizeObject } from "../../shared/lib/objects";
import { slideHeight, slideWidth } from "../../shared/lib/slideLayout";
import type { SlideObject } from "../../shared/types/objects";
import type { Slide } from "../../shared/types/slide";

type MousePosition = Pick<MouseEvent, "clientX" | "clientY">;
type SlideBounds = Pick<DOMRect, "left" | "top" | "width" | "height">;
type Point = { x: number; y: number };

const minVisibleSize = 12;
const minObjectSize = 30;

function toSlidePoint(mouse: MousePosition, bounds: SlideBounds): Point {
  return {
    x: ((mouse.clientX - bounds.left) * slideWidth) / bounds.width,
    y: ((mouse.clientY - bounds.top) * slideHeight) / bounds.height,
  };
}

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
  return objects.reduce(
    (result, object) => moveObject(result, object.id, object.x + dx, object.y + dy),
    slide,
  );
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

export { moveObjects, resizeFromCorner, toSlidePoint };
