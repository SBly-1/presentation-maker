import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { SlideObject } from "../../shared/types/objects";
import type { Slide } from "../../shared/types/slide";
import { moveObjects, toSlidePoint } from "./objectDrag";

type DragStart = {
  clientX: number;
  clientY: number;
  bounds: DOMRect;
  objects: SlideObject[];
};

const dragThreshold = 3;

function useObjectDrag(
  slide: Slide | undefined,
  onSlideChange: (slide: Slide) => void,
) {
  const slideRef = useRef<HTMLDivElement>(null);
  const didDrag = useRef(false);
  const [start, setStart] = useState<DragStart | null>(null);
  const [preview, setPreview] = useState<Slide | null>(null);

  function startDrag(event: ReactMouseEvent, objects: SlideObject[]) {
    const bounds = slideRef.current?.getBoundingClientRect();
    if (!bounds?.width || !bounds.height || !objects.length) return;
    setStart({ clientX: event.clientX, clientY: event.clientY, bounds, objects });
  }

  const cancelDrag = useCallback(() => {
    setStart(null);
    setPreview(null);
  }, []);

  useEffect(() => {
    if (!start || !slide) return;
    const origin = toSlidePoint(start, start.bounds);
    const getMovedSlide = (event: MouseEvent) =>
      moveObjects(slide, start.objects, origin, toSlidePoint(event, start.bounds));

    const handleMove = (event: MouseEvent) => {
      const distance = Math.hypot(
        event.clientX - start.clientX,
        event.clientY - start.clientY,
      );
      if (!didDrag.current && distance < dragThreshold) return;
      didDrag.current = true;
      setPreview(getMovedSlide(event));
    };

    const handleUp = (event: MouseEvent) => {
      if (event.button !== 0) return;
      if (didDrag.current) {
        const updated = getMovedSlide(event);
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
  }, [start, slide, onSlideChange, cancelDrag]);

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
