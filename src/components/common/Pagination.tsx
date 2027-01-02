import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { useRef } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { paginationPropsInterface } from '@/types/TypeCommon';

const MAX_PAGE_BUTTONS = 5;
// 좁은 화면과 좁은 목록에서 보이는 번호 수
const MOBILE_PAGE_BUTTONS = 3;

/*
  번호 묶음의 첫 번호. 지금 쪽을 가운데에 두되 처음과 끝에서는 묶음을 안쪽으로 민다.
  번호 수가 늘 같아서 쪽을 넘겨도 버튼 자리가 움직이지 않는다
*/
const getFirstButton = (currentPage: number, totalPage: number, count: number) =>
  Math.max(1, Math.min(currentPage - Math.floor(count / 2), totalPage - count + 1));

const Pagination = ({ currentPage, totalPage, onPageChange }: paginationPropsInterface) => {
  const navRef = useRef<HTMLElement>(null);
  const firstButton = getFirstButton(currentPage, totalPage, MAX_PAGE_BUTTONS);
  const pages = Array.from(
    { length: Math.min(MAX_PAGE_BUTTONS, totalPage) },
    (_, index) => firstButton + index,
  );
  const mobileStart = getFirstButton(currentPage, totalPage, MOBILE_PAGE_BUTTONS);
  const isShownOnMobile = (page: number) =>
    page >= mobileStart && page < mobileStart + MOBILE_PAGE_BUTTONS;

  // 목록이 화면과 함께 스크롤되면 새 쪽의 끝부분이 보인다. 목록이 있는 구역의 처음으로 올린다
  const changePage = (page: number) => {
    onPageChange(page);
    const list = navRef.current?.closest('section, main');
    if (list && list.getBoundingClientRect().top < 0) list.scrollIntoView();
  };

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
        onClick={() => changePage(page)}
      >
        <Icon aria-hidden strokeWidth={2.2} className={cn(disabled && 'opacity-40')} />
      </Button>
    ));

  return (
    <nav
      ref={navRef}
      aria-label="페이지 이동"
      className="@container flex w-full items-center justify-center py-5 md:gap-1"
    >
      {renderArrows(arrows.before)}
      {pages.map((page) => (
        <Button
          key={page}
          variant={page === currentPage ? 'secondary' : 'ghost'}
          size="icon"
          aria-label={`${page} 페이지`}
          aria-current={page === currentPage ? 'page' : undefined}
          onClick={() => changePage(page)}
          className={cn(
            'text-label',
            !isShownOnMobile(page) && 'hidden md:@min-[428px]:inline-flex',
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
