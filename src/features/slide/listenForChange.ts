type Input = EventTarget & { value: string };

function listenForChange(input: Input | null, onChange: (value: string) => void) {
  if (!input) return;
  const commit = () => onChange(input.value);
  input.addEventListener("change", commit);
  return () => input.removeEventListener("change", commit);
}

export { listenForChange };
