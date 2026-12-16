import { useCallback } from "react";
import type { MouseEvent } from "react";
import type { Slide } from "../../domain/types/slide";
import { moveObjects } from "../../domain/lib/objectGeometry";
import type { StartDrag } from "./useObjectDrag";

function useObjectMove(
  slide: Slide | undefined,
  selectedIds: string[],
  startDrag: StartDrag,
) {
  return useCallback((id: string, event: MouseEvent<HTMLElement>) => {
    if (!slide || event.button !== 0 || !selectedIds.includes(id)) return;
    const objects = slide.objects.filter((object) => selectedIds.includes(object.id));
    startDrag(event, (original, start, current) =>
      moveObjects(original, objects, start, current),
    );
  }, [slide, selectedIds, startDrag]);
}

export { useObjectMove };
