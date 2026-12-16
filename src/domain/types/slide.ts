import type { SlideObject } from "./objects";

type Slide = {
  id: string;
  name: string;
  background: Background;
  objects: SlideObject[];
};

type BackgroundNone = {
  type: "none";
};

type BackgroundColor = {
  type: "color";
  color: string;
};

type BackgroundImage = {
  type: "image";
  src: string;
};

type GradientType = "linear" | "radial";

type BackgroundGradient = {
  type: "gradient";
  gradientType?: GradientType;
  colors: string[];
  angle: number;
};

type Background =
  | BackgroundNone
  | BackgroundColor
  | BackgroundImage
  | BackgroundGradient;

export type { Slide, Background, GradientType };
