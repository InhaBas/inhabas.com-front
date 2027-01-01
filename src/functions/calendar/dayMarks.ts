// 날짜별 표시 항목 계산. 칸 렌더(칩·점)와 나눠 두어 표시 방식을 바꿀 때 렌더만 고치면 된다.
// 여러 날 행사는 시작일과 마지막 날에만 표시하고 사이 날짜에는 표시하지 않는다.
// 시작일도 마지막 날도 그 달에 없으면(달을 통째로 덮는 행사) 그 달 1일에 '진행 중'으로 표시한다.

import { DateKey, MonthKey, addDays, firstDayOfMonth, toDateKey, toMonthKey } from './calendarDate';
import { CalendarEvent } from '../../types/TypeEvent';

export type DayMarkType = 'start' | 'end' | 'single' | 'ongoing';

export interface DayMark {
  event: CalendarEvent;
  mark: DayMarkType;
}

export type DayMarks = Record<DateKey, DayMark[]>;

export const DAY_MARK_LABEL: Record<DayMarkType, string | null> = {
  start: '시작',
  end: '종료',
  single: null,
  ongoing: '진행 중',
};

// 행사가 표시되는 마지막 날. endsAt은 포함하지 않으므로 자정에 끝나면 그 전날이다
export const getLastDay = ({
  startsAt,
  endsAt,
}: Pick<CalendarEvent, 'startsAt' | 'endsAt'>): DateKey => {
  if (!endsAt) return toDateKey(startsAt);
  const endDate = toDateKey(endsAt);
  return endsAt.slice(11, 19) === '00:00:00' ? addDays(endDate, -1) : endDate;
};

// 그 표시가 가리키는 시각 (종료 표시면 endsAt)
const markTime = ({ event, mark }: DayMark) =>
  mark === 'end' && event.endsAt ? event.endsAt : event.startsAt;

// 종일 행사 먼저, 나머지는 시각 오름차순. 응답 순서에 기대지 않도록 id로 끝까지 정렬한다
const compareMarks = (a: DayMark, b: DayMark) => {
  if (a.event.allDay !== b.event.allDay) return a.event.allDay ? -1 : 1;
  const time = markTime(a).localeCompare(markTime(b));
  if (time !== 0) return time;
  return a.event.id - b.event.id;
};

// 그 달 안의 날짜에만 표시 항목을 만든다
export const getDayMarks = (events: CalendarEvent[], month: MonthKey): DayMarks => {
  const marks: DayMarks = {};
  const push = (date: DateKey, mark: DayMark) => {
    if (toMonthKey(date) === month) (marks[date] ??= []).push(mark);
  };

  events.forEach((event) => {
    const start = toDateKey(event.startsAt);
    const last = getLastDay(event);
    if (last === start) {
      push(start, { event, mark: 'single' });
      return;
    }
    if (toMonthKey(start) < month && toMonthKey(last) > month) {
      push(firstDayOfMonth(month), { event, mark: 'ongoing' });
      return;
    }
    push(start, { event, mark: 'start' });
    push(last, { event, mark: 'end' });
  });

  Object.values(marks).forEach((list) => list.sort(compareMarks));
  return marks;
};
