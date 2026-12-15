import type { ReactNode } from "react";
import { Button } from "../../shared/ui/Button";
import { Icon } from "../../shared/ui/Icon";
import { TextInput } from "../../shared/ui/TextInput";
import { ToolbarMenu } from "./ToolbarMenu";
import styles from "./Toolbar.module.css";

type ToolbarProps = {
  name: string;
  slideIndex: number;
  slideCount: number;
  loadingImage: boolean;
  onNameChange: (name: string) => void;
  onAddSlide: () => void;
  onDuplicateSlide: () => void;
  onDeleteSlide: () => void;
  onNavigate: (index: number) => void;
  onAddText: () => void;
  onAddImage: () => void;
  onSave: () => void;
  onPreview: (index: number) => void;
  children: ReactNode;
};

function Toolbar({
  name,
  slideIndex,
  slideCount,
  loadingImage,
  onNameChange,
  onAddSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onNavigate,
  onAddText,
  onAddImage,
  onSave,
  onPreview,
  children,
}: ToolbarProps) {
  const noSlide = slideIndex < 0;
  const canPresent = !noSlide && !loadingImage;

  function rename() {
    const input = document.querySelector<HTMLInputElement>("#presentation-name");
    input?.focus();
    input?.select();
  }

  return (
    <header className={styles.toolbar}>
      <div className={styles.header}>
        <svg className={styles.mark} viewBox="0 0 32 32" aria-hidden="true">
          <rect x="5" y="2" width="27" height="21" rx="3" fill="#ffce55" />
          <rect y="8" width="27" height="21" rx="3" fill="#ef9400" />
          <path fill="white" d="M5 13h17v2H5zM5 18h10v2H5zM5 22h10v2H5z" />
        </svg>
        <div className={styles.document}>
          <TextInput
            id="presentation-name"
            className={styles.nameInput}
            value={name}
            placeholder="Название презентации"
            aria-label="Название презентации"
            onChange={onNameChange}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
          />
          <nav className={styles.menus} aria-label="Меню презентации">
            <ToolbarMenu label="Файл" items={[
              { label: "Переименовать", icon: "edit", onClick: rename },
              { label: "Сохранить как JSON", icon: "save", onClick: onSave, disabled: loadingImage },
            ]} />
            <ToolbarMenu label="Вставка" items={[
              { label: "Текстовое поле", icon: "text", onClick: onAddText, disabled: noSlide },
              { label: "Изображение", icon: "image", onClick: onAddImage, disabled: noSlide || loadingImage },
            ]} />
            <ToolbarMenu label="Слайд" items={[
              { label: "Новый слайд", icon: "add", onClick: onAddSlide },
              { label: "Дублировать слайд", icon: "copy", onClick: onDuplicateSlide, disabled: noSlide },
              { label: "Удалить слайд", icon: "delete", onClick: onDeleteSlide, disabled: noSlide },
            ]} />
            <ToolbarMenu label="Показ" items={[
              { label: "С начала", icon: "present", onClick: () => onPreview(0), disabled: !canPresent },
              { label: "С текущего слайда", icon: "present", onClick: () => onPreview(slideIndex), disabled: !canPresent },
            ]} />
          </nav>
        </div>
        <div className={styles.actions}>
          <Button
            className={styles.save}
            onClick={onSave}
            disabled={loadingImage}
            aria-label="Сохранить"
            title="Сохранить как JSON"
          >
            <Icon name="save" />
            <span>Сохранить</span>
          </Button>
          <Button
            className={styles.preview}
            onClick={() => onPreview(slideIndex)}
            disabled={!canPresent}
            aria-label="Предпросмотр"
            title="Показать с текущего слайда"
          >
            <Icon name="present" />
            <span>Предпросмотр</span>
          </Button>
        </div>
      </div>

      <div className={styles.tools} role="group" aria-label="Инструменты">
        <div className={styles.slideTools}>
          <Button
            className={styles.addSlide}
            onClick={onAddSlide}
            title="Добавить слайд"
            aria-label="Добавить слайд"
          >
            <Icon name="add" />
            <span>Новый слайд</span>
          </Button>
          <Button
            onClick={onDuplicateSlide}
            disabled={noSlide}
            aria-label="Дублировать слайд"
            title="Дублировать слайд"
          >
            <Icon name="copy" />
          </Button>
          <Button
            onClick={onDeleteSlide}
            disabled={noSlide}
            aria-label="Удалить слайд"
            title="Удалить слайд"
          >
            <Icon name="delete" />
          </Button>
        </div>
        {children}
        <div className={styles.pager}>
          <Button
            aria-label="Предыдущий слайд"
            title="Предыдущий слайд"
            disabled={slideIndex <= 0}
            onClick={() => onNavigate(slideIndex - 1)}
          >
            <Icon name="left" />
          </Button>
          <span aria-live="polite">
            Слайд {slideIndex + 1} из {slideCount}
          </span>
          <Button
            aria-label="Следующий слайд"
            title="Следующий слайд"
            disabled={slideIndex >= slideCount - 1}
            onClick={() => onNavigate(slideIndex + 1)}
          >
            <Icon name="right" />
          </Button>
        </div>
      </div>
    </header>
  );
}

export { Toolbar };
