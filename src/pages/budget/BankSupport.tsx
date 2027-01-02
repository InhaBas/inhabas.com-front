import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import type { SupportStatusFilter } from '@/api/bankSupport';
import BackLink from '@/components/budget/BackLink';
import BankSupportDetail from '@/components/budget/BankSupportDetail';
import BudgetList from '@/components/budget/BudgetList';
import BudgetRow from '@/components/budget/BudgetRow';
import BudgetWorkspace from '@/components/budget/BudgetWorkspace';
import Dropdown from '@/components/common/Dropdown';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { SUPPORT_STATUS } from '@/functions/bankSupportFunctions';
import { formatBudgetDate } from '@/functions/budgetFormat';
import { bankSupportQueries } from '@/queries/bankSupport';
import type { SupportStatus } from '@/types/TypeBank';

const STATUSES = Object.keys(SUPPORT_STATUS) as SupportStatus[];

/*
  예산지원신청. /bank/support와 /bank/support/detail/:id를 함께 맡는다.
  고른 신청이 없으면 넓은 화면에서는 목록의 첫 신청을 보여 준다
*/
const BankSupport = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<SupportStatusFilter>('');
  const [page, setPage] = useState(1);

  const listQuery = useQuery(bankSupportQueries.list({ status, page, size: 10 }));
  const firstId = listQuery.data?.data[0]?.id;
  const shownId = id ?? (firstId === undefined ? undefined : String(firstId));

  const changeStatus = (value: string) => {
    setStatus(value as SupportStatusFilter);
    setPage(1);
    navigate('/bank/support');
  };

  return (
    <BudgetWorkspace
      isDetailOpen={id !== undefined}
      list={
        <>
          <div className="flex min-h-15 items-center justify-between gap-3 px-6 pt-2 md:px-5 md:pt-4">
            <h1 className="text-title md:text-heading">예산지원신청</h1>
            <Link to="/bank/support/create" className={buttonVariants({ variant: 'secondary' })}>
              신청하기
            </Link>
          </div>
          <div className="border-b-12 border-muted px-6 pt-2 pb-4 md:border-b-0 md:px-5">
            <div className="w-36">
              <Dropdown
                label="전체 상태"
                options={['전체 상태', ...STATUSES.map((value) => SUPPORT_STATUS[value].label)]}
                value={['', ...STATUSES]}
                onChange={changeStatus}
              />
            </div>
          </div>
          <BudgetList
            query={listQuery}
            page={listQuery.data}
            label="예산지원신청을"
            emptyText={
              status === '' ? '아직 신청이 없어요' : `${SUPPORT_STATUS[status].label} 신청이 없어요`
            }
            currentPage={page}
            onPageChange={setPage}
            renderRow={(application) => (
              <BudgetRow
                to={`/bank/support/detail/${application.id}`}
                isSelected={String(application.id) === shownId}
                title={application.title}
                description={`${application.applicantName} · ${formatBudgetDate(application.dateCreated)}`}
                aside={
                  <Badge tone={SUPPORT_STATUS[application.status].tone}>
                    {SUPPORT_STATUS[application.status].label}
                  </Badge>
                }
              />
            )}
          />
        </>
      }
      detail={
        <>
          <BackLink to="/bank/support" name="예산지원신청" />
          {shownId !== undefined && (
            // 목록이 달라지면 1페이지로 돌아간다. 보던 쪽이 비면 빈 목록에 갇힌다
            <BankSupportDetail key={shownId} id={shownId} onChanged={() => setPage(1)} />
          )}
        </>
      }
    />
  );
};

export default BankSupport;
