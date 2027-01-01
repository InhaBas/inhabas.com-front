import { cn } from '@/lib/utils';

import type { LucideIcon } from 'lucide-react';

interface NavItemIconProps {
  icon: LucideIcon;
  tone: string;
}

// 메뉴 항목 앞의 색 타일 아이콘
const NavItemIcon = ({ icon: Icon, tone }: NavItemIconProps) => (
  <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-md', tone)}>
    <Icon aria-hidden strokeWidth={2.2} className="size-4.5" />
  </span>
);

export default NavItemIcon;
