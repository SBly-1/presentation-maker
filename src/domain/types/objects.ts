type BaseObject = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

type TextAlignment = {
  textAlign: "left" | "center" | "right";
  verticalAlign: "top" | "middle" | "bottom";
};

type TextObject = BaseObject & Partial<TextAlignment> & {
  type: "TextObject";
  text: string;
  fontFamily: string;
  fontSize: number;
  fontColor: string;
};

type ImageObject = BaseObject & {
  type: "ImageObject";
  imageUrl: string;
};

type SlideObject = TextObject | ImageObject;

export type { TextAlignment, TextObject, ImageObject, SlideObject };
