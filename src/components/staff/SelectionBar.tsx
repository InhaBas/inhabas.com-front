import { type ReactNode, useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SelectionBarProps {
  count: number;
  onClear: () => void;
  // 좁은 목록 칸에 놓을 때. 768px부터 '선택 풀기'를 뺀다
  compact?: boolean;
  children: ReactNode;
}

/*
  한 명이라도 고르면 화면 아래에 붙는 처리 버튼 줄. 767px 이하에서는 하단 탭 위를 덮는다.
  인원수를 화면 낭독기가 읽도록 role="status"는 고르기 전에도 남겨 둔다
*/
const SelectionBar = ({ count, onClear, compact = false, children }: SelectionBarProps) => {
  const statusRef = useRef<HTMLParagraphElement>(null);
  const isShown = count > 0;

  // 누른 버튼이 줄과 함께 사라지면 키보드 위치를 이 자리에 남긴다
  useEffect(() => {
    if (!isShown && document.activeElement === document.body) {
      statusRef.current?.focus({ preventScroll: true });
    }
  }, [isShown]);

  return (
    <div
      className={cn(
        isShown &&
          'sticky bottom-0 z-10 border-t bg-card px-5 pt-2 pb-5 md:flex md:items-center md:gap-2 md:rounded-b-xl md:py-3',
      )}
    >
      <div className="flex min-h-11 items-center justify-between md:flex-1">
        <p ref={statusRef} role="status" tabIndex={-1} className="text-label outline-none">
          {isShown && `${count}명 골랐어요`}
        </p>
        {isShown && (
          <Button variant="ghost" onClick={onClear} className={cn(compact && 'md:hidden')}>
            선택 풀기
          </Button>
        )}
      </div>
      {isShown && children}
    </div>
  );
};

export default SelectionBar;
