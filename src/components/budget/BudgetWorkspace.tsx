import type { ReactNode } from 'react';

import SideMenu from '@/components/common/SideMenu';
import { BUDGET_GROUP } from '@/constants/navMenu';
import { cn } from '@/lib/utils';

interface BudgetWorkspaceProps {
  list: ReactNode;
  detail: ReactNode;
  // 주소로 하나를 골랐는지. 767px 이하에서는 이 값에 따라 목록과 본문 중 하나만 보인다
  isDetailOpen: boolean;
}

/*
  회계 화면의 틀. 1280px 이상 메뉴+목록+본문, 768px 이상 목록+본문, 그보다 좁으면 한 화면씩 보여 준다.
  넓은 화면에서는 높이를 화면에 맞추고 목록과 본문이 따로 스크롤된다
*/
const BudgetWorkspace = ({ list, detail, isDetailOpen }: BudgetWorkspaceProps) => (
  <main className="tw-base w-full bg-background md:grid md:h-[calc(100dvh-4rem)] md:min-h-120 md:grid-cols-[350px_minmax(0,1fr)] md:gap-3 md:bg-muted md:p-3 xl:grid-cols-[216px_430px_minmax(0,1fr)] xl:gap-4 xl:p-4">
    <SideMenu group={BUDGET_GROUP} />
    <section
      aria-label="목록"
      className={cn(
        'min-h-0 min-w-0 flex-col overflow-hidden bg-card md:flex md:rounded-xl',
        isDetailOpen ? 'hidden' : 'flex',
      )}
    >
      {list}
    </section>
    <div
      className={cn(
        'min-h-0 min-w-0 bg-card md:block md:overflow-y-auto md:rounded-xl',
        !isDetailOpen && 'hidden',
      )}
    >
      {detail}
    </div>
  </main>
);

export default BudgetWorkspace;
