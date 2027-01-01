import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import type { LucideIcon } from 'lucide-react';

interface StateMessageProps {
  icon: LucideIcon;
  // 아이콘 바탕과 아이콘 색
  tone?: string;
  title: string;
  description?: string;
  // 다음에 할 일을 하는 버튼이나 링크
  children?: ReactNode;
}

// 비었을 때, 실패했을 때, 볼 수 없을 때 그 자리에 보여 주는 안내
const StateMessage = ({
  icon: Icon,
  tone = 'bg-muted text-foreground-sub',
  title,
  description,
  children,
}: StateMessageProps) => (
  <div className="m-auto flex w-full flex-col items-center px-6 py-12 text-center">
    <span className={cn('mb-5 grid size-16 place-items-center rounded-xl', tone)}>
      <Icon aria-hidden strokeWidth={2.2} className="size-7" />
    </span>
    <p className="text-heading">{title}</p>
    {description && <p className="mt-1 text-body text-foreground-sub">{description}</p>}
    {children && <div className="mt-6 w-full">{children}</div>}
  </div>
);

export default StateMessage;
