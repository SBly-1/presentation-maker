import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { SlideObject } from "../../shared/types/objects";
import type { Slide } from "../../shared/types/slide";
import { moveObjects, resizeFromCorner, toSlidePoint } from "./objectDrag";

type DragTarget =
  | { type: "move"; objects: SlideObject[] }
  | { type: "resize"; object: SlideObject };

type DragStart = {
  slide: Slide;
  clientX: number;
  clientY: number;
  bounds: DOMRect;
  target: DragTarget;
};

const dragThreshold = 3;

function useObjectDrag(
  slide: Slide | undefined,
  onSlideChange: (slide: Slide) => void,
) {
  const slideRef = useRef<HTMLDivElement>(null);
  const didDrag = useRef(false);
  const startRef = useRef<DragStart | null>(null);
  const [active, setActive] = useState(false);
  const [preview, setPreview] = useState<Slide | null>(null);

  function startDrag(event: ReactMouseEvent, target: DragTarget) {
    const bounds = slideRef.current?.getBoundingClientRect();
    if (!slide || !bounds?.width || !bounds.height) return;
    startRef.current = { slide, clientX: event.clientX, clientY: event.clientY, bounds, target };
    setActive(true);
  }

  const cancelDrag = useCallback(() => {
    startRef.current = null;
    setActive(false);
    setPreview(null);
  }, []);

  useEffect(() => {
    const start = startRef.current;
    if (!active || !start) return;
    if (start.slide !== slide) {
      cancelDrag();
      return;
    }
    const origin = toSlidePoint(start, start.bounds);
    const getUpdatedSlide = (event: MouseEvent) => {
      const current = toSlidePoint(event, start.bounds);
      const target = start.target;
      return target.type === "resize"
        ? resizeFromCorner(slide, target.object, origin, current)
        : moveObjects(slide, target.objects, origin, current);
    };

    const handleMove = (event: MouseEvent) => {
      const distance = Math.hypot(
        event.clientX - start.clientX,
        event.clientY - start.clientY,
      );
      if (!didDrag.current && distance < dragThreshold) return;
      didDrag.current = true;
      setPreview(getUpdatedSlide(event));
    };

    const handleUp = (event: MouseEvent) => {
      if (event.button !== 0) return;
      if (didDrag.current) {
        const updated = getUpdatedSlide(event);
        if (updated !== slide) onSlideChange(updated);
      }
      cancelDrag();
    };

    document.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseup", handleUp);
    window.addEventListener("blur", cancelDrag);
    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseup", handleUp);
      window.removeEventListener("blur", cancelDrag);
    };
  }, [active, slide, onSlideChange, cancelDrag]);

  function preventClickAfterDrag(event: ReactMouseEvent) {
    if (didDrag.current) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  return {
    slideRef,
    preview,
    startDrag,
    cancelDrag,
    onMouseDownCapture: () => {
      didDrag.current = false;
    },
    preventClickAfterDrag,
  };
}

export { useObjectDrag };
