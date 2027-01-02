import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import LoadStatus from '@/components/common/LoadStatus';
import Pagination from '@/components/common/Pagination';
import SearchField from '@/components/common/SearchField';
import ChangeMembersDialog from '@/components/staff/ChangeMembersDialog';
import SelectionBar from '@/components/staff/SelectionBar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog } from '@/components/ui/dialog';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { ConvertLabel } from '@/functions/convertLabelFunctions';
import { useMemberListState } from '@/hooks/useMemberListState';
import { notify } from '@/lib/notify';
import { cn } from '@/lib/utils';
import { memberMutations, memberQueries } from '@/queries/member';

const COLUMNS = ['이름', '학번', '학과', '전화번호', '역할', '소속', '기수'];

const ROLES = ['CHIEF', 'VICE_CHIEF', 'SECRETARY', 'EXECUTIVES', 'BASIC', 'DEACTIVATED'];
// 총무는 지금 이 역할인 사람을 이 역할로만 바꿀 수 있다. 다른 사람이 섞이면 서버가 모두 거절한다
const ROLES_FOR_SECRETARY = ['BASIC', 'DEACTIVATED'];

const TYPES = {
  notGraduated: ['GRADUATED', 'BACHELOR', 'PROFESSOR'],
  graduated: ['UNDERGRADUATE', 'BACHELOR', 'PROFESSOR'],
};

const getRoleTone = (role: string) => {
  if (role === 'BASIC') return 'success';
  if (role === 'DEACTIVATED') return 'muted';
  return 'brand';
};

interface MemberTabProps {
  list: 'notGraduated' | 'graduated';
}

