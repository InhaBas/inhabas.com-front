import styled, { css } from 'styled-components';

import {
  DateKey,
  WEEKDAY_LABELS,
  dayOfWeek,
  formatDateWithWeekday,
} from '../../functions/calendar/calendarDate';
import { DAY_MARK_LABEL, DayMark, DayMarks } from '../../functions/calendar/dayMarks';
import { media } from '../../styles/theme';

// 칸에 보이는 일정 최대 개수. 넘치면 +N
const MAX_MARKS = 3;

// 디자인 전 임시 색 (06 프로토타입). 행사 칩 색은 서버가 분류별로 주는 color를 쓴다
const SELECTED_BG = '#efe8fb';
const HOVER_BG = '#faf9fd';
const SATURDAY = '#3b6fd8';

const Weekdays = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
`;

const Weekday = styled.div<{ $dow: number }>`
  padding: 4px 0;
  font-size: ${({ theme }) => theme.fontSize.xs};
  text-align: center;
  color: ${({ theme, $dow }) =>
    $dow === 0 ? theme.color.red : $dow === 6 ? SATURDAY : theme.color.grey2};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  border-top: 1px solid ${({ theme }) => theme.color.border};
  border-left: 1px solid ${({ theme }) => theme.color.border};
`;

const cellBox = css`
  box-sizing: border-box;
  min-width: 0;
  height: 104px;
  border-right: 1px solid ${({ theme }) => theme.color.border};
  border-bottom: 1px solid ${({ theme }) => theme.color.border};

  ${media.mobile} {
    height: 56px;
  }
`;

// 그 달 밖의 빈 칸
const EmptyCell = styled.div`
  ${cellBox}
  background: ${({ theme }) => theme.color.wh};
`;

const Cell = styled.button<{ $selected: boolean }>`
  ${cellBox}
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 4px;
  overflow: hidden;
  border-top: none;
  border-left: none;
  background: ${({ $selected, theme }) => ($selected ? SELECTED_BG : theme.color.wh)};
  font: inherit;
  text-align: left;
  cursor: pointer;

  &:hover {
    background: ${({ $selected }) => ($selected ? SELECTED_BG : HOVER_BG)};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.color.bgColorHo};
    outline-offset: -2px;
  }

  ${media.mobile} {
    padding: 2px;
    align-items: center;
  }
`;

const DayNumber = styled.span<{ $today: boolean; $dow: number }>`
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  font-size: ${({ theme }) => theme.fontSize.xs};
  font-weight: ${({ $today }) => ($today ? 700 : 500)};
  color: ${({ theme, $today, $dow }) => {
    if ($today) return theme.color.wh;
    if ($dow === 0) return theme.color.red;
    if ($dow === 6) return SATURDAY;
    return theme.color.grey;
  }};
  background: ${({ theme, $today }) => ($today ? theme.color.bgColor : 'transparent')};
`;

const Marks = styled.span`
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  min-width: 0;

  ${media.mobile} {
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 2px;
  }
`;

// 데스크톱은 행사명 칩(옅은 분류색 바탕), 모바일은 분류색 점
const Mark = styled.span<{ $color: string }>`
  display: block;
  min-width: 0;
  padding: 1px 5px;
  border-radius: 4px;
  overflow: hidden;
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
  text-overflow: ellipsis;
  background: ${({ $color }) => `${$color}1a`};
  color: ${({ $color }) => $color};

  ${media.mobile} {
    flex: none;
    width: 5px;
    height: 5px;
    padding: 0;
    border-radius: 50%;
    font-size: 0;
    line-height: 0;
    background: ${({ $color }) => $color};
  }
`;

const MarkTag = styled.b`
  margin-right: 3px;
  font-weight: 700;
`;

const More = styled.span`
  padding-left: 4px;
  font-size: 11px;
  color: ${({ theme }) => theme.color.grey2};

  ${media.mobile} {
    padding: 0;
    font-size: 9px;
    line-height: 9px;
  }
`;

interface DayCellProps {
  date: DateKey;
  today: DateKey;
  selected: boolean;
  marks: DayMark[];
  onSelect: (date: DateKey) => void;
}

const DayCell = ({ date, today, selected, marks, onSelect }: DayCellProps) => {
  const dow = dayOfWeek(date);
  const isToday = date === today;
  const shown = marks.slice(0, MAX_MARKS);
  const rest = marks.length - shown.length;

  return (
    <Cell
      type="button"
      aria-label={`${formatDateWithWeekday(date)}, 일정 ${marks.length}개`}
      aria-selected={selected}
      aria-current={isToday ? 'date' : undefined}
      $selected={selected}
      onClick={() => onSelect(date)}
    >
      <DayNumber $today={isToday} $dow={dow}>
        {Number(date.slice(8))}
      </DayNumber>
      <Marks>
        {shown.map(({ event, mark }) => (
          <Mark key={`${event.id}-${mark}`} $color={event.color} title={event.name}>
            {DAY_MARK_LABEL[mark] && <MarkTag>{DAY_MARK_LABEL[mark]}</MarkTag>}
            {event.name}
          </Mark>
        ))}
        {rest > 0 && <More>+{rest}</More>}
      </Marks>
    </Cell>
  );
};

interface CalendarGridProps {
  days: (DateKey | null)[];
  today: DateKey;
  selectedDate: DateKey | null;
  dayMarks: DayMarks;
  onSelect: (date: DateKey) => void;
}

const CalendarGrid = ({ days, today, selectedDate, dayMarks, onSelect }: CalendarGridProps) => (
  <div>
    <Weekdays aria-hidden>
      {WEEKDAY_LABELS.map((label, dow) => (
        <Weekday key={label} $dow={dow}>
          {label}
        </Weekday>
      ))}
    </Weekdays>
    <Grid>
      {days.map((date, i) =>
        date ? (
          <DayCell
            key={date}
            date={date}
            today={today}
            selected={date === selectedDate}
            marks={dayMarks[date] ?? []}
            onSelect={onSelect}
          />
        ) : (
          // 빈 칸은 위치로만 구분된다
          // eslint-disable-next-line react/no-array-index-key
          <EmptyCell key={`empty-${i}`} aria-hidden />
        ),
      )}
    </Grid>
  </div>
);

export default CalendarGrid;
