const minFontSize = 8;
const maxFontSize = 200;

function readFontSize(value: string, mode: "input" | "commit"): number | null {
  if (!value.trim()) return null;
  const size = Number(value);
  if (!Number.isFinite(size)) return null;
  if (mode === "input" && (size < minFontSize || size > maxFontSize)) return null;
  return Math.min(maxFontSize, Math.max(minFontSize, size));
}

export { minFontSize, maxFontSize, readFontSize };
