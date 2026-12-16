import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { deepClone } from "../../domain/lib/deepClone";
import type { TextObject } from "../../domain/types/objects";
import type { Slide } from "../../domain/types/slide";

function useObjectSelection(
  slide: Slide | undefined,
  selectedText: TextObject | undefined,
  onSelectText: (id: string | null) => void,
  onSelectionChange: (hasSelection: boolean) => void,
) {
  const workspaceRef = useRef<HTMLElement>(null);
  const [selection, setSelection] = useState<string[]>([]);

  const selectedIds = useMemo(() => {
    if (!slide) return [];
    return selection.filter((id) => {
      const object = slide.objects.find((item) => item.id === id);
      if (!object) return false;
      return selection.length > 1 || object.type === "ImageObject" || id === selectedText?.id;
    });
  }, [selection, slide, selectedText?.id]);

  const hasSelection = selectedIds.length > 0;
  useLayoutEffect(() => {
    onSelectionChange(hasSelection);
  }, [hasSelection, onSelectionChange]);

  const focusWorkspace = useCallback(() => {
    workspaceRef.current?.focus({ preventScroll: true });
  }, []);

  const selectObjects = useCallback((ids: string[]) => {
    const single = ids.length === 1
      ? slide?.objects.find((object) => object.id === ids[0])
      : undefined;
    setSelection(ids);
    onSelectText(single?.type === "TextObject" ? single.id : null);
  }, [slide, onSelectText]);

  const clearSelection = useCallback(() => {
    setSelection([]);
    onSelectText(null);
  }, [onSelectText]);

  const selectObject = useCallback((id: string) => {
    if (selection.length === 1 && selection[0] === id && selectedIds[0] === id) return;
    selectObjects([id]);
  }, [selectObjects, selection, selectedIds]);

  const handleObjectClick = useCallback((id: string, shiftKey: boolean) => {
    focusWorkspace();
    if (!shiftKey) {
      selectObject(id);
    } else if (selectedIds.includes(id)) {
      selectObjects(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      const ids = selectedText?.text.trim() === "" ? [] : deepClone(selectedIds);
      ids.push(id);
      selectObjects(ids);
    }
  }, [focusWorkspace, selectObject, selectedIds, selectObjects, selectedText?.text]);

  return {
    workspaceRef,
    focusWorkspace,
    selectedIds,
    selectObject,
    clearSelection,
    handleObjectClick,
  };
}

export { useObjectSelection };
