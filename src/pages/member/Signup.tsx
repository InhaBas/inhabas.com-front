import { useMutation, useQuery } from '@tanstack/react-query';
import { ChevronRight, Search } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecoilState, useSetRecoilState } from 'recoil';

import LazyFallback from '@/components/common/LazyFallback';
import ChoiceField from '@/components/member/ChoiceField';
import FieldError from '@/components/member/FieldError';
import MemberLayout from '@/components/member/MemberLayout';
import SignupClosed from '@/components/member/SignupClosed';
import SignupComplete from '@/components/member/SignupComplete';
import TextField from '@/components/member/TextField';
import { Button } from '@/components/ui/button';
import {
  formatPhoneNumber,
  toSignUpProfile,
  toSignUpProfileForm,
  validateSignUpProfile,
} from '@/functions/signUpFunctions';
import { useFocusFirstError } from '@/hooks/useFocusFirstError';
import { useFormSnapshot } from '@/hooks/useFormSnapshot';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { cn } from '@/lib/utils';
import { isLoadFailure, isSignUpClosedError } from '@/queries/apiErrorEffects';
import { signUpMutations, signUpQueries } from '@/queries/signUp';
import { majorSelected, modalInfo, modalOpen } from '@/recoil/frontState';
import type { signUpInterface, SignUpMemberType, SignUpProfileForm } from '@/types/ibas/TypeMember';

const MEMBER_TYPES: { value: SignUpMemberType; label: string }[] = [
  { value: 'UNDERGRADUATE', label: '학생' },
  { value: 'PROFESSOR', label: '교수님' },
];

const GRADES = ['1', '2', '3', '4'].map((grade) => ({ value: grade, label: `${grade}학년` }));

const TERMS = [
  { id: 1, name: '개인정보 제3자 제공 동의' },
  { id: 3, name: '이용약관' },
  { id: 2, name: '동아리 회칙' },
];

