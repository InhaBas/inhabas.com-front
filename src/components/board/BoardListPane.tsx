import { SearchX } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import BoardListItem from '@/components/board/BoardListItem';
import BoardSearch from '@/components/board/BoardSearch';
import LoadError from '@/components/common/LoadError';
import MenuTitle from '@/components/common/MenuTitle';
import Pagination from '@/components/common/Pagination';
import StateMessage from '@/components/common/StateMessage';
import { Button, buttonVariants } from '@/components/ui/button';
import { type Board, getBoardMenu } from '@/constants/boards';
import { cn } from '@/lib/utils';
import { getLoadState } from '@/queries/loadState';
import type { boardListResponseInterface } from '@/types/TypeBoard';
import type { NavGroup } from '@/types/TypeCommon';

import type { UseQueryResult } from '@tanstack/react-query';

const SKELETON_ROWS = Array.from({ length: 6 }, (_, index) => `skeleton-${index}`);

interface BoardListPaneProps {
  board: Board;
  group: NavGroup;
  listQuery: UseQueryResult<boardListResponseInterface>;
  page: number;
  search: string;
  // 지금 읽는 글. 없으면 목록만 보고 있다
  selectedId?: string;
  canWrite: boolean;
  onPageChange: (page: number) => void;
  onSearch: (term: string) => void;
}

// 제목, 검색, 글 목록, 페이지 이동. 모바일에서 글을 읽는 동안에는 숨긴다
const BoardListPane = ({
  board,
  group,
  listQuery,
  page,
  search,
  selectedId,
  canWrite,
  onPageChange,
  onSearch,
}: BoardListPaneProps) => {
  const menu = getBoardMenu(board);
  // 검색어 지우기를 누르면 key를 바꿔 입력칸도 비운다
  const [searchKey, setSearchKey] = useState(0);
  const Title = selectedId ? 'h2' : 'h1';
  const loadState = getLoadState(listQuery);
  const { data, isFetching, refetch } = listQuery;

  // 백엔드는 검색해도 고정 글을 모두 준다. 검색 결과 위에는 올리지 않는다
  const pinnedPosts = search === '' ? (data?.pinnedData ?? []) : [];
  const posts = (data?.data ?? []).filter(({ id }) => !pinnedPosts.some((post) => post.id === id));
  const isEmpty = loadState === 'ready' && pinnedPosts.length + posts.length === 0;

  const clearSearch = () => {
    setSearchKey((key) => key + 1);
    onSearch('');
  };

  return (
    <section
      aria-label={`${menu.name} 목록`}
      className={cn(
        'min-h-0 min-w-0 flex-col bg-card md:flex md:overflow-hidden md:rounded-xl',
        selectedId ? 'hidden' : 'flex',
      )}
    >
      <div className="flex min-h-15 items-center justify-between gap-2 px-6 pt-4 md:px-5">
        <Title className="text-title md:text-heading">
          <MenuTitle group={group} current={menu} />
        </Title>
        {canWrite && (
          <Link
            to={`/board/${board}/create`}
            className={buttonVariants({ variant: 'secondary', className: 'shrink-0' })}
          >
            글쓰기
          </Link>
        )}
      </div>
      <div className="px-6 pt-3 pb-3 md:px-5">
        <BoardSearch key={searchKey} onSearch={onSearch} />
      </div>

      {/* 쪽을 넘기거나 검색하면 목록의 맨 위부터 보여 준다 */}
      <div key={`${page}/${search}`} className="flex min-h-0 flex-1 flex-col md:overflow-y-auto">
        {loadState === 'loading' && (
          <ul role="status" aria-label="글 목록을 불러오는 중" className="px-3 md:px-2.5">
            {SKELETON_ROWS.map((key) => (
              <li
                key={key}
                className="flex min-h-17 animate-pulse items-center gap-3 px-3 motion-reduce:animate-none"
              >
                <span className="size-10 shrink-0 rounded-md bg-muted" />
                <span className="flex-1">
                  <span className="block h-4 w-4/5 rounded-sm bg-muted" />
                  <span className="mt-2 block h-3.5 w-2/5 rounded-sm bg-muted" />
                </span>
              </li>
            ))}
          </ul>
        )}
        {loadState === 'error' && (
          <LoadError label="글 목록을" isRetrying={isFetching} onRetry={() => refetch()} />
        )}
        {isEmpty &&
          (search ? (
            <StateMessage
              icon={SearchX}
              title={`‘${search}’ 글을 찾지 못했어요`}
              description="낱말을 줄이거나 다르게 적어 보세요."
            >
              <Button variant="secondary" onClick={clearSearch}>
                검색어 지우기
              </Button>
            </StateMessage>
          ) : (
            <StateMessage
              icon={menu.icon}
              tone={menu.tone}
              title="아직 글이 없어요"
              description={canWrite ? '첫 글을 남겨 보세요.' : '글이 올라오면 여기에 보여요.'}
            >
              {canWrite && (
                <Link
                  to={`/board/${board}/create`}
                  className={buttonVariants({ variant: 'secondary' })}
                >
                  첫 글 쓰기
                </Link>
              )}
            </StateMessage>
          ))}
        {loadState === 'ready' && !isEmpty && (
          <ul className="px-3 md:px-2.5">
            {pinnedPosts.map((post) => (
              <BoardListItem
                key={post.id}
                board={board}
                post={post}
                isPinned
                isSelected={String(post.id) === selectedId}
              />
            ))}
            {posts.map((post) => (
              <BoardListItem
                key={post.id}
                board={board}
                post={post}
                isSelected={String(post.id) === selectedId}
              />
            ))}
          </ul>
        )}
      </div>

      {data && !isEmpty && data.pageInfo.totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPage={data.pageInfo.totalPages}
          onPageChange={onPageChange}
        />
      )}
    </section>
  );
};

export default BoardListPane;
