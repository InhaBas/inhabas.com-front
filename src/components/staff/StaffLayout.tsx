import type { ReactNode } from 'react';

import SideMenu from '@/components/common/SideMenu';
import { useVisibleMyGroup } from '@/hooks/useVisibleMyGroup';

interface StaffLayoutProps {
  children: ReactNode;
}

// 회원 관리와 운영진 관리의 바깥 틀. 1280px부터 왼쪽에 내 정보 메뉴가 보인다
const StaffLayout = ({ children }: StaffLayoutProps) => {
  const group = useVisibleMyGroup();

  return (
    <div className="tw-base w-full bg-background md:bg-muted md:p-4 xl:grid xl:grid-cols-[216px_minmax(0,1fr)] xl:items-start xl:gap-4">
      <SideMenu group={group} />
      <main className="min-w-0">{children}</main>
    </div>
  );
};

export default StaffLayout;
