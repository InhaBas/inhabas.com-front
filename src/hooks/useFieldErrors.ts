import { useEffect, useRef, useState } from 'react';

/*
  칸 옆에 보여 줄 오류를 관리한다. 처음 제출하기 전에는 보여 주지 않고, 그 뒤로는 고칠 때마다 다시 계산한 것을 보여 준다.
  제출했는데 잘못된 칸이 있으면 첫 번째 칸으로 포커스를 옮긴다.
  칸 안에 버튼이 여럿이면 포커스할 것에 data-field-focus를 붙인다.
  칸은 data-field로, 오류 글은 FieldMessage로 표시한다(components/ui/text-field.tsx)
*/
export const useFieldErrors = <E extends Partial<Record<string, string>>>(errors: E) => {
  const formRef = useRef<HTMLFormElement>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (attempt === 0) return;
    const field = formRef.current
      ?.querySelector('[data-field-error]')
      ?.closest<HTMLElement>('[data-field]');
    const control =
      field?.querySelector<HTMLElement>('[data-field-focus]') ??
      field?.querySelector<HTMLElement>('input:not([type=file]), textarea, button');
    control?.focus();
    field?.scrollIntoView({ block: 'center' });
  }, [attempt]);

  // 제출할 때 부른다. 잘못된 칸이 없으면 true. 누른 버튼마다 검사가 다르면 그 버튼의 오류를 넘긴다
  const check = (currentErrors: E = errors) => {
    setAttempt((prev) => prev + 1);
    return Object.values(currentErrors).every((error) => error === undefined);
  };

  return { formRef, check, errors: attempt > 0 ? errors : ({} as E) };
};
