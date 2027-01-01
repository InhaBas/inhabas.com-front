import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useSetRecoilState } from 'recoil';

import Avatar from '@/components/common/Avatar';
import HistoryTimeline, { type HistoryItem } from '@/components/common/HistoryTimeline';
import BoardPreview from '@/components/scholarship/BoardPreview';
import { Button } from '@/components/ui/button';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { askConfirm } from '@/lib/confirm';
import { notify } from '@/lib/notify';
import { scholarshipMutations, scholarshipQueries } from '@/queries/scholarship';
import { modalInfo, modalOpen } from '@/recoil/frontState';
import type { scholarshipBoardInterface, scholarshipHistoryInterface } from '@/types/ibas/TypeIBAS';
import type { pagedResponseInterface } from '@/types/TypeCommon';

const STORY = [
  '최태성 장학회는 인하대학교 경영학과에서 34년여간 학생을 가르친 최태성 교수님과 제자들이 함께 만든 장학회예요. 적은 회원으로 시작해 지금은 100여 명이 뜻을 함께하고 있어요.',
  '지원을 받은 학생은 졸업한 뒤에도 장학회에 남아, 받은 도움을 후배에게 돌려주는 ‘내리사랑’을 실천해요. 이렇게 도움이 다음 세대로 이어지면서 장학회도 꾸준히 자라고 있어요.',
  'IBAS는 동아리를 만든 때부터 지금까지 최태성 장학회의 지원을 받고 있어요. 그 지원으로 여러 프로젝트를 하며 빅데이터를 이해하고 쓰는 힘을 길러요.',
];

const SUPPORTERS = [
  {
    name: '최태성 교수님',
    department: '경영학과',
    roles: ['인하대학교 경영학과 교수'],
    photo: '/images/sponsor-choi-taeseong.webp',
  },
  {
    name: '김형기 교수님',
    department: '경영학과 84',
    roles: ['인하대학교 경영학과 교수', 'IBAS 동아리 지도교수'],
    photo: '/images/sponsor-kim-hyeonggi.webp',
  },
  {
    name: '이종수 선배님',
    department: '경영학과 81',
    roles: ['IBAS 서버 컴퓨터 지원'],
    photo: '/images/sponsor-lee-jongsu.webp',
  },
  {
    name: '장만식 선배님',
    department: '경영학과 84',
    roles: ['최태성 장학회 前 회장'],
    photo: '/images/sponsor-jang-mansik.webp',
  },
  {
    name: '김인종 선배님',
    department: '경영학과 89',
    roles: ['최태성 장학회 現 회장', '미강상사 대표'],
    photo: '/images/sponsor-kim-injong.webp',
  },
  {
    name: '김태경 선배님',
    department: '경영학과 00',
    roles: ['최태성 장학회 現 총무', 'NAVER 재직 중'],
  },
];

// 고를 수 있는 후원 연도 수
const SPONSOR_YEAR_COUNT = 4;

// 아래 둘은 select에 넘기므로 참조가 바뀌지 않게 모듈 수준에 둔다
const toHistoryItems = (histories: scholarshipHistoryInterface[]): HistoryItem[] =>
  histories.flatMap(({ data }) => data);

const groupByYear = ({ data }: pagedResponseInterface<scholarshipBoardInterface>) => {
  const byYear: Record<string, scholarshipBoardInterface[]> = {};
  data.forEach((post) => {
    (byYear[post.dateCreated.slice(0, 4)] ??= []).push(post);
  });
  const years = Object.keys(byYear).sort((a, b) => Number(b) - Number(a));
  return { byYear, years: years.slice(0, SPONSOR_YEAR_COUNT) };
};

