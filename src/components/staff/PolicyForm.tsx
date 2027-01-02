import { useMutation, useQuery } from '@tanstack/react-query';
import { type ElementRef, useEffect, useRef } from 'react';

import LoadStatus from '@/components/common/LoadStatus';
import TextEditor from '@/components/common/TextEditor';
import { Button } from '@/components/ui/button';
import { isEditorChanged } from '@/functions/unsavedChanges';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { notify } from '@/lib/notify';
import { policyMutations, policyQueries } from '@/queries/policy';

interface PolicyFormProps {
  id: string;
}

// 약관 하나를 고치는 편집기. 제목은 서버에서 바꿀 수 없어 글로만 보여 준다
const PolicyForm = ({ id }: PolicyFormProps) => {
  const editorRef = useRef<ElementRef<typeof TextEditor>>(null);
  // 편집기에 이미 들어 있는 내용. 처음 조회한 글이거나 마지막으로 저장한 글이다
  const appliedContent = useRef<string>();
  const query = useQuery(policyQueries.detail({ id }));
  const policy = query.data;
  const updateMutation = useMutation(policyMutations.update());

  /*
    캐시에 있던 글로 먼저 그린 뒤 서버에서 다른 글이 오면 바꿔 넣는다.
    저장한 뒤 다시 받은 글은 편집기에 있는 글과 같으므로, 그사이 이어 쓴 내용을 덮어쓰지 않게 넘어간다
  */
  useEffect(() => {
    if (!policy || policy.content === appliedContent.current) return;
    if (appliedContent.current !== undefined) {
      editorRef.current?.getInstance().setMarkdown(policy.content, false);
    }
    appliedContent.current = policy.content;
  }, [policy]);

  useUnsavedChanges(() => isEditorChanged(editorRef.current, appliedContent.current));

  if (!policy) return <LoadStatus query={query} label="약관을" />;

  const save = () => {
    const content = editorRef.current?.getInstance().getMarkdown();
    if (content === undefined) return;
    updateMutation.mutate(
      { id, body: { content } },
      {
        onSuccess: () => {
          appliedContent.current = content;
          notify.success('약관을 저장했어요', { description: policy.title });
        },
      },
    );
  };

  return (
    <>
      <h2 className="text-heading">{policy.title}</h2>
      <div className="mt-4">
        <TextEditor ref={editorRef} label={policy.title} initialContent={policy.content} />
      </div>
      <Button
        variant="secondary"
        size="lg"
        loading={updateMutation.isPending}
        onClick={save}
        className="mt-4 w-full md:w-auto"
      >
        {policy.title} 저장
      </Button>
    </>
  );
};

export default PolicyForm;
