import type { ReactNode } from 'react';

import LoadStatus from '@/components/common/LoadStatus';
import Pagination from '@/components/common/Pagination';
import ScrollFade from '@/components/common/ScrollFade';
import type { pagedResponseInterface } from '@/types/TypeCommon';

import type { UseQueryResult } from '@tanstack/react-query';

interface BudgetListProps<T> {
  query: Pick<UseQueryResult, 'error' | 'refetch'>;
  // 불러오기 전이면 undefined
  page: pagedResponseInterface<T> | undefined;
  // '회계내역을'처럼 조사까지 넣은 이름
  label: string;
  emptyText: string;
  currentPage: number;
  onPageChange: (page: number) => void;
  renderRow: (item: T) => ReactNode;
}

// 목록 칸의 본문. 불러오는 중, 실패, 비었을 때와 페이지 이동을 맡는다
const BudgetList = <T extends { id: number }>({
  query,
  page,
  label,
  emptyText,
  currentPage,
  onPageChange,
  renderRow,
}: BudgetListProps<T>) => {
  if (!page) return <LoadStatus query={query} label={label} />;
  if (page.data.length === 0) {
    return <p className="px-6 py-16 text-center text-body text-foreground-sub">{emptyText}</p>;
  }

  return (
    <>
      {/* 쪽을 넘기면 목록을 맨 위부터 보여 준다 */}
      <div key={page.pageInfo.pageNumber} className="min-h-0 flex-1 overflow-y-auto">
        <ul className="px-2.5 py-2">
          {page.data.map((item) => (
            <li key={item.id}>{renderRow(item)}</li>
          ))}
        </ul>
        <ScrollFade />
      </div>
      <div className="md:border-t">
        <Pagination
          currentPage={currentPage}
          totalPage={page.pageInfo.totalPages}
          onPageChange={onPageChange}
        />
      </div>
    </>
  );
};

export default BudgetList;
