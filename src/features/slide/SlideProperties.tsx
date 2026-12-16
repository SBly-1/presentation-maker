import type { EditPhase } from "../../editor";
import type { TextObject } from "../../shared/types/objects";
import type { Slide } from "../../shared/types/slide";
import { updateTextObjectStyle } from "../../shared/lib/objects";
import { Button } from "../../shared/ui/Button";
import { Icon } from "../../shared/ui/Icon";
import { BackgroundPanel } from "./BackgroundPanel";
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
    const { fontFamily, fontSize, fontColor } = { ...selectedText, ...changes };
    onSlideChange(
      updateTextObjectStyle(slide, selectedText.id, fontFamily, fontSize, fontColor),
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
      {!hasSelection && (
        <div className={styles.group}>
          <BackgroundPanel
            key={slide.id}
            slide={slide}
            onSlideChange={onSlideChange}
            onAddImage={onAddBackgroundImage}
            loadingImage={loadingImage}
          />
        </div>
      )}
      {selectedText && (
        <TextStylePanel text={selectedText} onChange={handleStyleChange} />
      )}
    </aside>
  );
}

export { SlideProperties };
