import { useMutation } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { useSetRecoilState } from 'recoil';

import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { notify } from '@/lib/notify';
import { myInfoMutations } from '@/queries/myInfo';
import { modalOpen } from '@/recoil/frontState';

// 백엔드 Name은 50자 미만만 받는다
const MAX_NAME_LENGTH = 49;

const ModalChangeName = () => {
  const setOpen = useSetRecoilState(modalOpen);
  const nameMutation = useMutation(myInfoMutations.requestNameChange());
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const requestNameChange = (event: FormEvent) => {
    event.preventDefault();
    if (nameMutation.isPending) return;
    const trimmedName = name.trim();
    if (trimmedName === '') {
      setError('바꿀 이름을 적어 주세요');
      return;
    }
    nameMutation.mutate(trimmedName, {
      onSuccess: () => {
        notify.success('이름 변경을 신청했어요');
        setOpen(false);
      },
    });
  };

  return (
    <form noValidate onSubmit={requestNameChange} className="flex flex-col gap-5">
      <p className="text-body text-foreground-sub">회장이 승인하면 이름이 바뀌어요.</p>
      <TextField
        label="바꿀 이름"
        autoComplete="name"
        maxLength={MAX_NAME_LENGTH}
        value={name}
        error={error}
        onChange={(event) => {
          setName(event.target.value);
          setError('');
        }}
      />
      <Button type="submit" size="lg" loading={nameMutation.isPending}>
        신청하기
      </Button>
    </form>
  );
};

export default ModalChangeName;
