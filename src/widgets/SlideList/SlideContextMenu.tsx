import type { KeyboardEvent } from "react";
import { Button } from "../../shared/ui/Button";
import { Icon } from "../../shared/ui/Icon";
import styles from "./SlideContextMenu.module.css";

type SlideContextMenuProps = {
  x: number;
  y: number;
  slideNumber: number;
  onAdd: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onClose: () => void;
};

function menuPosition(cursor: number, size: number, limit: number): number {
  const gap = 6;
  const origin =
    cursor + gap + size <= limit - gap ? cursor + gap : cursor - gap - size;
  return Math.max(gap, origin);
}

function handleMenuKey(event: KeyboardEvent<HTMLDivElement>): void {
  const menu = event.currentTarget;
  const items = Array.from(menu.querySelectorAll("button"));
  const index = items.findIndex((item) => item === event.target);
  switch (event.key) {
    case "ArrowDown":
      items[(index + 1) % items.length]?.focus();
      break;
    case "ArrowUp":
      items[(index + items.length - 1) % items.length]?.focus();
      break;
    case "Home":
      items[0]?.focus();
      break;
    case "End":
      items[items.length - 1]?.focus();
      break;
    case "Tab":
      menu.hidePopover();
      return;
    default:
      return;
  }
  event.preventDefault();
}

function SlideContextMenu({
  x,
  y,
  slideNumber,
  onAdd,
  onDuplicate,
  onDelete,
  onClose,
}: SlideContextMenuProps) {
  function showMenu(menu: HTMLDivElement | null) {
    if (!menu) {
      return;
    }

    menu.showPopover();
    const { width, height } = menu.getBoundingClientRect();
    menu.style.left = `${menuPosition(x, width, window.innerWidth)}px`;
    menu.style.top = `${menuPosition(y, height, window.innerHeight)}px`;
    menu.querySelector("button")?.focus({ preventScroll: true });

    const close = () => menu.hidePopover();
    const handleScroll = (event: Event) => {
      if (event.target !== menu) close();
    };
    window.addEventListener("resize", close);
    window.addEventListener("blur", close);
    document.addEventListener("scroll", handleScroll, true);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("blur", close);
      document.removeEventListener("scroll", handleScroll, true);
    };
  }

  return (
    <div
      ref={showMenu}
      popover="auto"
      role="menu"
      aria-label={`Слайд ${slideNumber}`}
      className={styles.menu}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={handleMenuKey}
      onToggle={(event) => {
        if (event.newState === "closed") onClose();
      }}
    >
      <Button role="menuitem" tabIndex={-1} onClick={onAdd}>
        <Icon name="add" />
        Добавить слайд
      </Button>
      <Button role="menuitem" tabIndex={-1} onClick={onDuplicate}>
        <Icon name="copy" />
        Дублировать слайд
      </Button>
      <Button role="menuitem" tabIndex={-1} onClick={onDelete}>
        <Icon name="delete" />
        Удалить слайд
      </Button>
    </div>
  );
}

export { SlideContextMenu };
