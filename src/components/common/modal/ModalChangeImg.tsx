import { useMutation } from '@tanstack/react-query';
import { useRecoilValue, useSetRecoilState } from 'recoil';

import DragNDrop from '@/components/common/DragNDrop';
import { Button } from '@/components/ui/button';
import { notify } from '@/lib/notify';
import { myInfoMutations } from '@/queries/myInfo';
import { modalOpen, selectedFile } from '@/recoil/frontState';

const ModalChangeImg = () => {
  const setOpen = useSetRecoilState(modalOpen);
  const [file] = useRecoilValue(selectedFile);
  const pictureMutation = useMutation(myInfoMutations.updatePicture());

  const changePicture = () => {
    const body = new FormData();
    // 고른 사진이 없으면 서버가 기본 사진으로 바꾼다
    body.append('picture', file);
    pictureMutation.mutate(body, {
      onSuccess: () => {
        notify.success('프로필 사진을 바꿨어요');
        setOpen(false);
      },
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <DragNDrop onlyImg single />
      {!file && (
        <p className="text-caption text-muted-foreground">
          사진을 고르지 않으면 기본 사진으로 바뀌어요.
        </p>
      )}
      <Button size="lg" loading={pictureMutation.isPending} onClick={changePicture}>
        {file ? '사진 저장하기' : '기본 사진으로 바꾸기'}
      </Button>
    </div>
  );
};

export default ModalChangeImg;
