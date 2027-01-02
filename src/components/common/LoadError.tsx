import { CircleAlert } from 'lucide-react';

import StateMessage from '@/components/common/StateMessage';
import { Button } from '@/components/ui/button';

interface LoadErrorProps {
  // '글 목록을'처럼 조사까지 넣은 이름
  label: string;
  // 다시 조회를 시작하면 error가 비어 이 안내가 사라진다
  onRetry: () => void;
}

// 조회에 실패한 자리. 그 자리에서 다시 불러온다
const LoadError = ({ label, onRetry }: LoadErrorProps) => (
  <StateMessage
    icon={CircleAlert}
    tone="bg-destructive-weak text-destructive"
    title={`${label} 불러오지 못했어요`}
    description="인터넷 연결을 확인하고 다시 시도해 주세요."
  >
    <Button variant="secondary" onClick={onRetry}>
      다시 불러오기
    </Button>
  </StateMessage>
);

export default LoadError;
