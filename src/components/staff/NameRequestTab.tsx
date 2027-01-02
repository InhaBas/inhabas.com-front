import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import LoadStatus from '@/components/common/LoadStatus';
import Pagination from '@/components/common/Pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConvertLabel } from '@/functions/convertLabelFunctions';
import { askConfirm } from '@/lib/confirm';
import { notify } from '@/lib/notify';
import { myInfoMutations, myInfoQueries } from '@/queries/myInfo';
import type { changeNameUserInterface } from '@/types/ibas/TypeMyinfo';

const PAGE_SIZE = 10;

// 회장과 부회장이 이름 변경 요청을 한 명씩 승인하거나 거절한다
const NameRequestTab = () => {
  const { convertStatusLabel } = ConvertLabel();
  const [page, setPage] = useState(1);
  const query = useQuery(myInfoQueries.nameRequestList({ page, size: PAGE_SIZE }));
  const { data } = query;
  const handleMutation = useMutation(myInfoMutations.handleNameRequest());

  const handle = async (
    { id, beforeName, afterName }: changeNameUserInterface,
    status: 'pass' | 'fail',
  ) => {
    if (handleMutation.isPending) return;
    const confirmed = await askConfirm(
      status === 'pass'
        ? {
            title: '이름 변경을 승인할까요?',
            description: `${beforeName} 님의 이름이 ${afterName}(으)로 바로 바뀌어요.`,
            confirmLabel: '승인하기',
          }
        : {
            title: '이름 변경을 거절할까요?',
            description: `${beforeName} 님의 이름은 그대로 남아요.`,
            confirmLabel: '거절하기',
            destructive: true,
          },
    );
    if (!confirmed) return;
    handleMutation.mutate(
      { id, status },
      {
        onSuccess: () => {
          notify.success(
            status === 'pass'
              ? `${beforeName} 님의 이름을 ${afterName}(으)로 바꿨어요`
              : `${beforeName} 님의 이름 변경을 거절했어요`,
          );
          setPage(1);
        },
      },
    );
  };

  if (!data) return <LoadStatus query={query} label="이름 변경 요청을" />;
  if (data.data.length === 0) {
    return (
      <p className="px-5 py-12 text-center text-body text-muted-foreground">
        이름을 바꿔 달라는 요청이 없어요
      </p>
    );
  }

  const isSending = (id: number, status: 'pass' | 'fail') =>
    handleMutation.isPending &&
    handleMutation.variables.id === id &&
    handleMutation.variables.status === status;

  return (
    <>
      <table className="block w-full text-left text-label md:mt-2 md:table">
        <thead className="hidden text-caption text-muted-foreground md:table-header-group">
          <tr>
            {['바꿀 이름', '학번', '학과'].map((column) => (
              <th key={column} scope="col" className="h-12 px-3 font-normal first:pl-6">
                {column}
              </th>
            ))}
            <th scope="col" className="h-12 pr-6 text-right font-normal">
              처리
            </th>
          </tr>
        </thead>
        {/* 767px 이하에서는 한 줄이 이름, 학번·학과, 처리 순서로 접힌다 */}
        <tbody className="block md:table-row-group">
          {data.data.map((request) => (
            <tr
              key={request.id}
              className="flex flex-wrap items-center gap-x-2 border-b px-6 py-4 text-foreground-sub last:border-b-0 md:table-row md:border-t md:border-b-0"
            >
              <th scope="row" className="w-full text-foreground md:h-18 md:w-auto md:pl-6">
                <span className="font-normal text-muted-foreground">{request.beforeName}</span>{' '}
                <span aria-hidden>→</span>
                <span className="sr-only">에서</span> {request.afterName}
              </th>
              <td className="text-caption font-normal md:px-3 md:text-label md:font-normal">
                {request.studentId}
              </td>
              <td className="text-caption font-normal md:px-3 md:text-label md:font-normal">
                {request.major}
              </td>
              <td className="ml-auto text-right md:pr-6">
                {request.status === 'PENDING' ? (
                  <span className="inline-flex gap-2">
                    <Button
                      variant="destructive"
                      loading={isSending(request.id, 'fail')}
                      aria-label={`${request.afterName} 거절`}
                      onClick={() => handle(request, 'fail')}
                    >
                      거절
                    </Button>
                    <Button
                      variant="secondary"
                      loading={isSending(request.id, 'pass')}
                      aria-label={`${request.afterName} 승인`}
                      onClick={() => handle(request, 'pass')}
                    >
                      승인
                    </Button>
                  </span>
                ) : (
                  <Badge tone={request.status === 'APPROVED' ? 'success' : 'muted'}>
                    {convertStatusLabel(request.status)}했어요
                  </Badge>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.pageInfo.totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPage={data.pageInfo.totalPages}
          onPageChange={setPage}
        />
      )}
    </>
  );
};

export default NameRequestTab;
