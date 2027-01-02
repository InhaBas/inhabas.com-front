import type { MouseEvent } from 'react';

import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { cn } from '@/lib/utils';

import type { LucideIcon } from 'lucide-react';

interface IconLinkRowProps {
  to: string;
  icon: LucideIcon;
  // 아이콘 바탕과 아이콘 색
  tone: string;
  title: string;
  caption?: string;
  onClick?: (event: MouseEvent) => void;
}

// 아이콘 타일, 제목, 화살표가 있는 목록 한 줄. ul 안에 둔다
const IconLinkRow = ({ to, icon: Icon, tone, title, caption, onClick }: IconLinkRowProps) => (
  <li>
    <Link
      to={to}
      onClick={onClick}
      className="flex min-h-18 items-center gap-3.5 px-6 py-3 hover:bg-accent focus-visible:-outline-offset-3"
    >
      <span className={cn('grid size-11 shrink-0 place-items-center rounded-lg', tone)}>
        <Icon aria-hidden strokeWidth={2.2} className="size-5.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-body leading-snug font-semibold">{title}</span>
        {caption && <span className="block text-caption text-muted-foreground">{caption}</span>}
      </span>
      <ChevronRight
        aria-hidden
        strokeWidth={2.2}
        className="size-4.5 shrink-0 text-muted-foreground"
      />
    </Link>
  </li>
);

export default IconLinkRow;
