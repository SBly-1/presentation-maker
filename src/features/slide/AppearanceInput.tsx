import { useState } from "react";
import type { Ref } from "react";
import { listenForChange } from "./listenForChange";

type ColorInputProps = {
  color: string;
  "aria-label": string;
  name?: string;
  title?: string;
  onCommit: (color: string) => void;
};

function ColorInput({ color, onCommit, ...props }: ColorInputProps) {
  function commit(next: string) {
    if (next !== color.toLowerCase()) onCommit(next);
  }

  return (
    <input
      {...props}
      key={color}
      type="color"
      defaultValue={color}
      ref={(input) => listenForChange(input, commit)}
    />
  );
}

type AngleInputProps = {
  angle: number;
  ref: Ref<HTMLInputElement>;
};

function AngleInput({ angle, ref }: AngleInputProps) {
  const [degrees, setDegrees] = useState(angle);

  return (
    <>
      <input
        ref={ref}
        type="range"
        min={0}
        max={360}
        aria-label="Угол градиента"
        defaultValue={angle}
        onInput={(event) => setDegrees(event.currentTarget.valueAsNumber)}
      />
      <output>{degrees}°</output>
    </>
  );
}

export { AngleInput, ColorInput };
