import { isTokenExpiredError } from './apiErrorEffects';

interface QueryLike {
  data: unknown;
  error: unknown;
}

// 조회 화면이 그릴 모습. 토큰이 만료된 실패는 곧 다시 조회되므로 불러오는 중으로 본다
export const getLoadState = ({ data, error }: QueryLike) => {
  if (data !== undefined) return 'ready';
  return error && !isTokenExpiredError(error) ? 'error' : 'loading';
};
