import type { Slide } from "../../shared/types/slide";
import type { TextObject } from "../../shared/types/objects";
import { resizeObject, updateTextObjectContent } from "../../shared/lib/objects";
import { SlidePreview } from "../../shared/ui/SlidePreview";
import { slideHeight } from "../../shared/lib/slideLayout";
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
      className={styles.workspace}
      onPointerDown={(event) => {
        if (!(event.target instanceof HTMLTextAreaElement)) onSelectText(null);
      }}
    >
      {slide ? (
        <div className={styles.slideContainer}>
          <SlidePreview
            slide={slide}
            textEditor={{
              selectedTextId: selectedText?.id ?? null,
              onSelect: onSelectText,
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
