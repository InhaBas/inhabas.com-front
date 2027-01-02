import { useMutation, useQuery } from '@tanstack/react-query';
import { type ElementRef, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useRecoilState } from 'recoil';

import DragNDrop from '@/components/common/DragNDrop';
import LazyFallback from '@/components/common/LazyFallback';
import TextEditor from '@/components/common/TextEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { isEditorChanged, isFileListChanged } from '@/functions/unsavedChanges';
import { useFormSnapshot } from '@/hooks/useFormSnapshot';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { notify } from '@/lib/notify';
import { isLoadFailure } from '@/queries/apiErrorEffects';
import { clubActivityMutations, clubQueries } from '@/queries/club';
import { fileIdList } from '@/recoil/backState';
import { selectedFile } from '@/recoil/frontState';

// 활동 글 쓰기와 수정. 주소에 글 번호가 있으면 수정이다
const ActivityCreate = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isUpdate = id !== undefined;
  const titleRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<ElementRef<typeof TextEditor>>(null);
  // DragNDrop이 채우는 첨부 목록과, 그중 서버에 올라간 파일의 id
  const [files, setFiles] = useRecoilState(selectedFile);
  const [fileIds, setFileIds] = useRecoilState(fileIdList);

  const {
    data: detailData,
    error,
    isFetchedAfterMount,
  } = useQuery({
    ...clubQueries.activityDetail({ id: id ?? '', auth: true }),
    enabled: isUpdate,
  });
  // 이 화면에서 새로 받은 응답으로 폼을 채운다. 그 뒤에 다시 받은 응답으로는 편집 중인 폼을 덮어쓰지 않는다
  const detail = useFormSnapshot(isFetchedAfterMount ? detailData : undefined);
  const createMutation = useMutation(clubActivityMutations.create());
  const updateMutation = useMutation(clubActivityMutations.update());
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  // 불러온 기존 첨부를 편집할 목록으로 복사하고, 화면을 떠나면 비운다
  useEffect(() => {
    if (detail) {
      const existingFiles = [...detail.images, ...detail.otherFiles];
      setFiles(existingFiles);
      setFileIds(existingFiles.map((file) => file.id));
    }
    return () => setFileIds([]);
  }, [detail, setFiles, setFileIds]);

  useUnsavedChanges(
    () =>
      (titleRef.current?.value ?? '') !== (detail?.title ?? '') ||
      isFileListChanged(files, detail ? [...detail.images, ...detail.otherFiles] : []) ||
      isEditorChanged(editorRef.current, detail?.content),
  );

  const submit = () => {
    if (isSubmitting) return;

    const title = titleRef.current?.value.trim() ?? '';
    if (title === '') {
      notify.error('제목을 입력해 주세요');
      titleRef.current?.focus();
      return;
    }
    if (!files.some(({ type }) => type.startsWith('image/'))) {
      notify.error('사진을 한 장 이상 넣어 주세요');
      return;
    }
    if (fileIds.length < files.length) {
      notify.error('첨부 파일을 확인해 주세요', {
        description: '아직 올리는 중이거나 올리지 못한 파일이 있어요.',
      });
      return;
    }
    const content = editorRef.current?.getInstance().getMarkdown() ?? '';
    if (content.trim() === '') {
      notify.error('내용을 입력해 주세요');
      return;
    }

    const body = { title, content, files: fileIds };
    const onSuccess = () => {
      notify.success(isUpdate ? '글을 수정했어요' : '글을 올렸어요');
      navigate('/activity');
    };
    if (isUpdate) {
      updateMutation.mutate({ id, body }, { onSuccess });
    } else {
      createMutation.mutate(body, { onSuccess });
    }
  };

  if (isUpdate && !detail) {
    return (
      <main className="tw-base w-full py-24">
        <LazyFallback label="글을" failed={isLoadFailure(error)} />
      </main>
    );
  }

  return (
    <main className="tw-base mx-auto w-full max-w-4xl min-w-0 px-6 pt-4 pb-12 md:px-8 md:py-12">
      <h1 className="text-title">{isUpdate ? '활동 글 수정' : '활동 글 쓰기'}</h1>
      {/* form으로 감싸지 않는다. 편집기의 링크 입력칸에서 Enter를 누르면 글이 올라간다 */}
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6">
        <label className="grid gap-2 text-label">
          제목
          <Input ref={titleRef} defaultValue={detail?.title} />
        </label>
        <section aria-labelledby="activity-files" className="grid gap-2">
          <h2 id="activity-files" className="text-label">
            사진과 파일
          </h2>
          <DragNDrop fileFetch initialFiles={detail && [...detail.images, ...detail.otherFiles]} />
        </section>
        <section aria-labelledby="activity-content" className="grid gap-2">
          <h2 id="activity-content" className="text-label">
            내용
          </h2>
          <TextEditor ref={editorRef} initialContent={detail?.content} />
        </section>
        <Button size="lg" loading={isSubmitting} onClick={submit} className="md:justify-self-end">
          {isUpdate ? '수정하기' : '올리기'}
        </Button>
      </div>
    </main>
  );
};

export default ActivityCreate;
