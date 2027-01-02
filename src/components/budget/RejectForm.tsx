import { useMutation } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { TextareaField } from '@/components/ui/text-field';
import { MAX_LENGTH, validateRequired } from '@/functions/budgetValidation';
import { useFieldErrors } from '@/hooks/useFieldErrors';
import { notify } from '@/lib/notify';
import { bankSupportMutations } from '@/queries/bankSupport';

interface RejectFormProps {
  id: string;
  onRejected: () => void;
}

// 예산지원신청 거절 대화상자의 내용
const RejectForm = ({ id, onRejected }: RejectFormProps) => {
  const [reason, setReason] = useState('');
  const { formRef, check, errors } = useFieldErrors({
    reason: validateRequired(reason, '거절 사유를 적어 주세요.'),
  });
  const statusMutation = useMutation(bankSupportMutations.updateStatus());

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (statusMutation.isPending || !check()) return;
    // 성공하면 상세가 뮤테이션 팩토리의 무효화로 다시 조회된다
    statusMutation.mutate(
      { id, body: { status: 'REJECTED', rejectReason: reason.trim() } },
      {
        onSuccess: () => {
          notify.success('신청을 거절했어요');
          onRejected();
        },
      },
    );
  };

  return (
    <form ref={formRef} noValidate onSubmit={submit} className="grid gap-5">
      <TextareaField
        label="거절 사유"
        maxLength={MAX_LENGTH.rejectReason}
        help="신청한 부원에게 보여요. 거절한 뒤에는 되돌릴 수 없어요."
        error={errors.reason}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
      />
      <Button type="submit" variant="destructive" size="lg" loading={statusMutation.isPending}>
        거절하기
      </Button>
    </form>
  );
};

export default RejectForm;
