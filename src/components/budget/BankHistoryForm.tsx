import { useMutation } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';

import AmountField from '@/components/budget/AmountField';
import MemberPicker from '@/components/budget/MemberPicker';
import ReceiptField from '@/components/budget/ReceiptField';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import {
  type BankHistoryFormValues,
  type BankHistoryType,
  toBankHistoryPayload,
  validateBankHistory,
} from '@/functions/bankHistoryFunctions';
import { getTodayKST, MAX_LENGTH, toDateOnly } from '@/functions/budgetValidation';
import { useFieldErrors } from '@/hooks/useFieldErrors';
import { useReceiptUpload } from '@/hooks/useReceiptUpload';
import { confirmDiscard, useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { notify } from '@/lib/notify';
import { bankHistoryMutations } from '@/queries/bankHistory';
import type { bankHistoryDetailInterface } from '@/types/TypeBankHistory';

const TYPES: { type: BankHistoryType; label: string }[] = [
  { type: 'income', label: '수입' },
  { type: 'outcome', label: '지출' },
];

const toFormValues = (history?: bankHistoryDetailInterface): BankHistoryFormValues => {
  if (!history) {
    return { type: 'income', dateUsed: '', title: '', details: '', amount: '', member: null };
  }
  const isIncome = history.income > 0;
  return {
    type: isIncome ? 'income' : 'outcome',
    dateUsed: toDateOnly(history.dateUsed),
    title: history.title,
    // 비워 둔 내용은 제목과 같게 저장된다. 그대로 채우면 제목만 고쳤을 때 옛 제목이 내용으로 남는다
    details: history.details === history.title ? '' : history.details,
    amount: String(isIncome ? history.income : history.outcome),
    member: isIncome
      ? null
      : {
          memberId: history.memberIdReceived,
          studentId: history.memberStudentIdReceived,
          name: history.memberNameReceived,
        },
  };
};

interface BankHistoryFormProps {
  // 고칠 내역. 없으면 새로 올린다
  history?: bankHistoryDetailInterface;
  onClose: () => void;
}

// 회계내역 추가·수정 대화상자의 내용
const BankHistoryForm = ({ history, onClose }: BankHistoryFormProps) => {
  // 연 순간의 내역으로 채운다. 그 뒤에 내역을 다시 받아도 쓰던 내용을 덮어쓰지 않는다
  const [initialValues] = useState(() => toFormValues(history));
  const [values, setValues] = useState(initialValues);
  const [initialReceipts] = useState(history?.receipts ?? []);
  const { receipts, hasChanged, setHasFailed } = useReceiptUpload(initialReceipts);
  const { formRef, check, errors } = useFieldErrors(validateBankHistory(values, receipts));
  const createMutation = useMutation(bankHistoryMutations.create());
  const updateMutation = useMutation(bankHistoryMutations.update());
  const isSaving = createMutation.isPending || updateMutation.isPending;

  // 수입·지출만 바꿔 본 것은 잃을 내용이 아니다
  useUnsavedChanges(
    () =>
      hasChanged ||
      JSON.stringify({ ...values, type: initialValues.type }) !== JSON.stringify(initialValues),
  );

  const change = (changes: Partial<BankHistoryFormValues>) =>
    setValues((prev) => ({ ...prev, ...changes }));

  const close = async () => {
    if (await confirmDiscard()) onClose();
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (isSaving || !check()) return;

    const body = toBankHistoryPayload(values, receipts.fileIds);
    // 실패 알림은 공통 handleMutationError가 띄우고, 폼은 열어 둔다
    if (history) {
      updateMutation.mutate(
        { id: String(history.id), body },
        {
          onSuccess: () => {
            notify.success('회계 내역을 수정했어요');
            onClose();
          },
        },
      );
    } else {
      createMutation.mutate(body, {
        onSuccess: () => {
          notify.success('회계 내역을 올렸어요');
          onClose();
        },
      });
    }
  };

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      className="flex min-h-full flex-col justify-between gap-6"
    >
      <div className="grid gap-5">
        <div>
          <fieldset
            disabled={history !== undefined}
            aria-label="수입·지출"
            className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1"
          >
            {TYPES.map(({ type, label }) => (
              <label
                key={type}
                className="relative grid min-h-12 cursor-pointer place-items-center rounded-md text-body font-semibold text-muted-foreground has-checked:bg-card has-checked:text-foreground has-focus-visible:outline-3 has-focus-visible:outline-ring has-disabled:cursor-default"
              >
                <input
                  type="radio"
                  name="bankHistoryType"
                  checked={values.type === type}
                  onChange={() => change({ type })}
                  className="absolute inset-0 cursor-[inherit] opacity-0"
                />
                {label}
              </label>
            ))}
          </fieldset>
          {history && (
            <p className="mt-1.5 text-caption text-muted-foreground">
              올린 뒤에는 수입과 지출을 바꿀 수 없어요.
            </p>
          )}
        </div>

        <div className="grid items-start gap-x-4 gap-y-5 md:grid-cols-2">
          <TextField
            label="사용일"
            type="date"
            max={getTodayKST()}
            help="영수증에 적힌 날짜예요."
            error={errors.dateUsed}
            value={values.dateUsed}
            onChange={(event) => change({ dateUsed: event.target.value })}
          />
          <AmountField
            label={values.type === 'income' ? '수입액' : '지출액'}
            error={errors.amount}
            value={values.amount}
            onChange={(amount) => change({ amount })}
          />
        </div>

        <TextField
          label="제목"
          maxLength={MAX_LENGTH.title}
          error={errors.title}
          value={values.title}
          onChange={(event) => change({ title: event.target.value })}
        />
        <TextField
          label="내용"
          optional
          maxLength={MAX_LENGTH.details}
          placeholder="비워 두면 제목과 같게 저장돼요"
          value={values.details}
          onChange={(event) => change({ details: event.target.value })}
        />
        {values.type === 'outcome' && (
          <MemberPicker
            selected={values.member}
            onSelect={(member) => change({ member })}
            error={errors.member}
          />
        )}
        <ReceiptField
          initialReceipts={initialReceipts}
          onFailedChange={setHasFailed}
          error={errors.receipts}
        />
      </div>

      {/* 내용이 길어 스크롤되어도 버튼은 대화상자 아래에 남는다 */}
      <div className="sticky -bottom-6 -mx-6 -mb-6 grid gap-2 border-t bg-card px-6 py-3 md:grid-cols-[1fr_2fr] md:py-4">
        <Button variant="muted" size="lg" className="hidden md:inline-flex" onClick={close}>
          닫기
        </Button>
        <Button type="submit" size="lg" loading={isSaving}>
          {history ? '저장하기' : '올리기'}
        </Button>
      </div>
    </form>
  );
};

export default BankHistoryForm;
