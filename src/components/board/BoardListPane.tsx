import { SearchX } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import BoardListItem from '@/components/board/BoardListItem';
import BoardSearch from '@/components/board/BoardSearch';
import LoadError from '@/components/common/LoadError';
import MenuTitle from '@/components/common/MenuTitle';
import Pagination from '@/components/common/Pagination';
import StateMessage from '@/components/common/StateMessage';
import { Button, buttonVariants } from '@/components/ui/button';
import { type Board, getBoardMenu } from '@/constants/boards';
import type { useBoardList } from '@/hooks/useBoardList';
import { cn } from '@/lib/utils';
import { getLoadState } from '@/queries/loadState';
import type { NavGroup } from '@/types/TypeCommon';

const SKELETON_ROWS = Array.from({ length: 6 }, (_, index) => `skeleton-${index}`);

interface BoardListPaneProps {
  board: Board;
  group: NavGroup;
  list: ReturnType<typeof useBoardList>;
  // 지금 읽는 글. 없으면 목록만 보고 있다
  selectedId?: string;
  canWrite: boolean;
}

// 제목, 검색, 글 목록, 페이지 이동. 모바일에서 글을 읽는 동안에는 숨긴다
const BoardListPane = ({ board, group, list, selectedId, canWrite }: BoardListPaneProps) => {
  const menu = getBoardMenu(board);
  const { listQuery, page, search, searchKey, changePage, submitSearch, clearSearch } = list;
  const scrollRef = useRef<HTMLDivElement>(null);
  const Title = selectedId ? 'h2' : 'h1';
  const loadState = getLoadState(listQuery);
  const { data, isFetching, isPlaceholderData, refetch } = listQuery;

  // 백엔드는 검색해도 고정 글을 모두 준다. 검색 결과 위에는 올리지 않는다
  const pinnedPosts = search === '' ? (data?.pinnedData ?? []) : [];
  const posts = (data?.data ?? []).filter(({ id }) => !pinnedPosts.some((post) => post.id === id));
  const isEmpty = loadState === 'ready' && pinnedPosts.length + posts.length === 0;

  // 새로 보여 준 쪽에 읽는 글이 있는데 아래로 밀려 안 보이면 보이는 곳까지 내린다
  const isSettled = loadState === 'ready' && !isPlaceholderData;
  useEffect(() => {
    const scroller = scrollRef.current;
    const selected = scroller?.querySelector('[aria-current="true"]');
    if (!isSettled || !scroller || !selected) return;
    const hiddenHeight =
      selected.getBoundingClientRect().bottom - scroller.getBoundingClientRect().bottom;
    if (hiddenHeight > -40) scroller.scrollTop += hiddenHeight + scroller.clientHeight / 2;
  }, [page, search, isSettled]);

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
        <BoardSearch key={searchKey} onSearch={submitSearch} />
      </div>

      {/* 쪽을 넘기거나 검색하면 목록의 맨 위부터 보여 준다 */}
      <div
        key={`${page}/${search}`}
        ref={scrollRef}
        className="flex min-h-0 flex-1 flex-col md:overflow-y-auto"
      >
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
        {/* 아래에 글이 더 있으면 마지막 줄이 흐려 보인다. 끝까지 내리면 빈 자리에 놓여 글을 가리지 않는다 */}
        <div
          aria-hidden
          className="pointer-events-none sticky bottom-0 hidden h-12 shrink-0 bg-linear-to-t from-card to-transparent md:block"
        />
      </div>

      {data && !isEmpty && data.pageInfo.totalPages > 1 && (
        <div className="md:border-t">
          <Pagination
            currentPage={page}
            totalPage={data.pageInfo.totalPages}
            onPageChange={changePage}
          />
        </div>
      )}
    </section>
  );
};

export default BoardListPane;
