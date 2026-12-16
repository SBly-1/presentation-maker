import type { Presentation } from "../types/presentation";
import { addImageObject } from "./objects";
import { replaceSlide } from "./presentation";
import { setSlideBackgroundImage } from "./slide";
import { getImagePosition } from "./slideLayout";

type UploadedImage = {
  imageUrl: string;
  width: number;
  height: number;
};

type ImageTarget = "object" | "background";
type InsertImageParams = {
  slideId: string;
  image: UploadedImage;
  target?: ImageTarget;
};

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

export { insertImage };
export type { ImageTarget, UploadedImage };
