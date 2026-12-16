import { useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import type { Slide } from "../../shared/types/slide";
import type { TextObject } from "../../shared/types/objects";
import {
  removeObject,
  resizeObject,
  updateTextObjectContent,
} from "../../shared/lib/objects";
import { SlidePreview } from "../../shared/ui/SlidePreview";
import { slideHeight, slideWidth } from "../../shared/lib/slideLayout";
import { useObjectDrag } from "./useObjectDrag";
import styles from "./Workspace.module.css";

type WorkspaceProps = {
  slide: Slide | undefined;
  selectedText: TextObject | undefined;
  onSelectText: (id: string | null) => void;
  onSelectionChange: (hasSelection: boolean) => void;
  onSlideChange: (slide: Slide) => void;
  onAutoResize: (slide: Slide) => void;
};

function Workspace({
  slide,
  selectedText,
  onSelectText,
  onSelectionChange,
  onSlideChange,
  onAutoResize,
}: WorkspaceProps) {
  const workspaceRef = useRef<HTMLElement>(null);
  const [selection, setSelection] = useState<string[]>([]);
  const drag = useObjectDrag(slide, onSlideChange);
  const displayedSlide = drag.preview ?? slide;

  function getSingleObject(ids: string[]) {
    if (ids.length !== 1) return;
    return slide?.objects.find((object) => object.id === ids[0]);
  }

  const textSelectionCleared =
    selection.length === 1 &&
    !selectedText &&
    getSingleObject(selection)?.type !== "ImageObject";
  const selectedIds = textSelectionCleared
    ? []
    : selection.filter((id) => slide?.objects.some((object) => object.id === id));
  const hasSelection = selectedIds.length > 0;

  useLayoutEffect(() => {
    onSelectionChange(hasSelection);
  }, [hasSelection, onSelectionChange]);

  function selectObjects(ids: string[]) {
    const single = getSingleObject(ids);
    setSelection(ids);
    onSelectText(single?.type === "TextObject" ? single.id : null);
  }

  function handleObjectClick(id: string, shiftKey: boolean) {
    workspaceRef.current?.focus({ preventScroll: true });
    if (!shiftKey) {
      selectObjects([id]);
    } else if (selectedIds.includes(id)) {
      selectObjects(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      const previous = selectedText?.text.trim() === "" ? [] : selectedIds;
      selectObjects([...previous, id]);
    }
  }

  function handleObjectMouseDown(id: string, event: MouseEvent<HTMLElement>) {
    if (!slide) return;
    const selected = selectedIds.includes(id);
    if (event.shiftKey && !selected) return;
    const ids = selected ? selectedIds : [id];
    workspaceRef.current?.focus({ preventScroll: true });
    if (!selected) selectObjects(ids);
    drag.startDrag(event, {
      type: "move",
      objects: slide.objects.filter((object) => ids.includes(object.id)),
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.nativeEvent.isComposing || !slide || !selectedIds.length) return;
    if (event.key === "Escape") {
      drag.cancelDrag();
      workspaceRef.current?.focus({ preventScroll: true });
      selectObjects([]);
      return;
    }
    if (event.target !== event.currentTarget) return;
    if (event.key !== "Delete" && event.key !== "Backspace") return;

    event.preventDefault();
    drag.cancelDrag();
    onSlideChange(selectedIds.reduce(removeObject, slide));
    selectObjects([]);
  }

  function handleTextChange(id: string, text: string) {
    if (!slide) return;
    onSlideChange(updateTextObjectContent(slide, id, text));
  }

  function handleTextHeight(contentHeight: number) {
    if (!slide || !selectedText) return;
    const height = Math.min(contentHeight, slideHeight - selectedText.y);
    if (height > selectedText.height) {
      onAutoResize(
        resizeObject(slide, selectedText.id, selectedText.width, height),
      );
    }
  }

  return (
    <main
      ref={workspaceRef}
      tabIndex={-1}
      className={styles.workspace}
      onMouseDownCapture={drag.onMouseDownCapture}
      onClickCapture={drag.preventClickAfterDrag}
      onDoubleClickCapture={drag.preventClickAfterDrag}
      onClick={() => selectObjects([])}
      onKeyDown={handleKeyDown}
    >
      {displayedSlide ? (
        <div ref={drag.slideRef} className={styles.slideContainer}>
          <SlidePreview
            slide={displayedSlide}
            editor={{
              selectedIds,
              onObjectMouseDown: handleObjectMouseDown,
              onObjectClick: handleObjectClick,
              onTextFocus: (id) => selectObjects([id]),
              onChange: handleTextChange,
              onMeasure: handleTextHeight,
            }}
          />
          {displayedSlide.objects.map((object) => {
            if (!selectedIds.includes(object.id)) return null;
            const right = Math.min(object.x + object.width, slideWidth);
            const bottom = Math.min(object.y + object.height, slideHeight);
            return (
              <div
                key={object.id}
                className={styles.resizeHandle}
                title="Изменить размер"
                style={{
                  left: `${(right / slideWidth) * 100}%`,
                  top: `${(bottom / slideHeight) * 100}%`,
                }}
                onMouseDown={(event) => {
                  if (event.button !== 0) return;
                  event.preventDefault();
                  event.stopPropagation();
                  workspaceRef.current?.focus({ preventScroll: true });
                  drag.startDrag(event, { type: "resize", object });
                }}
                onClick={(event) => event.stopPropagation()}
              />
            );
          })}
        </div>
      ) : (
        <p className={styles.empty}>Нет выбранного слайда</p>
      )}
    </main>
  );
}

export { Workspace };
