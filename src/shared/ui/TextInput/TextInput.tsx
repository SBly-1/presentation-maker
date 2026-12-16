import type { ChangeEvent, ComponentPropsWithRef } from "react";
import styles from "./TextInput.module.css";

type InputProps = Omit<ComponentPropsWithRef<"input">, "onChange" | "type"> & {
  multiline?: false;
  type?: "text" | "number" | "color";
};

type TextareaProps = Omit<ComponentPropsWithRef<"textarea">, "onChange"> & {
  multiline: true;
};

type TextInputProps = (InputProps | TextareaProps) & {
  onChange: (value: string) => void;
};

function TextInput({ className = "", onChange, ...props }: TextInputProps) {
  const classes = [styles.input, className].filter(Boolean).join(" ");

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    onChange(event.currentTarget.value);
  }

  if (props.multiline) {
    const { multiline, ...textareaProps } = props;
    return <textarea {...textareaProps} className={classes} onChange={handleChange} />;
  }

  const { multiline, type = "text", ...inputProps } = props;
  return <input {...inputProps} type={type} className={classes} onChange={handleChange} />;
}

export { TextInput };
