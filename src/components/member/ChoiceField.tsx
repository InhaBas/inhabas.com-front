import { useId } from 'react';

import FieldError from '@/components/member/FieldError';
import { cn } from '@/lib/utils';

interface ChoiceFieldProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T | '';
  onChange: (value: T) => void;
  error?: string;
}

// 몇 개 안 되는 것 중 하나를 고르는 칸. 고를 것을 모두 펼쳐 보여 준다
const ChoiceField = <T extends string>({
  label,
  options,
  value,
  onChange,
  error,
}: ChoiceFieldProps<T>) => {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <fieldset
      data-invalid={error ? '' : undefined}
      aria-describedby={error ? errorId : undefined}
      className="min-w-0"
    >
      <legend className="mb-2 text-label">{label}</legend>
      <div className="flex gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'grid min-h-14 flex-1 cursor-pointer place-items-center rounded-lg border-2 border-transparent bg-muted text-label text-foreground-sub',
              'has-checked:border-primary has-checked:bg-secondary has-checked:text-secondary-foreground',
              'has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
              error && 'border-destructive',
            )}
          >
            <input
              type="radio"
              name={id}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
      <FieldError id={errorId}>{error}</FieldError>
    </fieldset>
  );
};

export default ChoiceField;
