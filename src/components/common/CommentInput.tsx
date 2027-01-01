import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { notify } from '@/lib/notify';
import { commentMutations } from '@/queries/comment';
import type { commentPropsInterface } from '@/types/TypeCommon';

// 댓글 쓰기. parentId가 있으면 그 댓글의 답글을 쓴다
const CommentInput = ({ boardId, menuId, parentId }: commentPropsInterface) => {
  const [content, setContent] = useState('');
  const createMutation = useMutation(commentMutations.create());
  const isReply = parentId !== undefined;
  const noun = isReply ? '답글' : '댓글';

  const submit = () => {
    if (content.trim() === '') {
      notify.error(`${noun}을 입력해 주세요`);
      return;
    }

    // 댓글 목록 재조회는 뮤테이션의 무효화가 맡는다
    createMutation.mutate(
      { menuId, boardId, body: { parentCommentId: parentId ?? null, content } },
      { onSuccess: () => setContent('') },
    );
  };

  return (
    <div className="tw-base flex w-full flex-col items-end gap-2">
      <Textarea
        aria-label={`${noun} 내용`}
        placeholder={`${noun}을 남겨 보세요`}
        // 답글쓰기를 눌러 열린 입력칸이므로 바로 쓸 수 있게 한다
        autoFocus={isReply}
        value={content}
        onChange={(event) => setContent(event.target.value)}
      />
      <Button
        variant={isReply ? 'secondary' : 'primary'}
        loading={createMutation.isPending}
        onClick={submit}
      >
        {noun} 올리기
      </Button>
    </div>
  );
};

export default CommentInput;
