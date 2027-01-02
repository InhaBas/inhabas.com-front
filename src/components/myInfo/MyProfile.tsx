import { User } from 'lucide-react';
import { useSetRecoilState } from 'recoil';

import { Button } from '@/components/ui/button';
import { modalInfo, modalOpen } from '@/recoil/frontState';
import type { profileInterface } from '@/types/ibas/TypeMyinfo';

interface MyProfileProps {
  info: profileInterface;
}

// 내 정보 화면 위쪽의 사진, 이름, 전공과 학번
const MyProfile = ({ info: { picture, name, major, studentId } }: MyProfileProps) => {
  const setOpen = useSetRecoilState(modalOpen);
  const setModalInfo = useSetRecoilState(modalInfo);

  const openPictureModal = () => {
    setModalInfo({ type: 'changeImg' });
    setOpen(true);
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      {picture ? (
        <img src={picture} alt="" className="size-18 shrink-0 rounded-full bg-muted object-cover" />
      ) : (
        <span className="grid size-18 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground">
          <User aria-hidden strokeWidth={2.2} className="size-8" />
        </span>
      )}
      <div className="min-w-40 flex-1">
        <p className="text-heading">{name}</p>
        <p className="text-caption text-muted-foreground">
          {major} · {studentId}
        </p>
      </div>
      <Button variant="muted" onClick={openPictureModal}>
        사진 바꾸기
      </Button>
    </div>
  );
};

export default MyProfile;
