import { useEffect } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import EventCreateForm from '../../components/calendar/EventCreateForm';
import EventEditForm from '../../components/calendar/EventEditForm';
import Loading from '../../components/common/Loading';
import { GetRoleAuthorization } from '../../functions/authFunctions';
import { useMyRole } from '../../queries/myInfo';
import { H2 } from '../../styles/assets/H';
import { media } from '../../styles/theme';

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
        <EventCreateForm />
      ) : (
        <EventEditForm id={eventId} />
      )}
    </Content>
  );
};

export default EventEditor;
