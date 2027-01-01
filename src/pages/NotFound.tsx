import { Link } from 'react-router-dom';

import MemberLayout from '@/components/member/MemberLayout';
import { buttonVariants } from '@/components/ui/button';

const NotFound = () => (
  <MemberLayout centered>
    <div className="text-center">
      <p className="text-heading text-secondary-foreground">404</p>
      <h1 className="mt-2 text-title">페이지를 찾을 수 없어요</h1>
      <p className="mt-3 text-body text-foreground-sub">
        주소가 잘못됐거나 지금은 없는 페이지예요.
      </p>
    </div>
    <Link to="/" className={buttonVariants({ size: 'lg', className: 'mt-10 w-full' })}>
      홈으로 가기
    </Link>
  </MemberLayout>
);

export default NotFound;
