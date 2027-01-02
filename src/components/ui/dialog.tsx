import type { ReactNode } from 'react';

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  // 긴 입력 폼처럼 넓은 자리가 필요할 때. 767px 이하에서는 바텀시트 대신 화면을 다 채운다
  wide?: boolean;
  children: ReactNode;
}

/*
  제목과 닫기 버튼이 있는 대화상자 틀. Esc·바깥 누르기로 닫히고 포커스가 밖으로 나가지 않는다.
  767px 이하에서는 화면 아래에 붙는 바텀시트가 된다(wide는 전체 화면). 내용이 길면 제목은 두고 내용만 스크롤된다
*/
const Dialog = ({ open, onClose, title, wide = false, children }: DialogProps) => (
  <DialogPrimitive.Root open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/50 transition-opacity duration-200 data-starting-style:opacity-0 motion-reduce:transition-none" />
      <DialogPrimitive.Viewport
        className={cn(
          'fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6',
          !wide && 'p-2.5',
        )}
      >
        <DialogPrimitive.Popup
          className={cn(
            'tw-base flex max-h-full w-full flex-col overflow-hidden rounded-2xl bg-card shadow-float outline-none',
            'transition duration-200 data-starting-style:translate-y-4 data-starting-style:opacity-0 motion-reduce:transition-none',
            wide ? 'max-md:h-full max-md:rounded-none md:max-w-150' : 'md:max-w-lg',
          )}
        >
          <div
            className={cn(
              'flex items-center justify-between gap-3 pt-4 pr-4 pb-2 pl-6',
              wide && 'max-md:flex-col-reverse max-md:items-start max-md:gap-1 max-md:pt-1',
            )}
          >
            <DialogPrimitive.Title className={cn('text-heading', wide && 'max-md:text-title')}>
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label="닫기"
              render={
                <Button variant="ghost" size="icon" className={cn(wide && 'max-md:-ml-3.5')} />
              }
            >
              <X aria-hidden strokeWidth={2.2} />
            </DialogPrimitive.Close>
          </div>
          <div className="min-h-0 grow overflow-y-auto px-6 pt-2 pb-6">{children}</div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
);

export { Dialog };
