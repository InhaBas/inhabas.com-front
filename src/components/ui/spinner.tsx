import { LoaderCircle } from 'lucide-react';

interface SpinnerProps {
  // 화면 낭독기가 읽을 말. '글을 불러오는 중'처럼 적는다
  label: string;
}

// 내용이 오기 전에 그 자리에 보이는 도는 아이콘
const Spinner = ({ label }: SpinnerProps) => (
  <div role="status" aria-label={label} className="grid min-h-60 place-items-center">
    <LoaderCircle
      aria-hidden
      strokeWidth={2.2}
      className="size-7 animate-spin text-muted-foreground motion-reduce:animate-none"
    />
  </div>
);

export { Spinner };
