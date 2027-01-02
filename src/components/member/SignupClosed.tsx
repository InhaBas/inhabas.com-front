import { Link } from 'react-router-dom';

import MemberLayout from '@/components/member/MemberLayout';
import { buttonVariants } from '@/components/ui/button';

// 모집 기간이 아닐 때 가입 화면 대신 보여 준다
const SignupClosed = () => (
  <MemberLayout centered>
    <div className="text-center">
      <h1 className="text-title">지금은 모집 기간이 아니에요</h1>
      <p className="mt-3 text-body text-foreground-sub">
        모집이 시작되면 지원서를 쓸 수 있어요. 이미 부원이라면 가입할 때 쓴 소셜 계정으로 로그인해
        주세요.
      </p>
    </div>
    <div className="mt-10 grid grid-cols-2 gap-2">
      <Link to="/login" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
        다시 로그인하기
      </Link>
      <Link to="/" className={buttonVariants({ size: 'lg' })}>
        홈으로 가기
      </Link>
    </div>
  </MemberLayout>
);

export default SignupClosed;
