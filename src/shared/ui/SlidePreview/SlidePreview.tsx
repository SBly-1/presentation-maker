import type { CSSProperties } from "react";
import type { Slide, Background } from "../../../domain/types/slide";
import { slideWidth, slideHeight } from "../../../domain/lib/slideLayout";
import { SlideObject } from "./SlideObject";
import type { SlideEditor } from "./SlideObject";
import styles from "./SlidePreview.module.css";

type SlidePreviewProps = {
  slide: Slide;
  editor?: SlideEditor;
};

function getBackgroundStyle(background: Background): CSSProperties {
  switch (background.type) {
    case "none":
      return { backgroundColor: "#ffffff" };
    case "color":
      return { backgroundColor: background.color };
    case "image":
      return { backgroundImage: `url("${background.src}")` };
    case "gradient":
      return {
        backgroundImage: background.gradientType === "radial"
          ? `radial-gradient(${background.colors.join(", ")})`
          : `linear-gradient(${background.angle}deg, ${background.colors.join(", ")})`,
      };
  }
}

function SlideContent({ slide, editor }: SlidePreviewProps) {
  return (
    <div className={styles.slide} style={getBackgroundStyle(slide.background)}>
      {slide.objects.map((object) => (
        <SlideObject key={object.id} object={object} editor={editor} />
      ))}
    </div>
  );
}

function SlidePreview(props: SlidePreviewProps) {
  return (
    <svg className={styles.preview} viewBox={`0 0 ${slideWidth} ${slideHeight}`}>
      <foreignObject width="100%" height="100%">
        <SlideContent {...props} />
      </foreignObject>
    </svg>
  );
}

export { SlidePreview, SlideContent, getBackgroundStyle };
