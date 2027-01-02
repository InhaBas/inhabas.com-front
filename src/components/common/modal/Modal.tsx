import type { ComponentType } from 'react';

import { useRecoilState, useRecoilValue } from 'recoil';

import ModalChangeImg from './ModalChangeImg';
import ModalChangeIntro from './ModalChangeIntro';
import ModalChangeName from './ModalChangeName';
import ModalChangeNumber from './ModalChangeNumber';
import ModalChangeType from './ModalChangeType';
import ModalHistory from './ModalHistory';
import ModalMajor from './ModalMajor';
import ModalScholarshipHistory from './ModalScholarshipHistory';
import ModalWithdraw from './ModalWithdraw';
import { Dialog } from '@/components/ui/dialog';
import { modalInfo, modalOpen } from '@/recoil/frontState';

interface ModalContent {
  title: string;
  Content: ComponentType;
}

// modalInfo.type마다 열 내용. 제목과 닫기 버튼은 대화상자 틀이 그리므로 내용에는 넣지 않는다
const MODAL_CONTENTS: Partial<Record<string, ModalContent>> = {
  major: { title: '전공 검색', Content: ModalMajor },
  changeMajor: { title: '전공 수정', Content: ModalMajor },
  changeName: { title: '이름 변경 신청', Content: ModalChangeName },
  changeNumber: { title: '전화번호 수정', Content: ModalChangeNumber },
  changeImg: { title: '프로필 사진 바꾸기', Content: ModalChangeImg },
  changeIntro: { title: '자기소개 수정', Content: ModalChangeIntro },
  changeType: { title: '구분 변경', Content: ModalChangeType },
  historyPost: { title: '동아리 연혁 등록', Content: ModalHistory },
  historyPut: { title: '동아리 연혁 수정', Content: ModalHistory },
  scholarshipPost: { title: '장학회 연혁 등록', Content: ModalScholarshipHistory },
  scholarshipUpdate: { title: '장학회 연혁 수정', Content: ModalScholarshipHistory },
  withdraw: { title: '회원 탈퇴', Content: ModalWithdraw },
};

export const Modal = () => {
  const [open, setOpen] = useRecoilState(modalOpen);
  const { type } = useRecoilValue(modalInfo);
  const modal = MODAL_CONTENTS[type];

  if (!modal) return null;
  const { title, Content } = modal;

  return (
    <Dialog open={open} onClose={() => setOpen(false)} title={title}>
      <Content />
    </Dialog>
  );
};
