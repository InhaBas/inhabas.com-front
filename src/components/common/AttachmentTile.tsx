import { CircleAlert, LoaderCircle, X } from 'lucide-react';

import type { Attachment } from '@/components/common/AttachmentRow';

interface AttachmentTileProps {
  attachment: Attachment;
  onRemove: () => void;
}

// 첨부한 사진 한 장. 오른쪽 위 버튼으로 뺀다
const AttachmentTile = ({
  attachment: { name, imageUrl, status },
  onRemove,
}: AttachmentTileProps) => (
  <li className="relative size-22">
    <img src={imageUrl} alt={name} className="size-full rounded-lg bg-muted object-cover" />
    {status === 'uploading' && (
      <span
        role="status"
        aria-label={`${name} 올리는 중`}
        className="absolute inset-0 grid place-items-center rounded-lg bg-white/70"
      >
        <LoaderCircle
          aria-hidden
          strokeWidth={2.2}
          className="size-6 animate-spin text-foreground-sub motion-reduce:animate-none"
        />
      </span>
    )}
    {status === 'failed' && (
      <span
        role="alert"
        className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-lg bg-destructive-weak text-center text-badge text-destructive"
      >
        <CircleAlert aria-hidden strokeWidth={2.2} className="size-5" />
        올리지 못했어요
      </span>
    )}
    {/* 보이는 동그라미는 작아도 누르는 자리는 44px이다 */}
    <button
      type="button"
      aria-label={`${name} 빼기`}
      onClick={onRemove}
      className="absolute -top-2.5 -right-2.5 grid size-11 cursor-pointer place-items-center rounded-md"
    >
      <span className="grid size-6.5 place-items-center rounded-full bg-foreground text-white">
        <X aria-hidden strokeWidth={2.2} className="size-4" />
      </span>
    </button>
  </li>
);

export default AttachmentTile;
