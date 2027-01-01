import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { isTokenExpiredError } from '@/queries/apiErrorEffects';

import type { UseQueryResult } from '@tanstack/react-query';

interface LoadStatusProps extends Pick<UseQueryResult, 'error' | 'refetch'> {
  // '회계내역을'처럼 조사까지 넣은 이름
  label: string;
}

/*
  아직 데이터가 없는 자리. 불러오는 중이면 도는 아이콘을, 실패했으면 다시 불러오기를 보여 준다.
  토큰이 만료된 실패는 새 토큰으로 곧 다시 요청되므로 불러오는 중으로 본다
*/
const LoadStatus = ({ error, refetch, label }: LoadStatusProps) =>
  error && !isTokenExpiredError(error) ? (
    <div role="alert" className="flex flex-col items-center gap-4 px-6 py-16 text-center">
      <p className="text-body text-foreground-sub">{label} 불러오지 못했어요</p>
      <Button variant="secondary" onClick={() => refetch()}>
        다시 불러오기
      </Button>
    </div>
  ) : (
    <Spinner label={`${label} 불러오는 중`} />
  );

export default LoadStatus;
