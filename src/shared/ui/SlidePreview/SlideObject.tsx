import { useLayoutEffect, useRef, useEffectEvent } from "react";
import type { CSSProperties, MouseEvent, PointerEvent } from "react";
import type { SlideObject as SlideObjectModel } from "../../../domain/types/objects";
import { getTextAlignment } from "../../../domain/lib/objects";
import { slideHeight } from "../../../domain/lib/slideLayout";
import { TextInput } from "../TextInput";
import styles from "./SlideObject.module.css";

const verticalPosition = { top: "start", middle: "center", bottom: "end" } as const;

type SlideEditor = {
  selectedIds: string[];
  onObjectMouseDown: (id: string, event: MouseEvent<HTMLElement>) => void;
  onObjectClick: (id: string, shiftKey: boolean) => void;
  onObjectSelect: (id: string) => void;
  onTextCommit: (id: string, text: string, contentHeight: number) => void;
  onMeasure: (contentHeight: number) => void;
};

type SlideObjectProps = {
  object: SlideObjectModel;
  editor: SlideEditor | undefined;
};

function SlideObject({ object, editor }: SlideObjectProps) {
  const style: CSSProperties = {
    left: object.x,
    top: object.y,
    width: object.width,
    height: editor && object.type === "TextObject" ? undefined : object.height,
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
  }, [text?.fontFamily, text?.fontSize]);

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (event.button === 0 && !event.shiftKey && !selected) {
      editor?.onObjectSelect(object.id);
    }
  }

  function handleMouseDown(event: MouseEvent<HTMLElement>) {
    if (event.button !== 0) return;
    if (event.target === document.activeElement && !event.shiftKey) return;
    event.preventDefault();
    editor?.onObjectMouseDown(object.id, event);
  }

  function handleClick(event: MouseEvent<HTMLElement>) {
    event.stopPropagation();
    if (event.target === document.activeElement && !event.shiftKey) return;
    editor?.onObjectClick(object.id, event.shiftKey);
  }

  switch (object.type) {
    case "TextObject": {
      const { textAlign, verticalAlign } = getTextAlignment(object);
      style.fontFamily = object.fontFamily;
      style.fontSize = object.fontSize;
      style.color = object.fontColor;
      style.textAlign = textAlign;
      style.alignContent = verticalPosition[verticalAlign];
      if (!editor) {
        return (
          <span className={styles.textObject} style={style}>
            {object.text}
          </span>
        );
      }
      style.minHeight = object.height;
      style.maxHeight = Math.max(object.height, slideHeight - object.y);
      return (
        <div
          className={styles.textObject}
          style={style}
          data-selected={selected}
          onPointerDown={handlePointerDown}
          onMouseDown={handleMouseDown}
          onClick={handleClick}
          onDoubleClick={(event) => {
            if (!event.shiftKey) textField.current?.focus();
          }}
        >
          <TextInput
            multiline
            rows={1}
            className={styles.textField}
            aria-label="Текст на слайде"
            placeholder="Введите текст"
            autoFocus={object.text === ""}
            defaultValue={object.text}
            ref={textField}
            onFocus={() => editor.onObjectSelect(object.id)}
            onBlur={(event) => {
              const field = event.currentTarget;
              field.scrollTop = 0;
              if (field.value !== object.text) {
                editor.onTextCommit(object.id, field.value, field.scrollHeight);
              }
            }}
          />
        </div>
      );
    }
    case "ImageObject":
      return (
        <img
          className={styles.imageObject}
          style={style}
          data-selected={selected}
          onPointerDown={editor && handlePointerDown}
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
