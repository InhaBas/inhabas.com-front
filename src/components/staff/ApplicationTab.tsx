import { useMutation, useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import LoadStatus from '@/components/common/LoadStatus';
import Pagination from '@/components/common/Pagination';
import SearchField from '@/components/common/SearchField';
import ApplicationView from '@/components/staff/ApplicationView';
import SelectionBar from '@/components/staff/SelectionBar';
import { Button, buttonVariants } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { formatMajorGrade, joinNames } from '@/functions/memberFunctions';
import { useMemberListState } from '@/hooks/useMemberListState';
import { askConfirm } from '@/lib/confirm';
import { notify } from '@/lib/notify';
import { cn } from '@/lib/utils';
import { memberMutations, memberQueries } from '@/queries/member';

const LIST_PATH = '/staff/member/newStudents';

const RESULTS = {
  pass: { label: '합격', warning: '합격 메일을 보내고 부원이 돼요.' },
  fail: { label: '불합격', warning: '불합격 메일을 보내고 지원서를 지워요. 되돌릴 수 없어요.' },
};

interface ApplicationTabProps {
  // 열어 둔 지원서의 회원 번호
  applicationId?: string;
}

// 가입 신청 목록과 지원서. 767px 이하에서는 둘 중 하나만 보인다
const ApplicationTab = ({ applicationId }: ApplicationTabProps) => {
  const navigate = useNavigate();
  const { isAuthorizedOverExecutives: canDecide } = GetRoleAuthorization();
  const { params, setPage, searchField, checkedIds, setCheckedIds, toggle, reset } =
    useMemberListState();

  const listQuery = useQuery(memberQueries.unapprovedList(params));
  const list = listQuery.data;
  const applicationQuery = useQuery({
    ...memberQueries.application({ id: applicationId ?? '' }),
    enabled: applicationId !== undefined,
  });
  const application = applicationQuery.data;
  const decideMutation = useMutation(memberMutations.updateUnapproved());
  const pendingState = decideMutation.isPending ? decideMutation.variables.state : undefined;

  // 처리하는 동안 다른 지원서를 열 수 있어 응답이 온 때의 주소로 판단한다
  const openedId = useRef(applicationId);
  useEffect(() => {
    openedId.current = applicationId;
  }, [applicationId]);

  const members = list?.data ?? [];
  const selected = members.filter(({ memberId }) => checkedIds.includes(memberId));
  const isAllSelected = members.length > 0 && selected.length === members.length;

  const decide = async (
    targets: { memberId: number; name: string }[],
    state: keyof typeof RESULTS,
  ) => {
    if (decideMutation.isPending) return;
    const { label, warning } = RESULTS[state];
    const confirmed = await askConfirm({
      title: `${targets.length}명을 ${label} 처리할까요?`,
      description: `${joinNames(targets)} 님에게 ${warning}`,
      confirmLabel: `${label} 처리하기`,
      destructive: state === 'fail',
    });
    if (!confirmed) return;

    const memberIdList = targets.map(({ memberId }) => memberId);
    decideMutation.mutate(
      { memberIdList, state },
      {
        onSuccess: () => {
          notify.success(`${targets.length}명을 ${label} 처리했어요`);
          reset();
          // 처리한 사람의 지원서는 더 볼 수 없다
          if (memberIdList.includes(Number(openedId.current)))
            navigate(LIST_PATH, { replace: true });
        },
      },
    );
  };

  const renderButtons = (targets: { memberId: number; name: string }[]) => (
    <div className="grid grid-cols-[1fr_2fr] gap-2 md:flex">
      <Button
        variant="destructive"
        size="lg"
        loading={pendingState === 'fail'}
        onClick={() => decide(targets, 'fail')}
        className="px-5"
      >
        불합격
      </Button>
      <Button size="lg" loading={pendingState === 'pass'} onClick={() => decide(targets, 'pass')}>
        합격
      </Button>
    </div>
  );

  return (
    <div className="flex flex-1 flex-col md:grid md:min-h-0 md:flex-1 md:grid-cols-[22rem_1fr] xl:grid-cols-[27.5rem_1fr]">
      <div
        className={cn(
          'flex flex-1 flex-col md:min-h-0 md:border-r',
          applicationId && 'hidden md:flex',
        )}
      >
        <div className="flex-1 md:min-h-0 md:overflow-y-auto">
          <div className="px-5 pt-3 pb-1 md:pt-4">
            <SearchField label="이름이나 학번으로 찾아요" {...searchField} />
          </div>
          {!list ? (
            <LoadStatus query={listQuery} label="가입 신청을" />
          ) : members.length === 0 ? (
            <p className="px-5 py-12 text-center text-body text-muted-foreground">
              {params.search ? '찾는 사람이 없어요' : '기다리는 가입 신청이 없어요'}
            </p>
          ) : (
            <>
              {canDecide && (
                <label className="mx-2.5 flex min-h-12 w-fit cursor-pointer items-center gap-2.5 px-3.5 text-caption text-muted-foreground">
                  <Checkbox
                    checked={isAllSelected}
                    onChange={() =>
                      setCheckedIds(isAllSelected ? [] : members.map(({ memberId }) => memberId))
                    }
                    aria-label="모두 고르기"
                  />
                  모두 고르기
                </label>
              )}
              <ul className="px-2.5">
                {members.map((member) => {
                  const isOpened = String(member.memberId) === applicationId;
                  return (
                    <li
                      key={member.memberId}
                      className={cn(
                        'flex items-center rounded-lg pl-1 hover:bg-accent',
                        !canDecide && 'pl-3.5',
                        isOpened && 'bg-secondary hover:bg-secondary',
                      )}
                    >
                      {canDecide && (
                        <label className="flex size-11 shrink-0 cursor-pointer items-center justify-center">
                          <Checkbox
                            checked={checkedIds.includes(member.memberId)}
                            onChange={() => toggle(member.memberId)}
                            aria-label={`${member.name} 고르기`}
                          />
                        </label>
                      )}
                      <Link
                        to={`/staff/member/application/${member.memberId}`}
                        aria-current={isOpened ? 'page' : undefined}
                        className="flex min-h-17 min-w-0 flex-1 items-center gap-1 rounded-lg py-2 pr-2 pl-1"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-body font-semibold">{member.name}</span>
                          <span className="block text-caption text-muted-foreground">
                            {formatMajorGrade(member)} · {member.studentId}
                          </span>
                        </span>
                        <ChevronRight
                          aria-hidden
                          strokeWidth={2.2}
                          className="size-4.5 shrink-0 text-muted-foreground"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {list.pageInfo.totalPages > 1 && (
                <Pagination
                  currentPage={params.page}
                  totalPage={list.pageInfo.totalPages}
                  onPageChange={setPage}
                />
              )}
            </>
          )}
        </div>
        <SelectionBar compact count={selected.length} onClear={() => setCheckedIds([])}>
          {renderButtons(selected)}
        </SelectionBar>
      </div>

      {applicationId ? (
        <div className="flex flex-1 flex-col md:block md:min-h-0 md:overflow-y-auto">
          <div className="flex-1 px-6 pt-1 pb-10 md:px-8 md:pt-7">
            <Link
              to={LIST_PATH}
              className={cn(buttonVariants({ variant: 'ghost' }), '-ml-3 px-2 md:hidden')}
            >
              <ChevronLeft aria-hidden strokeWidth={2.2} />
              목록으로
            </Link>
            {application ? (
              <ApplicationView application={application} />
            ) : (
              <LoadStatus query={applicationQuery} label="지원서를" />
            )}
          </div>
          {/* 넓은 화면에서는 왼쪽 목록에서 골라 처리한다 */}
          {canDecide && application && (
            <div className="sticky bottom-0 z-10 border-t bg-card px-5 pt-3 pb-5 md:hidden">
              {renderButtons([{ memberId: Number(applicationId), name: application.name }])}
            </div>
          )}
        </div>
      ) : (
        <p className="hidden place-content-center text-body text-muted-foreground md:grid">
          목록에서 이름을 누르면 지원서가 보여요
        </p>
      )}
    </div>
  );
};

export default ApplicationTab;
