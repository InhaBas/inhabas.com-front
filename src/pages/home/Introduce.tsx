import { useMutation, useQuery } from '@tanstack/react-query';
import { useSetRecoilState } from 'recoil';

import HistoryTimeline, { type HistoryItem } from '@/components/common/HistoryTimeline';
import StaffList from '@/components/home/StaffList';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { askConfirm } from '@/lib/confirm';
import { notify } from '@/lib/notify';
import { clubMutations, clubQueries } from '@/queries/club';
import { modalInfo, modalOpen } from '@/recoil/frontState';

const JOBS = [
  {
    name: '데이터 분석가',
    englishName: 'Data Analyst',
    description:
      '여러 분야의 데이터를 모아 사업에 쓸 답을 찾아요. SQL로 데이터를 뽑아 분석하고, Tableau로 그려 보고서를 만들어요.',
  },
  {
    name: '데이터 엔지니어',
    englishName: 'Data Engineer',
    description:
      '많은 데이터를 안전하게 저장하고 필요할 때 빠르게 꺼내 쓰는 시스템을 만들어요. 개발자를 꿈꾸는 사람이 많이 골라요.',
  },
  {
    name: '데이터 사이언티스트',
    englishName: 'Data Scientist',
    description:
      '머신러닝, 파이썬, 통계로 데이터에서 답을 찾아요. 업무에 맞는 모델을 만들거나 고쳐요.',
  },
];

const Introduce = () => {
  const { isAuthorizedOverExecutives } = GetRoleAuthorization();
  const setOpen = useSetRecoilState(modalOpen);
  const setModalInfo = useSetRecoilState(modalInfo);
  const { data: histories } = useQuery(clubQueries.historyList());
  const deleteMutation = useMutation(clubMutations.deleteHistory());

  const openModal = (type: 'historyPost' | 'historyPut', id?: number) => {
    setModalInfo({ type, content: String(id ?? '') });
    setOpen(true);
  };

  const deleteHistory = async ({ id, title }: HistoryItem) => {
    if (deleteMutation.isPending) return;
    const confirmed = await askConfirm({
      title: '이 연혁을 삭제할까요?',
      description: title,
      confirmLabel: '삭제하기',
      destructive: true,
    });
    if (!confirmed) return;
    deleteMutation.mutate({ id }, { onSuccess: () => notify.success('연혁을 삭제했어요') });
  };

  return (
    <main className="tw-base bg-background">
      <section className="mx-auto grid max-w-282 gap-4 px-6 pt-3 pb-6 md:gap-6 md:pt-14 md:pb-10 xl:grid-cols-[1.1fr_1fr] xl:items-end xl:gap-16 xl:pt-18 xl:pb-14">
        <h1 className="text-display-sm">빅데이터를 함께 배우고 써 보는 동아리예요</h1>
        <p className="text-body text-foreground-sub">
          IBAS는 데이터 직무에 관심 있는 인하대 학생들이 모인 빅데이터 학술동아리예요. 분석에 필요한
          지식을 배우고 직접 써 보면서, 사회에 나가 쓸 역량을 길러요.
        </p>
      </section>
      <div className="px-3 pb-10 md:px-6 md:pb-0">
        <img
          src="/images/biryong-tower.webp"
          alt="해 질 녘 인하대학교 비룡탑"
          className="h-65 w-full rounded-xl object-cover md:h-100 md:rounded-2xl md:object-[50%_72%] xl:h-130"
        />
      </div>

      <section className="border-t-12 border-muted md:border-t-0">
        <div className="mx-auto grid max-w-282 gap-3 px-6 pt-10 pb-6 md:gap-8 md:py-24 xl:grid-cols-[1fr_1.4fr] xl:gap-16">
          <div>
            <h2 className="text-headline">
              데이터로 <br className="max-xl:hidden" />
              하는 일
            </h2>
            <p className="mt-3 text-body text-foreground-sub md:mt-4">
              빅데이터는 디지털 환경에서 생기는 데이터예요. 양이 많고, 빠르게 쌓이고, 숫자뿐 아니라
              글과 영상도 들어 있어요. 사람들의 행동과 위치, SNS에 남긴 생각까지 분석하고 예측할 수
              있어요.
            </p>
          </div>
          <dl>
            {JOBS.map(({ name, englishName, description }) => (
              <div key={name} className="border-t py-5 first:border-t-0 md:py-6 md:first:pt-2">
                <dt className="text-heading">
                  {name}{' '}
                  <span
                    lang="en"
                    className="text-caption font-normal tracking-normal text-muted-foreground max-md:block"
                  >
                    {englishName}
                  </span>
                </dt>
                <dd className="mt-1.5 text-body text-foreground-sub">{description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <HistoryTimeline
        histories={histories}
        onAdd={isAuthorizedOverExecutives ? () => openModal('historyPost') : undefined}
        onEdit={isAuthorizedOverExecutives ? (id) => openModal('historyPut', id) : undefined}
        onDelete={isAuthorizedOverExecutives ? deleteHistory : undefined}
      />

      <StaffList />
    </main>
  );
};

export default Introduce;
