import type { Slide } from "./slide";

type Presentation = {
  id: string;
  name: string;
  slides: Slide[];
};

export type { Presentation };
