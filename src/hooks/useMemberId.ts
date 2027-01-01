import { jwtDecode } from 'jwt-decode';
import { useRecoilValue } from 'recoil';

import { useIsLoggedIn } from '@/hooks/useIsLoggedIn';
import { tokenAccess } from '@/recoil/backState';
import type { tokenInterface } from '@/types/TypeCommon';

// 로그인한 사람의 회원 번호. 로그인하지 않았거나 가입 중이면 undefined다
export const useMemberId = () => {
  const access = useRecoilValue(tokenAccess);
  const isLoggedIn = useIsLoggedIn();
  return isLoggedIn ? jwtDecode<tokenInterface>(access).memberId : undefined;
};
