import type { Slide } from "../types/slide";

const slideWidth = 640;
const slideHeight = 360;
const imageBoxWidth = 300;
const imageBoxHeight = 200;

function findFreePosition(slide: Slide, width: number, height: number) {
  const centerX = (slideWidth - width) / 2;
  const centerY = (slideHeight - height) / 2;
  const margin = 12;
  const rows = [centerY];
  for (const object of slide.objects) {
    rows.push(object.y + object.height + margin);
  }
  rows.push(margin, slideHeight - height - margin);

  for (const y of rows) {
    if (y < 0 || y + height > slideHeight) continue;
    for (const x of [centerX, margin, slideWidth - width - margin]) {
      const occupied = slide.objects.some(
        (object) =>
          x < object.x + object.width &&
          x + width > object.x &&
          y < object.y + object.height &&
          y + height > object.y,
      );
      if (!occupied) return { x, y, width, height };
    }
  }
}

function fallbackPosition(slide: Slide, width: number, height: number) {
  const offset = (slide.objects.length % 6) * 12;
  return {
    x: (slideWidth - width) / 2 + offset,
    y: (slideHeight - height) / 2 + offset,
    width,
    height,
  };
}

function getTextBoxPosition(slide: Slide) {
  return findFreePosition(slide, 300, 48) ?? fallbackPosition(slide, 300, 48);
}

function getImagePosition(slide: Slide, width: number, height: number) {
  const scale = Math.min(imageBoxWidth / width, imageBoxHeight / height);
  const fitWidth = width * scale;
  const fitHeight = height * scale;
  for (const fraction of [1, 0.9, 0.8, 0.6, 0.4]) {
    const position = findFreePosition(
      slide,
      fitWidth * fraction,
      fitHeight * fraction,
    );
    if (position) return position;
  }
  return fallbackPosition(slide, fitWidth, fitHeight);
}

export { getTextBoxPosition, getImagePosition, slideWidth, slideHeight };
