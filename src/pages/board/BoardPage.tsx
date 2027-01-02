import { useQuery } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

import BoardListPane from '@/components/board/BoardListPane';
import BoardStartPane from '@/components/board/BoardStartPane';
import SideMenu from '@/components/common/SideMenu';
import StateMessage from '@/components/common/StateMessage';
import { type Board } from '@/constants/boards';
import { findCurrentGroup } from '@/constants/navMenu';
import { useBoardAccess } from '@/hooks/useBoardAccess';
import { cn } from '@/lib/utils';
import BoardDetail from '@/pages/board/BoardDetail';
import { boardQueries } from '@/queries/board';

const BOARD_PAGE_SIZE = 10;

/*
  게시판 화면. 넓은 화면은 메뉴+목록+본문, 태블릿은 목록+본문, 모바일은 주소에 따라 목록이나 본문 하나만 보인다.
  목록 주소와 본문 주소가 이 화면 하나를 함께 쓰므로 글을 골라도 쪽과 검색어가 남는다
*/
const BoardPage = ({ board }: { board: Board }) => {
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState(''); // 제출한 검색어
  const { isChecking, canRead, canWrite } = useBoardAccess(board);
  const group = findCurrentGroup(`/board/${board}`);

  const listQuery = useQuery({
    ...boardQueries.list({ board, page, size: BOARD_PAGE_SIZE, search }),
    enabled: canRead,
  });

  // 마지막 쪽의 글을 모두 지우면 그 쪽이 없어진다. 남은 마지막 쪽을 보여 준다
  const lastPage = Math.max(1, listQuery.data?.pageInfo.totalPages ?? page);
  if (!listQuery.isPlaceholderData && page > lastPage) setPage(lastPage);

  const handleSearch = (term: string) => {
    setSearch(term);
    setPage(1);
  };

  return (
    <main className="tw-base grid w-full bg-background md:h-[calc(100dvh-4rem)] md:min-h-120 md:grid-cols-[350px_minmax(0,1fr)] md:gap-3 md:bg-muted md:p-3 xl:grid-cols-[216px_430px_minmax(0,1fr)] xl:gap-4 xl:p-4">
      <SideMenu group={group} />
      {!isChecking && !canRead ? (
        <section className="flex bg-card md:col-span-2 md:rounded-xl">
          <StateMessage
            icon={Lock}
            title="부원만 볼 수 있어요"
            description="가입을 승인받으면 볼 수 있어요."
          />
        </section>
      ) : (
        <>
          <BoardListPane
            board={board}
            group={group}
            listQuery={listQuery}
            page={page}
            search={search}
            selectedId={id}
            canWrite={canWrite}
            onPageChange={setPage}
            onSearch={handleSearch}
          />
          {/* key가 바뀌면 새 글을 맨 위부터 보여 준다 */}
          <div
            key={id}
            className={cn(
              'min-h-0 min-w-0 flex-col bg-card md:flex md:overflow-y-auto md:rounded-xl',
              id ? 'flex' : 'hidden',
            )}
          >
            {id ? (
              <BoardDetail board={board} id={id} />
            ) : (
              <BoardStartPane board={board} list={listQuery.data} />
            )}
          </div>
        </>
      )}
    </main>
  );
};

export default BoardPage;
