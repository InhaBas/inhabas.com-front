import type { BadgeTone } from '@/components/ui/badge';
import {
  type ReceiptUpload,
  toServerDate,
  validateAmount,
  validateDate,
  validateReceipts,
  validateRequired,
} from '@/functions/budgetValidation';
import type { profileInterface } from '@/types/ibas/TypeMyinfo';
import type { saveSupportInterface, supportDetailInterface, SupportStatus } from '@/types/TypeBank';

export const SUPPORT_STATUS: Record<SupportStatus, { label: string; tone: BadgeTone }> = {
  PENDING: { label: '승인 대기', tone: 'warning' },
  APPROVED: { label: '승인 완료', tone: 'success' },
  REJECTED: { label: '승인 거절', tone: 'destructive' },
  COMPLETED: { label: '지급 완료', tone: 'info' },
};

export interface BankSupportFormValues {
  title: string;
  dateUsed: string;
  amount: string;
  details: string;
  account: string;
}

// 칸마다 보여 줄 오류. 없으면 undefined
export const validateBankSupport = (
  { title, dateUsed, amount, details, account }: BankSupportFormValues,
  receipts: ReceiptUpload,
) => ({
  title: validateRequired(title, '제목을 적어 주세요.'),
  dateUsed: validateDate('지출일', dateUsed),
  amount: validateAmount(amount),
  details: validateRequired(details, '어디에 썼는지 적어 주세요.'),
  account: validateRequired(account, '입금받을 계좌를 적어 주세요.'),
  receipts: validateReceipts(receipts),
});

export const toBankSupportPayload = (
  form: BankSupportFormValues,
  fileIds: string[],
): saveSupportInterface => ({
  title: form.title.trim(),
  details: form.details.trim(),
  dateUsed: toServerDate(form.dateUsed),
  outcome: Number(form.amount),
  account: form.account.trim(),
  files: fileIds,
});

export const isMyApplication = (
  { applicantStudentId }: supportDetailInterface,
  myInfo: profileInterface | undefined,
) => myInfo !== undefined && String(applicantStudentId) === myInfo.studentId;
