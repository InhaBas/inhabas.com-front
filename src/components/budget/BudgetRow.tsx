import type { ReactNode } from 'react';

import { Link } from 'react-router-dom';

import { cn } from '@/lib/utils';

interface BudgetRowProps {
  to: string;
  isSelected: boolean;
  // 기호가 섞여 그대로 읽으면 알아듣기 어려울 때 화면 낭독기가 대신 읽을 말
  label?: string;
  icon?: ReactNode;
  title: string;
  description: string;
  // 오른쪽 끝의 금액이나 상태
  aside: ReactNode;
}

// 목록의 한 줄
const BudgetRow = ({ to, isSelected, label, icon, title, description, aside }: BudgetRowProps) => (
  <Link
    to={to}
    aria-label={label}
    aria-current={isSelected ? 'true' : undefined}
    className={cn(
      'flex min-h-17 items-center gap-3 rounded-lg px-3 py-2.5 -outline-offset-3 hover:bg-accent',
      isSelected && 'md:bg-secondary md:hover:bg-secondary',
    )}
  >
    {icon}
    <span className="min-w-0 flex-1">
      <span className="block text-body font-semibold">{title}</span>
      <span className="block text-caption text-muted-foreground tabular-nums">{description}</span>
    </span>
    {aside}
  </Link>
);

export default BudgetRow;
