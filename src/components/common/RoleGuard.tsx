import { type ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';

import LoadStatus from '@/components/common/LoadStatus';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { notify } from '@/lib/notify';
import { useMyInfoQuery, useMyRole } from '@/queries/myInfo';
import { tokenAccess } from '@/recoil/backState';

interface RoleGuardProps {
  role: 'OverSecretary' | 'OverVice';
  children: ReactNode;
}

/*
  권한이 있는 사람에게만 안쪽 화면을 그린다. 없으면 알리고 홈으로 보낸다.
  주소로 바로 들어온 사람은 돌아갈 곳이 없어 이전 화면 대신 홈으로 보낸다
*/
const RoleGuard = ({ role, children }: RoleGuardProps) => {
  const navigate = useNavigate();
  const myInfoQuery = useMyInfoQuery();
  const myRole = useMyRole();
  // 가입 중인 사람은 내 정보를 조회하지 않아 역할을 기다려도 오지 않는다
  const isSigningUp = useRecoilValue(tokenAccess) === 'signing';
  const { isAuthorizedOverSecretary, isAuthorizedOverVice } = GetRoleAuthorization();
  const isAllowed = { OverSecretary: isAuthorizedOverSecretary, OverVice: isAuthorizedOverVice }[
    role
  ];
  // 내 정보를 받기 전이거나 로그아웃하는 중이면 아직 판단하지 않는다
  const isWaiting = !isSigningUp && (myRole === '' || myRole === 'logout');
  const isDenied = !isWaiting && !isAllowed;

  useEffect(() => {
    if (!isDenied) return;
    notify.warning('이 화면을 볼 권한이 없어요');
    navigate('/', { replace: true });
  }, [isDenied, navigate]);

  if (isAllowed) return children;
  return isWaiting ? <LoadStatus query={myInfoQuery} label="내 정보를" /> : null;
};

export default RoleGuard;
