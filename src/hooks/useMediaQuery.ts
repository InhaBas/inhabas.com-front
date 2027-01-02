import { useCallback, useSyncExternalStore } from 'react';

// 화면 폭에 따라 CSS로 바꿀 수 없는 것을 바꿀 때 쓴다
export const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
};
