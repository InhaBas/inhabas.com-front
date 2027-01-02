import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

import { getBoardList } from '@/api/board';
import type { Board } from '@/constants/boards';
import { boardQueries } from '@/queries/board';
import type { boardListResponseInterface } from '@/types/TypeBoard';

const BOARD_PAGE_SIZE = 10;
// 글이 몇 쪽에 있는지 찾을 때 한 번에 받는 글 수. 백엔드는 크기를 제한하지 않는다
const LOOKUP_SIZE = 1000;

// 본문에서 목록으로 돌아가는 이동에 붙인다. 이 표시가 없으면 메뉴를 누른 것으로 보고 목록을 처음으로 되돌린다
export const KEEP_LIST_STATE = { keepsList: true };

const hasPost = (list: boardListResponseInterface | undefined, id: string) =>
  [...(list?.pinnedData ?? []), ...(list?.data ?? [])].some((post) => String(post.id) === id);

interface UseBoardListParams {
  board: Board;
  // 지금 읽는 글
  selectedId?: string;
  enabled: boolean;
}

// 게시판 목록의 쪽과 검색어, 그에 맞는 목록 조회
export const useBoardList = ({ board, selectedId, enabled }: UseBoardListParams) => {
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigationType = useNavigationType();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState(''); // 제출한 검색어
  const [pageBeforeSearch, setPageBeforeSearch] = useState(1);
  const [searchKey, setSearchKey] = useState(0); // 바꾸면 검색 입력칸을 비운다
  const lastAction = useRef(0); // 글의 쪽을 찾는 사이 다른 조작을 하면 찾은 결과를 버린다

  const listQuery = useQuery({
    ...boardQueries.list({ board, page, size: BOARD_PAGE_SIZE, search }),
    enabled,
  });

  // 마지막 쪽의 글을 모두 지우면 그 쪽이 없어진다. 남은 마지막 쪽을 보여 준다
  const lastPage = Math.max(1, listQuery.data?.pageInfo.totalPages ?? page);
  if (!listQuery.isPlaceholderData && page > lastPage) setPage(lastPage);

  // 같은 게시판의 메뉴를 다시 누르면 검색을 풀고 첫 쪽부터 보여 준다. 뒤로 가기는 보던 목록을 남긴다
  const isMenuVisit =
    !selectedId &&
    navigationType !== 'POP' &&
    !(location.state as { keepsList?: boolean })?.keepsList;
  useEffect(() => {
    if (!isMenuVisit) return;
    lastAction.current += 1;
    setPage(1);
    setSearch('');
    setSearchKey((key) => key + 1);
  }, [location.key, isMenuVisit]);

  const changePage = (nextPage: number) => {
    lastAction.current += 1;
    setPage(nextPage);
  };

  // 읽는 글이 있는 쪽. 모르면 검색하기 전에 보던 쪽
  const findPageToReturn = async () => {
    const listBeforeSearch = queryClient.getQueryData(
      boardQueries.list({ board, page: pageBeforeSearch, size: BOARD_PAGE_SIZE, search: '' })
        .queryKey,
    );
    if (!selectedId || hasPost(listBeforeSearch, selectedId)) return pageBeforeSearch;
    try {
      const { data } = await getBoardList({ board, page: 1, size: LOOKUP_SIZE, search: '' });
      const index = data.findIndex((post) => String(post.id) === selectedId);
      return index < 0 ? pageBeforeSearch : Math.floor(index / BOARD_PAGE_SIZE) + 1;
    } catch {
      return pageBeforeSearch;
    }
  };

  // 빈 문자열이면 검색을 푼다
  const submitSearch = async (term: string) => {
    lastAction.current += 1;
    if (term === search) return;
    if (term !== '') {
      if (search === '') setPageBeforeSearch(page);
      setSearch(term);
      setPage(1);
      return;
    }
    const action = lastAction.current;
    const nextPage = await findPageToReturn();
    if (action !== lastAction.current) return;
    setSearch('');
    setPage(nextPage);
  };

  const clearSearch = () => {
    setSearchKey((key) => key + 1);
    submitSearch('');
  };

  return { listQuery, page, search, searchKey, changePage, submitSearch, clearSearch };
};
