import type { ComponentPropsWithRef } from "react";
import styles from "./TextInput.module.css";

type TextInputProps = Omit<ComponentPropsWithRef<"input">, "onChange" | "type"> & {
  type?: "text" | "number" | "color";
  onChange: (value: string) => void;
};

function TextInput({
  type = "text",
  className = "",
  onChange,
  ...props
}: TextInputProps) {
  return (
    <input
      type={type}
      className={`${styles.input} ${className}`}
      onChange={(event) => onChange(event.currentTarget.value)}
      {...props}
    />
  );
}

export { TextInput };
