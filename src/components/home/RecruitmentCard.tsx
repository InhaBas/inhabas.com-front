import { Link } from 'react-router-dom';

import { buttonVariants } from '@/components/ui/button';
import { formatDeadline } from '@/functions/recruitment';

// 모집 기간에만 보이는 안내
const RecruitmentCard = ({ endDate }: { endDate: string }) => (
  <section className="px-6 pt-5 pb-7 md:mx-auto md:max-w-282 md:px-8 md:py-16 xl:px-6 xl:py-24">
    <div className="flex flex-col gap-4.5 rounded-xl bg-secondary p-6 md:flex-row md:items-center md:justify-between md:rounded-2xl md:p-9 xl:p-12">
      <div>
        <h2 className="text-heading md:text-headline">지금 지원할 수 있어요</h2>
        <p className="mt-1 text-body text-foreground-sub md:mt-2">
          {formatDeadline(endDate)}까지 지원서를 받아요.
        </p>
      </div>
      <Link to="/login" className={buttonVariants({ size: 'lg', className: 'md:px-8' })}>
        지원서 쓰기
      </Link>
    </div>
  </section>
);

export default RecruitmentCard;
