import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

import ActivityCard from '@/components/activity/ActivityCard';
import LazyFallback from '@/components/common/LazyFallback';
import { buttonVariants } from '@/components/ui/button';
import { isLoadFailure } from '@/queries/apiErrorEffects';
import { clubQueries } from '@/queries/club';

// 메인의 최근 활동 네 개. 767px 이하에서는 옆으로 넘겨 본다
const HomeActivities = () => {
  const { data, error } = useQuery(clubQueries.activityList({ page: 1, size: 4 }));

  return (
    <section className="border-t-12 border-muted pb-7 md:mx-auto md:max-w-282 md:border-0 md:px-8 md:pt-8 md:pb-16 xl:px-6 xl:pb-24">
      <div className="flex min-h-14 items-center justify-between gap-4 px-6 pt-6 pb-3 md:px-0 md:pt-0 md:pb-7">
        <h2 className="text-heading md:text-headline">동아리 활동</h2>
        <Link to="/activity" className={buttonVariants({ variant: 'secondary' })}>
          활동 모두 보기
        </Link>
      </div>
      {!data ? (
        <LazyFallback label="활동을" failed={isLoadFailure(error)} />
      ) : data.data.length === 0 ? (
        <p className="px-6 py-8 text-body text-muted-foreground md:px-0">
          아직 올라온 활동이 없어요
        </p>
      ) : (
        <ul className="flex scroll-px-6 [scrollbar-width:none] gap-3 overflow-x-auto px-6 py-1.5 md:grid md:grid-cols-2 md:gap-x-5 md:gap-y-8 md:overflow-visible md:p-0 xl:grid-cols-4">
          {data.data.map((activity) => (
            <li key={activity.id} className="w-62 shrink-0 md:w-auto">
              <ActivityCard activity={activity} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default HomeActivities;
