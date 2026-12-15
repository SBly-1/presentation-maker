import { createPortal } from "react-dom";
import type { Presentation } from "../types/presentation";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { SlidePreview } from "./SlidePreview";
import styles from "./PreviewOverlay.module.css";

type PreviewOverlayProps = {
  presentation: Presentation;
  slideIndex: number;
  onNavigate: (index: number) => void;
  onClose: () => void;
};

function PreviewOverlay({
  presentation,
  slideIndex,
  onNavigate,
  onClose,
}: PreviewOverlayProps) {
  const container = document.getElementById("preview");
  if (!container) {
    throw new Error("Не найден контейнер предпросмотра");
  }

  const count = presentation.slides.length;
  const index = Math.max(0, Math.min(slideIndex, count - 1));
  const slide = presentation.slides[index];
  const canGoBack = index > 0;
  const canGoForward = index < count - 1;

  function listenForNavigation(overlay: HTMLDivElement | null) {
    if (!overlay) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      switch (event.key) {
        case "Escape":
          onClose();
          break;
        case "ArrowLeft":
          if (canGoBack) onNavigate(index - 1);
          break;
        case "ArrowRight":
          if (canGoForward) onNavigate(index + 1);
          break;
        default:
          return;
      }
      event.preventDefault();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }

  return createPortal(
    <div
      ref={listenForNavigation}
      role="dialog"
      aria-modal="true"
      aria-label="Предпросмотр презентации"
      className={styles.overlay}
    >
      <div className={styles.stage}>
        {slide ? (
          <div className={styles.slide}>
            <SlidePreview slide={slide} />
          </div>
        ) : (
          <p>В презентации нет слайдов</p>
        )}
      </div>
      <div className={styles.controls}>
        <span className={styles.name}>{presentation.name}</span>
        <div className={styles.navigation}>
          <Button
            className={styles.control}
            onClick={() => onNavigate(index - 1)}
            disabled={!canGoBack}
          >
            <Icon name="left" />
            Назад
          </Button>
          <span aria-live="polite" className={styles.counter}>
            {slide ? index + 1 : 0} / {count}
          </span>
          <Button
            className={styles.control}
            onClick={() => onNavigate(index + 1)}
            disabled={!canGoForward}
          >
            Далее
            <Icon name="right" />
          </Button>
        </div>
        <Button
          autoFocus
          aria-label="Закрыть"
          className={styles.control}
          onClick={onClose}
        >
          <Icon name="close" />
          <span className={styles.closeLabel}>Закрыть</span>
        </Button>
      </div>
    </div>,
    container,
  );
}

export { PreviewOverlay };
