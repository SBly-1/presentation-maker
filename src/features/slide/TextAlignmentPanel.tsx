import type { TextAlignment } from "../../domain/types/objects";
import { Button } from "../../shared/ui/Button";
import { Icon } from "../../shared/ui/Icon";
import type { IconName } from "../../shared/ui/Icon";
import styles from "./SlideProperties.module.css";

type AlignmentGroupProps<T extends string> = {
  label: string;
  selected: T;
  options: { value: T; label: string; icon: IconName }[];
  onSelect: (value: T) => void;
};

function AlignmentGroup<T extends string>({
  label, selected, options, onSelect,
}: AlignmentGroupProps<T>) {
  return (
    <div className={styles.alignmentGroup} role="group" aria-label={label}>
      {options.map((option) => (
        <Button
          key={option.value}
          title={option.label}
          aria-label={option.label}
          aria-pressed={option.value === selected}
          onClick={() => {
            if (option.value !== selected) onSelect(option.value);
          }}
        >
          <Icon name={option.icon} />
        </Button>
      ))}
    </div>
  );
}

type TextAlignmentPanelProps = {
  alignment: TextAlignment;
  onChange: (alignment: TextAlignment) => void;
};

function TextAlignmentPanel({ alignment, onChange }: TextAlignmentPanelProps) {
  const { textAlign, verticalAlign } = alignment;
  return (
    <div className={styles.alignment}>
      <AlignmentGroup
        label="Выравнивание по горизонтали"
        selected={textAlign}
        options={[
          { value: "left", label: "По левому краю", icon: "alignLeft" },
          { value: "center", label: "По центру", icon: "alignCenter" },
          { value: "right", label: "По правому краю", icon: "alignRight" },
        ]}
        onSelect={(value) => onChange({ textAlign: value, verticalAlign })}
      />
      <AlignmentGroup
        label="Выравнивание по вертикали"
        selected={verticalAlign}
        options={[
          { value: "top", label: "По верхнему краю", icon: "alignTop" },
          { value: "middle", label: "Посередине", icon: "alignMiddle" },
          { value: "bottom", label: "По нижнему краю", icon: "alignBottom" },
        ]}
        onSelect={(value) => onChange({ textAlign, verticalAlign: value })}
      />
    </div>
  );
}

export { TextAlignmentPanel };
