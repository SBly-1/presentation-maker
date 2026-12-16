import { useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import type { Slide } from "../../shared/types/slide";
import type { TextObject } from "../../shared/types/objects";
import {
  removeObject,
  resizeObject,
  updateTextObjectContent,
} from "../../shared/lib/objects";
import { SlidePreview } from "../../shared/ui/SlidePreview";
import { slideHeight } from "../../shared/lib/slideLayout";
import { useObjectDrag } from "./useObjectDrag";
import styles from "./Workspace.module.css";

type WorkspaceProps = {
  slide: Slide | undefined;
  selectedText: TextObject | undefined;
  onSelectText: (id: string | null) => void;
  onSlideChange: (slide: Slide) => void;
};

function Workspace({
  slide,
  selectedText,
  onSelectText,
  onSlideChange,
}: WorkspaceProps) {
  const workspaceRef = useRef<HTMLElement>(null);
  const [selection, setSelection] = useState<string[]>([]);
  const drag = useObjectDrag(slide, onSlideChange);

  function getSingleObject(ids: string[]) {
    if (ids.length !== 1) return;
    return slide?.objects.find((object) => object.id === ids[0]);
  }

  const textSelectionCleared =
    selection.length === 1 &&
    !selectedText &&
    getSingleObject(selection)?.type !== "ImageObject";
  const selectedIds = textSelectionCleared ? [] : selection;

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
    drag.startDrag(event, slide.objects.filter((object) => ids.includes(object.id)));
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
      onSlideChange(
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
      {slide ? (
        <div ref={drag.slideRef} className={styles.slideContainer}>
          <SlidePreview
            slide={drag.preview ?? slide}
            editor={{
              selectedIds,
              onObjectMouseDown: handleObjectMouseDown,
              onObjectClick: handleObjectClick,
              onTextFocus: (id) => selectObjects([id]),
              onChange: handleTextChange,
              onMeasure: handleTextHeight,
            }}
          />
        </div>
      ) : (
        <p className={styles.empty}>Нет выбранного слайда</p>
      )}
    </main>
  );
}

export { Workspace };
