import { useQuery } from '@tanstack/react-query';
import { ChevronLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import BankSupportForm from '@/components/budget/BankSupportForm';
import LoadStatus from '@/components/budget/LoadStatus';
import SideMenu from '@/components/common/SideMenu';
import { buttonVariants } from '@/components/ui/button';
import { BUDGET_GROUP } from '@/constants/navMenu';
import { isMyApplication } from '@/functions/bankSupportFunctions';
import { useFormSnapshot } from '@/hooks/useFormSnapshot';
import { bankSupportQueries } from '@/queries/bankSupport';
import { useMyInfo } from '@/queries/myInfo';

// 예산지원신청 쓰기(/bank/support/create)와 수정(/bank/support/update/:id)
const BankSupportCreate = () => {
  const { id } = useParams();
  const myInfo = useMyInfo();
  const query = useQuery({
    ...bankSupportQueries.detail({ id: id ?? '' }),
    enabled: id !== undefined,
  });
  /*
    상세 화면에서 넘어오면 같은 키의 캐시가 남아 있다. 그것 대신 이 화면에서 새로 받은 응답으로 폼을 채우고,
    그 뒤에 다시 받은 응답으로는 쓰던 내용을 덮어쓰지 않는다
  */
  const application = useFormSnapshot(
    query.isFetchedAfterMount && query.isSuccess ? query.data : undefined,
  );

  const renderForm = () => {
    if (id === undefined) return <BankSupportForm />;
    if (!application || !myInfo) {
      return <LoadStatus {...query} label="신청 내용을" />;
    }
    if (application.status !== 'PENDING' || !isMyApplication(application, myInfo)) {
      return (
        <p className="py-16 text-center text-body text-foreground-sub">
          승인을 기다리는 내 신청만 수정할 수 있어요
        </p>
      );
    }
    return <BankSupportForm application={application} />;
  };

  return (
    <main className="tw-base w-full bg-background md:bg-muted md:p-3 xl:grid xl:grid-cols-[216px_minmax(0,1fr)] xl:gap-4 xl:p-4">
      <SideMenu group={BUDGET_GROUP} />
      <section className="bg-card px-6 pt-1 pb-10 md:rounded-xl md:pt-6">
        <div className="mx-auto max-w-160">
          <div className="mb-5 flex flex-col gap-1 md:flex-row md:items-center">
            <Link
              to={id === undefined ? '/bank/support' : `/bank/support/detail/${id}`}
              aria-label="돌아가기"
              className={buttonVariants({ variant: 'ghost', size: 'icon', className: '-ml-3.5' })}
            >
              <ChevronLeft aria-hidden strokeWidth={2.2} />
            </Link>
            <h1 className="text-title">{id === undefined ? '예산지원신청' : '신청 수정'}</h1>
          </div>
          {renderForm()}
        </div>
      </section>
    </main>
  );
};

export default BankSupportCreate;
