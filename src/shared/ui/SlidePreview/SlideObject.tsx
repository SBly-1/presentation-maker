import type { SlideObject as SlideObjectModel } from "../../types/objects";
import { TextInput } from "../TextInput";
import styles from "./SlideObject.module.css";

type TextEditor = {
  selectedTextId: string | null;
  onSelect: (id: string | null) => void;
  onChange: (id: string, text: string) => void;
  onMeasure: (contentHeight: number) => void;
};

type SlideObjectProps = {
  object: SlideObjectModel;
  textEditor: TextEditor | undefined;
};

function SlideObject({ object, textEditor }: SlideObjectProps) {
  const position = {
    left: object.x,
    top: object.y,
    width: object.width,
    height: object.height,
  };
  switch (object.type) {
    case "TextObject": {
      const textStyle = {
        ...position,
        fontFamily: object.fontFamily,
        fontSize: object.fontSize,
        color: object.fontColor,
      };
      if (!textEditor) {
        return (
          <span className={styles.textObject} style={textStyle}>
            {object.text}
          </span>
        );
      }
      const selected = object.id === textEditor.selectedTextId;
      return (
        <TextInput
          multiline
          className={styles.textObject}
          style={textStyle}
          aria-label="Текст на слайде"
          placeholder="Введите текст"
          autoFocus={object.text === ""}
          data-selected={selected}
          value={object.text}
          ref={(field) => {
            // После смены шрифта браузер может перенести текст на новые строки.
            if (field && selected) textEditor.onMeasure(field.scrollHeight);
          }}
          onFocus={() => textEditor.onSelect(object.id)}
          onBlur={(event) => {
            event.currentTarget.scrollTop = 0;
          }}
          onChange={(value) => textEditor.onChange(object.id, value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !event.nativeEvent.isComposing) {
              event.currentTarget.blur();
              textEditor.onSelect(null);
            }
          }}
        />
      );
    }
    case "ImageObject":
      return (
        <img
          className={styles.imageObject}
          style={position}
          src={object.imageUrl}
          alt=""
        />
      );
  }
}

export { SlideObject };
export type { TextEditor };
