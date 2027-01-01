import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { getTimeToNextChange, isRecruiting } from '@/functions/recruitment';
import { signUpQueries } from '@/queries/signUp';

// setTimeout이 받을 수 있는 가장 긴 시간. 넘기면 바로 실행된다
const MAX_TIMEOUT = 2_147_483_647;

// 모집 기간이면 일정을, 아니면 null을 돌려준다. 화면을 열어 둔 채 모집이 시작되거나 끝나도 바뀐다
export const useRecruitment = () => {
  const { data: schedule } = useQuery(signUpQueries.recruitmentSchedule());
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const remaining = schedule ? getTimeToNextChange(schedule, now) : null;
    if (remaining === null) return;
    const timer = window.setTimeout(() => setNow(new Date()), Math.min(remaining, MAX_TIMEOUT));
    return () => window.clearTimeout(timer);
  }, [schedule, now]);

  return schedule && isRecruiting(schedule, now) ? schedule : null;
};
