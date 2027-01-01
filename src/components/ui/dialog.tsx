import type { ReactNode } from 'react';

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  // 표나 긴 입력 폼처럼 넓은 자리가 필요할 때
  wide?: boolean;
  children: ReactNode;
}

/*
  제목과 닫기 버튼이 있는 대화상자 틀. Esc·바깥 누르기로 닫히고 포커스가 밖으로 나가지 않는다.
  767px 이하에서는 화면 아래에 붙는 바텀시트가 된다. 내용이 길면 제목은 두고 내용만 스크롤된다
*/
const Dialog = ({ open, onClose, title, wide = false, children }: DialogProps) => (
  <DialogPrimitive.Root open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/50 transition-opacity duration-200 data-starting-style:opacity-0 motion-reduce:transition-none" />
      <DialogPrimitive.Viewport className="fixed inset-0 z-50 flex items-end justify-center p-2.5 md:items-center md:p-6">
        <DialogPrimitive.Popup
          className={cn(
            'tw-base flex max-h-full w-full flex-col rounded-2xl bg-card shadow-float outline-none',
            'transition duration-200 data-starting-style:translate-y-4 data-starting-style:opacity-0 motion-reduce:transition-none',
            wide ? 'md:max-w-2xl' : 'md:max-w-lg',
          )}
        >
          <div className="flex items-center justify-between gap-3 pt-4 pr-4 pb-2 pl-6">
            <DialogPrimitive.Title className="text-heading">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label="닫기"
              render={<Button variant="ghost" size="icon" />}
            >
              <X aria-hidden strokeWidth={2.2} />
            </DialogPrimitive.Close>
          </div>
          <div className="min-h-0 overflow-y-auto px-6 pt-2 pb-6">{children}</div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
);

export { Dialog };
