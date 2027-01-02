import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import CommentInput from '@/components/common/CommentInput';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { DateFunction } from '@/functions/dateFunction';
import { askConfirm } from '@/lib/confirm';
import { notify } from '@/lib/notify';
import { cn } from '@/lib/utils';
import { commentMutations } from '@/queries/comment';
import type { commentListInterface } from '@/types/TypeCommon';

interface CommentItemProps {
  comment: commentListInterface;
  // 답글이 달린 댓글. 최상위 댓글이면 없다
  parent?: commentListInterface;
  depth: number;
  boardId?: string;
  menuId?: number;
  userId?: number;
  canReply: boolean;
  replyingId: number | null;
  editingId: number | null;
  onReplyingChange: (id: number | null) => void;
  onEditingChange: (id: number | null) => void;
}

// 깊어질 때마다 들여 쓰되, 좁은 화면에서 글 자리가 없어지지 않게 멈춘다
const getIndent = (depth: number) => {
  if (depth <= 2) return 'pl-4 md:pl-8';
  if (depth <= 4) return 'md:pl-8';
  return '';
};

// 댓글 하나와 거기 달린 답글
const CommentItem = ({ comment, parent, depth, ...shared }: CommentItemProps) => {
  const {
    boardId,
    menuId,
    userId,
    canReply,
    replyingId,
    editingId,
    onReplyingChange: setReplyingId,
    onEditingChange: setEditingId,
  } = shared;
  const { id, content, writer, dateUpdated, isDeleted, childrenComment = [] } = comment;
  const { formatDateMinute } = DateFunction();
  const { isAuthorizedOverVice, isAuthorizedOverDeactivate } = GetRoleAuthorization();
  const [draft, setDraft] = useState(content);
  const updateMutation = useMutation(commentMutations.update());
  const deleteMutation = useMutation(commentMutations.delete());

  const isMine = userId === writer.id;
  const isReplying = replyingId === id;
  const isEditing = editingId === id;
  const isMutating = updateMutation.isPending || deleteMutation.isPending;

  const startEditing = () => {
    setDraft(content);
    setEditingId(id);
  };

  const updateComment = () => {
    if (draft.trim() === '') {
      notify.error('댓글을 입력해 주세요');
      return;
    }
    updateMutation.mutate(
      { id, content: draft, menuId, boardId },
      { onSuccess: () => setEditingId(null) },
    );
  };

  const deleteComment = async () => {
    if (isMutating) return;
    const confirmed = await askConfirm({
      title: '이 댓글을 삭제할까요?',
      description: '삭제하면 되돌릴 수 없어요.',
      confirmLabel: '삭제하기',
      destructive: true,
    });
    if (confirmed) deleteMutation.mutate({ id, menuId, boardId });
  };

  return (
    <li className={cn(depth > 0 && getIndent(depth))}>
      <article className="py-4">
        <div className="flex items-center gap-3">
          <img
            src={writer.pictureUrl || '/images/default_profile.png'}
            alt=""
            className="size-10 shrink-0 rounded-md bg-muted object-cover"
          />
          <div className="min-w-0">
            <p className="text-label">
              {writer.name}
              {writer.major && (
                <span className="ml-2 text-caption font-normal text-muted-foreground">
                  {writer.major}
                </span>
              )}
            </p>
            <p className="text-caption text-muted-foreground">
              {formatDateMinute({ date: String(dateUpdated) })}
            </p>
          </div>
        </div>

        {parent && (
          <p className="mt-3 truncate text-caption text-muted-foreground">
            <span className="text-secondary-foreground">@{parent.writer.name}</span>{' '}
            {parent.content}
          </p>
        )}

        {isEditing ? (
          <div className="mt-3 flex flex-col items-end gap-2">
            <Textarea
              aria-label="댓글 내용"
              autoFocus
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <div className="flex gap-2">
              <Button variant="muted" onClick={() => setEditingId(null)}>
                취소
              </Button>
              <Button variant="secondary" loading={isMutating} onClick={updateComment}>
                저장하기
              </Button>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-body whitespace-pre-wrap text-foreground">{content}</p>
        )}

        {isAuthorizedOverDeactivate && !isDeleted && !isEditing && (
          <div className="mt-2 flex gap-1">
            {canReply && (
              <Button
                variant="muted"
                aria-expanded={isReplying}
                onClick={() => setReplyingId(isReplying ? null : id)}
              >
                답글쓰기
              </Button>
            )}
            {isMine && (
              <Button variant="ghost" disabled={isMutating} onClick={startEditing}>
                수정
              </Button>
            )}
            {(isMine || isAuthorizedOverVice) && (
              <Button variant="ghost" disabled={isMutating} onClick={deleteComment}>
                삭제
              </Button>
            )}
          </div>
        )}

        {isReplying && (
          <div className="mt-3">
            <CommentInput boardId={boardId} menuId={menuId} parentId={id} />
          </div>
        )}
      </article>

      {childrenComment.length > 0 && (
        <ul>
          {childrenComment.map((child) => (
            <CommentItem
              key={child.id}
              comment={child}
              parent={comment}
              depth={depth + 1}
              {...shared}
            />
          ))}
        </ul>
      )}
    </li>
  );
};

export default CommentItem;
