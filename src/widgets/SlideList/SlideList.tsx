import type { Slide } from "../../domain/types/slide";
import { Button } from "../../shared/ui/Button";
import styles from "./SlideList.module.css";
import { SlidePreview } from "../../shared/ui/SlidePreview";

type SlideListProps = {
  slides: Slide[];
  draftSlide: Slide | null;
  activeSlideId: string | null;
  onSelectSlide: (slideId: string) => void;
  menuSlideId: string | undefined;
  onOpenMenu: (slideId: string, x: number, y: number) => void;
};

function SlideList({
  slides,
  draftSlide,
  activeSlideId,
  onSelectSlide,
  menuSlideId,
  onOpenMenu,
}: SlideListProps) {
  return (
    <aside className={styles.slideList} aria-label="Слайды">
      {slides.map((slide, index) => (
        <Button
          key={slide.id}
          className={styles.slideItem}
          aria-label={`Слайд ${index + 1}. ${slide.name}`}
          aria-current={slide.id === activeSlideId}
          aria-haspopup="menu"
          aria-expanded={slide.id === menuSlideId}
          onClick={() => onSelectSlide(slide.id)}
          onContextMenu={(event) => {
            event.preventDefault();
            event.currentTarget.focus({ preventScroll: true });
            if (event.clientX === 0 && event.clientY === 0) {
              const rect = event.currentTarget.getBoundingClientRect();
              onOpenMenu(slide.id, rect.right, rect.top);
            } else {
              onOpenMenu(slide.id, event.clientX, event.clientY);
            }
          }}
        >
          <span>{index + 1}</span>
          <SlidePreview slide={slide.id === draftSlide?.id ? draftSlide : slide} />
        </Button>
      ))}
    </aside>
  );
}

export { SlideList };
