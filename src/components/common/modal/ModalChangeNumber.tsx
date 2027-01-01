import { useMutation } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { useSetRecoilState } from 'recoil';

import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { notify } from '@/lib/notify';
import { myInfoMutations } from '@/queries/myInfo';
import { modalOpen } from '@/recoil/frontState';

// 백엔드 Phone이 받는 형식
const PHONE_PATTERN = /^010-\d{4}-\d{4}$/;

// 숫자만 남기고 010-0000-0000 자리에 맞춰 하이픈을 넣는다
const addHyphens = (value: string) =>
  value
    .replace(/\D/g, '')
    .slice(0, 11)
    .replace(/^(\d{0,3})(\d{0,4})(\d{0,4})$/, '$1-$2-$3')
    .replace(/-{1,2}$/, '');

const ModalChangeNumber = () => {
  const setOpen = useSetRecoilState(modalOpen);
  const updateMutation = useMutation(myInfoMutations.updateDetail());
  // 지금 번호를 채워 두지 않는다. 중간 숫자를 고치면 하이픈을 다시 넣으며 커서가 끝으로 가 틀린 번호가 저장될 수 있다
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState('');

  const changeNumber = (event: FormEvent) => {
    event.preventDefault();
    if (updateMutation.isPending) return;
    if (!PHONE_PATTERN.test(phoneNumber)) {
      setError('010으로 시작하는 11자리 번호를 적어 주세요');
      return;
    }
    updateMutation.mutate(
      { phoneNumber },
      {
        onSuccess: () => {
          notify.success('전화번호를 수정했어요');
          setOpen(false);
        },
      },
    );
  };

  return (
    <form noValidate onSubmit={changeNumber} className="flex flex-col gap-5">
      <TextField
        label="새 전화번호"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="010-0000-0000"
        value={phoneNumber}
        error={error}
        onChange={(event) => {
          setPhoneNumber(addHyphens(event.target.value));
          setError('');
        }}
      />
      <Button type="submit" size="lg" loading={updateMutation.isPending}>
        저장하기
      </Button>
    </form>
  );
};

export default ModalChangeNumber;
