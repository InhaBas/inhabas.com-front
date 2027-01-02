/*
  회계내역과 예산지원신청 폼이 함께 쓰는 입력 규칙.
  길이 제한은 백엔드 값 객체(Title, Details, Account, RejectReason)가 "미만"으로 검사하는 것에 맞춘 최대 글자 수다
*/
export const MAX_LENGTH = { title: 99, details: 299, account: 99, rejectReason: 199 };

// 사용자 PC의 시간대와 무관하게 KST 기준 오늘 날짜를 YYYY-MM-DD로 반환한다.
// (en-CA 로케일은 YYYY-MM-DD 형식으로 출력된다)
export const getTodayKST = (now: Date = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(now);

// 서버 날짜는 `YYYY-MM-DDTHH:mm:ss`, date input 값은 `YYYY-MM-DD`다
export const toDateOnly = (date: string) => date.split('T')[0];
export const toServerDate = (date: string) => `${toDateOnly(date)}T00:00:00`;

// 백엔드 Integer 범위를 넘지 않게 9자리까지 받는다
const MAX_AMOUNT = 999_999_999;

// 12,300원처럼 붙여 넣어도 되게 쉼표·빈칸·원만 뺀다. 소수점이나 빼기를 함께 빼면 다른 금액이 되므로 남겨서 오류로 알린다
export const toAmountInput = (value: string) => value.replace(/[,\s]|원$/g, '');

// 숫자만 있으면 쉼표를 넣는다
export const formatAmountInput = (amount: string) =>
  /^\d+$/.test(amount) ? amount.replace(/\B(?=(\d{3})+$)/g, ',') : amount;

export const validateDate = (label: string, date: string, today: string = getTodayKST()) => {
  if (date === '') return `${label}을 골라 주세요.`;
  // YYYY-MM-DD 문자열은 사전순 비교가 곧 날짜 비교다
  if (date > today) return '오늘까지의 날짜만 고를 수 있어요.';
  return undefined;
};

export const validateAmount = (amount: string) => {
  if (amount === '') return '금액을 적어 주세요.';
  if (!/^\d+$/.test(amount)) return '소수점이나 기호 없이 숫자만 적어 주세요.';
  if (Number(amount) < 1) return '1원 이상 적어 주세요.';
  if (Number(amount) > MAX_AMOUNT) return `${MAX_AMOUNT.toLocaleString()}원까지 적을 수 있어요.`;
  return undefined;
};

export const validateRequired = (value: string, message: string) =>
  value.trim() === '' ? message : undefined;

// 영수증 첨부 상태. useReceiptUpload가 만든다
export interface ReceiptUpload {
  // 서버에 올라간 사진
  fileIds: string[];
  isUploading: boolean;
  // 올리지 못한 사진이 목록에 남아 있는지
  hasFailed: boolean;
}

export const validateReceipts = ({ fileIds, isUploading, hasFailed }: ReceiptUpload) => {
  if (isUploading) return '사진을 올리고 있어요. 다 올라가면 다시 눌러 주세요.';
  if (hasFailed) return '올리지 못한 사진이 있어요. 빼고 다시 올려 주세요.';
  if (fileIds.length === 0) return '영수증 사진을 한 장 이상 올려 주세요.';
  return undefined;
};
