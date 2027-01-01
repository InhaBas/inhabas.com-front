import { Check } from 'lucide-react';
import { useEffect, useRef } from 'react';

import MemberLayout from '@/components/member/MemberLayout';
import { buttonVariants } from '@/components/ui/button';

/*
  가입을 마친 뒤 보이는 화면. 가입 여부를 다시 조회하도록 홈은 링크 이동이 아니라 페이지를 새로 연다.
  토큰의 권한은 로그인할 때 정해지고 갱신해도 그대로라, 승인된 뒤에는 다시 로그인해야 한다
*/
const SignupComplete = () => {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // 주소가 그대로라 ScrollToTop이 돌지 않는다. 누른 버튼이 사라지므로 포커스도 제목으로 옮겨 읽어 준다
  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <MemberLayout centered>
      <div className="flex flex-col items-center text-center">
        <span className="grid size-16 place-items-center rounded-full bg-success-weak text-success">
          <Check aria-hidden strokeWidth={2.2} className="size-8" />
        </span>
        <h1 ref={headingRef} tabIndex={-1} className="mt-6 text-title outline-none">
          가입 신청을 마쳤어요
        </h1>
        <p className="mt-3 text-body text-foreground-sub">
          운영진이 승인하면 활동을 시작할 수 있어요. 승인된 뒤에 다시 로그인해 주세요.
        </p>
      </div>
      <a href="/" className={buttonVariants({ size: 'lg', className: 'mt-10 w-full' })}>
        홈으로 가기
      </a>
    </MemberLayout>
  );
};

export default SignupComplete;
