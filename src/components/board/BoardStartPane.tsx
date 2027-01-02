import StateMessage from '@/components/common/StateMessage';
import { type Board, getBoardMenu } from '@/constants/boards';
import type { boardListResponseInterface } from '@/types/TypeBoard';

interface BoardStartPaneProps {
  board: Board;
  list?: boardListResponseInterface;
}

// 글을 고르기 전의 본문 자리. 고정 글은 목록 맨 위에 있으므로 여기에 다시 적지 않는다
const BoardStartPane = ({ board, list }: BoardStartPaneProps) => {
  const menu = getBoardMenu(board);

  // 목록을 아직 못 받았거나 글이 하나도 없으면 목록 쪽 안내만 보여 준다
  if (!list || (list.pinnedData ?? []).length + list.data.length === 0) return null;

  return (
    <StateMessage
      icon={menu.icon}
      tone={menu.tone}
      title="읽을 글을 골라 주세요"
      description="목록에서 글을 누르면 여기에 보여요."
    />
  );
};

export default BoardStartPane;
