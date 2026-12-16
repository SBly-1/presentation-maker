import { useCallback } from "react";
import type { MouseEvent } from "react";
import type { Slide } from "../../domain/types/slide";
import { moveObjects } from "../../domain/lib/objectGeometry";
import type { StartDrag } from "./useObjectDrag";

function useObjectMove(
  slide: Slide | undefined,
  selectedIds: string[],
  selectObject: (id: string) => void,
  startDrag: StartDrag,
) {
  return useCallback((id: string, event: MouseEvent<HTMLElement>) => {
    if (!slide || event.button !== 0) return;
    const selected = selectedIds.includes(id);
    if (event.shiftKey && !selected) return;
    if (!selected) selectObject(id);
    const ids = selected ? selectedIds : [id];
    const objects = slide.objects.filter((object) => ids.includes(object.id));
    startDrag(event, (original, start, current) =>
      moveObjects(original, objects, start, current),
    );
  }, [slide, selectedIds, selectObject, startDrag]);
}

export { useObjectMove };
