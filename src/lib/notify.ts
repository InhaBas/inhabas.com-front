import { Toast } from '@base-ui/react/toast';

type NotifyType = 'success' | 'warning' | 'error';

interface NotifyOptions {
  description?: string;
  // 알림이 떠 있는 시간(ms). 오류 코드처럼 옮겨 적어야 하는 내용이면 늘린다
  timeout?: number;
}

// Toaster가 구독한다. 컴포넌트 밖(queries 등)에서도 알림을 띄울 수 있게 모듈에 둔다
export const toastManager = Toast.createToastManager();

const show = (type: NotifyType, title: string, { description, timeout }: NotifyOptions = {}) => {
  toastManager.add({
    // 같은 알림을 연달아 부르면 쌓지 않고 떠 있는 것을 다시 쓴다
    id: [type, title, description].join('|'),
    type,
    title,
    description,
    timeout,
    priority: type === 'success' ? 'low' : 'high',
  });
};

// 화면을 막지 않는 한 줄 알림. alert 대신 쓴다
export const notify = {
  success: (title: string, options?: NotifyOptions) => show('success', title, options),
  warning: (title: string, options?: NotifyOptions) => show('warning', title, options),
  error: (title: string, options?: NotifyOptions) => show('error', title, options),
};
