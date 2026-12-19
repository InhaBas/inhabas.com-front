import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

import EventForm from './EventForm';
import { toDateKey } from '../../functions/calendar/calendarDate';
import { toCalendarUrl } from '../../functions/calendar/calendarParams';
import { toEventForm } from '../../functions/calendar/eventForm';
import { eventMutations, eventQueries, findCachedEvent } from '../../queries/event';
import Loading from '../common/Loading';

const EventEditForm = ({ id }: { id: number }) => {
  const navigate = useNavigate();
  const { data, isFetchedAfterMount, isError } = useQuery(eventQueries.detail(id));
  const mutation = useMutation(eventMutations.update());

  // 수정은 전체 교체라서, 캐시에 남은 예전 상세로 폼을 채우지 않는다. 새로 받은 뒤에 그리고,
  // 다시 받기에 실패하면 alert·이동은 handleApiError에 맡기고 스피너를 둔다
  if (!data || !isFetchedAfterMount || isError) return <Loading />;

  // 상세 응답에 name·category가 없으면 받아 둔 월별 목록에서 채운다. 목록도 없으면 빈칸으로 두어
  // 필수 검증이 다시 입력하게 한다. 백엔드가 상세에 넣어 주면 상세 값을 그대로 쓴다
  const cached = findCachedEvent(id);
  const initialValues = toEventForm({
    ...data,
    name: data.name ?? cached?.name,
    category: data.category ?? cached?.category,
  });

  return (
    <EventForm
      initialValues={initialValues}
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
