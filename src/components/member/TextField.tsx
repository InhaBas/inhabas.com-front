import { type ComponentProps, useId } from 'react';

import FieldError from '@/components/member/FieldError';
import { Input } from '@/components/ui/input';

interface TextFieldProps extends Omit<ComponentProps<typeof Input>, 'id'> {
  label: string;
  error?: string;
}

// 이름표와 오류 글이 붙은 한 줄 입력칸
const TextField = ({ label, error, ...props }: TextFieldProps) => {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div data-invalid={error ? '' : undefined}>
      <label htmlFor={id} className="mb-2 block text-label">
        {label}
      </label>
      <Input
        id={id}
        className="min-h-14"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
};

export default TextField;
