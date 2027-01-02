import { useMutation } from '@tanstack/react-query';
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';

import type { saveBoardInterface } from '@/api/board';
import DragNDrop from '@/components/common/DragNDrop';
import TextEditor, { type TextEditorHandle } from '@/components/common/TextEditor';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { type Board, DATE_LABELS } from '@/constants/boards';
import { DateFunction } from '@/functions/dateFunction';
import { isEditorChanged, isFileListChanged } from '@/functions/unsavedChanges';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { notify } from '@/lib/notify';
import { boardMutations } from '@/queries/board';
import { fileIdList } from '@/recoil/backState';
import { selectedFile } from '@/recoil/frontState';
import type { boardDetailInterface } from '@/types/TypeBoard';

const MAX_TITLE_LENGTH = 99;

const PIN_OPTIONS = [
  { value: '0', label: '고정 안 함' },
  { value: '1', label: '2주 고정' },
  { value: '2', label: '계속 고정' },
];

/*
  글에 저장된 고정 상태를 고르는 값으로 바꾼다. 그대로 저장해도 고정이 풀리지 않게 한다.
  백엔드는 계속 고정을 2200년까지로 저장한다
*/
const getPinOption = (post?: boardDetailInterface) => {
  if (!post?.isPinned || !post.datePinExpiration) return '0';
  const expiration = new Date(post.datePinExpiration);
  if (expiration < new Date()) return '0';
  return expiration.getFullYear() >= 2200 ? '2' : '1';
};

interface FieldErrorProps {
  id: string;
  children?: ReactNode;
}

const FieldError = ({ id, children }: FieldErrorProps) =>
  children && (
    <p id={id} role="alert" className="mt-2 text-caption text-destructive">
      {children}
    </p>
  );

interface BoardFormProps {
  board: Board;
  // 고칠 글. 없으면 새 글을 쓴다
  post?: boardDetailInterface;
}

