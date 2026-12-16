import { useLayoutEffect, useRef, useEffectEvent } from "react";
import type { MouseEvent } from "react";
import type { SlideObject as SlideObjectModel } from "../../types/objects";
import { TextInput } from "../TextInput";
import styles from "./SlideObject.module.css";

type SlideEditor = {
  selectedIds: string[];
  onObjectMouseDown: (id: string, event: MouseEvent<HTMLElement>) => void;
  onObjectClick: (id: string, shiftKey: boolean) => void;
  onTextFocus: (id: string) => void;
  onChange: (id: string, text: string) => void;
  onMeasure: (contentHeight: number) => void;
};

type SlideObjectProps = {
  object: SlideObjectModel;
  editor: SlideEditor | undefined;
};

function SlideObject({ object, editor }: SlideObjectProps) {
  const position = {
    left: object.x,
    top: object.y,
    width: object.width,
    height: object.height,
  };
  const selected = editor?.selectedIds.includes(object.id);
  const textField = useRef<HTMLTextAreaElement>(null);
  const text = object.type === "TextObject" ? object : undefined;
  const measureText = useEffectEvent(() => {
    if (textField.current && selected && editor?.selectedIds.length === 1) {
      editor.onMeasure(textField.current.scrollHeight);
    }
  });

  useLayoutEffect(() => {
    measureText();
  }, [text?.text, text?.fontFamily, text?.fontSize]);

  function handleMouseDown(event: MouseEvent<HTMLElement>) {
    if (event.button !== 0) return;
    if (event.currentTarget === document.activeElement && !event.shiftKey) return;
    event.preventDefault();
    editor?.onObjectMouseDown(object.id, event);
  }

  function handleClick(event: MouseEvent<HTMLElement>) {
    event.stopPropagation();
    if (event.currentTarget === document.activeElement && !event.shiftKey) return;
    editor?.onObjectClick(object.id, event.shiftKey);
  }

  switch (object.type) {
    case "TextObject": {
      const textStyle = {
        ...position,
        fontFamily: object.fontFamily,
        fontSize: object.fontSize,
        color: object.fontColor,
      };
      if (!editor) {
        return (
          <span className={styles.textObject} style={textStyle}>
            {object.text}
          </span>
        );
      }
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
          ref={textField}
          onMouseDown={handleMouseDown}
          onClick={handleClick}
          onDoubleClick={(event) => {
            if (!event.shiftKey) event.currentTarget.focus();
          }}
          onFocus={() => editor.onTextFocus(object.id)}
          onBlur={(event) => {
            event.currentTarget.scrollTop = 0;
          }}
          onChange={(value) => editor.onChange(object.id, value)}
        />
      );
    }
    case "ImageObject":
      return (
        <img
          className={styles.imageObject}
          style={position}
          data-selected={selected}
          onMouseDown={editor && handleMouseDown}
          onClick={editor && handleClick}
          draggable={false}
          src={object.imageUrl}
          alt=""
        />
      );
  }
}

export { SlideObject };
export type { SlideEditor };
