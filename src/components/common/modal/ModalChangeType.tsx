import { useMutation } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { useSetRecoilState } from 'recoil';

import { Button } from '@/components/ui/button';
import { notify } from '@/lib/notify';
import { myInfoMutations } from '@/queries/myInfo';
import { modalOpen } from '@/recoil/frontState';

const TYPE_OPTIONS = [
  { value: 'GRADUATED', label: '졸업생' },
  { value: 'BACHELOR', label: '대학원생' },
];

const ModalChangeType = () => {
  const setOpen = useSetRecoilState(modalOpen);
  const updateMutation = useMutation(myInfoMutations.updateDetail());
  const [selectedType, setSelectedType] = useState('');
  const [error, setError] = useState('');

  const changeType = (event: FormEvent) => {
    event.preventDefault();
    if (updateMutation.isPending) return;
    if (selectedType === '') {
      setError('바꿀 구분을 골라 주세요');
      return;
    }
    updateMutation.mutate(
      { type: selectedType },
      {
        onSuccess: () => {
          notify.success('구분을 변경했어요');
          setOpen(false);
        },
      },
    );
  };

  return (
    <form onSubmit={changeType} className="flex flex-col gap-5">
      <p className="text-body text-foreground-sub">
        졸업했다면 바꿔 주세요. 바꾼 뒤에는 직접 되돌릴 수 없어요.
      </p>
      <div>
        <div role="radiogroup" aria-label="구분">
          {TYPE_OPTIONS.map(({ value, label }) => (
            <label
              key={value}
              className="flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-label hover:bg-accent has-checked:bg-secondary has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-ring"
            >
              {label}
              <input
                type="radio"
                name="memberType"
                checked={selectedType === value}
                onChange={() => {
                  setSelectedType(value);
                  setError('');
                }}
                className="size-6 shrink-0 accent-primary outline-none"
              />
            </label>
          ))}
        </div>
        {error && (
          <p role="alert" className="mt-1.5 text-caption text-destructive">
            {error}
          </p>
        )}
      </div>
      <Button type="submit" size="lg" loading={updateMutation.isPending}>
        변경하기
      </Button>
    </form>
  );
};

export default ModalChangeType;
