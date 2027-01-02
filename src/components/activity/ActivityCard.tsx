import { Image } from 'lucide-react';
import { Link } from 'react-router-dom';

import { formatDotDate } from '@/functions/dateFunction';
import type { ActivityInterface } from '@/types/ibas/TypeIBAS';

interface ActivityCardProps {
  activity: ActivityInterface;
  // 글쓴이와 날짜를 함께 보여 준다
  showMeta?: boolean;
}

// 사진과 제목이 있는 활동 카드
const ActivityCard = ({
  activity: { id, title, thumbnail, writerName, dateCreated },
  showMeta = false,
}: ActivityCardProps) => (
  <Link to={`/activity/detail/${id}`} className="group block rounded-xl">
    <span className="grid aspect-16/11 place-items-center overflow-hidden rounded-xl bg-muted text-muted-foreground">
      {thumbnail ? (
        <img
          src={thumbnail.url}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-200 group-hover:scale-103 motion-reduce:transition-none"
        />
      ) : (
        <Image aria-hidden strokeWidth={2.2} className="size-7" />
      )}
    </span>
    <span className="mx-1 mt-3.5 line-clamp-2 text-body leading-snug font-semibold">{title}</span>
    {showMeta && (
      <span className="mx-1 mt-1 block text-caption text-muted-foreground">
        {writerName} · {formatDotDate(dateCreated)}
      </span>
    )}
  </Link>
);

export default ActivityCard;
