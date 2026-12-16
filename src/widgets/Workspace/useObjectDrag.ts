import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { Slide } from "../../domain/types/slide";
import type { Point } from "../../domain/lib/objectGeometry";
import { toSlidePoint } from "./toSlidePoint";

type DragUpdate = (slide: Slide, start: Point, current: Point) => Slide;
type StartDrag = (event: ReactMouseEvent, update: DragUpdate) => void;

type DragStart = {
  slide: Slide;
  clientX: number;
  clientY: number;
  bounds: DOMRect;
  update: DragUpdate;
};

const dragThreshold = 3;

function useObjectDrag(
  slide: Slide | undefined,
  onSlideChange: (slide: Slide) => void,
  focusWorkspace: () => void,
) {
  const slideRef = useRef<HTMLDivElement>(null);
  const didDrag = useRef(false);
  const startRef = useRef<DragStart | null>(null);
  const [active, setActive] = useState(false);
  const [preview, setPreview] = useState<Slide | null>(null);

  const startDrag = useCallback<StartDrag>((event, update) => {
    const bounds = slideRef.current?.getBoundingClientRect();
    if (event.button !== 0 || !slide || !bounds?.width || !bounds.height) return;
    event.preventDefault();
    focusWorkspace();
    startRef.current = {
      slide,
      clientX: event.clientX,
      clientY: event.clientY,
      bounds,
      update,
    };
    setActive(true);
  }, [slide, focusWorkspace]);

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
      return start.update(start.slide, origin, current);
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
      if (event.button !== 0 || startRef.current !== start) return;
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

  const onMouseDownCapture = useCallback(() => {
    didDrag.current = false;
  }, []);

  const preventClickAfterDrag = useCallback((event: ReactMouseEvent) => {
    if (didDrag.current) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, []);

  return {
    slideRef,
    preview,
    startDrag,
    cancelDrag,
    onMouseDownCapture,
    preventClickAfterDrag,
  };
}

export { useObjectDrag };
export type { StartDrag };
