import { ReactNode } from 'react';
import styled from 'styled-components';

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
`;

const FieldLabel = styled.label`
  font-size: ${({ theme }) => theme.fontSize.sm};
  font-weight: 700;
  color: ${({ theme }) => theme.color.bk};
`;

const Required = styled.span`
  margin-left: 2px;
  color: ${({ theme }) => theme.color.red};
`;

export const Hint = styled.p`
  margin: 0;
  white-space: normal;
  font-size: ${({ theme }) => theme.fontSize.xs};
  color: ${({ theme }) => theme.color.grey3};
`;

const ErrorText = styled.p`
  margin: 0;
  white-space: normal;
  font-size: ${({ theme }) => theme.fontSize.xs};
  color: ${({ theme }) => theme.color.red};
`;

const FieldFooter = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
`;

interface EventFormFieldProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  hint?: string;
  // 도움말 줄 오른쪽에 붙는 내용 (글자 수 등)
  aside?: ReactNode;
  children: ReactNode;
}

// 라벨, 입력, 도움말·에러 한 줄을 묶은 폼 항목. 에러가 있으면 도움말 대신 에러를 보인다
const EventFormField = ({
  label,
  htmlFor,
  required,
  error,
  hint,
  aside,
  children,
}: EventFormFieldProps) => (
  <Field>
    <FieldLabel htmlFor={htmlFor}>
      {label}
      {required && <Required aria-hidden="true">*</Required>}
    </FieldLabel>
    {children}
    {(error || hint || aside) && (
      <FieldFooter>
        {error ? <ErrorText role="alert">{error}</ErrorText> : hint && <Hint>{hint}</Hint>}
        {aside}
      </FieldFooter>
    )}
  </Field>
);

export default EventFormField;
