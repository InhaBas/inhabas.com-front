import { type ChangeEvent, useLayoutEffect, useRef } from 'react';

import { TextField } from '@/components/ui/text-field';
import { formatAmountInput, toAmountInput } from '@/functions/budgetValidation';

interface AmountFieldProps {
  label: string;
  error?: string;
  // 쉼표를 뺀 값. 숫자가 아닌 글자도 그대로 들고 있다가 오류로 알린다
  value: string;
  onChange: (value: string) => void;
}

// 적는 동안 쉼표를 넣어 보여 주는 금액 칸
const AmountField = ({ label, error, value, onChange }: AmountFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  // 커서 오른쪽에 남은 글자 수. 쉼표가 늘거나 줄어도 커서를 같은 숫자 옆에 둔다
  const caretFromEndRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input || caretFromEndRef.current === null) return;
    const caret = Math.max(0, input.value.length - caretFromEndRef.current);
    caretFromEndRef.current = null;
    // 쉼표 바로 뒤에 두면 지우기를 눌러도 쉼표만 다시 생긴다
    const position = input.value[caret - 1] === ',' ? caret - 1 : caret;
    input.setSelectionRange(position, position);
  });

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    caretFromEndRef.current = target.value.length - (target.selectionEnd ?? target.value.length);
    onChange(toAmountInput(target.value));
  };

  return (
    <TextField
      ref={inputRef}
      label={label}
      inputMode="numeric"
      placeholder="0"
      suffix="원"
      error={error}
      value={formatAmountInput(value)}
      onChange={handleChange}
    />
  );
};

export default AmountField;
