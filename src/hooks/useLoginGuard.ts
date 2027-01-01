import type { MouseEvent } from 'react';

import { useNavigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';

import { isPublicPath } from '@/constants/navMenu';
import { askConfirm } from '@/lib/confirm';
import { failRefreshing } from '@/recoil/frontState';

// 로그인해야 볼 수 있는 곳으로 가는 링크의 onClick에 쓴다. 비로그인이면 옮기지 않고 그 자리에서 묻는다
export const useLoginGuard = () => {
  const navigate = useNavigate();
  const isNotLogin = useRecoilValue(failRefreshing);

  return async (event: MouseEvent, path: string) => {
    if (!isNotLogin || isPublicPath(path)) return;
    event.preventDefault();
    const confirmed = await askConfirm({
      title: '로그인이 필요해요',
      description: '로그인하면 볼 수 있어요.',
      confirmLabel: '로그인하기',
    });
    if (confirmed) navigate('/login');
  };
};
