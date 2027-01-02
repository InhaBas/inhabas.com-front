import { User } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

interface AvatarProps {
  src?: string | null;
  // 크기를 정하는 클래스
  className?: string;
}

// 둥근 얼굴 사진. 사진이 없거나 불러오지 못하면 사람 아이콘을 보여 준다. 이름은 늘 옆에 글로 적으므로 alt를 비운다
const Avatar = ({ src, className }: AvatarProps) => {
  const [failedSrc, setFailedSrc] = useState<string>();

  return (
    <span
      className={cn(
        'grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-foreground-sub',
        className,
      )}
    >
      {src && src !== failedSrc ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFailedSrc(src)}
          className="size-full object-cover"
        />
      ) : (
        <User aria-hidden strokeWidth={2.2} className="size-1/2" />
      )}
    </span>
  );
};

export default Avatar;
