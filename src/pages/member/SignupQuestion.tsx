import { useMutation, useQuery } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';

import LazyFallback from '@/components/common/LazyFallback';
import FieldError from '@/components/member/FieldError';
import MemberLayout from '@/components/member/MemberLayout';
import SignupClosed from '@/components/member/SignupClosed';
import SignupComplete from '@/components/member/SignupComplete';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  MAX_ANSWER_LENGTH,
  toSignUpAnswers,
  toSignUpAnswersForm,
  validateSignUpAnswers,
} from '@/functions/signUpFunctions';
import { useFocusFirstError } from '@/hooks/useFocusFirstError';
import { useFormSnapshot } from '@/hooks/useFormSnapshot';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { notify } from '@/lib/notify';
import { isLoadFailure, isSignUpClosedError } from '@/queries/apiErrorEffects';
import { signUpMutations, signUpQueries } from '@/queries/signUp';
import type { answersInterface, questionnariesInterface } from '@/types/ibas/TypeMember';

interface QuestionFormProps {
  questions: questionnariesInterface[];
  savedAnswers: answersInterface[];
}

const QuestionForm = ({ questions, savedAnswers }: QuestionFormProps) => {
  const [form, setForm] = useState(() => toSignUpAnswersForm(savedAnswers));
  // 서버에 저장돼 있는 답변. 임시저장하면 그때 보낸 답변으로 바뀐다
  const [savedForm, setSavedForm] = useState(form);
  // 마지막으로 누른 버튼. 임시저장은 빈 답을 오류로 보지 않는다
  const [lastAction, setLastAction] = useState<'save' | 'submit' | null>(null);
  const { formRef, focusFirstError } = useFocusFirstError();
  const saveMutation = useMutation(signUpMutations.saveAnswers());
  const completeMutation = useMutation(signUpMutations.complete());
  const isPending = saveMutation.isPending || completeMutation.isPending;

  useUnsavedChanges(
    () =>
      !completeMutation.isSuccess &&
      questions.some(({ id }) => (form[id] ?? '') !== (savedForm[id] ?? '')),
  );

  const validate = (action: 'save' | 'submit') =>
    validateSignUpAnswers(questions, form, { requireAll: action === 'submit' });
  const errors = lastAction ? validate(lastAction) : {};

  // 잘못된 답이 있으면 알려 주고 false를 돌려준다
  const check = (action: 'save' | 'submit') => {
    setLastAction(action);
    if (Object.keys(validate(action)).length === 0) return true;
    focusFirstError();
    return false;
  };

  const save = () => {
    if (isPending || !check('save')) return;
    saveMutation.mutate(toSignUpAnswers(questions, form), {
      onSuccess: () => {
        setSavedForm(form);
        notify.success('답변을 저장했어요');
      },
    });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (isPending || !check('submit')) return;
    completeMutation.mutate(toSignUpAnswers(questions, form));
  };

  if (completeMutation.isSuccess) return <SignupComplete />;

  return (
    <MemberLayout>
      <p className="mb-1 text-caption font-semibold text-secondary-foreground">2단계 중 2단계</p>
      <h1 className="text-title">지원 질문에 답해 주세요</h1>
      <p className="mt-3 text-body text-foreground-sub">
        임시저장하면 나중에 다시 로그인해서 이어 쓸 수 있어요.
      </p>

      <form ref={formRef} noValidate onSubmit={submit} className="mt-8 flex flex-col gap-8">
        {questions.map(({ id, question }) => {
          const fieldId = `signup-question-${id}`;
          const answer = form[id] ?? '';

          return (
            <div key={id} data-invalid={errors[id] ? '' : undefined}>
              <label htmlFor={fieldId} className="mb-2 block text-label whitespace-pre-line">
                {question}
              </label>
              <Textarea
                id={fieldId}
                value={answer}
                onChange={(event) => setForm((prev) => ({ ...prev, [id]: event.target.value }))}
                aria-invalid={errors[id] ? true : undefined}
                aria-describedby={`${errors[id] ? `${fieldId}-error ` : ''}${fieldId}-count`}
                className="min-h-36"
              />
              <div className="flex items-start justify-between gap-4">
                <FieldError id={`${fieldId}-error`}>{errors[id]}</FieldError>
                <p
                  id={`${fieldId}-count`}
                  className="mt-2 ml-auto shrink-0 text-caption text-muted-foreground"
                >
                  {answer.length} / {MAX_ANSWER_LENGTH}자
                </p>
              </div>
            </div>
          );
        })}

        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" size="lg" loading={saveMutation.isPending} onClick={save}>
            임시저장
          </Button>
          <Button type="submit" size="lg" loading={completeMutation.isPending}>
            제출하기
          </Button>
        </div>
      </form>
    </MemberLayout>
  );
};

/*
  가입 2단계(학생만). 임시저장한 답변이 있으면 채워 둔다.
  새로고침으로 토큰이 재발급되면 공통 refresh 흐름이 답변 조회를 다시 가져온다
*/
const SignupQuestion = () => {
  const questionsQuery = useQuery(signUpQueries.questionnaires());
  const answersQuery = useQuery(signUpQueries.answers());
  const savedAnswers = useFormSnapshot(answersQuery.data);

  if (isSignUpClosedError(answersQuery.error)) return <SignupClosed />;
  if (!questionsQuery.data || !savedAnswers) {
    return (
      <MemberLayout centered>
        <LazyFallback
          label="지원 질문을"
          failed={isLoadFailure(questionsQuery.error) || isLoadFailure(answersQuery.error)}
        />
      </MemberLayout>
    );
  }
  return <QuestionForm questions={questionsQuery.data} savedAnswers={savedAnswers} />;
};

export default SignupQuestion;
