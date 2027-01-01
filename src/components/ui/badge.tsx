import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

const TONES = {
  brand: 'bg-secondary text-secondary-foreground',
  success: 'bg-success-weak text-success',
  muted: 'bg-muted text-foreground-sub',
};

interface BadgeProps {
  tone: keyof typeof TONES;
  children: ReactNode;
}

// 역할이나 처리 결과처럼 짧은 상태를 알리는 배지
const Badge = ({ tone, children }: BadgeProps) => (
  <span
    className={cn(
      'inline-flex h-6 shrink-0 items-center rounded-sm px-2 text-badge whitespace-nowrap',
      TONES[tone],
    )}
  >
    {children}
  </span>
);

export { Badge };
