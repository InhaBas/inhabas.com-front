import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import BudgetDetail from '@/components/budget/BudgetDetail';
import Person from '@/components/budget/Person';
import RejectForm from '@/components/budget/RejectForm';
import LoadStatus from '@/components/common/LoadStatus';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { isMyApplication, SUPPORT_STATUS } from '@/functions/bankSupportFunctions';
import { formatBudgetDate, formatWon } from '@/functions/budgetFormat';
import { askConfirm } from '@/lib/confirm';
import { notify } from '@/lib/notify';
import { bankSupportMutations, bankSupportQueries } from '@/queries/bankSupport';
import { useMyInfo } from '@/queries/myInfo';
import type { supportDetailInterface } from '@/types/TypeBank';

// 되돌릴 수 없으므로 누구에게 얼마를 어디로 보내는지 다시 보여 준다
const DECISIONS = {
  APPROVED: {
    getQuestion: ({ applicantName, outcome }: supportDetailInterface) => ({
      title: `${applicantName} 님의 ${formatWon(outcome)} 신청을 승인할까요?`,
      description: '승인한 뒤에는 되돌릴 수 없어요.',
      confirmLabel: '승인하기',
    }),
    done: '신청을 승인했어요',
  },
  COMPLETED: {
    getQuestion: ({ applicantName, outcome, account }: supportDetailInterface) => ({
      title: `${applicantName} 님에게 ${formatWon(outcome)}을 보냈나요?`,
      description: `입금 계좌: ${account}\n회계내역에 지출로 자동으로 올라가요. 되돌릴 수 없어요.`,
      confirmLabel: '지급 완료하기',
    }),
    done: '지급 완료로 바꿨어요',
  },
};

interface BankSupportDetailProps {
  id: string;
  // 신청을 지우거나 상태를 바꿔 목록이 달라졌을 때 부른다
  onChanged: () => void;
}

const BankSupportDetail = ({ id, onChanged }: BankSupportDetailProps) => {
  const navigate = useNavigate();
  const { isSecretary } = GetRoleAuthorization();
  const myInfo = useMyInfo();
  const [isRejecting, setIsRejecting] = useState(false);
  const query = useQuery(bankSupportQueries.detail({ id }));
  const deleteMutation = useMutation(bankSupportMutations.delete());
  const statusMutation = useMutation(bankSupportMutations.updateStatus());
  // 상태를 바꾼 뒤(거절 포함) 상세를 다시 받는 동안에도 막는다. 막지 않으면 이미 처리한 신청을 또 처리할 수 있다
  const isLocked = statusMutation.isPending || query.isFetching;

  const application = query.data;
  if (!application) {
    return <LoadStatus query={query} label="신청 내용을" />;
  }

  const isPending = application.status === 'PENDING';
  // 신청한 사람은 대기 중일 때만 고치거나 지운다. 승인·거절·지급은 총무가 한다
  const canEdit = isPending && isMyApplication(application, myInfo);
  const canDecide = isSecretary && isPending;
  const canPay = isSecretary && application.status === 'APPROVED';

  const deleteApplication = async () => {
    if (deleteMutation.isPending) return;
    const confirmed = await askConfirm({
      title: '이 신청을 삭제할까요?',
      description: '되돌릴 수 없어요.',
      confirmLabel: '삭제하기',
      destructive: true,
    });
    if (!confirmed) return;
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          notify.success('예산지원신청을 삭제했어요');
          onChanged();
          navigate('/bank/support');
        },
      },
    );
  };

  const changeStatus = async (status: keyof typeof DECISIONS) => {
    if (isLocked) return;
    const { done, getQuestion } = DECISIONS[status];
    if (!(await askConfirm(getQuestion(application)))) return;
    statusMutation.mutate(
      { id, body: { status } },
      {
        onSuccess: () => {
          notify.success(done);
          onChanged();
        },
      },
    );
  };

  const renderActions = (size: 'md' | 'lg') => (
    <>
      {canEdit && (
        <>
          <Link
            to={`/bank/support/update/${id}`}
            className={buttonVariants({ variant: 'muted', size })}
          >
            수정하기
          </Link>
          <Button
            variant="destructive"
            size={size}
            // 모바일에서는 자주 쓰는 수정하기를 오른쪽에 둔다
            className="max-md:order-first"
            loading={deleteMutation.isPending}
            onClick={deleteApplication}
          >
            삭제하기
          </Button>
        </>
      )}
      {canDecide && (
        <>
          <Button
            variant={canEdit ? 'muted' : 'destructive'}
            size={size}
            disabled={isLocked}
            onClick={() => setIsRejecting(true)}
          >
            거절하기
          </Button>
          <Button
            size={size}
            loading={statusMutation.isPending}
            disabled={isLocked}
            onClick={() => changeStatus('APPROVED')}
          >
            승인하기
          </Button>
        </>
      )}
      {canPay && (
        <Button
          size={size}
          loading={statusMutation.isPending}
          disabled={isLocked}
          onClick={() => changeStatus('COMPLETED')}
        >
          지급 완료하기
        </Button>
      )}
    </>
  );

  const { label, tone } = SUPPORT_STATUS[application.status];

  return (
    <>
      <BudgetDetail
        badge={<Badge tone={tone}>{label}</Badge>}
        notice={
          application.status === 'REJECTED' && (
            <div className="mt-2 mb-4 rounded-lg bg-destructive-weak px-4 py-3">
              <p className="text-label text-destructive">거절 사유</p>
              <p className="text-body whitespace-pre-wrap">{application.rejectReason}</p>
            </div>
          )
        }
        title={application.title}
        amount={formatWon(application.outcome)}
        description={application.details}
        facts={[
          { term: '지출일', value: formatBudgetDate(application.dateUsed) },
          {
            term: '신청한 부원',
            value: (
              <Person name={application.applicantName} studentId={application.applicantStudentId} />
            ),
          },
          { term: '입금받을 계좌', value: application.account },
          { term: '신청한 날', value: formatBudgetDate(application.dateCreated) },
          ...(application.memberNameInCharge
            ? [{ term: '회계 처리자', value: application.memberNameInCharge }]
            : []),
        ]}
        receipts={application.receipts}
        renderActions={canEdit || canDecide || canPay ? renderActions : undefined}
      />
      <Dialog open={isRejecting} onClose={() => setIsRejecting(false)} title="신청 거절">
        <RejectForm
          id={id}
          onRejected={() => {
            setIsRejecting(false);
            onChanged();
          }}
        />
      </Dialog>
    </>
  );
};

export default BankSupportDetail;
