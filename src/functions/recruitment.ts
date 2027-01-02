import type { scheduleInterface } from '@/types/ibas/TypeMyinfo';

type RecruitmentPeriod = Pick<scheduleInterface, 'signupStartDate' | 'signupEndDate'>;

// 날짜를 읽을 수 없으면 모집 기간이 아닌 것으로 친다
export const isRecruiting = (
  { signupStartDate, signupEndDate }: RecruitmentPeriod,
  now: Date,
): boolean => new Date(signupStartDate) <= now && now <= new Date(signupEndDate);

// 모집이 시작되거나 끝나 화면을 바꿔야 할 때까지 남은 시간(ms). 더 바뀔 일이 없으면 null
export const getTimeToNextChange = (
  { signupStartDate, signupEndDate }: RecruitmentPeriod,
  now: Date,
): number | null => {
  const changes = [new Date(signupStartDate).getTime(), new Date(signupEndDate).getTime() + 1];
  const next = changes.find((time) => time > now.getTime());
  return next === undefined ? null : next - now.getTime();
};

// '3월 10일 23:59'
export const formatDeadline = (date: string): string => {
  const value = new Date(date);
  const time = [value.getHours(), value.getMinutes()]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');
  return `${value.getMonth() + 1}월 ${value.getDate()}일 ${time}`;
};
