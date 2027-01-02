import { ChevronRight, Pin } from 'lucide-react';
import { Link } from 'react-router-dom';

import { type Board, getBoardMenu } from '@/constants/boards';
import { DateFunction } from '@/functions/dateFunction';
import { cn } from '@/lib/utils';
import type { boardListInterface } from '@/types/TypeBoard';

interface BoardListItemProps {
  board: Board;
  post: boardListInterface;
  isPinned?: boolean;
  isSelected?: boolean;
}

// 글 목록의 한 줄
const BoardListItem = ({ board, post, isPinned, isSelected }: BoardListItemProps) => {
  const { formatDateDay } = DateFunction();
  const menu = getBoardMenu(board);
  const Icon = isPinned ? Pin : menu.icon;

  return (
    <li>
      <Link
        to={`/board/${board}/detail/${post.id}`}
        aria-current={isSelected ? 'true' : undefined}
        className="flex min-h-17 items-center gap-3 rounded-lg px-3 py-2.5 -outline-offset-3 hover:bg-accent aria-[current=true]:bg-secondary"
      >
        <span
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-md',
            isPinned ? 'bg-secondary text-secondary-foreground' : menu.tone,
          )}
        >
          <Icon aria-hidden strokeWidth={2.2} className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-label">{post.title}</span>
          <span className="block text-caption text-muted-foreground">
            {isPinned && '고정 · '}
            {post.writerName} · {formatDateDay({ date: post.dateCreated })}
          </span>
        </span>
        <ChevronRight
          aria-hidden
          strokeWidth={2.2}
          className="size-5 shrink-0 text-muted-foreground md:hidden"
        />
      </Link>
    </li>
  );
};

export default BoardListItem;
