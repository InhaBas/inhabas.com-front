import { Toast } from '@base-ui/react/toast';
import { Check, CircleAlert, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { toastManager } from '@/lib/notify';
import { cn } from '@/lib/utils';

const TONES = {
  success: { Icon: Check, box: 'bg-success-weak', icon: 'text-success' },
  warning: { Icon: CircleAlert, box: 'bg-warning-weak', icon: 'text-warning' },
  error: { Icon: CircleAlert, box: 'bg-destructive-weak', icon: 'text-destructive' },
};

const ToastList = () => {
  const { toasts } = Toast.useToastManager();

  return toasts.map((toast) => {
    const { Icon, box, icon } = TONES[toast.type as keyof typeof TONES];

    return (
      <Toast.Root
        key={toast.id}
        toast={toast}
        swipeDirection="up"
        className={cn(
          'pointer-events-auto rounded-lg shadow-float transition duration-200 motion-reduce:transition-none',
          'data-ending-style:opacity-0 data-limited:hidden data-starting-style:-translate-y-2 data-starting-style:opacity-0',
          box,
        )}
      >
        <Toast.Content className="flex items-center gap-3 py-2 pr-2 pl-4">
          <Icon aria-hidden strokeWidth={2.2} className={cn('size-5.5 shrink-0', icon)} />
          <div className="min-w-0 flex-1 py-1.5">
            <Toast.Title className="text-label" />
            <Toast.Description className="text-caption text-foreground-sub" />
          </div>
          <Toast.Close
            aria-label="알림 닫기"
            render={<Button variant="ghost" size="icon" className="hover:bg-transparent" />}
          >
            <X aria-hidden strokeWidth={2.2} />
          </Toast.Close>
        </Toast.Content>
      </Toast.Root>
    );
  });
};

// 한 줄 알림이 나오는 자리. App에 한 번만 둔다
const Toaster = () => (
  <Toast.Provider toastManager={toastManager}>
    <Toast.Portal>
      {/* 열려 있는 대화상자보다 위에 보이고, 바텀시트의 버튼을 가리지 않게 화면 위쪽에 둔다 */}
      <Toast.Viewport
        aria-label="알림"
        className="tw-base pointer-events-none fixed inset-x-4 top-4 z-60 mx-auto flex max-w-md flex-col gap-2"
      >
        <ToastList />
      </Toast.Viewport>
    </Toast.Portal>
  </Toast.Provider>
);

export { Toaster };
