import { useRef, useState } from "react";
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
import { AngleInput, ColorInput } from "./AppearanceInput";
import styles from "./BackgroundPanel.module.css";

type BackgroundPanelProps = {
  slide: Slide;
  onSlideChange: (slide: Slide) => void;
  onAddImage: () => void;
  loadingImage: boolean;
};

type ColorPickerProps = {
  label: string;
  color: string;
  onCommit: (color: string) => void;
};

function ColorPicker({ label, color, onCommit }: ColorPickerProps) {
  return (
    <>
      <i className={styles.swatch} style={{ backgroundColor: color }} />
      <ColorInput
        aria-label={label}
        title={color.toUpperCase()}
        color={color}
        onCommit={onCommit}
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
  const angleInput = useRef<HTMLInputElement>(null);
  const { background } = slide;
  const color = background.type === "color" ? background.color : "#ffffff";
  const gradient = background.type === "gradient" ? background : null;
  const gradientType = gradient?.gradientType ?? "linear";
  const defaultFirst = background.type === "color" ? color : "#b3e5fc";
  const [first = defaultFirst, second = "#e9d5ff"] = gradient?.colors ?? [];
  const angle = gradient?.angle ?? 135;
  const sliderAngle = Math.round(angle);

  function changeGradient(changes: {
    first?: string;
    second?: string;
    angle?: number;
    type?: GradientType;
  }) {
    const colors = deepClone(gradient?.colors ?? []);
    colors[0] = changes.first ?? first;
    colors[1] = changes.second ?? second;
    onSlideChange(setSlideBackgroundGradient(
      slide, colors, changes.angle ?? angle, changes.type ?? gradientType,
    ));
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
          if (event.newState === "closed") {
            const next = angleInput.current?.valueAsNumber;
            if (next !== undefined && next !== sliderAngle) changeGradient({ angle: next });
            return;
          }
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
                onCommit={(value) => onSlideChange(setSlideBackgroundColor(slide, value))}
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
                        onCommit={(first) => changeGradient({ first })}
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
                        onCommit={(second) => changeGradient({ second })}
                      />
                    </label>
                  </div>
                </div>
                {gradientType === "linear" && (
                  <label className={styles.row}>
                    Угол
                    <AngleInput key={sliderAngle} ref={angleInput} angle={sliderAngle} />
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
