import { type FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { joinNames } from '@/functions/memberFunctions';

export interface ChangeOption {
  value: string;
  label: string;
  // 있으면 고를 수 없고, 이유를 이름 아래에 보여 준다
  disabledReason?: string;
  // 고르면 보여 줄 주의할 점
  notice?: string;
}

interface ChangeMembersDialogProps {
  // '역할'이나 '소속'
  subject: string;
  members: { name: string }[];
  options: ChangeOption[];
  isPending: boolean;
  onClose: () => void;
  onSubmit: (value: string) => void;
}

// 고른 사람들의 역할이나 소속을 한꺼번에 바꾸는 대화상자의 내용
const ChangeMembersDialog = ({
  subject,
  members,
  options,
  isPending,
  onClose,
  onSubmit,
}: ChangeMembersDialogProps) => {
  const [value, setValue] = useState('');
  const [hasError, setHasError] = useState(false);

  const notice = options.find((option) => option.value === value)?.notice;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (isPending) return;
    if (value === '') {
      setHasError(true);
      return;
    }
    onSubmit(value);
  };

  return (
    <form onSubmit={submit}>
      <p className="text-body text-foreground-sub">
        {joinNames(members)} 님의 {subject}이 모두 바뀌어요.
      </p>
      <fieldset className="-mx-3 mt-3">
        <legend className="sr-only">{subject}</legend>
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-13 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-body font-semibold hover:bg-accent has-disabled:cursor-default has-disabled:text-muted-foreground has-disabled:hover:bg-transparent"
          >
            <span className="py-2">
              {option.label}
              {option.disabledReason && (
                <span className="block text-caption font-normal">{option.disabledReason}</span>
              )}
            </span>
            <input
              type="radio"
              name="change"
              value={option.value}
              disabled={option.disabledReason !== undefined}
              checked={value === option.value}
              onChange={() => setValue(option.value)}
              className="size-6 shrink-0 cursor-[inherit] accent-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring"
            />
          </label>
        ))}
      </fieldset>
      <p role="status" className="text-caption text-foreground-sub">
        {notice}
      </p>
      <p role="alert" className="text-caption text-destructive">
        {hasError && value === '' && `바꿀 ${subject}을 골라 주세요`}
      </p>
      <div className="mt-5 grid grid-cols-[1fr_2fr] gap-2">
        <Button type="button" variant="muted" size="lg" onClick={onClose}>
          닫기
        </Button>
        <Button type="submit" size="lg" loading={isPending}>
          바꾸기
        </Button>
      </div>
    </form>
  );
};

export default ChangeMembersDialog;
