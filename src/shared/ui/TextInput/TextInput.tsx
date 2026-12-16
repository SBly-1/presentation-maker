import type { ComponentPropsWithRef, KeyboardEvent } from "react";
import styles from "./TextInput.module.css";

type InputProps = Omit<ComponentPropsWithRef<"input">, "value" | "type"> & {
  multiline?: false;
  type?: "text" | "number";
};

type TextareaProps = Omit<ComponentPropsWithRef<"textarea">, "value"> & {
  multiline: true;
};

type TextInputProps = (InputProps | TextareaProps) & {
  defaultValue: string;
};

function handleKeyDown(event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) {
  if (event.nativeEvent.isComposing) return;
  const field = event.currentTarget;
  if (event.key === "Escape") {
    field.value = field.defaultValue;
    field.blur();
  } else if (event.key === "Enter" && field instanceof HTMLInputElement) {
    field.blur();
  }
}

function TextInput({ className = "", defaultValue, ...props }: TextInputProps) {
  const classes = [styles.input, className].filter(Boolean).join(" ");

  if (props.multiline) {
    const { multiline, ...textareaProps } = props;
    return (
      <textarea
        key={defaultValue}
        className={classes}
        defaultValue={defaultValue}
        onKeyDown={handleKeyDown}
        {...textareaProps}
      />
    );
  }

  const { multiline, type = "text", ...inputProps } = props;
  return (
    <input
      key={defaultValue}
      type={type}
      className={classes}
      defaultValue={defaultValue}
      onKeyDown={handleKeyDown}
      {...inputProps}
    />
  );
}

export { TextInput };
