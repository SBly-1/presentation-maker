import type { CSSProperties } from "react";
import type { Slide, Background } from "../../types/slide";
import { SlideObject } from "./SlideObject";
import type { TextEditor } from "./SlideObject";
import { slideWidth, slideHeight } from "../../lib/slideLayout";
import styles from "./SlidePreview.module.css";

type SlidePreviewProps = {
  slide: Slide;
  textEditor?: TextEditor;
};

function getBackgroundStyle(background: Background): CSSProperties {
  switch (background.type) {
    case "color":
      return {
        backgroundColor: background.color,
      };
    case "image":
      return {
        backgroundImage: `url("${background.imageUrl}")`,
      };
    case "gradient":
      return {
        backgroundImage: `linear-gradient(${background.angle}deg, ${background.colors.join(", ")})`,
      };
  }
}

function SlidePreview({ slide, textEditor }: SlidePreviewProps) {
  return (
    <svg className={styles.preview} viewBox={`0 0 ${slideWidth} ${slideHeight}`}>
      <foreignObject width="100%" height="100%">
        <div
          className={styles.slide}
          style={getBackgroundStyle(slide.background)}
        >
          {slide.objects.map((object) => (
            <SlideObject key={object.id} object={object} textEditor={textEditor} />
          ))}
        </div>
      </foreignObject>
    </svg>
  );
}

export { SlidePreview };