// 부원 탭과 졸업생 탭. 여러 명을 골라 역할이나 소속을 바꾼다
const MemberTab = ({ list }: MemberTabProps) => {
  const {
    isAuthorizedOverVice: canChangeType,
    isAuthorizedExceptExecutives: canChangeRole,
    isSecretary,
  } = GetRoleAuthorization();
  const { convertRoleLabel, convertTypeLabel } = ConvertLabel();
  const { params, setPage, searchField, checkedIds, setCheckedIds, toggle, reset } =
    useMemberListState();
  const [dialog, setDialog] = useState<'role' | 'type' | null>(null);

  const query = useQuery(
    list === 'graduated'
      ? memberQueries.graduatedList(params)
      : memberQueries.notGraduatedList(params),
  );
  const roleMutation = useMutation(memberMutations.updateRole(list));
  const typeMutation = useMutation(memberMutations.updateType(list));

  const { data } = query;
  const members = data?.data ?? [];
  const canSelect = (role: string) => !isSecretary || ROLES_FOR_SECRETARY.includes(role);
  const selectable = members.filter(({ role }) => canSelect(role));
  const selected = selectable.filter(({ memberId }) => checkedIds.includes(memberId));
  const isAllSelected = selectable.length > 0 && selected.length === selectable.length;

  const memberIdList = selected.map(({ memberId }) => memberId);
  const isPending = roleMutation.isPending || typeMutation.isPending;
  // 보내는 동안 닫으면 응답이 왔을 때 새로 고른 사람까지 지워지므로 닫지 않는다
  const closeDialog = () => {
    if (!isPending) setDialog(null);
  };
  const finish = (message: string) => {
    notify.success(message);
    setDialog(null);
    reset();
  };

  const dialogs = {
    role: {
      subject: '역할',
      options: (isSecretary ? ROLES_FOR_SECRETARY : ROLES).map((value) => ({
        value,
        label: convertRoleLabel(value),
        // 회장이 둘이면 백엔드가 회장 연락처를 주지 못한다
        ...(value === 'CHIEF' && {
          disabledReason: selected.length > 1 ? '한 명만 골랐을 때 바꿀 수 있어요' : undefined,
          notice:
            '지금 회장이 있으면 그분의 역할도 이어서 바꿔 주세요. 회장이 두 명이면 사이트 아래에 회장 연락처가 보이지 않아요.',
        }),
      })),
      onSubmit: (role: string) =>
        roleMutation.mutate(
          { memberIdList, role },
          { onSuccess: () => finish(`${selected.length}명의 역할을 바꿨어요`) },
        ),
    },
    type: {
      subject: '소속',
      options: TYPES[list].map((value) => ({ value, label: convertTypeLabel(value) })),
      onSubmit: (type: string) =>
        typeMutation.mutate(
          { memberIdList, type },
          { onSuccess: () => finish(`${selected.length}명의 소속을 바꿨어요`) },
        ),
    },
  };

  const checkAll = (
    <Checkbox
      checked={isAllSelected}
      disabled={selectable.length === 0}
      onChange={() =>
        setCheckedIds(isAllSelected ? [] : selectable.map(({ memberId }) => memberId))
      }
      aria-label="모두 고르기"
    />
  );

  return (
    <>
      <div className="px-5 pt-3 pb-1 md:max-w-120 md:pt-4 md:pb-2">
        <SearchField label="이름이나 학번으로 찾아요" {...searchField} />
      </div>

      <div className="flex-1">
        {!data ? (
          <LoadStatus query={query} label="회원 목록을" />
        ) : members.length === 0 ? (
          <p className="px-5 py-12 text-center text-body text-muted-foreground">
            {params.search ? '찾는 사람이 없어요' : '아직 아무도 없어요'}
          </p>
        ) : (
          <>
            <table className="hidden w-full text-left text-caption md:table xl:text-label">
              <thead>
                <tr className="text-caption text-muted-foreground">
                  {canChangeRole && (
                    <td className="w-15 pl-3.5">
                      <label className="flex size-11 cursor-pointer items-center justify-center">
                        {checkAll}
                      </label>
                    </td>
                  )}
                  {COLUMNS.map((column) => (
                    <th
                      key={column}
                      scope="col"
                      className="h-12 px-2 font-normal whitespace-nowrap first:pl-6 last:pr-6 xl:px-3"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {members.map((member) => {
                  const isChecked = checkedIds.includes(member.memberId);
                  const cell =
                    'h-14 border-t px-2 font-normal whitespace-nowrap first:pl-6 last:pr-6 xl:px-3';
                  return (
                    <tr
                      key={member.memberId}
                      className={cn('text-foreground-sub', isChecked && 'bg-secondary')}
                    >
                      {canChangeRole && (
                        <td className="border-t pl-3.5">
                          <label className="flex size-11 cursor-pointer items-center justify-center">
                            <Checkbox
                              checked={isChecked}
                              disabled={!canSelect(member.role)}
                              onChange={() => toggle(member.memberId)}
                              aria-label={`${member.name} 고르기`}
                            />
                          </label>
                        </td>
                      )}
                      <th scope="row" className={cn(cell, 'font-semibold text-foreground')}>
                        {member.name}
                      </th>
                      <td className={cell}>{member.studentId}</td>
                      <td className={cn(cell, 'whitespace-normal')}>{member.major}</td>
                      <td className={cell}>{member.phoneNumber}</td>
                      <td className={cell}>
                        <Badge tone={getRoleTone(member.role)}>
                          {convertRoleLabel(member.role)}
                        </Badge>
                      </td>
                      <td className={cell}>{convertTypeLabel(member.memberType)}</td>
                      <td className={cell}>{member.generation}기</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* 767px 이하에서는 표 대신 목록으로 보인다 */}
            <div className="px-2 md:hidden">
              {canChangeRole && (
                <label className="flex min-h-12 w-fit cursor-pointer items-center gap-2.5 px-3.5 text-caption text-muted-foreground">
                  {checkAll}
                  모두 고르기
                </label>
              )}
              <ul>
                {members.map((member) => (
                  <li key={member.memberId}>
                    <label className="flex min-h-20 items-center gap-3 rounded-lg px-3.5 py-2">
                      {canChangeRole && (
                        <Checkbox
                          checked={checkedIds.includes(member.memberId)}
                          disabled={!canSelect(member.role)}
                          onChange={() => toggle(member.memberId)}
                          aria-label={`${member.name} 고르기`}
                        />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-body font-semibold">
                          {member.name}{' '}
                          <span className="text-caption font-normal text-muted-foreground">
                            {member.generation}기 · {convertTypeLabel(member.memberType)}
                          </span>
                        </span>
                        <span className="block text-caption text-muted-foreground">
                          {member.major} · {member.studentId}
                        </span>
                      </span>
                      <Badge tone={getRoleTone(member.role)}>{convertRoleLabel(member.role)}</Badge>
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            {data.pageInfo.totalPages > 1 && (
              <Pagination
                currentPage={params.page}
                totalPage={data.pageInfo.totalPages}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </div>

      <SelectionBar count={selected.length} onClear={() => setCheckedIds([])}>
        <div className="grid auto-cols-fr grid-flow-col gap-2 md:flex">
          {canChangeType && (
            <Button
              variant="secondary"
              onClick={() => setDialog('type')}
              className="max-md:min-h-14 max-md:rounded-lg max-md:text-body"
            >
              소속 바꾸기
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={() => setDialog('role')}
            className="max-md:min-h-14 max-md:rounded-lg max-md:text-body"
          >
            역할 바꾸기
          </Button>
        </div>
      </SelectionBar>

      {dialog && (
        <Dialog
          open
          onClose={closeDialog}
          title={`${selected.length}명의 ${dialogs[dialog].subject} 바꾸기`}
        >
          <ChangeMembersDialog
            {...dialogs[dialog]}
            isPending={isPending}
            members={selected}
            onClose={closeDialog}
          />
        </Dialog>
      )}
    </>
  );
};

export default MemberTab;
