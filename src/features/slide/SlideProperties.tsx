import type { TextObject } from "../../shared/types/objects";
import type { Slide } from "../../shared/types/slide";
import { updateTextObjectStyle } from "../../shared/lib/objects";
import { setSlideBackgroundColor } from "../../shared/lib/slide";
import { Button } from "../../shared/ui/Button";
import { Icon } from "../../shared/ui/Icon";
import { TextInput } from "../../shared/ui/TextInput";
import { TextStylePanel } from "./TextStylePanel";
import type { TextStyle } from "./TextStylePanel";
import styles from "./SlideProperties.module.css";

type SlidePropertiesProps = {
  slide: Slide;
  selectedText: TextObject | undefined;
  onAddText: () => void;
  onAddImage: () => void;
  loadingImage: boolean;
  onSlideChange: (slide: Slide) => void;
};

function SlideProperties({
  slide,
  selectedText,
  onAddText,
  onAddImage,
  loadingImage,
  onSlideChange,
}: SlidePropertiesProps) {
  const backgroundColor =
    slide.background.type === "color" ? slide.background.color : "#ffffff";

  function handleStyleChange(changes: Partial<TextStyle>): void {
    if (!selectedText) return;
    const { fontFamily, fontSize, fontColor } = { ...selectedText, ...changes };
    onSlideChange(
      updateTextObjectStyle(slide, selectedText.id, fontFamily, fontSize, fontColor),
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
      <div className={styles.group}>
        <label className={styles.color} title="Цвет фона">
          <span className={styles.swatch} style={{ backgroundColor }} />
          Фон
          <Icon name="down" />
          <TextInput
            type="color"
            aria-label="Цвет фона"
            value={backgroundColor}
            onChange={(color) => onSlideChange(setSlideBackgroundColor(slide, color))}
          />
        </label>
      </div>
      {selectedText && (
        <TextStylePanel text={selectedText} onChange={handleStyleChange} />
      )}
    </aside>
  );
}

export { SlideProperties };
