import type { Presentation } from "../../shared/types/presentation";
import { Button } from "../../shared/ui/Button";
import styles from "./SlideList.module.css";
import { SlidePreview } from "../../shared/ui/SlidePreview";

type SlideListProps = {
  presentation: Presentation;
  activeSlideId: string | null;
  onSelectSlide: (slideId: string) => void;
  menuSlideId: string | undefined;
  onOpenMenu: (slideId: string, x: number, y: number) => void;
};

function SlideList({
  presentation,
  activeSlideId,
  onSelectSlide,
  menuSlideId,
  onOpenMenu,
}: SlideListProps) {
  return (
    <aside className={styles.slideList}>
      {presentation.slides.map((slide, index) => (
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
          <SlidePreview slide={slide} />
        </Button>
      ))}
    </aside>
  );
}

export { SlideList };
