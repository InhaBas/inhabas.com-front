import { useEffect, useState } from 'react';

/*
  무거운 코드를 필요한 화면에서만 내려받는다. load는 컴포넌트 밖에 둔 `() => import('...')`를 넘긴다.
  배포로 파일 이름이 바뀌면 열어 둔 화면에서 내려받기가 실패할 수 있어 failed를 함께 돌려준다
*/
export const useLazyModule = <T>(load: () => Promise<T>) => {
  const [loaded, setLoaded] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let ignore = false;
    load().then(
      (module) => !ignore && setLoaded(() => module),
      (error) => {
        console.error(error);
        if (!ignore) setFailed(true);
      },
    );
    return () => {
      ignore = true;
    };
  }, [load]);

  return { loaded, failed };
};
