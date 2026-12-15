import type { TextObject } from "../../shared/types/objects";
import type { Slide } from "../../shared/types/slide";
import { updateTextObjectStyle } from "../../shared/lib/objects";
import { setSlideBackgroundColor } from "../../shared/lib/slide";
import { Button } from "../../shared/ui/Button";
import { Icon } from "../../shared/ui/Icon";
import { TextInput } from "../../shared/ui/TextInput";
import styles from "./SlideProperties.module.css";

const fontFamilies = ["Arial", "Georgia", "Verdana", "Times New Roman", "Courier New"];
type TextStyle = Pick<TextObject, "fontFamily" | "fontSize" | "fontColor">;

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
        <div
          className={styles.format}
          key={selectedText.id}
          role="group"
          aria-label="Оформление текста"
        >
          <label className={styles.font} title="Шрифт">
            <select
              name="fontFamily"
              aria-label="Шрифт"
              value={selectedText.fontFamily}
              onChange={(event) =>
                handleStyleChange({ fontFamily: event.currentTarget.value })
              }
            >
              {fontFamilies.map((font) => (
                <option key={font} value={font} style={{ fontFamily: font }}>
                  {font}
                </option>
              ))}
            </select>
            <Icon name="down" />
          </label>
          <Button
            title="Уменьшить размер шрифта"
            aria-label="Уменьшить размер шрифта"
            disabled={selectedText.fontSize <= 1}
            onClick={() => handleStyleChange({ fontSize: Math.max(1, selectedText.fontSize - 1) })}
          >
            <Icon name="minus" />
          </Button>
          <TextInput
            type="number"
            name="fontSize"
            title="Размер шрифта"
            aria-label="Размер шрифта"
            className={styles.size}
            ref={(field) => {
              if (field && document.activeElement !== field) {
                field.value = String(selectedText.fontSize);
              }
            }}
            min="1"
            defaultValue={selectedText.fontSize}
            onChange={(value) => {
              const fontSize = Number(value);
              if (Number.isFinite(fontSize) && fontSize >= 1) {
                handleStyleChange({ fontSize });
              }
            }}
            onBlur={(event) => {
              event.currentTarget.value = String(selectedText.fontSize);
            }}
          />
          <Button
            title="Увеличить размер шрифта"
            aria-label="Увеличить размер шрифта"
            onClick={() => handleStyleChange({ fontSize: selectedText.fontSize + 1 })}
          >
            <Icon name="add" />
          </Button>
          <label className={styles.color} title="Цвет текста">
            <span className={styles.letter} style={{ borderColor: selectedText.fontColor }}>
              A
            </span>
            <TextInput
              type="color"
              name="fontColor"
              aria-label="Цвет текста"
              value={selectedText.fontColor}
              onChange={(fontColor) => handleStyleChange({ fontColor })}
            />
          </label>
        </div>
      )}
    </aside>
  );
}

export { SlideProperties };
