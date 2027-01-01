import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';

import LazyFallback from '@/components/common/LazyFallback';
import MemberLayout from '@/components/member/MemberLayout';
import { buttonVariants } from '@/components/ui/button';
import { policyQueries } from '@/queries/policy';
import '@/styles/policy.css';

const Rule = () => {
  // 라우트가 rule/:id라 id는 항상 있다
  const { id = '' } = useParams();
  // id가 바뀌면 새 응답이 올 때까지 다시 로딩을 보여 준다
  const { data: policy, isError } = useQuery(policyQueries.detail({ id }));

  return (
    <MemberLayout wide>
      {!policy ? (
        <LazyFallback label="약관을" failed={isError} />
      ) : (
        <>
          <h1 className="text-title">{policy.title}</h1>
          {/* 운영진이 저장한 HTML이다 */}
          <div
            className="policy-content mt-8 text-body text-foreground-sub"
            dangerouslySetInnerHTML={{ __html: policy.content }}
          />
          <Link
            to="/"
            className={buttonVariants({
              variant: 'secondary',
              size: 'lg',
              className: 'mt-12 w-full md:w-auto',
            })}
          >
            홈으로 가기
          </Link>
        </>
      )}
    </MemberLayout>
  );
};

export default Rule;
