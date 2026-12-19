import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

import { EVENT_CATEGORY_LABEL } from '../../constants/eventCategory';
import { formatShortDate, formatTime, toDateKey } from '../../functions/calendar/calendarDate';
import { DAY_MARK_LABEL, DayMark, getLastDay } from '../../functions/calendar/dayMarks';
import { eventMutations, eventQueries } from '../../queries/event';
import { CalendarEvent } from '../../types/TypeEvent';
import Loading from '../common/Loading';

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

const CardActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
`;

const CardButton = styled.button<{ $danger?: boolean }>`
  padding: 3px 10px;
  border: 1px solid ${({ theme }) => theme.color.grey1};
  border-radius: 6px;
  background: ${({ theme }) => theme.color.wh};
  color: ${({ theme, $danger }) => ($danger ? theme.color.red : theme.color.grey)};
  font-size: ${({ theme }) => theme.fontSize.xs};
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.color.bgColorHo};
    outline-offset: 2px;
  }
`;

const Description = styled.p`
  margin: 10px 0 0;
  padding-top: 10px;
  border-top: 1px solid ${({ theme }) => theme.color.border};
  font-size: ${({ theme }) => theme.fontSize.xs};
  line-height: 1.6;
  color: ${({ theme }) => theme.color.bk};
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

const EmptyDescription = styled(Description)`
  color: ${({ theme }) => theme.color.grey3};
`;

// 안내는 월별 목록에 없어서 펼칠 때 상세로 받는다
const EventDescription = ({ id }: { id: number }) => {
  const { data } = useQuery(eventQueries.detail(id));
  if (!data) return <Loading />;
  if (!data.description?.trim()) return <EmptyDescription>등록된 안내가 없어요.</EmptyDescription>;
  return <Description>{data.description}</Description>;
};

interface EventCardProps extends DayMark {
  canManage: boolean;
}

const EventCard = ({ event, mark, canManage }: EventCardProps) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const deleteMutation = useMutation(eventMutations.delete());

  const tag = DAY_MARK_LABEL[mark];
  const details = [formatEventTime(event), event.location].filter(Boolean);
  const descriptionId = `event-${event.id}-${mark}-description`;

  const handleDelete = () => {
    if (!window.confirm(`'${event.name}' 행사를 정말로 삭제하시겠습니까?`)) return;
    deleteMutation.mutate(event.id);
  };

  return (
    <Card $color={event.color}>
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
      <CardActions>
        <CardButton
          type="button"
          aria-expanded={open}
          aria-controls={open ? descriptionId : undefined}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? '안내 접기' : '안내 보기'}
        </CardButton>
        {canManage && (
          <>
            <CardButton type="button" onClick={() => navigate(`/calendar/${event.id}/edit`)}>
              수정
            </CardButton>
            <CardButton
              type="button"
              $danger
              disabled={deleteMutation.isPending}
              onClick={handleDelete}
            >
              삭제
            </CardButton>
          </>
        )}
      </CardActions>
      {open && (
        <div id={descriptionId}>
          <EventDescription id={event.id} />
        </div>
      )}
    </Card>
  );
};

interface EventCardListProps {
  marks: DayMark[];
  // 총무 이상이면 카드마다 수정·삭제 버튼을 보인다
  canManage: boolean;
}

const EventCardList = ({ marks, canManage }: EventCardListProps) => (
  <List>
    {marks.map(({ event, mark }) => (
      <EventCard key={`${event.id}-${mark}`} event={event} mark={mark} canManage={canManage} />
    ))}
  </List>
);

export default EventCardList;
