import { useQuery } from '@tanstack/react-query';
import { jwtDecode } from 'jwt-decode';
import { useState } from 'react';
import { useRecoilValue } from 'recoil';

import CommentItem from '@/components/common/CommentItem';
import { commentQueries } from '@/queries/comment';
import { tokenAccess } from '@/recoil/backState';
import type {
  commentListInterface,
  commentPropsInterface,
  tokenInterface,
} from '@/types/TypeCommon';

// 삭제된 댓글은 자리만 남아 있으므로 세지 않는다
const countComments = (comments: commentListInterface[]): number =>
  comments.reduce(
    (count, { isDeleted, childrenComment }) =>
      count + (isDeleted ? 0 : 1) + countComments(childrenComment ?? []),
    0,
  );

const CommentList = ({ boardId, menuId, token }: commentPropsInterface) => {
  // 공개 게시판(token === false)은 토큰 없이 조회한다
  const { data: comments } = useQuery(
    commentQueries.list({ menuId, boardId, auth: token !== false }),
  );
  const access = useRecoilValue(tokenAccess);
  const userId = access === 'default' ? undefined : jwtDecode<tokenInterface>(access).memberId;
  // 답글 입력칸과 수정 입력칸은 목록 전체에서 하나씩만 연다
  const [replyingId, setReplyingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  // 첫 조회 중에는 아무것도 그리지 않는다
  if (!comments) return null;

  return (
    <section aria-label="댓글" className="tw-base mb-4 w-full min-w-0">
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
