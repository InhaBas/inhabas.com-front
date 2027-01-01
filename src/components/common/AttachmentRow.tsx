import { File as FileIcon, LoaderCircle, X } from 'lucide-react';

import { Button } from '@/components/ui/button';

export interface Attachment {
  key: string;
  name: string;
  imageUrl?: string;
  // 서버가 준 id. 아직 올리지 않았으면 없다
  id?: string;
  // 이 화면에서 새로 고른 파일
  file?: File;
  status: 'ready' | 'uploading' | 'failed';
}

interface AttachmentRowProps {
  attachment: Attachment;
  onRemove: () => void;
}

// 첨부 목록의 한 줄
const AttachmentRow = ({
  attachment: { name, imageUrl, status },
  onRemove,
}: AttachmentRowProps) => (
  <li className="flex min-h-14 items-center gap-3 py-1.5">
    {imageUrl ? (
      <img src={imageUrl} alt="" className="size-11 shrink-0 rounded-md bg-muted object-cover" />
    ) : (
      <span className="grid size-11 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
        <FileIcon aria-hidden strokeWidth={2.2} className="size-5.5" />
      </span>
    )}
    <span className="min-w-0 flex-1">
      <span className="block text-caption text-foreground">{name}</span>
      {status === 'failed' && (
        <span role="alert" className="block text-caption text-destructive">
          올리지 못했어요. 지우고 다시 골라 주세요.
        </span>
      )}
    </span>
    {status === 'uploading' && (
      <span role="status" aria-label={`${name} 올리는 중`}>
        <LoaderCircle
          aria-hidden
          strokeWidth={2.2}
          className="size-5 animate-spin text-muted-foreground motion-reduce:animate-none"
        />
      </span>
    )}
    <Button variant="ghost" size="icon" aria-label={`${name} 지우기`} onClick={onRemove}>
      <X aria-hidden strokeWidth={2.2} />
    </Button>
  </li>
);

export default AttachmentRow;
