import { useEffect, useRef, useState } from "react";
import type { EditPhase } from "../../view/editorView";
import type { TextObject } from "../../domain/types/objects";
import { Button } from "../../shared/ui/Button";
import { Icon } from "../../shared/ui/Icon";
import { TextInput } from "../../shared/ui/TextInput";
import { AppearanceInput } from "./AppearanceInput";
import { maxFontSize, minFontSize, readFontSize } from "./fontSize";
import styles from "./SlideProperties.module.css";

const fontFamilies = ["Arial", "Georgia", "Verdana", "Times New Roman", "Courier New"];
type TextStyle = Pick<TextObject, "fontFamily" | "fontSize" | "fontColor">;

type TextStylePanelProps = {
  text: TextObject;
  onChange: (changes: Partial<TextStyle>, phase?: EditPhase) => void;
};

function TextStylePanel({ text, onChange }: TextStylePanelProps) {
  const [incompleteSize, setIncompleteSize] = useState<string | null>(null);
  const initialSize = useRef<number | null>(null);

  useEffect(() => {
    setIncompleteSize(null);
  }, [text.id, text.fontSize]);

  function changeSize(value: string, mode: "input" | "commit") {
    const size = readFontSize(value, mode);
    setIncompleteSize(mode === "input" && size === null ? value : null);
    if (mode === "commit" && initialSize.current !== null) {
      const original = initialSize.current;
      initialSize.current = null;
      if (size === original || size === null) {
        onChange({}, "cancel");
        return;
      }
    }
    if (size !== null) {
      onChange({ fontSize: size }, mode === "input" ? "preview" : "commit");
    }
  }

  return (
    <div className={styles.format} role="group" aria-label="Оформление текста">
      <label className={styles.font} title="Шрифт">
        <select
          name="fontFamily"
          aria-label="Шрифт"
          value={text.fontFamily}
          onChange={(event) => onChange({ fontFamily: event.currentTarget.value })}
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
        disabled={text.fontSize <= minFontSize}
        onClick={() => changeSize(String(text.fontSize - 1), "commit")}
      >
        <Icon name="minus" />
      </Button>
      <TextInput
        type="number"
        name="fontSize"
        title="Размер шрифта"
        aria-label="Размер шрифта"
        className={styles.size}
        min={minFontSize}
        max={maxFontSize}
        value={incompleteSize ?? String(text.fontSize)}
        onFocus={() => {
          initialSize.current = text.fontSize;
        }}
        onChange={(value) => changeSize(value, "input")}
        onBlur={(event) => changeSize(event.currentTarget.value, "commit")}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
      />
      <Button
        title="Увеличить размер шрифта"
        aria-label="Увеличить размер шрифта"
        disabled={text.fontSize >= maxFontSize}
        onClick={() => changeSize(String(text.fontSize + 1), "commit")}
      >
        <Icon name="add" />
      </Button>
      <label className={styles.color} title="Цвет текста">
        <span className={styles.letter} style={{ borderColor: text.fontColor }}>A</span>
        <AppearanceInput
          type="color"
          name="fontColor"
          aria-label="Цвет текста"
          value={text.fontColor}
          onChange={(fontColor, phase) => onChange({ fontColor }, phase)}
        />
      </label>
    </div>
  );
}

export { TextStylePanel };
export type { TextStyle };
