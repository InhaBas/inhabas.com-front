import { forwardRef, type ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/utils';

// 한 줄 입력칸. 이름표가 화면에 없으면 aria-label을 붙인다
const Input = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<'input'>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'block min-h-13 w-full rounded-lg border-2 border-transparent bg-muted px-4 text-body text-foreground outline-none focus-visible:border-primary',
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = 'Input';

export { Input };
