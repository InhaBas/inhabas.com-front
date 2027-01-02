import { useMutation } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { useSetRecoilState } from 'recoil';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { notify } from '@/lib/notify';
import { myInfoMutations, useMyInfo } from '@/queries/myInfo';
import { modalOpen } from '@/recoil/frontState';

// 백엔드 Introduce는 300자 미만만 받는다
const MAX_INTRO_LENGTH = 299;

const ModalChangeIntro = () => {
  const setOpen = useSetRecoilState(modalOpen);
  const updateMutation = useMutation(myInfoMutations.updateIntro());
  const info = useMyInfo();
  const [introduce, setIntroduce] = useState(info?.introduce ?? '');
  const [isHOF, setIsHOF] = useState(info?.isHOF ?? false);

  const changeIntro = (event: FormEvent) => {
    event.preventDefault();
    if (updateMutation.isPending) return;
    updateMutation.mutate(
      { introduce, isHOF },
      {
        onSuccess: () => {
          notify.success('자기소개를 수정했어요');
          setOpen(false);
        },
      },
    );
  };

  return (
    <form onSubmit={changeIntro} className="flex flex-col gap-4">
      <div>
        <Textarea
          aria-label="자기소개"
          placeholder="나를 짧게 소개해 주세요"
          maxLength={MAX_INTRO_LENGTH}
          value={introduce}
          onChange={(event) => setIntroduce(event.target.value)}
        />
        <p className="mt-1.5 text-right text-caption text-muted-foreground">
          {introduce.length}/{MAX_INTRO_LENGTH}
        </p>
      </div>
      <div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-label">
          <input
            type="checkbox"
            checked={isHOF}
            onChange={(event) => setIsHOF(event.target.checked)}
            className="size-6 shrink-0 accent-primary"
          />
          자기소개 공개에 동의해요
        </label>
        <p className="text-caption text-muted-foreground">
          동의하면 졸업한 뒤 명예의 전당에 내 정보가 공개돼요.
        </p>
      </div>
      <Button type="submit" size="lg" loading={updateMutation.isPending}>
        저장하기
      </Button>
    </form>
  );
};

export default ModalChangeIntro;
