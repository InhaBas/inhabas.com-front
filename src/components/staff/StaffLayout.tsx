import type { ReactNode } from 'react';

import SideMenu from '@/components/common/SideMenu';
import { useMyMenuGroup } from '@/hooks/useMyMenuGroup';

interface StaffLayoutProps {
  children: ReactNode;
}

// 회원 관리와 운영진 관리의 바깥 틀. 1280px부터 왼쪽에 내 정보 메뉴가 보인다
const StaffLayout = ({ children }: StaffLayoutProps) => {
  const group = useMyMenuGroup();

  return (
    <div className="tw-base flex w-full items-start gap-4 bg-background md:bg-muted md:p-4">
      <SideMenu group={group} />
      <main className="w-full min-w-0 flex-1">{children}</main>
    </div>
  );
};

export default StaffLayout;
