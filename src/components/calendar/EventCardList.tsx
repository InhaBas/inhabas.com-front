import styled from 'styled-components';

import EventCard from './EventCard';
import { DayMark } from '../../functions/calendar/dayMarks';

const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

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