const Scholarship = () => {
  const { isAuthorizedOverSecretary, isAuthorizedOverVice } = GetRoleAuthorization();
  const setOpen = useSetRecoilState(modalOpen);
  const setModalInfo = useSetRecoilState(modalInfo);

  const { data: histories } = useQuery({
    ...scholarshipQueries.historyList(),
    select: toHistoryItems,
  });
  const { data: sponsor } = useQuery({
    ...scholarshipQueries.boardList({ boardType: 'SPONSOR', page: 1, size: 9999 }),
    select: groupByYear,
  });
  const { data: usage } = useQuery(
    scholarshipQueries.boardList({ boardType: 'USAGE', page: 1, size: 3 }),
  );
  const deleteMutation = useMutation(scholarshipMutations.deleteHistory());

  // 연도를 고르기 전에는 가장 최근 연도를 보여 준다
  const [pickedYear, setPickedYear] = useState<string>();
  const sponsorYear = pickedYear ?? sponsor?.years[0];

  const openModal = (type: 'scholarshipPost' | 'scholarshipUpdate', id?: number) => {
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
      <section className="mx-auto grid max-w-282 gap-6 px-6 pt-3 pb-10 md:gap-10 md:pt-14 md:pb-24 xl:grid-cols-[1.1fr_1fr] xl:gap-16 xl:pt-18">
        <h1 className="text-display-sm">최태성 장학회가 IBAS의 배움을 도와요</h1>
        <div className="flex flex-col gap-4 text-body text-foreground-sub xl:pt-3">
          {STORY.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <HistoryTimeline
        histories={histories}
        onAdd={isAuthorizedOverSecretary ? () => openModal('scholarshipPost') : undefined}
        onEdit={isAuthorizedOverVice ? (id) => openModal('scholarshipUpdate', id) : undefined}
        onDelete={isAuthorizedOverVice ? deleteHistory : undefined}
      />

      <div className="border-t-12 border-muted md:border-t-0">
        <div className="mx-auto grid max-w-282 gap-14 px-6 py-10 md:grid-cols-2 md:gap-8 md:py-24 xl:gap-16">
          <BoardPreview
            title="후원 내용"
            url="/board/sponsor"
            photo={{
              src: '/images/scholarship-sponsor.webp',
              alt: '최태성장학회 강의실 현판식에 모인 사람들',
            }}
            posts={sponsor && ((sponsorYear && sponsor.byYear[sponsorYear]) || [])}
          >
            {sponsor && sponsor.years.length > 1 && (
              <div role="group" aria-label="후원 연도" className="mt-3 flex flex-wrap gap-2">
                {sponsor.years.map((year) => (
                  <Button
                    key={year}
                    variant={year === sponsorYear ? 'secondary' : 'muted'}
                    aria-pressed={year === sponsorYear}
                    onClick={() => setPickedYear(year)}
                  >
                    {year}
                  </Button>
                ))}
              </div>
            )}
          </BoardPreview>
          <BoardPreview
            title="사용 내역"
            url="/board/usage"
            photo={{ src: '/images/scholarship-usage.webp', alt: '강단에서 이야기하는 연사' }}
            posts={usage?.data}
          />
        </div>
      </div>

      <section className="border-t-12 border-muted md:border-t">
        <div className="mx-auto max-w-282 px-6 pt-10 pb-8 md:py-24">
          <h2 className="text-headline">고마운 분들</h2>
          <ul className="mt-3 grid gap-x-6 md:mt-7 md:grid-cols-2 md:gap-y-4 xl:grid-cols-3">
            {SUPPORTERS.map(({ name, department, roles, photo }) => (
              <li key={name} className="flex min-h-28 items-center gap-4">
                <Avatar src={photo} className="size-20" />
                <div className="min-w-0">
                  <p className="text-body leading-snug font-semibold">
                    {name}{' '}
                    <span className="text-caption font-normal text-muted-foreground">
                      {department}
                    </span>
                  </p>
                  {roles.map((role) => (
                    <p key={role} className="text-caption text-muted-foreground">
                      {role}
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
};

export default Scholarship;
