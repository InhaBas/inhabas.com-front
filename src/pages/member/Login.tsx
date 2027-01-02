import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';

import MemberLayout from '@/components/member/MemberLayout';
import { type LoginState, saveReturnPath } from '@/functions/loginReturn';
import { useRecruitment } from '@/hooks/useRecruitment';
import { cn } from '@/lib/utils';
import { signUpQueries } from '@/queries/signUp';

const PROVIDERS = [
  {
    id: 'google',
    label: 'Google로 로그인',
    logo: '/images/google.png',
    tone: 'border-2 bg-white text-foreground',
  },
  {
    id: 'naver',
    label: '네이버로 로그인',
    logo: '/images/naver.png',
    tone: 'bg-naver text-white',
  },
  {
    id: 'kakao',
    label: '카카오로 로그인',
    logo: '/images/kakao.svg',
    tone: 'bg-kakao text-foreground',
  },
];

// 처음 온 사람이 이어서 가입할 수 있는지 알려 준다. 모집 일정을 받기 전이거나 받지 못했으면 아무 말도 하지 않는다
const useSignUpGuide = () => {
  const { data: schedule } = useQuery(signUpQueries.recruitmentSchedule());
  const recruitment = useRecruitment();
  if (!schedule) return '';
  return recruitment
    ? '처음 오셨다면 회원가입으로 이어져요.'
    : '지금은 모집 기간이 아니라서 부원만 로그인할 수 있어요.';
};

const Login = () => {
  const signUpGuide = useSignUpGuide();
  const state = useLocation().state as LoginState | null;

  return (
    <MemberLayout centered>
      <h1 className="text-title">로그인</h1>
      <p className="mt-3 min-h-[2lh] text-body text-foreground-sub">
        쓰고 있는 소셜 계정으로 로그인해요. {signUpGuide}
      </p>
      <ul className="mt-10 flex flex-col gap-3">
        {PROVIDERS.map(({ id, label, logo, tone }) => (
          <li key={id}>
            {/* 백엔드가 소셜 로그인 화면으로 보낸 뒤 /login/process로 돌려보낸다 */}
            <a
              href={`${import.meta.env.VITE_API_URL}/login/oauth2/authorization/${id}`}
              onClick={() => saveReturnPath(state?.returnTo)}
              className={cn(
                'relative flex min-h-14 items-center justify-center rounded-lg px-14 text-body font-semibold hover:bg-linear-to-b hover:from-black/8 hover:to-black/8',
                tone,
              )}
            >
              <img src={logo} alt="" width={20} height={20} className="absolute left-5 size-5" />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </MemberLayout>
  );
};

export default Login;