const SignupForm = ({ profile }: { profile: signUpInterface }) => {
  const navigate = useNavigate();
  const setModalOpen = useSetRecoilState(modalOpen);
  const setModalInfo = useSetRecoilState(modalInfo);
  // 전공은 검색 대화상자(ModalMajor)와 함께 쓴다
  const [selectedMajor, setSelectedMajor] = useRecoilState(majorSelected);
  const [form, setForm] = useState(() => toSignUpProfileForm(profile));
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const { formRef, focusFirstError } = useFocusFirstError();
  const createMutation = useMutation(signUpMutations.createProfile());

  useEffect(() => {
    setSelectedMajor({ college: '', major: profile.major ?? '' });
  }, [profile, setSelectedMajor]);

  const isStudent = form.memberType === 'UNDERGRADUATE';
  const currentForm = { ...form, major: selectedMajor.major };
  const errors = hasSubmitted ? validateSignUpProfile(currentForm) : {};

  useUnsavedChanges(
    () =>
      !createMutation.isSuccess &&
      JSON.stringify(currentForm) !== JSON.stringify(toSignUpProfileForm(profile)),
  );

  const change = (patch: Partial<SignUpProfileForm>) => setForm((prev) => ({ ...prev, ...patch }));

  const searchMajor = () => {
    setModalInfo({ type: 'major' });
    setModalOpen(true);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (createMutation.isPending) return;
    setHasSubmitted(true);
    if (Object.keys(validateSignUpProfile(currentForm)).length > 0) {
      focusFirstError();
      return;
    }
    createMutation.mutate(toSignUpProfile(currentForm), {
      // 응답을 기다리는 동안 신분을 바꿨을 수 있어 보낸 값으로 정한다. 교수님은 아래에서 완료 화면을 그린다
      onSuccess: (_, { memberType }) => {
        if (memberType !== 'PROFESSOR') navigate('/signup/question');
      },
    });
  };

  if (createMutation.isSuccess && createMutation.variables.memberType === 'PROFESSOR')
    return <SignupComplete />;

  return (
    <MemberLayout>
      {isStudent && (
        <p className="mb-1 text-caption font-semibold text-secondary-foreground">2단계 중 1단계</p>
      )}
      <h1 className="text-title">기본 정보를 적어 주세요</h1>

      <form ref={formRef} noValidate onSubmit={submit} className="mt-8 flex flex-col gap-6">
        <ChoiceField
          label="가입하는 분"
          options={MEMBER_TYPES}
          value={form.memberType}
          onChange={(memberType) => change({ memberType })}
        />
        <TextField
          label="이름"
          autoComplete="name"
          value={form.name}
          onChange={(event) => change({ name: event.target.value })}
          error={errors.name}
        />
        <TextField
          label="휴대폰 번호"
          type="tel"
          autoComplete="tel-national"
          placeholder="010-0000-0000"
          value={form.phoneNumber}
          onChange={(event) => change({ phoneNumber: formatPhoneNumber(event.target.value) })}
          error={errors.phoneNumber}
        />
        {isStudent && (
          <ChoiceField
            label="학년"
            options={GRADES}
            value={form.grade}
            onChange={(grade) => change({ grade })}
            error={errors.grade}
          />
        )}
        <TextField
          label={isStudent ? '학번' : '교수번호'}
          inputMode="numeric"
          placeholder={isStudent ? '12240000' : undefined}
          value={form.studentId}
          onChange={(event) => change({ studentId: event.target.value })}
          error={errors.studentId}
        />

        <div data-invalid={errors.major ? '' : undefined}>
          <p id="signup-major-label" className="mb-2 text-label">
            전공
          </p>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-labelledby="signup-major-label signup-major-value"
            aria-describedby={errors.major ? 'signup-major-error' : undefined}
            onClick={searchMajor}
            className={cn(
              'flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-lg border-2 border-transparent bg-muted px-4 py-2 text-left text-body',
              errors.major && 'border-destructive',
            )}
          >
            <span
              id="signup-major-value"
              className={cn(!selectedMajor.major && 'text-muted-foreground')}
            >
              {selectedMajor.major || '전공을 검색해요'}
            </span>
            <Search
              aria-hidden
              strokeWidth={2.2}
              className="size-5 shrink-0 text-muted-foreground"
            />
          </button>
          <FieldError id="signup-major-error">{errors.major}</FieldError>
        </div>

        <div data-invalid={errors.agreed ? '' : undefined}>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-label">
            <input
              type="checkbox"
              checked={form.agreed}
              onChange={(event) => change({ agreed: event.target.checked })}
              aria-invalid={errors.agreed ? true : undefined}
              aria-describedby={errors.agreed ? 'signup-terms-error' : undefined}
              className="size-6 shrink-0 accent-primary"
            />
            약관에 모두 동의해요
          </label>
          {/* 적던 내용이 사라지지 않게 새 탭에서 연다 */}
          <ul className="mt-1 rounded-lg bg-muted px-4 py-1">
            {TERMS.map(({ id, name }) => (
              <li key={id}>
                <a
                  href={`/rule/${id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-11 items-center justify-between gap-3 rounded-sm text-caption text-foreground-sub hover:text-foreground"
                >
                  <span>
                    {name}
                    <span className="sr-only"> 새 탭에서 보기</span>
                  </span>
                  <ChevronRight aria-hidden strokeWidth={2.2} className="size-4.5 shrink-0" />
                </a>
              </li>
            ))}
          </ul>
          <FieldError id="signup-terms-error">{errors.agreed}</FieldError>
        </div>

        <Button type="submit" size="lg" loading={createMutation.isPending} className="mt-2 w-full">
          {isStudent ? '다음' : '가입하기'}
        </Button>
      </form>
    </MemberLayout>
  );
};

/*
  가입 1단계. 전에 저장한 개인정보가 있으면 칸을 채워 둔다.
  새로고침으로 토큰이 재발급되면 공통 refresh 흐름이 이 조회를 다시 가져온다
*/
const Signup = () => {
  const { data, error } = useQuery(signUpQueries.profile());
  const profile = useFormSnapshot(data);

  if (isSignUpClosedError(error)) return <SignupClosed />;
  if (!profile) {
    return (
      <MemberLayout centered>
        <LazyFallback label="가입 정보를" failed={isLoadFailure(error)} />
      </MemberLayout>
    );
  }
  return <SignupForm profile={profile} />;
};

export default Signup;
