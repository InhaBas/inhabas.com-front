import { useQuery } from '@tanstack/react-query';
import { LoaderCircle } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useRecoilState } from 'recoil';

import MemberLayout from '@/components/member/MemberLayout';
import { buttonVariants } from '@/components/ui/button';
import { getReturnPath, type LoginState } from '@/functions/loginReturn';
import { notify } from '@/lib/notify';
import { isLoadFailure } from '@/queries/apiErrorEffects';
import { signUpQueries } from '@/queries/signUp';
import { tokenAccess } from '@/recoil/backState';

/*
  소셜 로그인을 마치면 백엔드가 이 주소로 돌려보낸다. 성공하면 accessToken·refreshToken을, 실패하면 error를 붙인다.
  다음 화면으로 갈 때는 뒤로 가기로 토큰이 적힌 주소에 돌아오지 않도록 기록을 바꿔치기한다(replace)
*/
const LoginProcess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [access, setAccess] = useRecoilState(tokenAccess);
  const accessToken = searchParams.get('accessToken');
  const refreshToken = searchParams.get('refreshToken');
  const hasFailed = searchParams.has('error') || !accessToken || !refreshToken;

  useEffect(() => {
    if (hasFailed) {
      notify.error('로그인을 마치지 못했어요', { description: '다시 시도해 주세요' });
      const state: LoginState = { returnTo: getReturnPath() };
      navigate('/login', { replace: true, state });
      return;
    }
    document.cookie = `ibas_refresh=${refreshToken}; path=/; `;
    setAccess(accessToken);
  }, [hasFailed, accessToken, refreshToken, setAccess, navigate]);

  // URL의 토큰을 받은 뒤에 가입 여부를 확인한다
  const { data: signUpCheckData, error } = useQuery({
    ...signUpQueries.check(),
    enabled: !hasFailed && access !== 'default',
  });
  const isSignedUp = signUpCheckData?.check;

  useEffect(() => {
    if (isSignedUp === undefined) return;
    navigate(isSignedUp ? (getReturnPath() ?? '/') : '/signup', { replace: true });
  }, [isSignedUp, navigate]);

  // 토큰 만료는 공통 refresh 흐름이 다시 조회하므로 기다린다
  if (isLoadFailure(error)) {
    return (
      <MemberLayout centered>
        <div role="alert" className="text-center">
          <h1 className="text-title">로그인을 마치지 못했어요</h1>
          <p className="mt-3 text-body text-foreground-sub">잠시 뒤에 다시 시도해 주세요.</p>
        </div>
        <Link
          to="/login"
          state={{ returnTo: getReturnPath() } satisfies LoginState}
          className={buttonVariants({ size: 'lg', className: 'mt-10 w-full' })}
        >
          다시 로그인하기
        </Link>
      </MemberLayout>
    );
  }

  return (
    <MemberLayout centered>
      <div role="status" className="flex flex-col items-center gap-4 text-center">
        <LoaderCircle
          aria-hidden
          strokeWidth={2.2}
          className="size-8 animate-spin text-muted-foreground motion-reduce:animate-none"
        />
        <p className="text-body text-foreground-sub">로그인하는 중이에요</p>
      </div>
    </MemberLayout>
  );
};

export default LoginProcess;
