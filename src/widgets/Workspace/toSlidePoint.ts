import type { Point } from "../../domain/lib/objectGeometry";
import { slideHeight, slideWidth } from "../../domain/lib/slideLayout";

type MousePosition = Pick<MouseEvent, "clientX" | "clientY">;
type SlideBounds = Pick<DOMRect, "left" | "top" | "width" | "height">;

function toSlidePoint(mouse: MousePosition, bounds: SlideBounds): Point {
  return {
    x: ((mouse.clientX - bounds.left) * slideWidth) / bounds.width,
    y: ((mouse.clientY - bounds.top) * slideHeight) / bounds.height,
  };
}

export { toSlidePoint };
