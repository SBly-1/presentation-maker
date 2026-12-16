import { useState } from "react";
import type { EditPhase } from "../../view/editorView";
import type { TextObject } from "../../domain/types/objects";
import { Button } from "../../shared/ui/Button";
import { Icon } from "../../shared/ui/Icon";
import { TextInput } from "../../shared/ui/TextInput";
import { ColorInput } from "./AppearanceInput";
import { maxFontSize, minFontSize, readFontSize } from "./fontSize";
import styles from "./SlideProperties.module.css";

const fontFamilies = ["Arial", "Georgia", "Verdana", "Times New Roman", "Courier New"];
type TextStyle = Pick<TextObject, "fontFamily" | "fontSize" | "fontColor">;

type TextStylePanelProps = {
  text: TextObject;
  onChange: (changes: Partial<TextStyle>, phase?: EditPhase) => void;
};

function TextStylePanel({ text, onChange }: TextStylePanelProps) {
  const [initialSize, setInitialSize] = useState<number | null>(null);
  const savedSize = initialSize ?? text.fontSize;

  function commitSize(input: HTMLInputElement) {
    const size = readFontSize(input.value, "commit") ?? savedSize;
    setInitialSize(null);
    input.value = String(size);
    if (size !== savedSize) onChange({ fontSize: size }, "commit");
    else if (size !== text.fontSize) onChange({}, "cancel");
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
        onClick={() => onChange({ fontSize: Math.max(minFontSize, text.fontSize - 1) })}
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
        defaultValue={String(savedSize)}
        onFocus={() => setInitialSize(text.fontSize)}
        onInput={(event) => {
          const size = readFontSize(event.currentTarget.value, "input");
          if (size === savedSize) onChange({}, "cancel");
          else if (size !== null) onChange({ fontSize: size }, "preview");
        }}
        onBlur={(event) => commitSize(event.currentTarget)}
      />
      <Button
        title="Увеличить размер шрифта"
        aria-label="Увеличить размер шрифта"
        disabled={text.fontSize >= maxFontSize}
        onClick={() => onChange({ fontSize: Math.min(maxFontSize, text.fontSize + 1) })}
      >
        <Icon name="add" />
      </Button>
      <label className={styles.color} title="Цвет текста">
        <span className={styles.letter} style={{ borderColor: text.fontColor }}>A</span>
        <ColorInput
          name="fontColor"
          aria-label="Цвет текста"
          color={text.fontColor}
          onCommit={(fontColor) => onChange({ fontColor })}
        />
      </label>
    </div>
  );
}

export { TextStylePanel };
export type { TextStyle };
