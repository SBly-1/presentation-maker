import { useCallback, useRef } from "react";
import type { ChangeEvent } from "react";
import { insertImage } from "../domain/lib/insertImage";
import type { ImageTarget } from "../domain/lib/insertImage";
import { dispatch, setImageStatus, setSelectedTextId } from "../editor";
import { readImageFile } from "../features/slide";

function useImageUpload(activeSlideId: string | null) {
  const inputRef = useRef<HTMLInputElement>(null);
  const targetRef = useRef<ImageTarget>("object");

  const chooseImage = useCallback((target: ImageTarget) => {
    setSelectedTextId(null);
    targetRef.current = target;
    inputRef.current?.click();
  }, []);

  const handleImageChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.currentTarget;
      const file = input.files?.[0];
      const target = targetRef.current;
      input.value = "";
      if (!file || activeSlideId === null) return;

      setImageStatus("loading");
      try {
        const image = await readImageFile(file);
        dispatch(insertImage, { slideId: activeSlideId, image, target });
        setImageStatus("idle");
      } catch {
        setImageStatus("error");
      }
    },
    [activeSlideId],
  );

  return { inputRef, chooseImage, handleImageChange };
}

export { useImageUpload };
