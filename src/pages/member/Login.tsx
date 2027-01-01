import MemberLayout from '@/components/member/MemberLayout';
import { cn } from '@/lib/utils';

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

const Login = () => (
  <MemberLayout centered>
    <h1 className="text-title">로그인</h1>
    <p className="mt-3 text-body text-foreground-sub">
      쓰고 있는 소셜 계정으로 로그인해요. 처음 오셨다면 회원가입으로 이어져요.
    </p>
    <ul className="mt-10 flex flex-col gap-3">
      {PROVIDERS.map(({ id, label, logo, tone }) => (
        <li key={id}>
          {/* 백엔드가 소셜 로그인 화면으로 보낸 뒤 /login/process로 돌려보낸다 */}
          <a
            href={`${import.meta.env.VITE_API_URL}/login/oauth2/authorization/${id}`}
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

export default Login;
