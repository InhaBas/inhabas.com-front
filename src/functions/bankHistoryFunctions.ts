import {
  type ReceiptUpload,
  toServerDate,
  validateAmount,
  validateDate,
  validateReceipts,
  validateRequired,
} from '@/functions/budgetValidation';

export type BankHistoryType = 'income' | 'outcome';

export interface BankHistoryMember {
  memberId: number;
  studentId: string;
  name: string;
}

export interface BankHistoryFormValues {
  type: BankHistoryType;
  dateUsed: string;
  title: string;
  details: string;
  amount: string;
  // 회비를 쓴 부원. 지출에만 있다
  member: BankHistoryMember | null;
}

// 칸마다 보여 줄 오류. 없으면 undefined
export const validateBankHistory = (
  { type, dateUsed, title, amount, member }: BankHistoryFormValues,
  receipts: ReceiptUpload,
) => ({
  dateUsed: validateDate('사용일', dateUsed),
  amount: validateAmount(amount),
  title: validateRequired(title, '제목을 적어 주세요.'),
  member: type === 'outcome' && !member ? '회비를 쓴 부원을 골라 주세요.' : undefined,
  receipts: validateReceipts(receipts),
});

export const toBankHistoryPayload = (form: BankHistoryFormValues, fileIds: string[]) => {
  const title = form.title.trim();
  const amount = Number(form.amount);
  const isOutcome = form.type === 'outcome';
  // 백엔드는 수입에 부원이 있거나 지출에 부원이 없으면 거절한다
  const member = isOutcome ? form.member : null;

  return {
    dateUsed: toServerDate(form.dateUsed),
    title,
    // 내용을 적지 않으면 제목과 같게 저장한다
    details: form.details.trim() || title,
    memberIdReceived: member?.memberId ?? null,
    memberStudentIdReceived: member?.studentId ?? null,
    memberNameReceived: member?.name ?? null,
    income: isOutcome ? 0 : amount,
    outcome: isOutcome ? amount : 0,
    files: fileIds,
  };
};

export type BankHistoryPayload = ReturnType<typeof toBankHistoryPayload>;
