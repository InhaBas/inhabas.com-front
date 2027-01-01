import type { ComponentType } from 'react';

import { useRecoilState, useRecoilValue } from 'recoil';

import ModalBankHistoryDetail from './ModalBankHistoryDetail';
import ModalBankSupportReject from './ModalBankSupportReject';
import ModalChangeImg from './ModalChangeImg';
import ModalChangeIntro from './ModalChangeIntro';
import ModalChangeName from './ModalChangeName';
import ModalChangeNumber from './ModalChangeNumber';
import ModalChangeType from './ModalChangeType';
import ModalHistory from './ModalHistory';
import ModalMajor from './ModalMajor';
import ModalPostBankHistory from './ModalPostBankHistory';
import ModalScholarshipHistory from './ModalScholarshipHistory';
import ModalUpdateBankHistory from './ModalUpdateBankHistory';
import ModalWithdraw from './ModalWithdraw';
import { Dialog } from '@/components/ui/dialog';
import { modalInfo, modalOpen } from '@/recoil/frontState';

interface ModalContent {
  title: string;
  Content: ComponentType;
  wide?: boolean;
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
  bankHistory: { title: '증빙자료', Content: ModalBankHistoryDetail },
  bankHistoryPost: { title: '회계 내역 추가', Content: ModalPostBankHistory, wide: true },
  bankHistoryUpdate: { title: '회계 내역 수정', Content: ModalUpdateBankHistory, wide: true },
  scholarshipPost: { title: '장학회 연혁 등록', Content: ModalScholarshipHistory },
  scholarshipUpdate: { title: '장학회 연혁 수정', Content: ModalScholarshipHistory },
  bankSupportStatus: { title: '거절 사유 등록', Content: ModalBankSupportReject },
  withdraw: { title: '회원 탈퇴', Content: ModalWithdraw },
};

export const Modal = () => {
  const [open, setOpen] = useRecoilState(modalOpen);
  const { type } = useRecoilValue(modalInfo);
  const modal = MODAL_CONTENTS[type];

  if (!modal) return null;
  const { title, Content, wide } = modal;

  return (
    <Dialog open={open} onClose={() => setOpen(false)} title={title} wide={wide}>
      <Content />
    </Dialog>
  );
};
