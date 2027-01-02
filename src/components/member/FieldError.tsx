import { CircleAlert } from 'lucide-react';

interface FieldErrorProps {
  // 입력칸의 aria-describedby와 같은 값
  id: string;
  children?: string;
}

// 잘못 적은 칸 바로 아래에 보이는 글
const FieldError = ({ id, children }: FieldErrorProps) =>
  children ? (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-caption text-destructive">
      <CircleAlert aria-hidden strokeWidth={2.2} className="mt-0.75 size-4.5 shrink-0" />
      {children}
    </p>
  ) : null;

export default FieldError;
