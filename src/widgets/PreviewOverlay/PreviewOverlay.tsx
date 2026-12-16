import { createPortal } from "react-dom";
import type { Presentation } from "../../domain/types/presentation";
import { Button } from "../../shared/ui/Button";
import { Icon } from "../../shared/ui/Icon";
import { SlidePreview } from "../../shared/ui/SlidePreview";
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

  function setupPreview(overlay: HTMLDivElement | null) {
    if (!overlay) return;

    let hideTimer: number;
    const showControls = () => {
      window.clearTimeout(hideTimer);
      overlay.removeAttribute("data-idle");
      hideTimer = window.setTimeout(() => {
        overlay.setAttribute("data-idle", "");
      }, 2500);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

      event.preventDefault();
      overlay.focus({ preventScroll: true });
      if (event.key === "ArrowLeft" && canGoBack) onNavigate(index - 1);
      if (event.key === "ArrowRight" && canGoForward) onNavigate(index + 1);
    };

    if (!overlay.contains(document.activeElement)) {
      overlay.focus({ preventScroll: true });
    }
    showControls();
    overlay.addEventListener("pointermove", showControls);
    overlay.addEventListener("pointerdown", showControls);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(hideTimer);
      overlay.removeEventListener("pointermove", showControls);
      overlay.removeEventListener("pointerdown", showControls);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }

  return createPortal(
    <div
      ref={setupPreview}
      tabIndex={-1}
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
