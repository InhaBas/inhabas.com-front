import { useMutation, useQuery } from '@tanstack/react-query';
import { ChevronLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import { isPublicBoard } from '@/api/board';
import PostAttachments from '@/components/board/PostAttachments';
import CommentInput from '@/components/common/CommentInput';
import CommentList from '@/components/common/CommentList';
import LoadError from '@/components/common/LoadError';
import TextViewer from '@/components/common/TextViewer';
import { Button, buttonVariants } from '@/components/ui/button';
import { type Board, DATE_LABELS, getBoardMenu } from '@/constants/boards';
import { DateFunction } from '@/functions/dateFunction';
import { useBoardAccess } from '@/hooks/useBoardAccess';
import { KEEP_LIST_STATE } from '@/hooks/useBoardList';
import { useMemberId } from '@/hooks/useMemberId';
import { askConfirm } from '@/lib/confirm';
import { notify } from '@/lib/notify';
import { cn } from '@/lib/utils';
import { boardMutations, boardQueries } from '@/queries/board';
import { getLoadState } from '@/queries/loadState';

interface BoardDetailProps {
  board: Board;
  id: string;
}

// 글 본문과 댓글
const BoardDetail = ({ board, id }: BoardDetailProps) => {
  const navigate = useNavigate();
  const { formatDateDay, formatDateMinute } = DateFunction();
  const { canRead, canComment, canDeleteAny } = useBoardAccess(board);
  const memberId = useMemberId();
  const { menuId } = getBoardMenu(board);
  const dateLabel = DATE_LABELS[board];
  const isPublic = isPublicBoard(board);

  const detailQuery = useQuery({
    ...boardQueries.detail({ board, id, auth: !isPublic }),
    enabled: canRead,
  });
  const deleteMutation = useMutation(boardMutations.delete());
  const post = detailQuery.data;

  const isMine = post !== undefined && post.writerId === memberId;
  const canDelete = post !== undefined && (isMine || canDeleteAny);

  const deletePost = async () => {
    const confirmed = await askConfirm({
      title: '이 글을 삭제할까요?',
      description: '댓글도 함께 사라지고 되돌릴 수 없어요.',
      confirmLabel: '삭제하기',
      destructive: true,
    });
    if (!confirmed) return;
    deleteMutation.mutate(
      { board, id },
      {
        onSuccess: () => {
          notify.success('글을 삭제했어요');
          navigate(`/board/${board}`, { state: KEEP_LIST_STATE });
        },
      },
    );
  };

  return (
    <>
      <div
        className={cn(
          'flex items-center gap-2 px-2.5 py-1 md:px-6 md:pt-4 md:pb-0',
          !canDelete && 'md:hidden',
        )}
      >
        <Link
          to={`/board/${board}`}
          state={KEEP_LIST_STATE}
          aria-label="목록으로"
          className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'md:hidden' })}
        >
          <ChevronLeft aria-hidden strokeWidth={2.2} />
        </Link>
        <div className="ml-auto flex gap-2">
          {isMine && (
            <Link
              to={`/board/${board}/update/${id}`}
              className={buttonVariants({ variant: 'muted' })}
            >
              수정
            </Link>
          )}
          {canDelete && (
            <Button variant="destructive" loading={deleteMutation.isPending} onClick={deletePost}>
              삭제
            </Button>
          )}
        </div>
      </div>

      {getLoadState(detailQuery) === 'loading' && (
        <div
          role="status"
          aria-label="글을 불러오는 중"
          className="animate-pulse px-6 pt-6 motion-reduce:animate-none"
        >
          <span className="block h-8 w-3/5 rounded-sm bg-muted" />
          <span className="mt-4 block h-4 w-1/4 rounded-sm bg-muted" />
          <span className="mt-10 block h-4 rounded-sm bg-muted" />
          <span className="mt-3 block h-4 w-4/5 rounded-sm bg-muted" />
        </div>
      )}
      {getLoadState(detailQuery) === 'error' && (
        <LoadError
          label="글을"
          isRetrying={detailQuery.isFetching}
          onRetry={() => detailQuery.refetch()}
        />
      )}
      {post && (
        <div className="px-6 pt-3 pb-8 md:pt-6">
          <article>
            <h1 className="text-title">{post.title}</h1>
            <p className="mt-2 text-caption text-muted-foreground">
              {post.writerName} · {formatDateMinute({ date: post.dateCreated })}
            </p>
            {dateLabel && post.dateHistory && (
              <p className="mt-1 text-caption text-muted-foreground">
                {dateLabel} {formatDateDay({ date: post.dateHistory })}
              </p>
            )}
            <div className="mt-6">
              <TextViewer contents={post.content} />
            </div>
            <PostAttachments images={post.images ?? []} files={post.otherFiles ?? []} />
          </article>

          <div className="mt-10">
            <CommentList boardId={id} menuId={menuId} token={!isPublic} canReply={canComment} />
            {canComment && <CommentInput boardId={id} menuId={menuId} />}
          </div>
        </div>
      )}
    </>
  );
};

export default BoardDetail;
