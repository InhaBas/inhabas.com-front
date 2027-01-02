import type { ReactNode } from 'react';

import ReceiptGallery from '@/components/budget/ReceiptGallery';
import type { fileDownloadInterface } from '@/types/TypeCommon';

interface BudgetDetailProps {
  badge: ReactNode;
  title: string;
  amount: string;
  // 상태 안내처럼 제목보다 먼저 알아야 하는 것
  notice?: ReactNode;
  description?: string;
  facts: { term: string; value: ReactNode }[];
  receipts: fileDownloadInterface[];
  // 넓은 화면은 오른쪽 위(md), 모바일은 화면 아래(lg)에 놓인다. 할 수 있는 일이 없으면 넘기지 않는다
  renderActions?: (size: 'md' | 'lg') => ReactNode;
}

// 회계내역과 예산지원신청의 본문
const BudgetDetail = ({
  badge,
  title,
  amount,
  notice,
  description,
  facts,
  receipts,
  renderActions,
}: BudgetDetailProps) => (
  <article>
    <div className="px-6 pt-2 pb-10 md:pt-6 xl:px-8">
      <div className="flex min-h-11 items-center justify-between gap-3">
        {badge}
        {renderActions && (
          <div className="hidden flex-wrap justify-end gap-2 md:flex">{renderActions('md')}</div>
        )}
      </div>
      {notice}
      <h2 className="mt-2 text-title">{title}</h2>
      <p className="mt-1 text-amount tabular-nums">{amount}</p>
      {description && (
        <p className="mt-3 text-body whitespace-pre-wrap text-foreground-sub md:mt-4">
          {description}
        </p>
      )}
      <dl className="mt-6 grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-3 border-t pt-5 text-body md:mt-7 md:pt-6">
        {facts.map(({ term, value }) => (
          <div key={term} className="contents">
            <dt className="text-muted-foreground">{term}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {receipts.length > 0 && <ReceiptGallery receipts={receipts} />}
    </div>
    {renderActions && (
      <div className="sticky bottom-0 flex flex-wrap gap-2 border-t bg-card px-6 py-3 *:min-w-[calc(50%-0.25rem)] *:flex-1 *:px-2 md:hidden">
        {renderActions('lg')}
      </div>
    )}
  </article>
);

export default BudgetDetail;
