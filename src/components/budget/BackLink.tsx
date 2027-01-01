import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

import { buttonVariants } from '@/components/ui/button';

interface BackLinkProps {
  to: string;
  // 돌아갈 화면 이름
  name: string;
}

// 모바일에서 본문 위에 놓이는 뒤로 가기. 불러오지 못했을 때도 돌아갈 수 있게 본문과 따로 둔다
const BackLink = ({ to, name }: BackLinkProps) => (
  <Link
    to={to}
    aria-label={`${name}으로 돌아가기`}
    className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'ml-2.5 md:hidden' })}
  >
    <ChevronLeft aria-hidden strokeWidth={2.2} />
  </Link>
);

export default BackLink;
