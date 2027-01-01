import { Check } from 'lucide-react';

import MemberLayout from '@/components/member/MemberLayout';
import { buttonVariants } from '@/components/ui/button';

/*
  가입을 마친 뒤 보이는 화면. 가입 전에 받은 토큰과 캐시를 버리도록 홈은 링크 이동이 아니라 페이지를 새로 연다
*/
const SignupComplete = () => (
  <MemberLayout centered>
    <div role="status" className="flex flex-col items-center text-center">
      <span className="grid size-16 place-items-center rounded-full bg-success-weak text-success">
        <Check aria-hidden strokeWidth={2.2} className="size-8" />
      </span>
      <h1 className="mt-6 text-title">가입 신청을 마쳤어요</h1>
      <p className="mt-3 text-body text-foreground-sub">
        운영진이 확인하고 승인하면 활동을 시작할 수 있어요.
      </p>
    </div>
    <a href="/" className={buttonVariants({ size: 'lg', className: 'mt-10 w-full' })}>
      홈으로 가기
    </a>
  </MemberLayout>
);

export default SignupComplete;
