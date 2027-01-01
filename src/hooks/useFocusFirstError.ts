import { useEffect, useRef, useState } from 'react';

/*
  제출했는데 잘못된 칸이 있으면 첫 번째 칸으로 포커스를 옮긴다.
  formRef를 폼에 달고, 검사에 걸렸을 때 focusFirstError()를 부른다. 오류가 있는 칸은 data-invalid로 감싼다
*/
export const useFocusFirstError = () => {
  const formRef = useRef<HTMLFormElement>(null);
  const [attempt, setAttempt] = useState(0);

  // 오류 표시가 그려진 뒤에 찾아야 하므로 effect에서 옮긴다
  useEffect(() => {
    if (attempt === 0) return;
    formRef.current
      ?.querySelector<HTMLElement>('[data-invalid] :is(input, button, textarea)')
      ?.focus();
  }, [attempt]);

  return { formRef, focusFirstError: () => setAttempt((count) => count + 1) };
};
