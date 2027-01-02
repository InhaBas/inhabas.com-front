import { Pin } from 'lucide-react';

import BoardListItem from '@/components/board/BoardListItem';
import StateMessage from '@/components/common/StateMessage';
import { type Board, getBoardMenu } from '@/constants/boards';
import type { boardListResponseInterface } from '@/types/TypeBoard';

interface BoardStartPaneProps {
  board: Board;
  list?: boardListResponseInterface;
}

// 글을 고르기 전의 본문 자리. 고정 글이 있으면 먼저 읽게 권한다
const BoardStartPane = ({ board, list }: BoardStartPaneProps) => {
  const menu = getBoardMenu(board);
  const pinnedPosts = list?.pinnedData ?? [];

  // 목록을 아직 못 받았거나 글이 하나도 없으면 목록 쪽 안내만 보여 준다
  if (!list || pinnedPosts.length + list.data.length === 0) return null;

  if (pinnedPosts.length === 0) {
    return (
      <StateMessage
        icon={menu.icon}
        tone={menu.tone}
        title="읽을 글을 골라 주세요"
        description="목록에서 글을 누르면 여기에 보여요."
      />
    );
  }

  return (
    <StateMessage
      icon={Pin}
      tone="bg-secondary text-secondary-foreground"
      title={board === 'notice' ? '꼭 읽어 둘 공지예요' : '먼저 읽어 보세요'}
      description="운영진이 고정한 글을 모았어요."
    >
      <ul className="mx-auto max-w-130 rounded-xl bg-muted p-2 text-left">
        {pinnedPosts.map((post) => (
          <BoardListItem key={post.id} board={board} post={post} isPinned />
        ))}
      </ul>
    </StateMessage>
  );
};

export default BoardStartPane;
