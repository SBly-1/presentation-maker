import { useCallback } from "react";
import type { KeyboardEvent } from "react";
import type { Slide } from "../../domain/types/slide";
import type { TextObject } from "../../domain/types/objects";
import { removeObject, removeObjects } from "../../domain/lib/objects";
import { slideHeight, slideWidth } from "../../domain/lib/slideLayout";
import { SlidePreview } from "../../shared/ui/SlidePreview";
import { useObjectDrag } from "./useObjectDrag";
import { useObjectMove } from "./useObjectMove";
import { useObjectResize } from "./useObjectResize";
import { useObjectSelection } from "./useObjectSelection";
import styles from "./Workspace.module.css";

type WorkspaceProps = {
  slide: Slide | undefined;
  selectedText: TextObject | undefined;
  onSelectText: (id: string | null) => void;
  onTextCommit: (id: string, text: string, contentHeight: number) => void;
  onSelectionChange: (hasSelection: boolean) => void;
  onSlideChange: (slide: Slide) => void;
  onAutoResize: (slide: Slide) => void;
};

function Workspace({
  slide,
  selectedText,
  onSelectText,
  onTextCommit,
  onSelectionChange,
  onSlideChange,
  onAutoResize,
}: WorkspaceProps) {
  const {
    workspaceRef,
    focusWorkspace,
    selectedIds,
    selectObject,
    clearSelection,
    handleObjectClick,
  } = useObjectSelection(slide, selectedText, onSelectText, onSelectionChange);
  const drag = useObjectDrag(slide, onSlideChange, focusWorkspace);
  const handleObjectMouseDown = useObjectMove(slide, selectedIds, drag.startDrag);
  const { measureRef, handleResizeStart, handleTextHeight } = useObjectResize(
    slide, selectedText, onAutoResize, drag.startDrag,
  );
  const displayedSlide = drag.preview ?? slide;

  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    const first = selectedIds[0];
    if (event.nativeEvent.isComposing || !slide || first === undefined) return;
    if (event.key === "Escape") {
      drag.cancelDrag();
      focusWorkspace();
      clearSelection();
      return;
    }
    if (event.target !== event.currentTarget) return;
    if (event.key !== "Delete" && event.key !== "Backspace") return;

    event.preventDefault();
    drag.cancelDrag();
    const updated = selectedIds.length === 1
      ? removeObject(slide, first)
      : removeObjects(slide, selectedIds);
    onSlideChange(updated);
    clearSelection();
  }, [slide, selectedIds, drag.cancelDrag, focusWorkspace, clearSelection, onSlideChange]);

  return (
    <main
      ref={workspaceRef}
      tabIndex={-1}
      className={styles.workspace}
      onPointerDownCapture={(event) => {
        const field = document.activeElement;
        if (event.button !== 0 || event.target === field) return;
        if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
          focusWorkspace();
        }
      }}
      onMouseDownCapture={drag.onMouseDownCapture}
      onClickCapture={drag.preventClickAfterDrag}
      onDoubleClickCapture={drag.preventClickAfterDrag}
      onClick={clearSelection}
      onKeyDown={handleKeyDown}
    >
      <span ref={measureRef} className={styles.textMeasure} aria-hidden="true" />
      {displayedSlide ? (
        <div ref={drag.slideRef} className={styles.slideContainer}>
          <SlidePreview
            slide={displayedSlide}
            editor={{
              selectedIds,
              onObjectMouseDown: handleObjectMouseDown,
              onObjectClick: handleObjectClick,
              onObjectSelect: selectObject,
              onTextCommit,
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
                onMouseDown={(event) => handleResizeStart(object, event)}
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
