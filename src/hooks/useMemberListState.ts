import { useState } from 'react';

const PAGE_SIZE = 10;

// 탭의 인원수와 목록 첫 쪽이 같은 조회를 함께 쓰도록 한곳에서 정한다
export const FIRST_PAGE = { page: 1, size: PAGE_SIZE, search: '' };

/*
  회원 목록 한 탭의 쪽수, 검색어, 고른 사람.
  다른 쪽이나 다른 검색 결과로 옮기면 고른 사람을 지운다. 보이지 않는 사람이 함께 처리되지 않게 한다
*/
export const useMemberListState = () => {
  const [params, setParams] = useState(FIRST_PAGE);
  const [searchText, setSearchText] = useState('');
  const [checkedIds, setCheckedIds] = useState<number[]>([]);

  const moveTo = (next: typeof params) => {
    setParams(next);
    setCheckedIds([]);
  };

  return {
    params,
    setPage: (page: number) => moveTo({ ...params, page }),
    searchField: {
      value: searchText,
      onChange: setSearchText,
      onSearch: (text: string) => {
        const search = text.trim();
        // 찾기 전에 적던 글을 지웠을 뿐이면 보던 쪽과 고른 사람을 그대로 둔다
        if (search !== params.search) moveTo({ ...FIRST_PAGE, search });
      },
    },
    checkedIds,
    setCheckedIds,
    toggle: (id: number) =>
      setCheckedIds((prev) =>
        prev.includes(id) ? prev.filter((checkedId) => checkedId !== id) : [...prev, id],
      ),
    // 회원을 처리한 뒤 검색 없는 첫 쪽으로 돌아간다
    reset: () => {
      moveTo(FIRST_PAGE);
      setSearchText('');
    },
  };
};
