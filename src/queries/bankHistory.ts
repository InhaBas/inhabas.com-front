import {
  matchMutation,
  mutationOptions,
  queryOptions,
  useQueryClient,
} from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { retryOnExpiredToken } from './apiErrorEffects';
import { keepPreviousPage } from './keepPreviousPage';
import { queryClient } from './queryClient';
import {
  BankHistoryListParams,
  createBankHistory,
  deleteBankHistory,
  getBankHistory,
  getBankHistoryList,
  getBankHistoryYears,
  updateBankHistory,
} from '../api/bankHistory';
import { BankHistoryPayload } from '../functions/bankHistoryFunctions';

export const bankHistoryQueries = {
  all: () => ['bankHistories'] as const,
  lists: () => [...bankHistoryQueries.all(), 'list'] as const,
  details: () => [...bankHistoryQueries.all(), 'detail'] as const,

  years: () =>
    queryOptions({
      queryKey: [...bankHistoryQueries.all(), 'years'],
      queryFn: getBankHistoryYears,
    }),
  list: (params: BankHistoryListParams) =>
    queryOptions({
      queryKey: [...bankHistoryQueries.lists(), params],
      queryFn: () => getBankHistoryList(params),
      // 페이지를 넘기거나 연도를 바꾸는 동안 이전 목록을 보여 주던 옛 화면 동작을 보존한다.
      // 옛 Bank는 첫 조회에만 스피너를 그리고, 그 뒤에는 응답이 오면 목록을 바꿨다
      placeholderData: keepPreviousPage(params, ['year']),
    }),
  detail: ({ id }: { id: string }) =>
    queryOptions({
      queryKey: [...bankHistoryQueries.details(), { id }],
      queryFn: () => getBankHistory(id),
    }),
};

/*
  연도가 새로 생기거나 없어질 수 있어 연도 목록도 무효화한다.
  추가·수정·삭제에 성공하면 Bank가 1페이지로 돌아간다(useOnBankHistoryChanged). 옛 화면도 성공하면 page=0으로 다시 조회했다.
  그래서 1페이지 목록만 무효화한다. 보고 있던 N페이지까지 무효화하면 N페이지를 다시 받은 뒤 1페이지를 또 받아 요청이 는다.
  N페이지 목록은 캐시에 남지만 staleTime 0이라 다시 그 페이지로 가면 새로 조회한다. Promise는 반환하지 않는다
*/
const invalidateFirstPageLists = () => {
  queryClient.invalidateQueries({ queryKey: bankHistoryQueries.years().queryKey });
  queryClient.invalidateQueries({
    queryKey: bankHistoryQueries.lists(),
    predicate: (query) => (query.queryKey.at(-1) as BankHistoryListParams).page === 1,
  });
};

// 수정은 상세 캐시도 다시 받는다. 다음에 상세를 열 때 고치기 전 내용이 잠깐 보이지 않게 한다
export const bankHistoryMutations = {
  create: () =>
    mutationOptions({
      mutationKey: [...bankHistoryQueries.all(), 'create'],
      mutationFn: (body: BankHistoryPayload) => retryOnExpiredToken(() => createBankHistory(body)),
      onSuccess: invalidateFirstPageLists,
    }),
  update: () =>
    mutationOptions({
      mutationKey: [...bankHistoryQueries.all(), 'update'],
      mutationFn: ({ id, body }: { id: string; body: BankHistoryPayload }) =>
        retryOnExpiredToken(() => updateBankHistory(id, body)),
      onSuccess: (_data, { id }) => {
        invalidateFirstPageLists();
        queryClient.invalidateQueries({
          queryKey: bankHistoryQueries.detail({ id }).queryKey,
          refetchType: 'all',
        });
      },
    }),
  delete: () =>
    mutationOptions({
      mutationKey: [...bankHistoryQueries.all(), 'delete'],
      mutationFn: (id: number) => retryOnExpiredToken(() => deleteBankHistory(id)),
      onSuccess: invalidateFirstPageLists,
    }),
};

/*
  회계 내역 추가·수정·삭제가 성공할 때마다 onChanged를 부른다. Bank가 여기서 1페이지로 돌아간다.
  추가·수정·삭제가 서로 다른 컴포넌트에서 일어나므로 뮤테이션 캐시를 구독해 한곳에서 받는다.
  팩토리의 onSuccess(1페이지 무효화)가 끝난 뒤에 불린다
*/
export const useOnBankHistoryChanged = (onChanged: () => void) => {
  const client = useQueryClient();
  // 콜백이 렌더마다 바뀌어도 다시 구독하지 않도록 최신 콜백을 ref에 둔다
  const onChangedRef = useRef(onChanged);
  useEffect(() => {
    onChangedRef.current = onChanged;
  });

  useEffect(
    () =>
      client.getMutationCache().subscribe((event) => {
        if (
          event.type === 'updated' &&
          event.action.type === 'success' &&
          matchMutation({ mutationKey: bankHistoryQueries.all() }, event.mutation)
        ) {
          onChangedRef.current();
        }
      }),
    [client],
  );
};
