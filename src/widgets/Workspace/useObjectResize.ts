import { useCallback } from "react";
import type { MouseEvent } from "react";
import { resizeObject } from "../../domain/lib/objects";
import { slideHeight } from "../../domain/lib/slideLayout";
import type { SlideObject, TextObject } from "../../domain/types/objects";
import type { Slide } from "../../domain/types/slide";
import { resizeFromCorner } from "../../domain/lib/objectGeometry";
import type { StartDrag } from "./useObjectDrag";

function useObjectResize(
  slide: Slide | undefined,
  selectedText: TextObject | undefined,
  onAutoResize: (slide: Slide) => void,
  startDrag: StartDrag,
) {
  const handleResizeStart = useCallback((object: SlideObject, event: MouseEvent) => {
    event.stopPropagation();
    startDrag(event, (original, start, current) =>
      resizeFromCorner(original, object, start, current),
    );
  }, [startDrag]);

  const handleTextHeight = useCallback((contentHeight: number) => {
    if (!slide || !selectedText) return;
    const height = Math.min(contentHeight, slideHeight - selectedText.y);
    if (height > selectedText.height) {
      onAutoResize(resizeObject(slide, selectedText.id, selectedText.width, height));
    }
  }, [slide, selectedText, onAutoResize]);

  return { handleResizeStart, handleTextHeight };
}

export { useObjectResize };
