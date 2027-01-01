import { type ComponentProps, useId } from 'react';

import { cn } from '@/lib/utils';

interface TextFieldProps extends Omit<ComponentProps<'input'>, 'id'> {
  label: string;
  // 잘못 적었을 때 입력칸 바로 아래에 보일 글
  error?: string;
}

// 이름표와 오류 안내가 붙은 한 줄 입력칸
const TextField = ({ label, error, className, ...props }: TextFieldProps) => {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-label">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          'block min-h-13 w-full rounded-lg border-2 border-transparent bg-muted px-4 text-body text-foreground outline-none focus-visible:border-primary aria-invalid:border-destructive',
          className,
        )}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-caption text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

export { TextField };
