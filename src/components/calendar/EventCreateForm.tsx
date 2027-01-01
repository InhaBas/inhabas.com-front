import { useMutation } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';

import EventForm from './EventForm';
import { isValidDateKey, toDateKey } from '../../functions/calendar/calendarDate';
import { toCalendarUrl } from '../../functions/calendar/calendarParams';
import { emptyEventForm } from '../../functions/calendar/eventForm';
import { eventMutations } from '../../queries/event';

const EventCreateForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mutation = useMutation(eventMutations.create());

  // 캘린더에서 고른 날짜를 시작 날짜로 채운다
  const date = searchParams.get('date');
  const initialValues = emptyEventForm(isValidDateKey(date) ? date : null);

  return (
    <EventForm
      initialValues={initialValues}
      submitLabel="등록"
      pending={mutation.isPending}
      onCancel={() => navigate(-1)}
      onSubmit={(body) =>
        mutation.mutate(body, {
          // 저장한 행사의 시작일을 고른 캘린더로 간다
          onSuccess: () => navigate(toCalendarUrl(toDateKey(body.startsAt)), { replace: true }),
        })
      }
    />
  );
};

export default EventCreateForm;
