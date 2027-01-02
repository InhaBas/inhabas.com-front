import { ChevronDown, SquarePen, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import LoadStatus from '@/components/common/LoadStatus';
import { Button } from '@/components/ui/button';
import { askConfirm } from '@/lib/confirm';
import type { historyInterface } from '@/types/ibas/TypeIBAS';

import type { UseQueryResult } from '@tanstack/react-query';

// 처음에 펼쳐 두는 연도 수
const INITIAL_YEAR_COUNT = 2;

interface HistoryTimelineProps {
  // 순서는 상관없다
  query: Pick<UseQueryResult<historyInterface[]>, 'data' | 'error' | 'refetch'>;
  // 권한이 있을 때만 넘긴다. 없으면 버튼을 보여 주지 않는다
  onAdd?: () => void;
  onEdit?: (id: number) => void;
  // 정말 지울지 물어본 뒤에 부른다
  onDelete?: (id: number) => void;
}

const groupByYear = (histories: historyInterface[]) => {
  const groups: { year: string; items: historyInterface[] }[] = [];

  [...histories]
    .sort((a, b) => b.dateHistory.localeCompare(a.dateHistory))
    .forEach((item) => {
      const year = item.dateHistory.slice(0, 4);
      const last = groups.at(-1);
      if (last?.year === year) last.items.push(item);
      else groups.push({ year, items: [item] });
    });

  return groups;
};

const formatMonthDay = (dateHistory: string) =>
  `${Number(dateHistory.slice(5, 7))}월 ${Number(dateHistory.slice(8, 10))}일`;

// 동아리 소개와 장학회 소개가 함께 쓰는 연혁 구역. 최근 연도부터 보여 주고 나머지는 눌러서 연다
const HistoryTimeline = ({ query, onAdd, onEdit, onDelete }: HistoryTimelineProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const firstRevealedRef = useRef<HTMLHeadingElement>(null);

  // 누른 버튼이 사라지므로 새로 펼친 첫 연도로 포커스를 옮긴다
  useEffect(() => {
    if (isExpanded) firstRevealedRef.current?.focus();
  }, [isExpanded]);

  const confirmDelete = async ({ id, title }: historyInterface) => {
    const confirmed = await askConfirm({
      title: '이 연혁을 삭제할까요?',
      description: title,
      confirmLabel: '삭제하기',
      destructive: true,
    });
    if (confirmed) onDelete?.(id);
  };

  const groups = query.data && groupByYear(query.data);
  const hiddenGroups = isExpanded ? [] : (groups?.slice(INITIAL_YEAR_COUNT) ?? []);
  const visibleGroups = isExpanded ? groups : groups?.slice(0, INITIAL_YEAR_COUNT);
  const hiddenCount = hiddenGroups.reduce((count, { items }) => count + items.length, 0);

  return (
    <section className="border-t-12 border-muted pt-10 pb-6 md:border-t-0 md:bg-muted md:py-24">
      <div className="mx-auto max-w-282 px-6">
        <div className="flex items-end justify-between gap-4 md:mb-7">
          <h2 className="text-headline">걸어온 길</h2>
          {onAdd && (
            <Button variant="secondary" onClick={onAdd}>
              연혁 추가
            </Button>
          )}
        </div>

        <div className="md:rounded-xl md:bg-card md:px-8 md:pt-3 md:pb-5">
          {!visibleGroups && <LoadStatus query={query} label="연혁을" />}
          {visibleGroups?.length === 0 && (
            <p className="py-10 text-center text-body text-foreground-sub">아직 연혁이 없어요</p>
          )}

          {visibleGroups?.map(({ year, items }, index) => (
            <section
              key={year}
              className="pt-4 pb-2 md:grid md:grid-cols-[120px_1fr] md:border-t md:py-3 md:first:border-t-0 xl:grid-cols-[160px_1fr]"
            >
              <h3
                ref={index === INITIAL_YEAR_COUNT ? firstRevealedRef : undefined}
                tabIndex={index === INITIAL_YEAR_COUNT ? -1 : undefined}
                className="text-heading tabular-nums md:pt-4 md:text-title"
              >
                {year}
              </h3>
              <ul>
                {items.map((item) => {
                  const title = item.title.trim();
                  const content = item.content?.trim();

                  return (
                    <li key={item.id} className="flex items-center gap-4 py-3 md:min-h-18">
                      <div className="min-w-0 flex-1 md:flex md:items-center md:gap-4">
                        <p className="shrink-0 text-caption text-muted-foreground tabular-nums md:w-22">
                          {formatMonthDay(item.dateHistory)}
                        </p>
                        <div className="min-w-0 flex-1">
                          <p className="text-body leading-snug font-semibold">{title}</p>
                          {content && content !== title && (
                            <p className="text-caption whitespace-pre-line text-muted-foreground">
                              {content}
                            </p>
                          )}
                        </div>
                      </div>
                      {(onEdit || onDelete) && (
                        <div className="flex shrink-0">
                          {onEdit && (
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`${title} 수정`}
                              onClick={() => onEdit(item.id)}
                            >
                              <SquarePen aria-hidden strokeWidth={2.2} />
                            </Button>
                          )}
                          {onDelete && (
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`${title} 삭제`}
                              className="text-destructive"
                              onClick={() => confirmDelete(item)}
                            >
                              <Trash2 aria-hidden strokeWidth={2.2} />
                            </Button>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}

          {hiddenCount > 0 && (
            <Button variant="muted" className="mt-2 w-full" onClick={() => setIsExpanded(true)}>
              {hiddenGroups[0].year}년까지의 연혁 {hiddenCount}개 더 보기
              <ChevronDown aria-hidden strokeWidth={2.2} />
            </Button>
          )}
        </div>
      </div>
    </section>
  );
};

export default HistoryTimeline;
