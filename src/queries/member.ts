import { mutationOptions, queryOptions } from '@tanstack/react-query';

import { retryOnExpiredToken } from './apiErrorEffects';
import { keepPreviousPage } from './keepPreviousPage';
import { queryClient } from './queryClient';
import {
  getChiefContact,
  getExecutiveList,
  getGraduatedMemberList,
  getHallOfFameList,
  getMemberApplication,
  getNotGraduatedMemberList,
  getUnapprovedMemberList,
  MemberListParams,
  updateApprovedMembersRole,
  updateApprovedMembersType,
  updateUnapprovedMembers,
} from '../api/member';
import {
  updateMembersRoleInterface,
  updateMembersTypeInterface,
  updateUnapprovedMembersInterface,
} from '../types/ibas/TypeMember';

export type MemberListName = 'notGraduated' | 'graduated' | 'unapproved';

export const memberQueries = {
  all: () => ['members'] as const,
  lists: (list: MemberListName) => [...memberQueries.all(), list] as const,

  executiveList: () =>
    queryOptions({
      queryKey: [...memberQueries.all(), 'executive'],
      queryFn: getExecutiveList,
    }),
  hallOfFameList: () =>
    queryOptions({
      queryKey: [...memberQueries.all(), 'hof'],
      queryFn: getHallOfFameList,
    }),
  // 모든 화면 아래의 회장 연락처. 회장이 없거나 둘 이상이면 백엔드가 오류를 주므로 알리지 않고 null로 둔다
  chief: () =>
    queryOptions({
      queryKey: [...memberQueries.all(), 'chief'],
      queryFn: () => getChiefContact().catch(() => null),
    }),
  // 아래 세 목록: 페이지를 넘기는 동안 이전 목록을 보여 준다. 검색하면 스피너가 보인다
  notGraduatedList: (params: MemberListParams) =>
    queryOptions({
      queryKey: [...memberQueries.lists('notGraduated'), params],
      queryFn: () => getNotGraduatedMemberList(params),
      placeholderData: keepPreviousPage(params),
    }),
  graduatedList: (params: MemberListParams) =>
    queryOptions({
      queryKey: [...memberQueries.lists('graduated'), params],
      queryFn: () => getGraduatedMemberList(params),
      placeholderData: keepPreviousPage(params),
    }),
  unapprovedList: (params: MemberListParams) =>
    queryOptions({
      queryKey: [...memberQueries.lists('unapproved'), params],
      queryFn: () => getUnapprovedMemberList(params),
      placeholderData: keepPreviousPage(params),
    }),
  application: (params: { id: string }) =>
    queryOptions({
      queryKey: [...memberQueries.all(), 'application', params],
      queryFn: () => getMemberApplication(params.id),
    }),
};

/*
  회원을 바꾸는 뮤테이션이 성공한 뒤에 부른다. 탭은 검색 없는 1페이지로 돌아가고 탭의 인원수도 같은 조회를 쓰므로 그 목록만 무효화한다.
  보고 있던 N페이지나 검색 결과까지 무효화하면 그것을 다시 받은 뒤 1페이지를 또 받아 요청이 는다. Promise는 반환하지 않는다
*/
const invalidateFirstPages = (lists: readonly MemberListName[]) => {
  lists.forEach((list) => {
    queryClient.invalidateQueries({
      queryKey: memberQueries.lists(list),
      predicate: (query) => {
        const { page, search } = query.queryKey.at(-1) as MemberListParams;
        return page === 1 && !search;
      },
    });
  });
};

export const memberMutations = {
  // 합격·불합격. 합격하면 부원이 늘어난다
  updateUnapproved: () =>
    mutationOptions({
      mutationFn: (body: updateUnapprovedMembersInterface) =>
        retryOnExpiredToken(() => updateUnapprovedMembers(body)),
      onSuccess: () => invalidateFirstPages(['unapproved', 'notGraduated']),
    }),
  // list: 변경을 일으킨 탭
  updateRole: (list: 'notGraduated' | 'graduated') =>
    mutationOptions({
      mutationFn: (body: updateMembersRoleInterface) =>
        retryOnExpiredToken(() => updateApprovedMembersRole(body)),
      onSuccess: () => invalidateFirstPages([list]),
    }),
  // 부원 탭에서는 졸업생으로 바꿀 때만, 졸업생 탭에서는 항상 두 목록이 함께 바뀐다
  updateType: (list: 'notGraduated' | 'graduated') =>
    mutationOptions({
      mutationFn: (body: updateMembersTypeInterface) =>
        retryOnExpiredToken(() => updateApprovedMembersType(body)),
      onSuccess: (_data, { type }) =>
        invalidateFirstPages(
          list === 'graduated' || type === 'GRADUATED'
            ? ['notGraduated', 'graduated']
            : ['notGraduated'],
        ),
    }),
};
