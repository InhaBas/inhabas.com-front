import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import { askConfirm } from '@/lib/confirm';

// 화면에 떠 있는 폼마다 저장하지 않은 내용이 있는지 묻는 함수
const checks = new Set<() => boolean>();

// 확인을 받고 링크를 다시 누르는 동안에는 막지 않는다
let isLeaving = false;

const askDiscard = () =>
  askConfirm({
    title: '쓰던 내용을 두고 나갈까요?',
    description: '저장하지 않은 내용은 사라져요.',
    confirmLabel: '나가기',
    cancelLabel: '계속 쓰기',
    destructive: true,
  });

// 대화상자에 담긴 폼을 닫기 전에 부른다. 잃을 내용이 없거나 나가겠다고 하면 true다
export const confirmDiscard = async () =>
  ![...checks].some((check) => check()) || (await askDiscard());

// 새 탭으로 열거나 내려받는 링크는 지금 화면이 그대로 남는다
const findLeavingLink = (event: MouseEvent) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return null;
  }
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  if (!link?.href || link.hasAttribute('download')) return null;
  if (link.target !== '' && link.target !== '_self') return null;
  // 다른 사이트로 가는 링크는 beforeunload가 묻는다
  return link.origin === window.location.origin ? link : null;
};

/*
  저장하지 않은 내용이 있으면 링크를 누르거나 새로고침하거나 탭을 닫을 때 먼저 묻는다.
  저장한 뒤 navigate()로 옮기는 것은 막지 않는다.
  브라우저의 뒤로 가기는 막지 못한다. BrowserRouter에서는 useBlocker를 쓸 수 없다
*/
export const useUnsavedChanges = (hasChanges: () => boolean) => {
  const navigate = useNavigate();
  const latest = useRef({ hasChanges, navigate });
  useEffect(() => {
    latest.current = { hasChanges, navigate };
  });

  useEffect(() => {
    const check = () => latest.current.hasChanges();

    const handleClick = async (event: MouseEvent) => {
      const link = isLeaving ? null : findLeavingLink(event);
      if (!link || !check()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!(await askDiscard())) return;

      // 메뉴가 닫혀 링크가 사라졌으면 주소로 옮긴다
      if (!link.isConnected) {
        latest.current.navigate(link.pathname + link.search + link.hash);
        return;
      }
      isLeaving = true;
      link.click();
      isLeaving = false;
    };
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (check()) event.preventDefault();
    };

    checks.add(check);
    // 링크에 달린 onClick보다 먼저 받는다
    document.addEventListener('click', handleClick, true);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      checks.delete(check);
      document.removeEventListener('click', handleClick, true);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);
};
