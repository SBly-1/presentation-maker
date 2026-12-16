import { useCallback, useRef } from "react";
import type { MouseEvent } from "react";
import { resizeObject } from "../../domain/lib/objects";
import { slideHeight } from "../../domain/lib/slideLayout";
import type { SlideObject, TextObject } from "../../domain/types/objects";
import type { Slide } from "../../domain/types/slide";
import { resizeFromCorner } from "../../domain/lib/objectGeometry";
import type { MeasureText, TextSize } from "../../domain/lib/objectGeometry";
import type { StartDrag } from "./useObjectDrag";

function createTextMeasure(element: HTMLSpanElement, text: TextObject): MeasureText {
  const sizes = new Map<number, TextSize>();
  element.style.fontFamily = text.fontFamily;
  element.style.fontSize = `${text.fontSize}px`;
  element.textContent = text.text.endsWith("\n") ? text.text + "\u200b" : text.text;
  return (width) => {
    const saved = sizes.get(width);
    if (saved) return saved;
    element.style.width = `${width}px`;
    const size = {
      width: element.scrollWidth,
      height: Math.ceil(element.getBoundingClientRect().height),
    };
    sizes.set(width, size);
    return size;
  };
}

function useObjectResize(
  slide: Slide | undefined,
  selectedText: TextObject | undefined,
  onAutoResize: (slide: Slide) => void,
  startDrag: StartDrag,
) {
  const measureRef = useRef<HTMLSpanElement>(null);
  const handleResizeStart = useCallback((object: SlideObject, event: MouseEvent) => {
    event.stopPropagation();
    const measure = object.type === "TextObject" && measureRef.current
      ? createTextMeasure(measureRef.current, object)
      : undefined;
    startDrag(event, (original, start, current) =>
      resizeFromCorner(original, object, start, current, measure),
    );
  }, [startDrag]);

  const handleTextHeight = useCallback((contentHeight: number) => {
    if (!slide || !selectedText) return;
    const height = Math.min(contentHeight, slideHeight - selectedText.y);
    if (height > selectedText.height) {
      onAutoResize(resizeObject(slide, selectedText.id, selectedText.width, height));
    }
  }, [slide, selectedText, onAutoResize]);

  return { measureRef, handleResizeStart, handleTextHeight };
}

export { useObjectResize };
