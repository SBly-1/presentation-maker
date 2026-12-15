import { Button } from "../../shared/ui/Button";
import { Icon } from "../../shared/ui/Icon";
import type { IconName } from "../../shared/ui/Icon";
import styles from "./ToolbarMenu.module.css";

type MenuItem = {
  label: string;
  icon: IconName;
  onClick: () => void;
  disabled?: boolean;
};

type ToolbarMenuProps = {
  label: string;
  items: MenuItem[];
};

function ToolbarMenu({ label, items }: ToolbarMenuProps) {
  const id = "menu-" + label;

  return (
    <div className={styles.group}>
      <Button popoverTarget={id} className={styles.trigger}>{label}</Button>
      <div
        id={id}
        popover="auto"
        className={styles.menu}
        onBeforeToggle={(event) => {
          if (event.newState !== "open") return;
          const menu = event.currentTarget;
          const anchor = menu.previousElementSibling?.getBoundingClientRect();
          if (!anchor) return;
          menu.style.left = anchor.left + "px";
          menu.style.top = anchor.bottom + "px";
        }}
      >
        {items.map((item) => (
          <Button
            key={item.label}
            disabled={item.disabled}
            onClick={(event) => {
              event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
              item.onClick();
            }}
          >
            <Icon name={item.icon} />
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

export { ToolbarMenu };
