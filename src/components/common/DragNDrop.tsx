import { useMutation } from '@tanstack/react-query';
import { Camera, Upload } from 'lucide-react';
import { type DragEvent, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSetRecoilState } from 'recoil';

import AttachmentRow, { type Attachment } from '@/components/common/AttachmentRow';
import AttachmentTile from '@/components/common/AttachmentTile';
import { notify } from '@/lib/notify';
import { cn } from '@/lib/utils';
import { fileMutations } from '@/queries/file';
import { fileIdList } from '@/recoil/backState';
import { selectedFile } from '@/recoil/frontState';

// 이미 서버에 올라가 있는 파일 (수정 시 기존 첨부)
export interface UploadedFile {
  id: string;
  name: string;
  url: string;
  type?: string;
}

interface DragNDropProps {
  single?: boolean;
  onlyImg?: boolean;
  // 고르자마자 서버에 올리고, 받은 id를 fileIdList에 넣는다
  fileFetch?: boolean;
  // 사진만 받는 좁은 자리에서 줄 목록 대신 정사각형 미리보기로 보여 준다
  tiles?: boolean;
  // 쓰지 않는다. 올릴 메뉴는 주소로 정한다. 화면을 옮길 때 넘기는 쪽과 함께 지운다
  menuId?: number;
  // 마운트 시 목록에 보여줄 기존 파일
  initialFiles?: UploadedFile[];
  // 사진 추가 버튼(tiles)을 설명하는 글의 id
  describedBy?: string;
  // 올리지 못한 파일이 목록에 남아 있는지가 바뀔 때 부른다
  onFailedChange?: (hasFailed: boolean) => void;
}

const MAX_FILE_SIZE = 1024 * 1024 * 20;

const IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];

const DOCUMENT_TYPES = [
  'application/vnd.ms-excel', // xls
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
  'application/msword', // doc
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // docx
  'application/vnd.ms-powerpoint', // ppt
  'application/vnd.openxmlformats-officedocument.presentationml.presentation', // pptx
  'text/plain', // txt
  'application/pdf', // pdf
  'application/zip', // zip
  'application/x-zip-compressed', // zip
  'text/csv', // csv
];

// 첨부를 올릴 메뉴 번호
const MENU_IDS: Partial<Record<string, number>> = {
  introduce: 1,
  activity: 2,
  honor: 3,
  'board/notice': 4,
  'board/opensource': 8,
  'bank/support': 14,
  bank: 15,
  'board/alpha': 16,
  'board/beta': 17,
  'board/sponsor': 21,
  'board/usage': 22,
};

const getMenuId = (pathname: string) => {
  const [first, second] = pathname.split('/').slice(1);
  return MENU_IDS[`${first}/${second}`] ?? MENU_IDS[first] ?? 0;
};

const isImageFile = ({ type }: { type?: string }) => IMAGE_TYPES.includes(type ?? '');

const toAttachment = (file: UploadedFile): Attachment => ({
  key: file.id,
  name: file.name,
  imageUrl: isImageFile(file) ? file.url : undefined,
  id: file.id,
  status: 'ready',
});

