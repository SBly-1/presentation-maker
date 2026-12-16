import type { Presentation } from "../../shared/types/presentation";
import { addImageObject } from "../../shared/lib/objects";
import { replaceSlide } from "../../shared/lib/presentation";
import { setSlideBackgroundImage } from "../../shared/lib/slide";
import { getImagePosition } from "../../shared/lib/slideLayout";

type UploadedImage = { imageUrl: string; width: number; height: number };
type ImageTarget = "object" | "background";
type InsertImageParams = {
  slideId: string;
  image: UploadedImage;
  target?: ImageTarget;
};

async function readImageFile(file: File): Promise<UploadedImage> {
  if (!file.type.startsWith("image/") || file.size === 0) {
    throw new Error("Выберите непустой файл изображения");
  }

  const imageUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Не удалось прочитать изображение"));
    };
    reader.onerror = () => reject(reader.error);
    reader.onabort = () => reject(new Error("Чтение изображения прервано"));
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
  { slideId, image, target = "object" }: InsertImageParams,
): Presentation {
  const slide = presentation.slides.find((item) => item.id === slideId);
  if (!slide) return presentation;
  if (target === "background") {
    return replaceSlide(presentation, setSlideBackgroundImage(slide, image.imageUrl));
  }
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
export type { ImageTarget };
