import { LoaderCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface LazyFallbackProps {
  // '글 편집기를'처럼 조사까지 넣은 이름
  label: string;
  failed: boolean;
}

// useLazyModule로 받는 부품이나 화면에 꼭 필요한 조회 결과의 자리. 받는 동안에는 도는 아이콘을, 실패하면 새로고침 버튼을 보여 준다
const LazyFallback = ({ label, failed }: LazyFallbackProps) => (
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
