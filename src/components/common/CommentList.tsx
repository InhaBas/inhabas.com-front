import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import CommentItem from '@/components/common/CommentItem';
import LoadError from '@/components/common/LoadError';
import { useMemberId } from '@/hooks/useMemberId';
import { isLoadFailure } from '@/queries/apiErrorEffects';
import { commentQueries } from '@/queries/comment';
import type { commentListInterface, commentPropsInterface } from '@/types/TypeCommon';

// 삭제된 댓글은 자리만 남아 있으므로 세지 않는다
const countComments = (comments: commentListInterface[]): number =>
  comments.reduce(
    (count, { isDeleted, childrenComment }) =>
      count + (isDeleted ? 0 : 1) + countComments(childrenComment ?? []),
    0,
  );

interface CommentListProps extends commentPropsInterface {
  // 답글을 쓸 수 있는지. 댓글 권한이 더 좁은 게시판(장학회)에서 정한다
  canReply?: boolean;
}

const CommentList = ({ boardId, menuId, token, canReply = true }: CommentListProps) => {
  // 공개 게시판(token === false)은 토큰 없이 조회한다
  const {
    data: comments,
    error,
    refetch,
  } = useQuery(commentQueries.list({ menuId, boardId, auth: token !== false }));
  const userId = useMemberId();
  // 답글 입력칸과 수정 입력칸은 목록 전체에서 하나씩만 연다
  const [replyingId, setReplyingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  // 첫 조회 중에는 아무것도 그리지 않는다. 실패했을 때도 그리지 않으면 댓글이 없는 글로 보인다
  if (!comments) {
    return isLoadFailure(error) ? <LoadError label="댓글을" onRetry={() => refetch()} /> : null;
  }

  return (
    <section aria-label="댓글" className="mb-4 w-full min-w-0">
      <h2 className="border-t border-border pt-6 pb-2 text-heading">
        댓글 {countComments(comments)}개
      </h2>
      <ul>
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            depth={0}
            boardId={boardId}
            menuId={menuId}
            userId={userId}
            canReply={canReply}
            replyingId={replyingId}
            editingId={editingId}
            onReplyingChange={setReplyingId}
            onEditingChange={setEditingId}
          />
        ))}
      </ul>
    </section>
  );
};

export default CommentList;
