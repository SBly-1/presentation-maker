import type { EditPhase } from "../../view/editorView";
import type { TextObject } from "../../domain/types/objects";
import type { Slide } from "../../domain/types/slide";
import {
  getTextAlignment,
  updateTextAlignment,
  updateTextObjectStyle,
} from "../../domain/lib/objects";
import { Button } from "../../shared/ui/Button";
import { Icon } from "../../shared/ui/Icon";
import { BackgroundPanel } from "./BackgroundPanel";
import { TextAlignmentPanel } from "./TextAlignmentPanel";
import { TextStylePanel } from "./TextStylePanel";
import type { TextStyle } from "./TextStylePanel";
import styles from "./SlideProperties.module.css";

type SlidePropertiesProps = {
  slide: Slide;
  selectedText: TextObject | undefined;
  hasSelection: boolean;
  onAddText: () => void;
  onAddImage: () => void;
  onAddBackgroundImage: () => void;
  loadingImage: boolean;
  onSlideChange: (slide: Slide, phase?: EditPhase) => void;
};

function SlideProperties({
  slide,
  selectedText,
  hasSelection,
  onAddText,
  onAddImage,
  onAddBackgroundImage,
  loadingImage,
  onSlideChange,
}: SlidePropertiesProps) {
  function handleStyleChange(changes: Partial<TextStyle>, phase?: EditPhase): void {
    if (!selectedText) return;
    onSlideChange(
      updateTextObjectStyle(
        slide,
        selectedText.id,
        changes.fontFamily ?? selectedText.fontFamily,
        changes.fontSize ?? selectedText.fontSize,
        changes.fontColor ?? selectedText.fontColor,
      ),
      phase,
    );
  }

  return (
    <aside className={styles.properties} aria-label="Свойства слайда">
      <div className={styles.group}>
        <Button title="Добавить текст" aria-label="Добавить текст" onClick={onAddText}>
          <Icon name="text" />
          <span>Текст</span>
        </Button>
        <Button
          onClick={onAddImage}
          disabled={loadingImage}
          title="Добавить изображение"
          aria-label="Добавить изображение"
        >
          <Icon name="image" />
          <span>{loadingImage ? "Загрузка…" : "Изображение"}</span>
        </Button>
      </div>
      <div className={styles.group} hidden={hasSelection}>
        <BackgroundPanel
          key={slide.id}
          slide={slide}
          onSlideChange={onSlideChange}
          onAddImage={onAddBackgroundImage}
          loadingImage={loadingImage}
        />
      </div>
      {selectedText && (
        <div className={styles.textTools}>
          <TextStylePanel key={selectedText.id} text={selectedText} onChange={handleStyleChange} />
          <TextAlignmentPanel
            alignment={getTextAlignment(selectedText)}
            onChange={(alignment) => {
              onSlideChange(updateTextAlignment(slide, selectedText.id, alignment));
            }}
          />
        </div>
      )}
    </aside>
  );
}

export { SlideProperties };
