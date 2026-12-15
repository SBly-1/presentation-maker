import type { Presentation } from "./types/presentation";
import { savePresentation } from "./functions/presentation";

type UploadedImage = { imageUrl: string; width: number; height: number };

async function readImageFile(file: File): Promise<UploadedImage> {
  // Встроенное изображение останется доступным и после сохранения в JSON.
  const imageUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Не удалось прочитать изображение"));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

  const image = new Image();
  image.src = imageUrl;
  await image.decode();
  if (!image.naturalWidth || !image.naturalHeight) {
    throw new Error("Не удалось узнать размер изображения");
  }
  return { imageUrl, width: image.naturalWidth, height: image.naturalHeight };
}

function downloadPresentation(presentation: Presentation): void {
  const file = new Blob([savePresentation(presentation)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  const name = presentation.name.trim() || "Презентация";
  link.download = name.replace(/[\\/:*?"<>|]/g, "_") + ".json";
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export { readImageFile, downloadPresentation };
export type { UploadedImage };