const DragNDrop = ({
  single,
  onlyImg,
  fileFetch,
  tiles,
  initialFiles,
  describedBy,
  onFailedChange,
}: DragNDropProps) => {
  const [attachments, setAttachments] = useState(() => (initialFiles ?? []).map(toAttachment));
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // 지금 목록에 있는 첨부의 key. 올리는 중에 지운 파일을 가려낸다
  const activeKeysRef = useRef(new Set(attachments.map(({ key }) => key)));
  const objectUrlsRef = useRef<string[]>([]);
  // 부르는 화면이 제출할 때 읽는 전역 목록
  const setSelectedFiles = useSetRecoilState(selectedFile);
  const setFileIds = useSetRecoilState<string[]>(fileIdList);
  const uploadMutation = useMutation(fileMutations.upload());
  const menuId = getMenuId(useLocation().pathname);

  // 고른 파일이 다음에 여는 화면에 남지 않게 비운다
  useEffect(() => {
    const objectUrls = objectUrlsRef.current;
    const activeKeys = activeKeysRef.current;
    return () => {
      activeKeys.clear();
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
      setSelectedFiles([]);
    };
  }, [setSelectedFiles]);

  const hasFailed = attachments.some(({ status }) => status === 'failed');
  useEffect(() => {
    onFailedChange?.(hasFailed);
  }, [hasFailed, onFailedChange]);

  const updateAttachment = (key: string, changes: Partial<Attachment>) =>
    setAttachments((prev) =>
      prev.map((item) => (item.key === key ? { ...item, ...changes } : item)),
    );

  // 파일마다 요청을 하나씩 보낸다. mutate의 콜백은 마지막 호출에만 불리므로 mutateAsync를 쓴다.
  // 실패 알림은 공통 handleMutationError가 띄우고, 여기서는 어느 파일인지 목록에 표시한다
  const upload = ({ key, file }: Attachment) => {
    if (!file) return;
    const body = new FormData();
    body.append('file', file);
    uploadMutation.mutateAsync({ menuId, body }).then(
      ({ id }) => {
        if (!activeKeysRef.current.has(key)) return;
        updateAttachment(key, { id, status: 'ready' });
        setFileIds((prev) => [...prev, id]);
      },
      () => updateAttachment(key, { status: 'failed' }),
    );
  };

  const removeAttachments = (targets: Attachment[]) => {
    const isTarget = (key: string) => targets.some((target) => target.key === key);
    targets.forEach(({ key }) => activeKeysRef.current.delete(key));
    setAttachments((prev) => prev.filter(({ key }) => !isTarget(key)));
    setFileIds((prev) => prev.filter((id) => !targets.some((target) => target.id === id)));
    setSelectedFiles((prev) =>
      prev.filter(
        (file) =>
          !targets.some((target) => (target.file ? target.file === file : target.id === file.id)),
      ),
    );
  };

  const addFiles = (fileList: FileList | null) => {
    const files = Array.from(fileList ?? []).slice(0, single ? 1 : undefined);

    if (files.some(({ size }) => size > MAX_FILE_SIZE)) {
      notify.error('파일을 올리지 못했어요', {
        description: '20MB보다 작은 파일을 골라 주세요.',
      });
      return;
    }

    const accepted = files.filter(
      (file) => isImageFile(file) || (!onlyImg && DOCUMENT_TYPES.includes(file.type)),
    );
    if (accepted.length < files.length) {
      notify.error('올릴 수 없는 파일이 있어요', {
        description: onlyImg
          ? 'JPG, PNG, GIF 사진만 올릴 수 있어요.'
          : '사진, PDF, 오피스 문서, TXT, CSV, ZIP 파일만 올릴 수 있어요.',
      });
    }
    if (accepted.length === 0) return;

    const added = accepted.map((file): Attachment => {
      const imageUrl = isImageFile(file) ? URL.createObjectURL(file) : undefined;
      if (imageUrl) objectUrlsRef.current.push(imageUrl);
      return {
        key: crypto.randomUUID(),
        name: file.name,
        imageUrl,
        file,
        status: fileFetch ? 'uploading' : 'ready',
      };
    });

    if (single) removeAttachments(attachments);
    added.forEach(({ key }) => activeKeysRef.current.add(key));
    setAttachments((prev) => [...prev, ...added]);
    setSelectedFiles((prev) => [...prev, ...accepted]);
    if (fileFetch) added.forEach(upload);
  };

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    addFiles(event.dataTransfer.files);
  };

  return (
    // 첨부 목록 위에 놓아도 받는다. 받지 않으면 브라우저가 파일을 열어 쓰던 글이 사라진다
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        // 안쪽 요소 사이를 지나갈 때도 불린다
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false);
      }}
      onDrop={handleDrop}
      className="tw-base w-full min-w-0"
    >
      <input
        ref={inputRef}
        type="file"
        hidden
        multiple={!single}
        accept={onlyImg ? IMAGE_TYPES.join(',') : undefined}
        onChange={(event) => {
          addFiles(event.target.files);
          // 지운 파일을 다시 골라도 change가 일어나게 한다
          event.target.value = '';
        }}
      />
      {tiles ? (
        <ul aria-label="첨부한 사진" className="flex flex-wrap gap-3">
          {attachments.map((attachment) => (
            <AttachmentTile
              key={attachment.key}
              attachment={attachment}
              onRemove={() => removeAttachments([attachment])}
            />
          ))}
          <li>
            <button
              type="button"
              data-field-focus
              aria-describedby={describedBy}
              onClick={() => inputRef.current?.click()}
              className={cn(
                'flex size-22 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-transparent bg-secondary text-badge text-secondary-foreground',
                isDragging && 'border-primary',
              )}
            >
              <Camera aria-hidden strokeWidth={2.2} className="size-5.5" />
              사진 추가
            </button>
          </li>
        </ul>
      ) : (
        <>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={cn(
              'flex w-full cursor-pointer flex-col items-center gap-1 rounded-lg border-2 border-dashed border-border px-4 py-6 text-center hover:bg-accent',
              isDragging && 'border-primary bg-secondary',
            )}
          >
            <Upload aria-hidden strokeWidth={2.2} className="mb-1 size-6 text-muted-foreground" />
            <span className="text-label">파일을 끌어다 놓거나 눌러서 골라 주세요</span>
            <span className="text-caption text-muted-foreground">
              {onlyImg ? 'JPG, PNG, GIF 사진 · 20MB까지' : '파일 하나에 20MB까지'}
            </span>
          </button>

          {attachments.length > 0 && (
            <ul aria-label="첨부한 파일" className="mt-2">
              {attachments.map((attachment) => (
                <AttachmentRow
                  key={attachment.key}
                  attachment={attachment}
                  onRemove={() => removeAttachments([attachment])}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
};

export default DragNDrop;
