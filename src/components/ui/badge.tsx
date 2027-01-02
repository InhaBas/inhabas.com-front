import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

const TONES = {
  brand: 'bg-secondary text-secondary-foreground',
  muted: 'bg-muted text-foreground-sub',
  success: 'bg-success-weak text-success',
  warning: 'bg-warning-weak text-warning',
  info: 'bg-info-weak text-info',
  destructive: 'bg-destructive-weak text-destructive',
};

type BadgeTone = keyof typeof TONES;

interface BadgeProps {
  tone: BadgeTone;
  children: ReactNode;
}

// 처리 상태처럼 짧은 말을 색과 함께 보여 주는 배지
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

export { Badge, type BadgeTone };
