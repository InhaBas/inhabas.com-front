import { useQuery } from '@tanstack/react-query';
import { useRecoilValue } from 'recoil';

import { hasRefreshToken } from '@/api/auth';
import { isLoadFailure } from '@/queries/apiErrorEffects';
import { signUpQueries } from '@/queries/signUp';
import { tokenAccess } from '@/recoil/backState';
import { failRefreshing } from '@/recoil/frontState';

/*
  새로고침한 뒤 로그인을 되살리는 중인지. 그동안 '로그인'이 잠깐 보였다 사라지지 않게 자리를 비워 둘 때 쓴다.
  로그인한 적이 없으면 되살릴 것이 없어 처음부터 false다. 서버 오류로 확인하지 못해도 false가 되어 계속 비어 있지 않는다
*/
export const useIsRestoringLogin = () => {
  const access = useRecoilValue(tokenAccess);
  const isNotLogin = useRecoilValue(failRefreshing);
  // 조회는 HeaderNav가 하고 여기서는 결과만 본다
  const { data, error } = useQuery({ ...signUpQueries.check(), enabled: false });

  if (access === 'signing' || isNotLogin) return false;
  if (access === 'default' && !hasRefreshToken()) return false;
  return data?.check !== true && !isLoadFailure(error);
};
