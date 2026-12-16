import { useRef } from "react";
import type { EditPhase } from "../../view/editorView";

type AppearanceInputProps = {
  type: "color" | "range";
  value: string;
  "aria-label": string;
  name?: string;
  title?: string;
  min?: number;
  max?: number;
  onChange: (value: string, phase: EditPhase) => void;
};

const rangeKeys = [
  "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown",
  "Home", "End", "PageUp", "PageDown",
];

function AppearanceInput({ value, onChange, ...props }: AppearanceInputProps) {
  const initial = useRef<string | null>(null);
  const adjusting = useRef(false);

  function cancel() {
    adjusting.current = false;
    if (initial.current === null) return;
    const start = initial.current;
    initial.current = null;
    onChange(start, "cancel");
  }

  function finish(next: string) {
    const start = initial.current;
    initial.current = null;
    adjusting.current = false;
    if (start === null && next === value) return;
    onChange(next, next === start ? "cancel" : "commit");
  }

  function listen(input: HTMLInputElement | null) {
    if (!input) return;
    const commit = () => {
      if (!adjusting.current) finish(input.value);
    };
    input.addEventListener("change", commit);
    return () => input.removeEventListener("change", commit);
  }

  return (
    <input
      {...props}
      value={value}
      ref={listen}
      onInput={(event) => {
        const next = event.currentTarget.value;
        if (next === value) return;
        initial.current ??= value;
        if (next === initial.current) {
          initial.current = null;
          onChange(next, "cancel");
        } else {
          onChange(next, "preview");
        }
      }}
      onPointerDown={() => {
        if (props.type === "range") adjusting.current = true;
      }}
      onPointerUp={(event) => {
        if (adjusting.current) finish(event.currentTarget.value);
      }}
      onPointerCancel={cancel}
      onKeyDown={(event) => {
        if (event.key === "Escape") cancel();
        if (props.type === "range" && rangeKeys.includes(event.key)) {
          adjusting.current = true;
        }
      }}
      onKeyUp={(event) => {
        if (adjusting.current && rangeKeys.includes(event.key)) {
          finish(event.currentTarget.value);
        }
      }}
      onBlur={(event) => {
        if (initial.current !== null) finish(event.currentTarget.value);
        adjusting.current = false;
      }}
    />
  );
}

export { AppearanceInput };
