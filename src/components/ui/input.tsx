import { type ComponentProps, forwardRef } from 'react';

import { cn } from '@/lib/utils';

// 한 줄 입력칸. 잘못 적었으면 aria-invalid를 켜고 바로 아래에 이유를 적는다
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
