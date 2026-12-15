import type { Presentation } from "../../shared/types/presentation";
import { addImageObject } from "../../shared/lib/objects";
import { replaceSlide } from "../../shared/lib/presentation";
import { getImagePosition } from "../../shared/lib/slideLayout";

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

function insertImage(
  presentation: Presentation,
  { slideId, image }: { slideId: string; image: UploadedImage },
): Presentation {
  // Пока читался файл, пользователь мог изменить слайд или удалить его.
  const slide = presentation.slides.find((item) => item.id === slideId);
  if (!slide) return presentation;
  const { x, y, width, height } = getImagePosition(
    slide,
    image.width,
    image.height,
  );
  return replaceSlide(
    presentation,
    addImageObject(slide, image.imageUrl, x, y, width, height),
  );
}

export { readImageFile, insertImage };
