import { useRecoilValue } from 'recoil';

import { tokenAccess } from '@/recoil/backState';

// 가입 중('signing')인 사람은 아직 로그인하지 않은 것으로 친다
export const useIsLoggedIn = () => {
  const access = useRecoilValue(tokenAccess);
  return access !== 'default' && access !== 'signing';
};
