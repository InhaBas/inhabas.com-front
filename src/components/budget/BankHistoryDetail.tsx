import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

import BudgetDetail from '@/components/budget/BudgetDetail';
import Person from '@/components/budget/Person';
import LoadStatus from '@/components/common/LoadStatus';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { formatBudgetDate, formatSignedWon } from '@/functions/budgetFormat';
import { askConfirm } from '@/lib/confirm';
import { notify } from '@/lib/notify';
import { bankHistoryMutations, bankHistoryQueries } from '@/queries/bankHistory';
import { useMyInfo } from '@/queries/myInfo';
import type { bankHistoryDetailInterface } from '@/types/TypeBankHistory';

interface BankHistoryDetailProps {
  id: string;
  onEdit: (history: bankHistoryDetailInterface) => void;
}

const BankHistoryDetail = ({ id, onEdit }: BankHistoryDetailProps) => {
  const navigate = useNavigate();
  const { isSecretary } = GetRoleAuthorization();
  const myInfo = useMyInfo();
  const query = useQuery(bankHistoryQueries.detail({ id }));
  const deleteMutation = useMutation(bankHistoryMutations.delete());

  const history = query.data;
  if (!history) {
    return <LoadStatus query={query} label="회계내역을" />;
  }

  const isIncome = history.income > 0;
  // 수정·삭제는 그 내역을 올린 총무만 한다
  const canEdit = isSecretary && history.memberStudentIdInCharge === myInfo?.studentId;

  const deleteHistory = async () => {
    if (deleteMutation.isPending) return;
    const confirmed = await askConfirm({
      title: '이 내역을 삭제할까요?',
      description: '되돌릴 수 없어요.',
      confirmLabel: '삭제하기',
      destructive: true,
    });
    if (!confirmed) return;
    // 목록 갱신과 1페이지 복귀는 팩토리의 무효화와 Bank의 useOnBankHistoryChanged가 맡는다
    deleteMutation.mutate(history.id, {
      onSuccess: () => {
        notify.success('회계 내역을 삭제했어요');
        navigate('/bank');
      },
    });
  };

  return (
    <BudgetDetail
      badge={<Badge tone={isIncome ? 'success' : 'muted'}>{isIncome ? '수입' : '지출'}</Badge>}
      title={history.title}
      amount={formatSignedWon(history)}
      // 내용을 비워 두면 제목이 그대로 저장된다. 같은 말을 두 번 보여 주지 않는다
      description={history.details === history.title ? undefined : history.details}
      facts={[
        { term: '사용일', value: formatBudgetDate(history.dateUsed) },
        // 수입은 백엔드가 받은 사람을 총무로 채우므로 보여 주지 않는다
        ...(isIncome
          ? []
          : [
              {
                term: '회비를 쓴 부원',
                value: (
                  <Person
                    name={history.memberNameReceived}
                    studentId={history.memberStudentIdReceived}
                  />
                ),
              },
            ]),
        { term: '회계 처리자', value: history.memberNameInCharge },
        { term: '올린 날', value: formatBudgetDate(history.dateCreated) },
        { term: '고친 날', value: formatBudgetDate(history.dateUpdated) },
      ]}
      receipts={history.receipts}
      renderActions={
        canEdit
          ? (size) => (
              <>
                <Button
                  variant="muted"
                  size={size}
                  // 저장한 뒤 다시 받기 전에 열면 고치기 전 값으로 폼이 채워진다
                  disabled={query.isFetching}
                  onClick={() => onEdit(history)}
                >
                  수정하기
                </Button>
                <Button
                  variant="destructive"
                  size={size}
                  // 모바일에서는 자주 쓰는 수정하기를 오른쪽에 둔다
                  className="max-md:order-first"
                  loading={deleteMutation.isPending}
                  onClick={deleteHistory}
                >
                  삭제하기
                </Button>
              </>
            )
          : undefined
      }
    />
  );
};

export default BankHistoryDetail;
