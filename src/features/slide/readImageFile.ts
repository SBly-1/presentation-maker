import type { UploadedImage } from "../../domain/lib/insertImage";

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

export { readImageFile };
