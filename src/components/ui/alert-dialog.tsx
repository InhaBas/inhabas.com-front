import type { ReactNode } from 'react';

import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';

import { Button } from '@/components/ui/button';

interface AlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  cancelLabel?: string;
  // 확인 버튼. 누르면 대화상자를 닫는 일까지 맡는다
  children: ReactNode;
}

/*
  shadcn(base-nova)의 alert-dialog를 고쳤다. window.confirm 자리에 쓴다.
  바깥을 눌러도 닫히지 않고, Esc나 "닫기"로 닫는다
*/
const AlertDialog = ({
  open,
  onOpenChange,
  title,
  description,
  cancelLabel = '닫기',
  children,
}: AlertDialogProps) => (
  <AlertDialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/50" />
      <AlertDialogPrimitive.Popup className="tw-base fixed top-1/2 left-1/2 z-50 w-[calc(100%-3rem)] max-w-90 -translate-1/2 rounded-2xl bg-popover p-6 shadow-float outline-none">
        <AlertDialogPrimitive.Title className="text-heading">{title}</AlertDialogPrimitive.Title>
        {description && (
          <AlertDialogPrimitive.Description className="mt-2 text-body whitespace-pre-line text-foreground-sub">
            {description}
          </AlertDialogPrimitive.Description>
        )}
        <div className="mt-6 grid grid-cols-2 gap-2">
          <AlertDialogPrimitive.Close render={<Button variant="muted" />}>
            {cancelLabel}
          </AlertDialogPrimitive.Close>
          {children}
        </div>
      </AlertDialogPrimitive.Popup>
    </AlertDialogPrimitive.Portal>
  </AlertDialogPrimitive.Root>
);

export { AlertDialog };
