import { useQuery } from '@tanstack/react-query';
import { Link, useMatch, useSearchParams } from 'react-router-dom';

import ApplicationTab from '@/components/staff/ApplicationTab';
import MemberTab from '@/components/staff/MemberTab';
import NameRequestTab from '@/components/staff/NameRequestTab';
import StaffLayout from '@/components/staff/StaffLayout';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { FIRST_PAGE } from '@/hooks/useMemberListState';
import { cn } from '@/lib/utils';
import { memberQueries } from '@/queries/member';

// 회원 관리. 가입 신청, 부원, 졸업생, 이름 변경을 탭으로 나눈다
const MemberManage = () => {
  const { isAuthorizedOverVice } = GetRoleAuthorization();
  const [searchParams] = useSearchParams();
  const isMembers = useMatch('/staff/member/students') !== null;
  const isGraduates = useMatch('/staff/member/graduateStudents') !== null;
  const applicationId = useMatch('/staff/member/application/:id')?.params.id;
  const isNames = isAuthorizedOverVice && searchParams.get('tab') === 'names';
  const isApplications = !isMembers && !isGraduates && !isNames;

  // 탭의 인원수. 탭 목록의 첫 쪽과 같은 조회라 함께 갱신된다. 탭은 옮길 때마다 새로 받아야 하므로 refetchOnMount를 끄지 않는다
  const { data: applications } = useQuery(memberQueries.unapprovedList(FIRST_PAGE));
  const { data: members } = useQuery(memberQueries.notGraduatedList(FIRST_PAGE));
  const { data: graduates } = useQuery(memberQueries.graduatedList(FIRST_PAGE));

  const tabs = [
    {
      name: '가입 신청',
      path: '/staff/member/newStudents',
      count: applications?.pageInfo.totalElements,
      isCurrent: isApplications,
    },
    {
      name: '부원',
      path: '/staff/member/students',
      count: members?.pageInfo.totalElements,
      isCurrent: isMembers,
    },
    {
      name: '졸업생',
      path: '/staff/member/graduateStudents',
      count: graduates?.pageInfo.totalElements,
      isCurrent: isGraduates,
    },
    ...(isAuthorizedOverVice
      ? [
          {
            name: '이름 변경',
            path: '/staff/member?tab=names',
            count: undefined,
            isCurrent: isNames,
          },
        ]
      : []),
  ];

  return (
    <StaffLayout>
      <section
        className={cn(
          // 모바일에서 목록이 짧아도 처리 버튼 줄이 화면 바닥에 붙도록 헤더 아래를 채운다
          'flex min-h-[calc(100dvh-3.25rem)] flex-col bg-card md:min-h-0 md:rounded-xl',
          // 목록과 지원서를 따로 스크롤한다
          isApplications && 'md:h-[calc(100dvh-6rem)] md:min-h-140',
        )}
      >
        {/* 모바일에서 지원서를 볼 때는 지원서만 보인다 */}
        <div className={cn(applicationId && 'hidden md:block')}>
          <h1 className="px-6 pt-4 pb-1 text-title md:px-5 md:pt-5 md:pb-2 md:text-heading">
            회원 관리
          </h1>
          <nav aria-label="회원 종류" className="flex border-b px-3 md:gap-1 md:px-5">
            {tabs.map(({ name, path, count, isCurrent }) => (
              <Link
                key={name}
                to={path}
                aria-current={isCurrent ? 'page' : undefined}
                className="-mb-px flex min-h-12 items-center gap-1 border-b-2 border-transparent px-2 text-label whitespace-nowrap text-muted-foreground aria-[current=page]:border-foreground aria-[current=page]:text-foreground md:px-3"
              >
                {name}{' '}
                {count !== undefined && (
                  <span className={cn(!isCurrent && 'hidden md:inline')}>{count}</span>
                )}
              </Link>
            ))}
          </nav>
        </div>

        {isApplications && <ApplicationTab applicationId={applicationId} />}
        {isMembers && <MemberTab key="notGraduated" list="notGraduated" />}
        {isGraduates && <MemberTab key="graduated" list="graduated" />}
        {isNames && <NameRequestTab />}
      </section>
    </StaffLayout>
  );
};

export default MemberManage;
