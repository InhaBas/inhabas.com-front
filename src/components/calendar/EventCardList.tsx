import styled from 'styled-components';

import { formatShortDate, formatTime, toDateKey } from '../../functions/calendar/calendarDate';
import { DAY_MARK_LABEL, DayMark, getLastDay } from '../../functions/calendar/dayMarks';
import { CalendarEvent, EventCategory } from '../../types/TypeEvent';

export const EVENT_CATEGORY_LABEL: Record<EventCategory, string> = {
  STUDY: '스터디',
  PYTHON_LECTURE: '파이썬 강의',
  ACADEMIC: '학술적 행사',
  SOCIAL: '친목 행사',
  ALPHA_BETA_TESTER: '알파/베타 테스터',
  OTHER: '기타',
};

const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Card = styled.li<{ $color: string }>`
  min-width: 0;
  padding: 12px 14px;
  border: 1px solid ${({ theme }) => theme.color.border};
  border-left: 4px solid ${({ $color }) => $color};
  border-radius: 8px;
  background: ${({ theme }) => theme.color.wh};
`;

const CardHead = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
`;

const Title = styled.strong`
  font-size: ${({ theme }) => theme.fontSize.sm};
  font-weight: 700;
  color: ${({ theme }) => theme.color.bk};
  overflow-wrap: anywhere;
`;

const Category = styled.span<{ $color: string }>`
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  background: ${({ $color }) => `${$color}1a`};
  color: ${({ $color }) => $color};
`;

const ScheduleLine = styled.p`
  margin: 6px 0 0;
  font-size: ${({ theme }) => theme.fontSize.xs};
  color: ${({ theme }) => theme.color.grey};
  overflow-wrap: anywhere;
`;

const MarkTag = styled.b`
  margin-right: 4px;
  font-weight: 700;
  color: ${({ theme }) => theme.color.bgColor};
`;

// 종일 · 12/30 ~ 1/2 · 19:00 · 14:00 ~ 16:00 · 11/2 10:00 ~ 11/3 18:00
export const formatEventTime = (event: CalendarEvent) => {
  const { startsAt, endsAt, allDay } = event;
  const startDate = toDateKey(startsAt);
  const lastDay = getLastDay(event);
  if (allDay) {
    return lastDay !== startDate
      ? `${formatShortDate(startDate)} ~ ${formatShortDate(lastDay)}`
      : '종일';
  }
  if (!endsAt) return formatTime(startsAt);
  if (lastDay === startDate) return `${formatTime(startsAt)} ~ ${formatTime(endsAt)}`;
  return `${formatShortDate(startDate)} ${formatTime(startsAt)} ~ ${formatShortDate(toDateKey(endsAt))} ${formatTime(endsAt)}`;
};

interface EventCardListProps {
  marks: DayMark[];
}

const EventCardList = ({ marks }: EventCardListProps) => (
  <List>
    {marks.map(({ event, mark }) => {
      const tag = DAY_MARK_LABEL[mark];
      const details = [formatEventTime(event), event.location].filter(Boolean);

      return (
        <Card key={`${event.id}-${mark}`} $color={event.color}>
          <CardHead>
            <Title>{event.name}</Title>
            <Category $color={event.color}>
              {EVENT_CATEGORY_LABEL[event.category] ?? event.category}
            </Category>
          </CardHead>
          <ScheduleLine>
            {tag && <MarkTag>{tag}</MarkTag>}
            {details.join(' · ')}
          </ScheduleLine>
        </Card>
      );
    })}
  </List>
);

export default EventCardList;
