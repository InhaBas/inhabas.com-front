import { type ComponentPropsWithoutRef, forwardRef, useId } from 'react';

import { cn } from '@/lib/utils';

interface TextFieldProps extends Omit<ComponentPropsWithoutRef<'input'>, 'id'> {
  label: string;
  // 비워도 되는 칸이면 이름표 옆에 '선택'을 붙인다
  optional?: boolean;
  help?: string;
  // 있으면 도움말 대신 보여 주고 칸을 빨갛게 두른다
  error?: string;
}

// 이름표와 도움말, 잘못 적었을 때의 안내가 붙은 한 줄 입력칸
const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, optional = false, help, error, className, ...props }, ref) => {
    const id = useId();
    const message = error ?? help;

    return (
      <div className={className}>
        <label htmlFor={id} className="mb-2 block text-label">
          {label}
          {optional && (
            <span className="ml-1.5 text-caption font-normal text-muted-foreground">선택</span>
          )}
        </label>
        <input
          ref={ref}
          id={id}
          aria-invalid={error !== undefined}
          aria-describedby={message ? `${id}-message` : undefined}
          className={cn(
            'block min-h-13 w-full min-w-0 rounded-lg border-2 border-transparent bg-muted px-4 text-body text-foreground outline-none focus-visible:border-primary',
            error !== undefined && 'border-destructive',
          )}
          {...props}
        />
        {message && (
          <p
            id={`${id}-message`}
            className={cn(
              'mt-1.5 text-caption',
              error ? 'text-destructive' : 'text-muted-foreground',
            )}
          >
            {message}
          </p>
        )}
      </div>
    );
  },
);
TextField.displayName = 'TextField';

export { TextField };
