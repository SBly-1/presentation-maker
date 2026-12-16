import { useEffect, useState } from "react";
import { addEditorChangeHandler, getHistoryState, redo, undo } from "../editor";

function handleHistoryKey(event: KeyboardEvent): void {
  if (event.defaultPrevented || event.isComposing || event.altKey) return;
  if (!event.ctrlKey && !event.metaKey) return;

  const key = event.key.toLowerCase();
  const code = key === "z" || key === "y" ? "Key" + key.toUpperCase() : event.code;
  if (code !== "KeyZ" && code !== "KeyY") return;

  event.preventDefault();
  if (code === "KeyY" || event.shiftKey) redo();
  else undo();
}

function useHistoryUI() {
  const [history, setHistory] = useState(getHistoryState);

  useEffect(() => {
    const unsubscribe = addEditorChangeHandler(() => setHistory(getHistoryState()));
    document.addEventListener("keydown", handleHistoryKey);
    return () => {
      unsubscribe();
      document.removeEventListener("keydown", handleHistoryKey);
    };
  }, []);

  return { ...history, onUndo: undo, onRedo: redo };
}

export { useHistoryUI };
