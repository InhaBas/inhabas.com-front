import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { paginationPropsInterface } from '@/types/TypeCommon';

const MAX_PAGE_BUTTONS = 5;

const Pagination = ({
  currentPage,
  totalPage,
  onPageChange,
  compact = false,
}: paginationPropsInterface) => {
  const startPage = Math.max(1, currentPage - 2);
  const pages = Array.from(
    { length: Math.min(MAX_PAGE_BUTTONS, totalPage - startPage + 1) },
    (_, index) => startPage + index,
  );
  // 좁은 화면에서는 지금 쪽과 가까운 세 개만 보여 준다
  const mobileStart = Math.max(1, currentPage - 1);
  const isShownOnMobile = (page: number) => page >= mobileStart && page < mobileStart + 3;

  const isFirst = currentPage === 1;
  const isLast = currentPage === totalPage;
  const arrows = {
    before: [
      { label: '첫 페이지', Icon: ChevronsLeft, page: 1, disabled: isFirst },
      { label: '이전 페이지', Icon: ChevronLeft, page: currentPage - 1, disabled: isFirst },
    ],
    after: [
      { label: '다음 페이지', Icon: ChevronRight, page: currentPage + 1, disabled: isLast },
      { label: '마지막 페이지', Icon: ChevronsRight, page: totalPage, disabled: isLast },
    ],
  };

  const renderArrows = (items: typeof arrows.before) =>
    totalPage > 1 &&
    items.map(({ label, Icon, page, disabled }) => (
      <Button
        key={label}
        variant="ghost"
        size="icon"
        aria-label={label}
        disabled={disabled}
        // 첫 쪽이나 마지막 쪽에 닿아 버튼이 꺼져도 키보드 위치를 잃지 않는다
        focusableWhenDisabled
        onClick={() => onPageChange(page)}
      >
        <Icon aria-hidden strokeWidth={2.2} className={cn(disabled && 'opacity-40')} />
      </Button>
    ));

  return (
    <nav
      aria-label="페이지 이동"
      className={cn('tw-base flex w-full items-center justify-center py-5', !compact && 'md:gap-1')}
    >
      {renderArrows(arrows.before)}
      {pages.map((page) => (
        <Button
          key={page}
          variant={page === currentPage ? 'secondary' : 'ghost'}
          size="icon"
          aria-label={`${page} 페이지`}
          aria-current={page === currentPage ? 'page' : undefined}
          onClick={() => onPageChange(page)}
          className={cn(
            'text-label',
            !isShownOnMobile(page) && (compact ? 'hidden' : 'hidden md:inline-flex'),
          )}
        >
          {page}
        </Button>
      ))}
      {renderArrows(arrows.after)}
    </nav>
  );
};

export default Pagination;
