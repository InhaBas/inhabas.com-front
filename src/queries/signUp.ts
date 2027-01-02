import { mutationOptions, queryOptions } from '@tanstack/react-query';

import { retryOnExpiredToken } from './apiErrorEffects';
import { queryClient } from './queryClient';
import {
  completeSignUp,
  createSignUpAnswers,
  createSignUpProfile,
  getMajorList,
  getSignUpAnswers,
  getSignUpCheck,
  getSignUpProfile,
  getSignUpQuestionnaires,
  getSignUpSchedule,
  updateSignUpSchedule,
} from '../api/signUp';
import { answersInterface, signUpInterface } from '../types/ibas/TypeMember';
import { scheduleInterface } from '../types/ibas/TypeMyinfo';

export const signUpQueries = {
  all: () => ['signUp'] as const,

  // HeaderNav(라우트 전체)와 LoginProcess(로그인 직후)가 부른다. 둘이 함께 마운트되지는 않는다
  check: () =>
    queryOptions({
      queryKey: [...signUpQueries.all(), 'check'],
      queryFn: getSignUpCheck,
    }),
  majorList: () =>
    queryOptions({
      queryKey: [...signUpQueries.all(), 'majorInfo'],
      queryFn: getMajorList,
    }),
  profile: () =>
    queryOptions({
      queryKey: [...signUpQueries.all(), 'profile'],
      queryFn: getSignUpProfile,
    }),
  questionnaires: () =>
    queryOptions({
      queryKey: [...signUpQueries.all(), 'questionnaires'],
      queryFn: getSignUpQuestionnaires,
    }),
  answers: () =>
    queryOptions({
      queryKey: [...signUpQueries.all(), 'answers'],
      queryFn: getSignUpAnswers,
    }),
  schedule: () =>
    queryOptions({
      queryKey: [...signUpQueries.all(), 'schedule'],
      queryFn: getSignUpSchedule,
    }),
  // 메인의 지원 버튼과 모집 카드. 조회에 실패하면 오류를 알리지 않고 모집 기간이 아닌 것으로 친다
  recruitmentSchedule: () =>
    queryOptions({
      queryKey: [...signUpQueries.all(), 'schedule', 'recruitment'],
      queryFn: () => getSignUpSchedule().catch(() => null),
    }),
};

/*
  가입 화면의 변경은 무효화하지 않는다
  - 개인정보 저장·답변 임시저장: 다시 조회하지 않고 보낸 값을 캐시에 넣는다. 두 단계를 오갈 때 폼이 저장 전 값으로 시작하지 않는다
  - 가입 완료: 완료 화면에서 페이지를 새로 열어 홈으로 가므로 캐시가 모두 사라진다
  - 답변을 오래 쓰는 동안 토큰이 만료될 수 있어 세 요청 모두 토큰을 갱신하고 한 번 다시 보낸다
  - 일정 저장: 입력칸에 이미 사용자가 쓴 값이 있다. 다만 일정과 메인 모집 공지 캐시는 다시 받는다.
    gcTime 동안 캐시가 남아 다시 들어오거나 메인으로 갈 때 저장 전 일정이 잠깐 보이지 않게 한다
*/
export const signUpMutations = {
  createProfile: () =>
    mutationOptions({
      mutationFn: (body: signUpInterface) => retryOnExpiredToken(() => createSignUpProfile(body)),
      onSuccess: (_, body) => {
        queryClient.setQueryData(signUpQueries.profile().queryKey, body);
      },
    }),
  saveAnswers: () =>
    mutationOptions({
      mutationFn: (body: answersInterface[]) =>
        retryOnExpiredToken(() => createSignUpAnswers(body)),
      onSuccess: (_, body) => {
        queryClient.setQueryData(signUpQueries.answers().queryKey, body);
      },
    }),
  complete: () =>
    mutationOptions({
      mutationFn: (body: answersInterface[]) => retryOnExpiredToken(() => completeSignUp(body)),
    }),
  updateSchedule: () =>
    mutationOptions({
      mutationFn: (body: scheduleInterface) =>
        retryOnExpiredToken(() => updateSignUpSchedule(body)),
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: [...signUpQueries.all(), 'schedule'],
          refetchType: 'all',
        });
      },
    }),
};
