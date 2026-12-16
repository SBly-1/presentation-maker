import styles from "./Icon.module.css";

const paths = {
  add: "M4 10h12M10 4v12",
  close: "M5 5l10 10M15 5 5 15",
  copy: "M6.5 7.5h11v9h-11z M3.5 13H2.4V3.5h11V5",
  delete: "M3 5h14M8 5V2.5h4V5M5 5l.8 12h8.4L15 5M8 8.5v5.4m4-5.4v5.4",
  image: "M2.2 3.3h15.6v13.4H2.2z M3 15l4.5-4.5 2.4 2.4 4-4.4 3.6 4M8 7.4a1.35 1.35 0 1 1-2.7 0 1.35 1.35 0 1 1 2.7 0",
  text: "M5 2.8h10M5 17.2h10M2.8 5v10M17.2 5v10 M1.6 1.6H4V4H1.6z M16 1.6h2.4V4H16z M1.6 16H4v2.4H1.6z M16 16h2.4v2.4H16z M6.5 7.7V6.4h7v1.3M10 6.4v7.2M8.6 13.6h2.8",
  save: "M10 2v10m-4-4 4 4 4-4M3 12.8v3.8h14v-3.8",
  pdf: "M4 2h8l4 4v12H4z M12 2v4h4 M10 8v7m-3-3 3 3 3-3",
  present: "M2 3h16v11H2z M10 14v3.5M6.5 17.5h7 M8.5 6v5l4-2.5z",
  edit: "M3 13.6 14.4 2.2l3.4 3.4L6.4 17H3zM12 4.6 15.4 8",
  undo: "M7 3 3 7l4 4M3 7h9.5a4.5 4.5 0 0 1 0 9H6",
  redo: "M13 3l4 4-4 4M17 7H7.5a4.5 4.5 0 0 0 0 9H14",
  left: "M12 5l-5 5 5 5",
  right: "M8 5l5 5-5 5",
  down: "M5.5 8 10 12.5 14.5 8",
  minus: "M4 10h12",
  alignLeft: "M2.5 4h15M2.5 8h10M2.5 12h15M2.5 16h8",
  alignCenter: "M2.5 4h15M5 8h10M2.5 12h15M6 16h8",
  alignRight: "M2.5 4h15M7.5 8h10M2.5 12h15M9.5 16h8",
  alignTop: "M3 3h14M10 17V6.5M6 10.5l4-4 4 4",
  alignMiddle: "M3 10h14M10 1.5v5.5M7.2 4.2 10 7l2.8-2.8M10 18.5V13M7.2 15.8 10 13l2.8 2.8",
  alignBottom: "M3 17h14M10 3v10.5M6 9.5l4 4 4-4",
};

type IconName = keyof typeof paths;

function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 20 20" className={styles.icon} aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export { Icon };
export type { IconName };
