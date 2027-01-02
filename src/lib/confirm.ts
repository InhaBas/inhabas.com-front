export interface ConfirmOptions {
  title: string;
  description?: string;
  // '삭제하기'처럼 누르면 일어나는 일을 적는다
  confirmLabel: string;
  // 그만두는 버튼. 적지 않으면 '닫기'다
  cancelLabel?: string;
  // 되돌릴 수 없는 일이면 빨간 버튼으로 보여 준다
  destructive?: boolean;
}

interface ConfirmRequest extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

let request: ConfirmRequest | null = null;
const listeners = new Set<() => void>();

const setRequest = (next: ConfirmRequest | null) => {
  request = next;
  listeners.forEach((listener) => listener());
};

// 사용자가 고를 때까지 기다렸다가 결과를 돌려준다. window.confirm 대신 쓴다
export const askConfirm = (options: ConfirmOptions) =>
  new Promise<boolean>((resolve) => {
    request?.resolve(false);
    setRequest({ ...options, resolve });
  });

// 아래 셋은 ConfirmDialog만 쓴다
export const answerConfirm = (confirmed: boolean) => {
  request?.resolve(confirmed);
  setRequest(null);
};

export const getConfirmRequest = () => request;

export const subscribeConfirm = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
