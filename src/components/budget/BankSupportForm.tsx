import { useMutation } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import AmountField from '@/components/budget/AmountField';
import ReceiptField from '@/components/budget/ReceiptField';
import { Button } from '@/components/ui/button';
import { TextareaField, TextField } from '@/components/ui/text-field';
import {
  type BankSupportFormValues,
  toBankSupportPayload,
  validateBankSupport,
} from '@/functions/bankSupportFunctions';
import { getTodayKST, MAX_LENGTH, toDateOnly } from '@/functions/budgetValidation';
import { useFieldErrors } from '@/hooks/useFieldErrors';
import { useReceiptUpload } from '@/hooks/useReceiptUpload';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { notify } from '@/lib/notify';
import { bankSupportMutations } from '@/queries/bankSupport';
import type { supportDetailInterface } from '@/types/TypeBank';

const toFormValues = (application?: supportDetailInterface): BankSupportFormValues => ({
  title: application?.title ?? '',
  dateUsed: toDateOnly(application?.dateUsed ?? ''),
  amount: application ? String(application.outcome) : '',
  details: application?.details ?? '',
  account: application?.account ?? '',
});

interface BankSupportFormProps {
  // 고칠 신청. 없으면 새로 신청한다
  application?: supportDetailInterface;
}

const BankSupportForm = ({ application }: BankSupportFormProps) => {
  const navigate = useNavigate();
  const [values, setValues] = useState(() => toFormValues(application));
  const [initialReceipts] = useState(application?.receipts ?? []);
  const { receipts, hasChanged, setHasFailed } = useReceiptUpload(initialReceipts);
  const { formRef, check, errors } = useFieldErrors(validateBankSupport(values, receipts));
  const createMutation = useMutation(bankSupportMutations.create());
  const updateMutation = useMutation(bankSupportMutations.update());
  const isSaving = createMutation.isPending || updateMutation.isPending;

  useUnsavedChanges(
    () => hasChanged || JSON.stringify(values) !== JSON.stringify(toFormValues(application)),
  );

  const change = (changes: Partial<BankSupportFormValues>) =>
    setValues((prev) => ({ ...prev, ...changes }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (isSaving || !check()) return;

    const body = toBankSupportPayload(values, receipts.fileIds);
    if (application) {
      const id = String(application.id);
      updateMutation.mutate(
        { id, body },
        {
          onSuccess: () => {
            notify.success('예산지원신청을 수정했어요');
            navigate(`/bank/support/detail/${id}`);
          },
        },
      );
    } else {
      createMutation.mutate(body, {
        onSuccess: () => {
          notify.success('예산지원을 신청했어요');
          navigate('/bank/support');
        },
      });
    }
  };

  return (
    <form ref={formRef} noValidate onSubmit={submit} className="grid gap-5">
      <TextField
        label="제목"
        maxLength={MAX_LENGTH.title}
        error={errors.title}
        value={values.title}
        onChange={(event) => change({ title: event.target.value })}
      />
      <div className="grid items-start gap-x-4 gap-y-5 md:grid-cols-2">
        <TextField
          label="지출일"
          type="date"
          max={getTodayKST()}
          help="영수증에 적힌 날짜예요."
          error={errors.dateUsed}
          value={values.dateUsed}
          onChange={(event) => change({ dateUsed: event.target.value })}
        />
        <AmountField
          label="지출액"
          error={errors.amount}
          value={values.amount}
          onChange={(amount) => change({ amount })}
        />
      </div>
      <TextareaField
        label="지출 내용"
        maxLength={MAX_LENGTH.details}
        placeholder="지출한 목적과 산 것을 적어 주세요"
        error={errors.details}
        value={values.details}
        onChange={(event) => change({ details: event.target.value })}
      />
      <TextField
        label="입금받을 계좌"
        maxLength={MAX_LENGTH.account}
        placeholder="은행, 계좌번호, 예금주"
        error={errors.account}
        value={values.account}
        onChange={(event) => change({ account: event.target.value })}
      />
      <ReceiptField
        initialReceipts={initialReceipts}
        onFailedChange={setHasFailed}
        error={errors.receipts}
      />
      <Button type="submit" size="lg" loading={isSaving} className="mt-3 w-full">
        {application ? '저장하기' : '신청하기'}
      </Button>
    </form>
  );
};

export default BankSupportForm;
