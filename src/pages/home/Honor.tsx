import { useQuery } from '@tanstack/react-query';

import LazyFallback from '@/components/common/LazyFallback';
import HonorList from '@/components/honor/HonorList';
import { isLoadFailure } from '@/queries/apiErrorEffects';
import { memberQueries } from '@/queries/member';

const Honor = () => {
  const { data: honors, error } = useQuery(memberQueries.hallOfFameList());

  return (
    <main className="tw-base bg-muted py-10 md:py-16">
      <div className="mx-auto max-w-282">
        <div className="px-6 pb-6 md:px-8 md:pb-8 xl:px-6">
          <h1 className="text-title">명예의 전당</h1>
          <p className="mt-2 text-body text-foreground-sub">
            정보 공개에 동의한 졸업생 선배들이에요. IBAS와 함께해 주셔서 감사해요.
          </p>
        </div>
        {!honors ? (
          <LazyFallback label="선배 목록을" failed={isLoadFailure(error)} />
        ) : honors.length === 0 ? (
          <p className="px-6 py-16 text-center text-body text-muted-foreground">
            아직 정보 공개에 동의한 선배가 없어요
          </p>
        ) : (
          <HonorList honors={honors} />
        )}
      </div>
    </main>
  );
};

export default Honor;
