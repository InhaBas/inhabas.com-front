import type { scheduleInterface } from '@/types/ibas/TypeMyinfo';

export type ScheduleField = keyof scheduleInterface;
// 입력칸에 적힌 글 그대로. 날짜는 yyyy-MM-ddTHH:mm이고, 초가 0이 아니면 :ss가 더 붙는다
export type ScheduleValues = Record<ScheduleField, string>;

/*
  서버 시각을 datetime-local 입력칸의 값으로 바꾼다.
  입력칸은 0초를 떼고 돌려주므로 미리 떼어 두어야 같은 시각이 같은 글이 되고, 글자 순서로 앞뒤를 비교할 수 있다
*/
const toInputDate = (date: string | null) => (date ?? '').replace(/:00$/, '');

const toServerDate = (value: string) => (value.length === 16 ? `${value}:00` : value);

export const toScheduleValues = (schedule: scheduleInterface): ScheduleValues => ({
  generation: String(schedule.generation),
  signupStartDate: toInputDate(schedule.signupStartDate),
  signupEndDate: toInputDate(schedule.signupEndDate),
  interviewStartDate: toInputDate(schedule.interviewStartDate),
  interviewEndDate: toInputDate(schedule.interviewEndDate),
  resultAnnounceDate: toInputDate(schedule.resultAnnounceDate),
});

// 면접 칸을 비우면 면접을 하지 않는 것으로 저장된다
export const toSchedule = (values: ScheduleValues): scheduleInterface => ({
  generation: Number(values.generation),
  signupStartDate: toServerDate(values.signupStartDate),
  signupEndDate: toServerDate(values.signupEndDate),
  interviewStartDate: toServerDate(values.interviewStartDate) || null,
  interviewEndDate: toServerDate(values.interviewEndDate) || null,
  resultAnnounceDate: toServerDate(values.resultAnnounceDate),
});

// 서버(SignUpSchedule)와 같은 규칙으로 검사해 잘못된 칸마다 안내를 돌려준다
export const validateSchedule = (values: ScheduleValues) => {
  const errors: Partial<Record<ScheduleField, string>> = {};
  const { signupStartDate, signupEndDate, interviewStartDate, interviewEndDate } = values;

  if (!/^[0-9]+$/.test(values.generation) || Number(values.generation) < 1) {
    errors.generation = '기수를 1 이상의 숫자로 적어 주세요';
  }

  if (!signupStartDate) errors.signupStartDate = '신청을 시작하는 때를 적어 주세요';
  if (!signupEndDate) {
    errors.signupEndDate = '신청을 마감하는 때를 적어 주세요';
  } else if (signupEndDate <= signupStartDate) {
    errors.signupEndDate = '신청 시작보다 늦게 적어 주세요';
  }

  if (!interviewStartDate && interviewEndDate) {
    errors.interviewStartDate = '면접 시작도 적어 주세요. 면접을 안 하면 두 칸을 모두 비워 주세요';
  } else if (interviewStartDate && !interviewEndDate) {
    errors.interviewEndDate = '면접 끝도 적어 주세요. 면접을 안 하면 두 칸을 모두 비워 주세요';
  } else if (interviewStartDate && interviewEndDate <= interviewStartDate) {
    errors.interviewEndDate = '면접 시작보다 늦게 적어 주세요';
  }

  if (!values.resultAnnounceDate) {
    errors.resultAnnounceDate = '합격을 발표하는 때를 적어 주세요';
  } else if (values.resultAnnounceDate <= signupEndDate) {
    errors.resultAnnounceDate = '신청 마감보다 늦게 적어 주세요';
  } else if (values.resultAnnounceDate <= interviewEndDate) {
    errors.resultAnnounceDate = '면접 끝보다 늦게 적어 주세요';
  }

  return errors;
};
