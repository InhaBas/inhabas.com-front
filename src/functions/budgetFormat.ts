// 서버 날짜(yyyy-MM-ddTHH:mm:ss)를 2026.12.11로 바꾼다
export const formatBudgetDate = (date: string) => date.split('T')[0].replaceAll('-', '.');

export const formatWon = (amount: number) => `${amount.toLocaleString('ko-KR')}원`;

// 수입은 +, 지출은 −를 앞에 붙인다
export const formatSignedWon = ({ income, outcome }: { income: number; outcome: number }) =>
  income > 0 ? `+${formatWon(income)}` : `−${formatWon(outcome)}`;
