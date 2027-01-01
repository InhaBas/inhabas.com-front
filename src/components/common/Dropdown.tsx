import { Select } from '@base-ui/react/select';
import { Check, ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface DropdownProps {
  // 고르기 전에 보이는 글. 화면 낭독기에는 이 선택 상자의 이름이 된다
  label: string;
  options: string[];
  // options와 같은 순서로 onChange에 넘길 값. 없으면 빈 문자열을 넘긴다
  value?: string[];
  onChange: (value: string) => void;
}

// 하나만 고르는 선택 상자
const Dropdown = ({ label, options, value, onChange }: DropdownProps) => {
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (option: string | null) => {
    if (option === null) return;
    setSelected(option);
    onChange(value?.[options.indexOf(option)] ?? '');
  };

  return (
    <Select.Root value={selected} onValueChange={handleSelect}>
      <div className="tw-base w-full">
        <Select.Trigger
          aria-label={selected ? `${label}: ${selected}` : label}
          className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-md bg-muted px-4 text-left text-caption font-semibold text-foreground"
        >
          <Select.Value>{selected ?? label}</Select.Value>
          <Select.Icon>
            <ChevronDown aria-hidden strokeWidth={2.2} className="size-4.5 text-muted-foreground" />
          </Select.Icon>
        </Select.Trigger>
      </div>
      <Select.Portal>
        <Select.Positioner
          alignItemWithTrigger={false}
          align="start"
          sideOffset={6}
          className="z-50 outline-none"
        >
          <Select.Popup className="tw-base max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto rounded-xl bg-popover p-2 text-popover-foreground shadow-float outline-none">
            {options.map((option) => (
              <Select.Item
                key={option}
                value={option}
                className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md px-3 text-label outline-none data-highlighted:bg-accent data-selected:bg-secondary data-selected:text-secondary-foreground"
              >
                <Select.ItemText>{option}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check aria-hidden strokeWidth={2.2} className="size-4.5" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
};

export default Dropdown;