// 글쓰기 입력칸. 처음 받은 글로만 채우므로 고치는 동안 글이 다시 조회돼도 쓰던 내용이 남는다
const BoardForm = ({ board, post }: BoardFormProps) => {
  const navigate = useNavigate();
  const { formatDateT } = DateFunction();
  const dateLabel = DATE_LABELS[board];

  const [title, setTitle] = useState(post?.title ?? '');
  const [date, setDate] = useState(post?.dateHistory?.split('T')[0] ?? '');
  const [pinOption, setPinOption] = useState(() => getPinOption(post));
  const [errors, setErrors] = useState<{ title?: string; date?: string; content?: string }>({});
  const titleRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<TextEditorHandle>(null);

  // 기존 첨부. DragNDrop이 읽고 쓰는 전역 목록 두 개도 이 파일들로 시작한다
  const [initialFiles] = useState(() => [...(post?.images ?? []), ...(post?.otherFiles ?? [])]);
  const files = useRecoilValue(selectedFile);
  const setFiles = useSetRecoilState(selectedFile);
  const [fileIds, setFileIds] = useRecoilState(fileIdList);

  useEffect(() => {
    setFiles(initialFiles);
    setFileIds(initialFiles.map((file) => file.id));
    return () => setFileIds([]);
  }, [initialFiles, setFiles, setFileIds]);

  const createMutation = useMutation(boardMutations.create());
  const updateMutation = useMutation(boardMutations.update());
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  useUnsavedChanges(
    () =>
      title !== (post?.title ?? '') ||
      date !== (post?.dateHistory?.split('T')[0] ?? '') ||
      pinOption !== getPinOption(post) ||
      isFileListChanged(files, initialFiles) ||
      isEditorChanged(editorRef.current, post?.content),
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    const content = editorRef.current?.getInstance().getMarkdown() ?? '';
    const today = formatDateT().split('T')[0];
    const nextErrors: typeof errors = {};
    if (title.trim() === '') nextErrors.title = '제목을 적어 주세요.';
    if (dateLabel && date === '') nextErrors.date = `${dateLabel}을 골라 주세요.`;
    else if (dateLabel && date > today) nextErrors.date = '오늘이나 지난 날짜를 골라 주세요.';
    if (content.trim() === '') nextErrors.content = '내용을 적어 주세요.';
    setErrors(nextErrors);

    if (nextErrors.title) titleRef.current?.focus();
    else if (nextErrors.date) dateRef.current?.focus();
    if (Object.keys(nextErrors).length > 0) return;

    // 올리는 중이거나 실패한 파일은 id가 없다. 그대로 저장하면 그 파일만 빠진다
    if (files.length > fileIds.length) {
      notify.error('첨부 파일을 확인해 주세요', {
        description: '다 올라갈 때까지 기다리거나, 올리지 못한 파일을 지워 주세요.',
      });
      return;
    }

    const body: saveBoardInterface = {
      title,
      content,
      files: fileIds,
      ...(dateLabel ? { dateHistory: `${date}T00:00:00` } : { pinOption }),
    };
    const goToList = () => navigate(`/board/${board}`);

    if (post) {
      updateMutation.mutate(
        { board, id: String(post.id), body },
        {
          onSuccess: () => {
            notify.success('글을 고쳤어요');
            goToList();
          },
        },
      );
    } else {
      createMutation.mutate(
        { board, body },
        {
          onSuccess: () => {
            notify.success('글을 올렸어요');
            goToList();
          },
        },
      );
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="grid grid-cols-1 gap-6">
      <div>
        <label htmlFor="board-title" className="mb-2 block text-label">
          제목
        </label>
        <Input
          ref={titleRef}
          id="board-title"
          type="text"
          maxLength={MAX_TITLE_LENGTH}
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setErrors((prev) => ({ ...prev, title: undefined }));
          }}
          aria-invalid={errors.title !== undefined}
          aria-describedby="board-title-error"
        />
        <FieldError id="board-title-error">{errors.title}</FieldError>
      </div>

      {dateLabel && (
        <div>
          <label htmlFor="board-date" className="mb-2 block text-label">
            {dateLabel}
          </label>
          <Input
            ref={dateRef}
            id="board-date"
            type="date"
            max={formatDateT().split('T')[0]}
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setErrors((prev) => ({ ...prev, date: undefined }));
            }}
            aria-invalid={errors.date !== undefined}
            aria-describedby="board-date-error"
            className="md:max-w-60"
          />
          <FieldError id="board-date-error">{errors.date}</FieldError>
        </div>
      )}

      {board === 'notice' && (
        <fieldset className="min-w-0">
          <legend className="mb-2 text-label">맨 위에 고정</legend>
          <div className="flex flex-wrap gap-2">
            {PIN_OPTIONS.map(({ value, label }) => (
              <label
                key={value}
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-muted px-4 text-caption font-semibold has-checked:bg-secondary has-checked:text-secondary-foreground"
              >
                <input
                  type="radio"
                  name="pinOption"
                  value={value}
                  checked={pinOption === value}
                  onChange={() => setPinOption(value)}
                  className="size-4.5 accent-primary"
                />
                {label}
              </label>
            ))}
          </div>
          {pinOption === '1' && (
            <p className="mt-2 text-caption text-muted-foreground">
              저장한 날부터 2주 동안 맨 위에 보여요.
            </p>
          )}
        </fieldset>
      )}

      <div>
        <p className="mb-2 text-label">첨부 파일</p>
        <DragNDrop fileFetch initialFiles={initialFiles} />
      </div>

      <div>
        <p className="mb-2 text-label">내용</p>
        <TextEditor ref={editorRef} initialContent={post?.content} />
        <FieldError id="board-content-error">{errors.content}</FieldError>
      </div>

      <div>
        <p className="mb-3 text-caption text-muted-foreground">
          운영 정책에 어긋나는 글은 미리 알리지 않고 지울 수 있어요.
        </p>
        <div className="grid grid-cols-2 gap-2 md:flex md:justify-end">
          <Link
            to={post ? `/board/${board}/detail/${post.id}` : `/board/${board}`}
            className={buttonVariants({ variant: 'muted', size: 'lg' })}
          >
            닫기
          </Link>
          <Button type="submit" size="lg" loading={isSubmitting}>
            {post ? '저장하기' : '올리기'}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default BoardForm;
