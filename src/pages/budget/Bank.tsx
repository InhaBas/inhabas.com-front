import { useQuery } from '@tanstack/react-query';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import BackLink from '@/components/budget/BackLink';
import BankHistoryDetail from '@/components/budget/BankHistoryDetail';
import BankHistoryForm from '@/components/budget/BankHistoryForm';
import BudgetList from '@/components/budget/BudgetList';
import BudgetRow from '@/components/budget/BudgetRow';
import BudgetWorkspace from '@/components/budget/BudgetWorkspace';
import Dropdown from '@/components/common/Dropdown';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { formatBudgetDate, formatSignedWon, formatWon } from '@/functions/budgetFormat';
import { confirmDiscard } from '@/hooks/useUnsavedChanges';
import { cn } from '@/lib/utils';
import { bankHistoryQueries, useOnBankHistoryChanged } from '@/queries/bankHistory';
import type { bankHistoryDetailInterface, bankHistoryInterface } from '@/types/TypeBankHistory';

/*
  회계내역. /bank와 /bank/detail/:id를 함께 맡는다. 내역을 골라도 이 컴포넌트가 그대로 남아 연도와 쪽을 잃지 않는다.
  고른 내역이 없으면 넓은 화면에서는 목록의 첫 내역을 보여 준다
*/
const Bank = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isSecretary } = GetRoleAuthorization();
  const [selectedYear, setSelectedYear] = useState('');
  const [page, setPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  // 고칠 내역. 없으면 새로 올린다
  const [editing, setEditing] = useState<bankHistoryDetailInterface>();

  const { data: years = [] } = useQuery(bankHistoryQueries.years());
  const listQuery = useQuery(bankHistoryQueries.list({ year: selectedYear, page, size: 15 }));
  const histories = listQuery.data?.page;
  const firstId = histories?.data[0]?.id;
  const shownId = id ?? (firstId === undefined ? undefined : String(firstId));
  const yearOptions = [...years].sort((a, b) => b - a).map(String);

  // 내역을 추가·수정·삭제하면 1페이지로 돌아간다
  useOnBankHistoryChanged(() => setPage(1));

  const changeYear = (year: string) => {
    if (year === selectedYear) return;
    setSelectedYear(year);
    setPage(1);
    navigate('/bank');
  };

  const openForm = (history?: bankHistoryDetailInterface) => {
    setEditing(history);
    setIsFormOpen(true);
  };

  const renderRow = (history: bankHistoryInterface) => {
    const isIncome = history.income > 0;
    const date = formatBudgetDate(history.dateUsed);
    const Icon = isIncome ? ArrowDown : ArrowUp;

    return (
      <BudgetRow
        to={`/bank/detail/${history.id}`}
        isSelected={String(history.id) === shownId}
        label={`${history.title} ${date} ${isIncome ? '수입' : '지출'} ${formatWon(isIncome ? history.income : history.outcome)}`}
        icon={
          <span
            className={cn(
              'grid size-10 shrink-0 place-items-center rounded-md',
              isIncome ? 'bg-success-weak text-success' : 'bg-muted text-foreground-sub',
            )}
          >
            <Icon aria-hidden strokeWidth={2.2} className="size-5" />
          </span>
        }
        title={history.title}
        description={date}
        aside={
          <span
            className={cn(
              'shrink-0 text-body font-semibold tabular-nums',
              isIncome && 'text-success',
            )}
          >
            {formatSignedWon(history)}
          </span>
        }
      />
    );
  };

  return (
    <>
      <BudgetWorkspace
        isDetailOpen={id !== undefined}
        list={
          <>
            <div className="flex min-h-15 items-center justify-between gap-3 px-6 pt-2 md:px-5 md:pt-4">
              <h1 className="text-title md:text-heading">회계내역</h1>
              {isSecretary && (
                <Button variant="secondary" onClick={() => openForm()}>
                  내역 추가
                </Button>
              )}
            </div>
            <div className="flex items-end justify-between gap-3 border-b-12 border-muted px-6 pt-2 pb-4 md:border-b-0 md:px-5">
              <div>
                <p className="text-caption text-muted-foreground">지금 잔액</p>
                <p className="text-title tabular-nums">
                  {listQuery.data ? formatWon(listQuery.data.balance ?? 0) : '—'}
                </p>
              </div>
              <div className="w-32 shrink-0">
                <Dropdown
                  label="전체 기간"
                  options={['전체 기간', ...yearOptions]}
                  value={['', ...yearOptions]}
                  onChange={changeYear}
                />
              </div>
            </div>
            <BudgetList
              query={listQuery}
              page={histories}
              label="회계내역을"
              emptyText="아직 회계내역이 없어요"
              currentPage={page}
              onPageChange={setPage}
              renderRow={renderRow}
            />
          </>
        }
        detail={
          <>
            <BackLink to="/bank" name="회계내역" />
            {shownId !== undefined && (
              <BankHistoryDetail key={shownId} id={shownId} onEdit={openForm} />
            )}
          </>
        }
      />
      <Dialog
        wide
        open={isFormOpen}
        onClose={async () => {
          if (await confirmDiscard()) setIsFormOpen(false);
        }}
        title={editing ? '내역 수정' : '내역 추가'}
      >
        <BankHistoryForm history={editing} onClose={() => setIsFormOpen(false)} />
      </Dialog>
    </>
  );
};

export default Bank;
