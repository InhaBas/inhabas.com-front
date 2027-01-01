import { forwardRef, type ComponentProps } from 'react';

import { cn } from '@/lib/utils';

// 한 줄 입력칸. 잘못 적은 칸에는 aria-invalid를 주면 테두리가 빨갛게 바뀐다
const Input = forwardRef<HTMLInputElement, ComponentProps<'input'>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'block min-h-13 w-full min-w-0 rounded-lg border-2 border-transparent bg-muted px-4 text-body text-foreground outline-none focus-visible:border-primary aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = 'Input';

export { Input };
