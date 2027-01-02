import { useEffect, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';

import { AlertDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { answerConfirm, getConfirmRequest, subscribeConfirm } from '@/lib/confirm';

// askConfirm()이 띄우는 확인 대화상자. App에 한 번만 둔다
const ConfirmDialog = () => {
  const request = useSyncExternalStore(subscribeConfirm, getConfirmRequest);
  const { pathname } = useLocation();

  // 뒤로 가기로 화면이 바뀌면 물어본 화면이 사라졌으므로 취소한다
  useEffect(() => () => answerConfirm(false), [pathname]);

  return (
    <AlertDialog
      open={request !== null}
      onOpenChange={() => answerConfirm(false)}
      title={request?.title ?? ''}
      description={request?.description}
      cancelLabel={request?.cancelLabel}
    >
      <Button
        variant={request?.destructive ? 'destructive' : 'primary'}
        onClick={() => answerConfirm(true)}
      >
        {request?.confirmLabel}
      </Button>
    </AlertDialog>
  );
};

export { ConfirmDialog };
