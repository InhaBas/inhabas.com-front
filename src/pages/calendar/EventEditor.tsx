import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';

import EventForm from '../../components/calendar/EventForm';
import Loading from '../../components/common/Loading';
import { GetRoleAuthorization } from '../../functions/authFunctions';
import { isValidDateKey, toDateKey, toMonthKey } from '../../functions/calendar/calendarDate';
import { toCalendarParams } from '../../functions/calendar/calendarParams';
import { emptyEventForm, toEventForm } from '../../functions/calendar/eventForm';
import { eventMutations, eventQueries, findCachedEvent } from '../../queries/event';
import { useMyRole } from '../../queries/myInfo';
import { H2 } from '../../styles/assets/H';
import { media } from '../../styles/theme';
import { EventRequest } from '../../types/TypeEvent';

const Content = styled.div`
  box-sizing: border-box;
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  /* 고정 헤더(75px, 모바일 64px) 아래에서 시작한다 */
  padding: 123px 24px 80px;

  ${media.mobile} {
    padding: 88px 16px 56px;
  }
`;

const Title = styled(H2)`
  margin-bottom: 24px;
`;

// 저장한 행사의 시작일을 고른 캘린더 주소
const calendarUrlOf = ({ startsAt }: EventRequest) => {
  const date = toDateKey(startsAt);
  return `/calendar?${toCalendarParams({ month: toMonthKey(date), date })}`;
};

const CreateEvent = () => {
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
          onSuccess: () => navigate(calendarUrlOf(body), { replace: true }),
        })
      }
    />
  );
};

const EditEvent = ({ id }: { id: number }) => {
  const navigate = useNavigate();
  const { data, isFetchedAfterMount } = useQuery(eventQueries.detail(id));
  const mutation = useMutation(eventMutations.update());

  // 수정은 전체 교체라서, 캐시에 남은 예전 상세로 폼을 채우지 않도록 새로 받은 뒤에 그린다
  if (!data || !isFetchedAfterMount) return <Loading />;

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
          { onSuccess: () => navigate(calendarUrlOf(body), { replace: true }) },
        )
      }
    />
  );
};

// /calendar/new, /calendar/:id/edit. 총무 이상만 쓸 수 있다.
// 비로그인은 App.tsx가 막고(화이트리스트 밖), 권한이 없으면 캘린더로 돌려보낸다
const EventEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const role = useMyRole();
  const { isAuthorizedOverSecretary } = GetRoleAuthorization();

  // role이 ''이면 아직 내 정보를 받는 중이다
  const isDenied = role !== '' && role !== 'logout' && !isAuthorizedOverSecretary;

  useEffect(() => {
    if (!isDenied) return;
    alert('행사를 관리할 권한이 없습니다');
    navigate('/calendar', { replace: true });
  }, [isDenied, navigate]);

  const eventId = id === undefined ? null : Number(id);
  if (eventId !== null && !(Number.isInteger(eventId) && eventId > 0)) {
    return <Navigate to="/notfound" replace />;
  }

  return (
    <Content>
      <Title fontSize="xl" fontWeight={700}>
        {eventId === null ? '행사 등록' : '행사 수정'}
      </Title>
      {!isAuthorizedOverSecretary ? (
        <Loading />
      ) : eventId === null ? (
        <CreateEvent />
      ) : (
        <EditEvent id={eventId} />
      )}
    </Content>
  );
};

export default EventEditor;
