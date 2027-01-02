import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

// 여러 줄 입력칸. 이름표가 화면에 없으면 aria-label을 붙인다
const Textarea = ({ className, ...props }: ComponentProps<'textarea'>) => (
  <textarea
    className={cn(
      'block min-h-28 w-full rounded-lg border-2 border-transparent bg-muted p-4 text-body text-foreground outline-none focus-visible:border-primary aria-invalid:border-destructive',
      className,
    )}
    {...props}
  />
);

export { Textarea };
