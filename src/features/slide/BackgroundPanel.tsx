import { useState } from "react";
import type { EditPhase } from "../../view/editorView";
import type { GradientType, Slide } from "../../domain/types/slide";
import { deepClone } from "../../domain/lib/deepClone";
import {
  clearSlideBackground,
  setSlideBackgroundColor,
  setSlideBackgroundGradient,
} from "../../domain/lib/slide";
import { Button } from "../../shared/ui/Button";
import { Icon } from "../../shared/ui/Icon";
import { getBackgroundStyle } from "../../shared/ui/SlidePreview";
import { AppearanceInput } from "./AppearanceInput";
import styles from "./BackgroundPanel.module.css";

type BackgroundPanelProps = {
  slide: Slide;
  onSlideChange: (slide: Slide, phase?: EditPhase) => void;
  onAddImage: () => void;
  loadingImage: boolean;
};

type ColorPickerProps = {
  label: string;
  color: string;
  onChange: (color: string, phase: EditPhase) => void;
};

function ColorPicker({ label, color, onChange }: ColorPickerProps) {
  return (
    <>
      <i className={styles.swatch} style={{ backgroundColor: color }} />
      <AppearanceInput
        type="color"
        aria-label={label}
        title={color.toUpperCase()}
        value={color}
        onChange={onChange}
      />
    </>
  );
}

function BackgroundPanel({
  slide,
  onSlideChange,
  onAddImage,
  loadingImage,
}: BackgroundPanelProps) {
  const [open, setOpen] = useState(false);
  const { background } = slide;
  const color = background.type === "color" ? background.color : "#ffffff";
  const gradient = background.type === "gradient" ? background : null;
  const gradientType = gradient?.gradientType ?? "linear";
  const defaultFirst = background.type === "color" ? color : "#b3e5fc";
  const [first = defaultFirst, second = "#e9d5ff"] = gradient?.colors ?? [];
  const angle = gradient?.angle ?? 135;

  function changeGradient(
    changes: { first?: string; second?: string; angle?: number; type?: GradientType },
    phase?: EditPhase,
  ) {
    const colors = deepClone(gradient?.colors ?? []);
    colors[0] = changes.first ?? first;
    colors[1] = changes.second ?? second;
    onSlideChange(
      setSlideBackgroundGradient(
        slide, colors, changes.angle ?? angle, changes.type ?? gradientType,
      ),
      phase,
    );
  }

  return (
    <>
      <Button
        popoverTarget="slide-background"
        aria-label="Фон"
        title="Фон слайда"
        aria-expanded={open}
        className={styles.trigger}
        disabled={loadingImage}
      >
        <i className={styles.swatch} style={getBackgroundStyle(background)} />
        Фон
        <Icon name="down" />
      </Button>
      <div
        id="slide-background"
        popover="auto"
        role="dialog"
        aria-label="Фон слайда"
        className={styles.panel}
        onBeforeToggle={(event) => {
          setOpen(event.newState === "open");
          if (event.newState !== "open") return;
          const panel = event.currentTarget;
          const anchor = panel.previousElementSibling?.getBoundingClientRect();
          if (!anchor) return;
          panel.style.left = `clamp(8px, ${anchor.left}px, 100vw - var(--width) - 8px)`;
          panel.style.top = `${anchor.bottom}px`;
        }}
      >
        {open && (
          <>
            <label className={styles.row}>
              Цвет фона
              <ColorPicker
                label="Цвет фона"
                color={color}
                onChange={(value, phase) => {
                  onSlideChange(setSlideBackgroundColor(slide, value), phase);
                }}
              />
              <Icon name="down" />
            </label>
            <label className={styles.row}>
              Градиент
              <select
                aria-label="Тип градиента"
                value={gradient ? gradientType : ""}
                onChange={(event) => {
                  const type = event.currentTarget.value;
                  if (type === "linear" || type === "radial") {
                    changeGradient({ type });
                  } else {
                    onSlideChange(clearSlideBackground(slide));
                  }
                }}
              >
                <option value="">Нет</option>
                <option value="linear">Линейный</option>
                <option value="radial">Радиальный</option>
              </select>
              <Icon name="down" />
            </label>
            {gradient && (
              <>
                <div className={styles.row}>
                  Цвета
                  <div className={styles.stops}>
                    <label>
                      <ColorPicker
                        label="Первый цвет градиента"
                        color={first}
                        onChange={(first, phase) => changeGradient({ first }, phase)}
                      />
                    </label>
                    <i
                      className={styles.transition}
                      style={{
                        backgroundImage: `linear-gradient(to right, ${gradient.colors.join(", ")})`,
                      }}
                    />
                    <label>
                      <ColorPicker
                        label="Второй цвет градиента"
                        color={second}
                        onChange={(second, phase) => changeGradient({ second }, phase)}
                      />
                    </label>
                  </div>
                </div>
                {gradientType === "linear" && (
                  <label className={styles.row}>
                    Угол
                    <AppearanceInput
                      type="range"
                      min={0}
                      max={360}
                      aria-label="Угол градиента"
                      value={String(angle)}
                      onChange={(value, phase) => {
                        changeGradient({ angle: Number(value) }, phase);
                      }}
                    />
                    <output>{angle}°</output>
                  </label>
                )}
              </>
            )}
            <hr />
            <Button
              className={styles.action}
              popoverTarget="slide-background"
              onClick={onAddImage}
              disabled={loadingImage}
            >
              <Icon name="image" />
              Добавить фоновое изображение
            </Button>
            <Button
              className={styles.action}
              disabled={background.type === "none"}
              onClick={() => onSlideChange(clearSlideBackground(slide))}
            >
              <Icon name="delete" />
              Убрать фон
            </Button>
          </>
        )}
      </div>
    </>
  );
}

export { BackgroundPanel };
