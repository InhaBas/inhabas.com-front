import LoadError from '@/components/common/LoadError';
import { Spinner } from '@/components/ui/spinner';
import { isLoadFailure } from '@/queries/apiErrorEffects';

import type { UseQueryResult } from '@tanstack/react-query';

interface LoadStatusProps {
  query: Pick<UseQueryResult, 'error' | 'refetch'>;
  // '회계내역을'처럼 조사까지 넣은 이름
  label: string;
}

/*
  아직 데이터가 없는 조회의 자리. 불러오는 중이면 도는 아이콘을, 실패했으면 다시 불러오기를 보여 준다.
  조회하는 화면은 모두 이것을 쓴다. 내려받는 부품(편집기, 본문 보기)의 자리는 LazyFallback이 맡는다
*/
const LoadStatus = ({ query: { error, refetch }, label }: LoadStatusProps) =>
  isLoadFailure(error) ? (
    <LoadError label={label} onRetry={() => refetch()} />
  ) : (
    <Spinner label={`${label} 불러오는 중`} />
  );

export default LoadStatus;
