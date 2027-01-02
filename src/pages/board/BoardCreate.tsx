import { useQuery } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import BoardForm from '@/components/board/BoardForm';
import LazyFallback from '@/components/common/LazyFallback';
import LoadError from '@/components/common/LoadError';
import StateMessage from '@/components/common/StateMessage';
import { buttonVariants } from '@/components/ui/button';
import { type Board, getBoardMenu } from '@/constants/boards';
import { useBoardAccess } from '@/hooks/useBoardAccess';
import { useMemberId } from '@/hooks/useMemberId';
import { boardQueries } from '@/queries/board';
import { getLoadState } from '@/queries/loadState';

// 글쓰기(/create)와 글 수정(/update/:id) 화면
const BoardCreate = ({ board }: { board: Board }) => {
  const { id } = useParams();
  const isEditing = id !== undefined;
  const { isChecking, isGuest, isStaffOnly, canWrite } = useBoardAccess(board);
  const memberId = useMemberId();
  const { name } = getBoardMenu(board);

  // 로그인을 확인한 뒤에 부른다. 수정 주소로 바로 들어와도 작성자인지 알 수 있다
  const detailQuery = useQuery({
    ...boardQueries.detail({ board, id: id ?? '', auth: true }),
    enabled: isEditing && !isChecking && !isGuest,
  });
  // 본문 화면의 캐시는 오래됐을 수 있어 이 화면에서 새로 받은 글로만 폼을 채운다
  const post = detailQuery.isFetchedAfterMount ? detailQuery.data : undefined;

  const renderContent = () => {
    if (isGuest) {
      return (
        <StateMessage
          icon={Lock}
          title="로그인이 필요해요"
          description="로그인하면 글을 쓸 수 있어요."
        >
          <Link to="/login" className={buttonVariants({ variant: 'secondary' })}>
            로그인하기
          </Link>
        </StateMessage>
      );
    }
    if (!isChecking && !isEditing) {
      return canWrite ? (
        <BoardForm board={board} />
      ) : (
        <StateMessage
          icon={Lock}
          title="글을 쓸 수 없어요"
          description={
            isStaffOnly
              ? `${name}에는 운영진만 글을 써요.`
              : `${name}에는 활동회원부터 글을 쓸 수 있어요.`
          }
        >
          <Link to={`/board/${board}`} className={buttonVariants({ variant: 'secondary' })}>
            목록 보기
          </Link>
        </StateMessage>
      );
    }
    if (post && post.writerId !== memberId) {
      return (
        <StateMessage icon={Lock} title="내가 쓴 글만 고칠 수 있어요">
          <Link
            to={`/board/${board}/detail/${id}`}
            className={buttonVariants({ variant: 'secondary' })}
          >
            글 보기
          </Link>
        </StateMessage>
      );
    }
    if (post) return <BoardForm key={id} board={board} post={post} />;
    if (getLoadState(detailQuery) === 'error') {
      return (
        <LoadError
          label="글을"
          isRetrying={detailQuery.isFetching}
          onRetry={() => detailQuery.refetch()}
        />
      );
    }
    return <LazyFallback label="글을" failed={false} />;
  };

  return (
    <main className="tw-base w-full bg-background md:min-h-[calc(100dvh-4rem)] md:bg-muted md:p-3 xl:p-4">
      <div className="mx-auto max-w-240 bg-card px-6 py-6 md:rounded-xl md:p-8">
        <h1 className="mb-6 text-title">{isEditing ? '글 수정' : `${name} 글쓰기`}</h1>
        {renderContent()}
      </div>
    </main>
  );
};

export default BoardCreate;
