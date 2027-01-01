import { useSetRecoilState } from 'recoil';

import { Button } from '@/components/ui/button';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { ConvertLabel } from '@/functions/convertLabelFunctions';
import { modalInfo, modalOpen } from '@/recoil/frontState';
import type { profileInterface } from '@/types/ibas/TypeMyinfo';

interface MyInfoContainerProps {
  info: profileInterface;
}

interface InfoRow {
  name: string;
  value: string;
  // 이 값을 고치는 모달과, 그 모달을 여는 버튼의 글
  edit?: { type: string; label: string };
}

const MyInfoContainer = ({ info }: MyInfoContainerProps) => {
  const setOpen = useSetRecoilState(modalOpen);
  const setModalInfo = useSetRecoilState(modalInfo);
  // 총무까지의 운영진은 역할을 넘기기 전에는 탈퇴할 수 없다
  const { isAuthorizedOverSecretary: isStaff } = GetRoleAuthorization();
  const { convertRoleLabel, convertTypeLabel } = ConvertLabel();

  const openModal = (type: string) => {
    setModalInfo({ type });
    setOpen(true);
  };

  const rows: InfoRow[] = [
    { name: '이름', value: info.name, edit: { type: 'changeName', label: '변경 신청' } },
    { name: '학번', value: info.studentId },
    { name: '전공', value: info.major, edit: { type: 'changeMajor', label: '수정' } },
    { name: '이메일', value: info.email },
    { name: '전화번호', value: info.phoneNumber, edit: { type: 'changeNumber', label: '수정' } },
    {
      name: '구분',
      value: convertTypeLabel(info.type),
      // 학부생만 졸업생이나 대학원생으로 직접 바꿀 수 있다
      edit: info.type === 'UNDERGRADUATE' ? { type: 'changeType', label: '변경' } : undefined,
    },
    { name: '역할', value: convertRoleLabel(info.role) },
    {
      name: '자기소개',
      value: info.introduce || '아직 자기소개가 없어요',
      edit: { type: 'changeIntro', label: '수정' },
    },
  ];

  return (
    <section>
      <h2 className="sr-only">내 정보</h2>
      <dl>
        {rows.map(({ name, value, edit }) => (
          <div key={name} className="flex min-h-16 items-center gap-3 border-b py-2.5">
            <div className="min-w-0 flex-1 md:flex md:gap-4">
              <dt className="shrink-0 text-caption text-muted-foreground md:w-28 md:text-body">
                {name}
              </dt>
              <dd className="min-w-0 text-body whitespace-pre-wrap">{value}</dd>
            </div>
            {edit && (
              <Button
                variant="muted"
                aria-label={`${name} ${edit.label}`}
                onClick={() => openModal(edit.type)}
              >
                {edit.label}
              </Button>
            )}
          </div>
        ))}
      </dl>

      {isStaff ? (
        <p className="mt-6 text-caption text-muted-foreground">
          운영진은 탈퇴할 수 없어요. 탈퇴하려면 먼저 회장에게 역할 변경을 요청해 주세요.
        </p>
      ) : (
        <div className="mt-6 flex justify-end">
          <Button variant="ghost" onClick={() => openModal('withdraw')}>
            회원 탈퇴
          </Button>
        </div>
      )}
    </section>
  );
};

export default MyInfoContainer;
