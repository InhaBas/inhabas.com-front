import type { ReactNode } from 'react';

import { Link } from 'react-router-dom';

import Logo from '@/components/common/Logo';
import { cn } from '@/lib/utils';

interface MemberLayoutProps {
  // 약관처럼 긴 글을 읽는 화면
  wide?: boolean;
  // 내용이 짧아 화면 가운데에 두는 화면
  centered?: boolean;
  children: ReactNode;
}

// 상단 메뉴가 없는 화면(로그인·가입·약관·404)의 틀. 로고를 누르면 홈으로 간다
const MemberLayout = ({ wide = false, centered = false, children }: MemberLayoutProps) => (
  <div className="tw-base flex min-h-dvh flex-col bg-background">
    <header className="flex h-13 shrink-0 items-center px-6 md:h-16">
      <Link to="/" aria-label="IBAS 홈" className="rounded-md">
        <Logo />
      </Link>
    </header>
    <main
      className={cn(
        'mx-auto w-full flex-1 px-6 pt-6 pb-16 md:pt-10 md:pb-24',
        wide ? 'max-w-3xl' : 'max-w-md',
        centered && 'flex flex-col justify-center',
      )}
    >
      {children}
    </main>
  </div>
);

export default MemberLayout;
