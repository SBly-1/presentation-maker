import { useCallback } from "react";
import { duplicateSlide, insertSlideAt, removeSlides } from "../domain/lib/slide";
import type { Slide } from "../domain/types/slide";
import { dispatch, setActiveSlideId } from "../editor";

function useSlideActions(slides: Slide[], activeSlideId: string | null) {
  const navigate = useCallback((index: number) => {
    const target = slides[index];
    if (target) setActiveSlideId(target.id);
  }, [slides]);

  const add = useCallback((afterIndex: number) => {
    const index = afterIndex < 0 ? slides.length : afterIndex + 1;
    dispatch(insertSlideAt, index, (updated) => updated.slides[index]?.id ?? null);
  }, [slides.length]);

  const duplicate = useCallback((index: number) => {
    const target = slides[index];
    if (!target) return;
    dispatch(duplicateSlide, target.id, (updated) => updated.slides[index + 1]?.id ?? null);
  }, [slides]);

  const remove = useCallback((index: number) => {
    const target = slides[index];
    if (!target) return;
    dispatch(removeSlides, [target.id], (updated) => {
      if (target.id !== activeSlideId) return activeSlideId;
      return updated.slides[index]?.id ?? updated.slides[index - 1]?.id ?? null;
    });
  }, [slides, activeSlideId]);

  return { navigate, add, duplicate, remove };
}

export { useSlideActions };
