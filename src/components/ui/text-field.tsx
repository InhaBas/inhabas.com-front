import {
  type ComponentProps,
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
  useId,
} from 'react';

import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface FieldMessageProps {
  id?: string;
  help?: string;
  // 있으면 도움말 대신 보여 준다
  error?: string;
}

// 입력칸 바로 아래의 도움말이나 오류. 입력칸이 아닌 것(사진, 부원 고르기) 아래에도 쓴다
const FieldMessage = ({ id, help, error }: FieldMessageProps) =>
  (error ?? help) ? (
    <p
      id={id}
      role={error ? 'alert' : undefined}
      data-field-error={error ? '' : undefined}
      className={cn('mt-1.5 text-caption', error ? 'text-destructive' : 'text-muted-foreground')}
    >
      {error ?? help}
    </p>
  ) : null;

interface FieldProps {
  label: string;
  // 비워도 되는 칸이면 이름표 옆에 '선택'을 붙인다
  optional?: boolean;
  help?: string;
  error?: string;
}

interface FieldFrameProps extends FieldProps {
  id: string;
  className?: string;
  children: ReactNode;
}

const FieldFrame = ({ id, label, optional, help, error, className, children }: FieldFrameProps) => (
  <div data-field className={className}>
    <label htmlFor={id} className="mb-2 block text-label">
      {label}
      {optional && (
        <span className="ml-1.5 text-caption font-normal text-muted-foreground">선택</span>
      )}
    </label>
    {children}
    <FieldMessage id={`${id}-message`} help={help} error={error} />
  </div>
);

const getControlProps = (id: string, { help, error }: FieldProps) => ({
  id,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': (error ?? help) ? `${id}-message` : undefined,
});

type TextFieldProps = FieldProps &
  Omit<ComponentPropsWithoutRef<'input'>, 'id'> & {
    // '원'처럼 칸 안 오른쪽에 붙는 단위
    suffix?: string;
    // 가입 화면처럼 칸을 크게 그릴 때
    large?: boolean;
  };

// 이름표와 도움말, 오류 안내가 붙은 한 줄 입력칸. className은 가장 바깥 요소에 붙는다
const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, optional, help, error, suffix, large = false, className, ...props }, ref) => {
    const id = useId();
    const field = { label, optional, help, error };

    return (
      <FieldFrame id={id} className={className} {...field}>
        <div
          className={cn(
            'flex items-center gap-3 rounded-lg border-2 border-transparent bg-muted px-4 focus-within:border-primary has-aria-invalid:border-destructive',
            large ? 'min-h-14' : 'min-h-13',
          )}
        >
          <input
            ref={ref}
            className="min-h-12 w-full min-w-0 flex-1 text-body text-foreground outline-none"
            {...getControlProps(id, field)}
            {...props}
          />
          {suffix && <span className="text-body text-foreground-sub">{suffix}</span>}
        </div>
      </FieldFrame>
    );
  },
);
TextField.displayName = 'TextField';

type TextareaFieldProps = FieldProps & Omit<ComponentProps<'textarea'>, 'id' | 'className'>;

// 여러 줄 입력칸
const TextareaField = ({ label, optional, help, error, ...props }: TextareaFieldProps) => {
  const id = useId();
  const field = { label, optional, help, error };

  return (
    <FieldFrame id={id} {...field}>
      <Textarea
        className="aria-invalid:border-destructive"
        {...getControlProps(id, field)}
        {...props}
      />
    </FieldFrame>
  );
};

export { FieldMessage, TextareaField, TextField };
