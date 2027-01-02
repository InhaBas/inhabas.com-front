import { NavigateFunction } from 'react-router-dom';

import { queryClient } from './queryClient';
import { refreshAccessToken } from '../api/auth';
import { ApiError } from '../api/client';
import { setAccessToken, setFailRefreshing } from '../api/token';
import { notify } from '@/lib/notify';

// queryClient.ts와 서로 import한다. 어느 쪽이 먼저 로드돼도 쓸 수 있도록
// 이 파일의 export는 호이스팅되는 function 선언으로 둔다.

const TOKEN_EXPIRED_CODES = ['A005', 'A006', 'A007'];

export function isTokenExpiredError(error: unknown) {
  return (
    error instanceof ApiError && error.auth && TOKEN_EXPIRED_CODES.includes(error.body?.code ?? '')
  );
}

// 모집 기간이 아니라서 막힌 가입 요청인지. S001은 예산 신청의 오류 코드와 겹쳐 경로까지 본다
export function isSignUpClosedError(error: unknown) {
  return (
    error instanceof ApiError && error.path.startsWith('/signUp') && error.body?.code === 'S001'
  );
}

// 화면에 "불러오지 못했어요"를 보여 줄 실패인지. 토큰 만료는 refresh 흐름이 곧 다시 조회하므로 실패로 치지 않는다
export function isLoadFailure(error: unknown) {
  return Boolean(error) && !isTokenExpiredError(error);
}

// ---- 라우터 밖에서 navigate ----

let navigate: NavigateFunction | null = null;

// NavigationBridge가 등록한다. 등록 전이면 이동을 건너뛴다
export function registerNavigate(fn: NavigateFunction | null) {
  navigate = fn;
}

// ---- refresh 흐름 ----

let refreshing: Promise<void> | null = null;

// 동시에 들어온 A005/A006이 진행 중인 refresh 하나를 함께 기다린다(single-flight)
export function refreshAccessTokenOnce(): Promise<void> {
  if (!refreshing) {
    refreshing = runRefresh().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

async function runRefresh() {
  try {
    const { accessToken } = await refreshAccessToken();
    setAccessToken(accessToken);
  } catch (error) {
    // non-2xx, 본문 파싱 실패, 네트워크 오류 모두 비로그인으로 되돌린다.
    // 로그인 유도는 App.tsx의 failRefreshing effect가 맡는다
    console.error('Error refreshing access token:', error);
    setFailRefreshing(true);
    setAccessToken('default');
    return;
  }

  // 토큰 만료로 실패한 활성 쿼리만 다시 가져온다. 이미 성공한 쿼리와 실패한 뮤테이션은 다시 보내지 않는다
  queryClient.invalidateQueries({
    type: 'active',
    predicate: (query) => query.state.status === 'error' && isTokenExpiredError(query.state.error),
  });
}

/*
  글을 오래 쓰면 저장할 때 토큰이 만료돼 있다. 토큰을 갱신하고 한 번만 다시 보낸다.
  로그인이 필요한 뮤테이션은 모두 mutationFn을 이것으로 감싼다
*/
export async function retryOnExpiredToken<T>(send: () => Promise<T>): Promise<T> {
  try {
    return await send();
  } catch (error) {
    if (!isTokenExpiredError(error)) throw error;
    await refreshAccessTokenOnce();
    return send();
  }
}

// ---- 공통 에러 처리 ----

// QueryCache의 onError에 연결한다. 볼 수 없는 화면이면 다른 화면으로 옮긴다
export function handleQueryError(error: unknown) {
  if (!(error instanceof ApiError)) {
    console.error(error);
    return;
  }

  const { body, auth, path } = error;
  if (body === null) return;

  if (isTokenExpiredError(error)) {
    refreshAccessTokenOnce();
    return;
  }

  // 가입 화면이 모집 기간이 아니라고 안내한다(SignupClosed)
  if (isSignUpClosedError(error)) return;

  // 코드와 메시지를 보고 문의할 수 있게 오래 띄운다
  notify.error('웹 팀에 문의해 주세요', {
    description: `${body.code} : ${body.message}`,
    timeout: 10000,
  });

  if (auth && body.status === 401) {
    navigate?.(-1);
  }

  if (auth && body.status === 403) {
    if (path === '/signUp') {
      navigate?.('/');
    } else {
      navigate?.(-1);
    }
  }

  if (body.status === 404) {
    // 뒤로 가기를 눌렀을 때 없는 화면으로 되돌아가지 않게 기록을 바꿔치기한다
    navigate?.('/notfound', { replace: true });
  }
}

// MutationCache의 onError에 연결한다. 쓰던 글이 사라지지 않게 화면을 옮기지 않고 알리기만 한다
export function handleMutationError(error: unknown) {
  if (!(error instanceof ApiError)) {
    console.error(error);
    notify.error('요청을 보내지 못했어요', {
      description: '인터넷 연결을 확인하고 다시 시도해 주세요.',
    });
    return;
  }

  // retryOnExpiredToken이 토큰을 갱신하지 못했다. App.tsx의 알림과 문구가 같아 겹쳐 뜨지 않는다
  if (isTokenExpiredError(error)) {
    notify.warning('로그인을 해주세요');
    return;
  }

  if (isSignUpClosedError(error)) {
    notify.error('지원 기간이 아니라서 보내지 못했어요', {
      description: '쓴 글이 필요하면 복사해 두세요.',
      timeout: 10000,
    });
    return;
  }

  notify.error('요청을 처리하지 못했어요', { description: describeFailure(error), timeout: 10000 });
}

function describeFailure({ httpStatus, body }: ApiError) {
  const code = body?.code ? ` (${body.code})` : '';
  if (httpStatus === 404) return `이미 지워졌거나 찾을 수 없어요.${code}`;
  if (httpStatus < 500 && body?.message) return `${body.message}${code}`;
  return `잠시 뒤에 다시 시도해 주세요. 계속 안 되면 웹 팀에 알려 주세요.${code}`;
}
