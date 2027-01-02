import { LoaderCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface LazyFallbackProps {
  // '글 편집기를'처럼 조사까지 넣은 이름
  label: string;
  failed?: boolean;
}

// 부품이나 첫 조회를 기다리는 자리. 받는 동안에는 도는 아이콘을 보여 준다.
// failed는 useLazyModule만 넘긴다. 조회 실패는 handleApiError가 알리므로 아이콘을 그대로 둔다
const LazyFallback = ({ label, failed = false }: LazyFallbackProps) => (
  <div className="tw-base grid min-h-40 place-items-center text-center">
    {failed ? (
      <div className="flex flex-col items-center gap-3">
        <p className="text-body text-foreground-sub">{label} 불러오지 못했어요</p>
        <Button variant="secondary" onClick={() => window.location.reload()}>
          새로고침
        </Button>
      </div>
    ) : (
      <div role="status" aria-label={`${label} 불러오는 중`}>
        <LoaderCircle
          aria-hidden
          strokeWidth={2.2}
          className="size-7 animate-spin text-muted-foreground motion-reduce:animate-none"
        />
      </div>
    )}
  </div>
);

export default LazyFallback;
