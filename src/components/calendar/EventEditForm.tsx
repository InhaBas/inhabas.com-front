import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

import EventForm from './EventForm';
import { toDateKey } from '../../functions/calendar/calendarDate';
import { toCalendarUrl } from '../../functions/calendar/calendarParams';
import { toEventForm } from '../../functions/calendar/eventForm';
import { eventMutations, eventQueries } from '../../queries/event';
import Loading from '../common/Loading';

const EventEditForm = ({ id }: { id: number }) => {
  const navigate = useNavigate();
  const { data, isFetchedAfterMount, isError } = useQuery(eventQueries.detail(id));
  const mutation = useMutation(eventMutations.update());

  // 수정은 전체 교체라서, 캐시에 남은 예전 상세로 폼을 채우지 않는다. 새로 받은 뒤에 그리고,
  // 다시 받기에 실패하면 alert·이동은 handleApiError에 맡기고 스피너를 둔다
  if (!data || !isFetchedAfterMount || isError) return <Loading />;

  return (
    <EventForm
      initialValues={toEventForm(data)}
      submitLabel="수정"
      pending={mutation.isPending}
      onCancel={() => navigate(-1)}
      onSubmit={(body) =>
        mutation.mutate(
          { id, body },
          // 저장한 행사의 시작일을 고른 캘린더로 간다
          { onSuccess: () => navigate(toCalendarUrl(toDateKey(body.startsAt)), { replace: true }) },
        )
      }
    />
  );
};

export default EventEditForm;
