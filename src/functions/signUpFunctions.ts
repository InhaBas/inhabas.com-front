import type {
  answersInterface,
  questionnariesInterface,
  signUpInterface,
} from '@/types/ibas/TypeMember';

// 검사 규칙은 백엔드 SignUpDto와 Name·StudentId·Grade, 답변은 AnswerServiceImpl을 따른다
const MAX_NAME_LENGTH = 49;
const MAX_STUDENT_ID_LENGTH = 29;
export const MAX_ANSWER_LENGTH = 1000;

export type SignUpMemberType = 'UNDERGRADUATE' | 'PROFESSOR';

export interface SignUpProfileForm {
  memberType: SignUpMemberType;
  name: string;
  phoneNumber: string;
  grade: string;
  // 교수님이면 교수번호
  studentId: string;
  major: string;
  agreed: boolean;
}

export type SignUpProfileErrors = Partial<Record<keyof SignUpProfileForm, string>>;

export const toSignUpProfileForm = (profile: signUpInterface): SignUpProfileForm => ({
  memberType: profile.memberType === 'PROFESSOR' ? 'PROFESSOR' : 'UNDERGRADUATE',
  name: profile.name ?? '',
  phoneNumber: profile.phoneNumber ?? '',
  grade: profile.grade ? String(profile.grade) : '',
  studentId: profile.studentId ?? '',
  major: profile.major ?? '',
  agreed: false,
});

// 숫자만 남겨 010-0000-0000 모양으로 바꾼다
export const formatPhoneNumber = (value: string) =>
  value
    .replace(/\D/g, '')
    .slice(0, 11)
    .replace(/^(\d{0,3})(\d{0,4})(\d{0,4})$/, '$1-$2-$3')
    .replace(/-{1,2}$/, '');

const validateStudentId = (studentId: string, memberType: SignUpMemberType) => {
  const isStudent = memberType === 'UNDERGRADUATE';
  const topic = isStudent ? '학번은' : '교수번호는';

  if (studentId === '') return `${isStudent ? '학번을' : '교수번호를'} 적어 주세요`;
  if (!/^\d+$/.test(studentId)) return `${topic} 숫자만 적어 주세요`;
  if (studentId.length > MAX_STUDENT_ID_LENGTH)
    return `${topic} ${MAX_STUDENT_ID_LENGTH}자까지 쓸 수 있어요`;
  return undefined;
};

// 잘못된 칸마다 그 칸 옆에 보여 줄 글을 돌려준다. 모두 맞으면 빈 객체다
export const validateSignUpProfile = (form: SignUpProfileForm): SignUpProfileErrors => {
  const errors: SignUpProfileErrors = {};
  const name = form.name.trim();

  if (name === '') errors.name = '이름을 적어 주세요';
  else if (name.length > MAX_NAME_LENGTH)
    errors.name = `이름은 ${MAX_NAME_LENGTH}자까지 쓸 수 있어요`;

  if (form.phoneNumber === '') errors.phoneNumber = '휴대폰 번호를 적어 주세요';
  else if (!/^010-\d{4}-\d{4}$/.test(form.phoneNumber))
    errors.phoneNumber = '010으로 시작하는 번호 11자리를 적어 주세요';

  if (form.memberType === 'UNDERGRADUATE' && form.grade === '') errors.grade = '학년을 골라 주세요';

  const studentIdError = validateStudentId(form.studentId.trim(), form.memberType);
  if (studentIdError) errors.studentId = studentIdError;

  if (form.major === '') errors.major = '전공을 골라 주세요';
  if (!form.agreed) errors.agreed = '약관에 동의해야 가입할 수 있어요';

  return errors;
};

export const toSignUpProfile = (form: SignUpProfileForm): signUpInterface => ({
  name: form.name.trim(),
  major: form.major,
  phoneNumber: form.phoneNumber,
  studentId: form.studentId.trim(),
  memberType: form.memberType,
  grade: form.memberType === 'UNDERGRADUATE' ? Number(form.grade) : null,
});

// 질문 id마다 쓴 답
export type SignUpAnswersForm = Record<number, string>;

export const toSignUpAnswersForm = (answers: answersInterface[]): SignUpAnswersForm =>
  Object.fromEntries(answers.map(({ questionId, content }) => [questionId, content ?? '']));

// 임시저장은 빈 답을 허용하고(requireAll: false), 제출은 모두 채워야 한다
export const validateSignUpAnswers = (
  questions: questionnariesInterface[],
  form: SignUpAnswersForm,
  { requireAll }: { requireAll: boolean },
): Record<number, string> => {
  const errors: Record<number, string> = {};
  questions.forEach(({ id }) => {
    const answer = form[id] ?? '';
    if (answer.length > MAX_ANSWER_LENGTH)
      errors[id] = `${MAX_ANSWER_LENGTH}자까지 쓸 수 있어요. 조금 줄여 주세요`;
    else if (requireAll && answer.trim() === '') errors[id] = '답변을 적어 주세요';
  });
  return errors;
};

// 백엔드는 빈 문자열을 거절하고(S008) null은 아직 쓰지 않은 답으로 받는다
export const toSignUpAnswers = (
  questions: questionnariesInterface[],
  form: SignUpAnswersForm,
): answersInterface[] =>
  questions.map(({ id }) => ({ questionId: id, content: form[id]?.trim() ? form[id] : null }));
