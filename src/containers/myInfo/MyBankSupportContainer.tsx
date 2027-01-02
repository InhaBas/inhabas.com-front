import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import MyRecordList from '@/components/myInfo/MyRecordList';
import { DateFunction } from '@/functions/dateFunction';
import { getPostPath } from '@/functions/getPostPath';
import { myInfoQueries } from '@/queries/myInfo';

const STATUS_BADGES: Partial<Record<string, { label: string; tone: string }>> = {
  PENDING: { label: '승인 대기', tone: 'bg-warning-weak text-warning' },
  APPROVED: { label: '승인 완료', tone: 'bg-success-weak text-success' },
  REJECTED: { label: '승인 거절', tone: 'bg-destructive-weak text-destructive' },
  COMPLETED: { label: '처리 완료', tone: 'bg-info-weak text-info' },
};

const MyBankSupportContainer = () => {
  const { formatDateDay } = DateFunction();
  const [page, setPage] = useState(1);
  const query = useQuery(myInfoQueries.supportList({ page, size: 15 }));

  return (
    <MyRecordList
      title="예산지원신청"
      label="예산지원신청을"
      emptyText="아직 신청한 내역이 없어요"
      query={query}
      toRecord={({ id, title, status, dateCreated, dateChecked, dateDeposited }) => ({
        title,
        details: [
          `신청 ${formatDateDay({ date: dateCreated })}`,
          ...(dateChecked ? [`검토 ${formatDateDay({ date: dateChecked })}`] : []),
          ...(dateDeposited ? [`입금 ${formatDateDay({ date: dateDeposited })}`] : []),
        ],
        path: getPostPath('BUDGET_SUPPORT', id),
        badge: STATUS_BADGES[status],
      })}
      page={page}
      onPageChange={setPage}
    />
  );
};

export default MyBankSupportContainer;
