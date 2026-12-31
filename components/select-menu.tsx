import { Check, ChevronDown, type LucideIcon } from "lucide-react";
import { Select } from "radix-ui";

type SelectMenuProps = {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  icon: LucideIcon;
};

export default function SelectMenu({ label, value, options, onChange, icon: Icon }: SelectMenuProps) {
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger
        className="select-trigger"
        aria-label={label}
        data-filtered={value !== options[0]}
        title={label + " · " + value}
      >
        <Icon size={17} />
        <Select.Value>{value}</Select.Value>
        <Select.Icon>
          <ChevronDown size={15} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          className="menu"
          position="popper"
          sideOffset={6}
          align="end"
          collisionPadding={12}
        >
          <Select.Viewport>
            {options.map((option) => (
              <Select.Item key={option} className="menu-item" value={option}>
                <Select.ItemText>{option}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check size={15} />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
