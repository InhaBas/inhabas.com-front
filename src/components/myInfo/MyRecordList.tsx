import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import LoadStatus from '@/components/common/LoadStatus';
import Pagination from '@/components/common/Pagination';
import { cn } from '@/lib/utils';
import type { pagedResponseInterface } from '@/types/TypeCommon';

import type { UseQueryResult } from '@tanstack/react-query';

export interface MyRecord {
  title: string;
  // 제목 아래에 가운뎃점으로 이어 보일 짧은 정보
  details: string[];
  // 누르면 갈 주소. 지금은 없어진 게시판의 글이면 없다
  path?: string;
  badge?: { label: string; tone: string };
}

interface MyRecordListProps<T> {
  title: string;
  // '작성 글을'처럼 조사까지 넣은 이름
  label: string;
  emptyText: string;
  query: UseQueryResult<pagedResponseInterface<T>>;
  toRecord: (item: T) => MyRecord;
  page: number;
  onPageChange: (page: number) => void;
}

// 작성 글, 작성 댓글, 예산지원신청이 함께 쓰는 목록
const MyRecordList = <T,>({
  title,
  label,
  emptyText,
  query,
  toRecord,
  page,
  onPageChange,
}: MyRecordListProps<T>) => {
  const { data } = query;

  const renderContent = ({ title, details, badge, path }: MyRecord) => (
    <>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-label">{title}</span>
        <span className="block text-caption text-muted-foreground">{details.join(' · ')}</span>
      </span>
      {badge && (
        <span className={cn('shrink-0 rounded-sm px-2 py-0.5 text-badge', badge.tone)}>
          {badge.label}
        </span>
      )}
      {path && (
        <ChevronRight
          aria-hidden
          strokeWidth={2.2}
          className="size-5 shrink-0 text-muted-foreground"
        />
      )}
    </>
  );

  const renderList = () => {
    if (!data) return <LoadStatus query={query} label={label} />;
    if (data.data.length === 0) {
      return (
        <p className="grid min-h-60 place-items-center text-body text-foreground-sub">
          {emptyText}
        </p>
      );
    }
    return (
      <>
        <ul className="-mx-3">
          {/* 같은 글에 쓴 댓글은 id가 같아서 순서를 key로 쓴다 */}
          {data.data.map(toRecord).map((record, index) => (
            <li key={index}>
              {record.path ? (
                <Link
                  to={record.path}
                  className="flex min-h-18 items-center gap-3 rounded-lg p-3 hover:bg-accent"
                >
                  {renderContent(record)}
                </Link>
              ) : (
                <div className="flex min-h-18 items-center gap-3 p-3">{renderContent(record)}</div>
              )}
            </li>
          ))}
        </ul>
        {data.pageInfo.totalPages > 1 && (
          <Pagination
            currentPage={page}
            totalPage={data.pageInfo.totalPages}
            onPageChange={onPageChange}
          />
        )}
      </>
    );
  };

  return (
    <section>
      <h2 className="sr-only">{title}</h2>
      {renderList()}
    </section>
  );
};

export default MyRecordList;
