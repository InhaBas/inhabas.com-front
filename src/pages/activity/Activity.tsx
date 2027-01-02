import { useQuery } from '@tanstack/react-query';
import { SquarePen } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import ActivityCard from '@/components/activity/ActivityCard';
import LoadStatus from '@/components/common/LoadStatus';
import Pagination from '@/components/common/Pagination';
import { buttonVariants } from '@/components/ui/button';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { clubQueries } from '@/queries/club';

const Activity = () => {
  const [page, setPage] = useState(1);
  const activityQuery = useQuery(clubQueries.activityList({ page, size: 6 }));
  const { data } = activityQuery;
  const { isAuthorizedOverSecretary } = GetRoleAuthorization();

  return (
    <main className="mx-auto w-full max-w-282 min-w-0 px-6 pt-4 pb-10 md:px-8 md:py-12 xl:px-6">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <h1 className="text-title">동아리 활동</h1>
        {isAuthorizedOverSecretary && (
          <Link to="/activity/create" className={buttonVariants()}>
            <SquarePen aria-hidden strokeWidth={2.2} />
            글쓰기
          </Link>
        )}
      </div>
      {!data ? (
        <LoadStatus query={activityQuery} label="활동을" />
      ) : data.data.length === 0 ? (
        <p className="py-16 text-center text-body text-muted-foreground">
          아직 올라온 활동이 없어요
        </p>
      ) : (
        <>
          <ul className="mt-6 mb-6 grid gap-x-5 gap-y-8 md:mt-8 md:grid-cols-2 md:gap-y-10 xl:grid-cols-3">
            {data.data.map((activity) => (
              <li key={activity.id}>
                <ActivityCard activity={activity} showMeta />
              </li>
            ))}
          </ul>
          <Pagination
            currentPage={page}
            totalPage={data.pageInfo.totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </main>
  );
};

export default Activity;
