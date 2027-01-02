import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

import Logo from '@/components/common/Logo';
import { memberQueries } from '@/queries/member';

const RULES = [
  { id: 1, name: '개인정보 제3자 제공 동의' },
  { id: 2, name: '동아리 회칙' },
  { id: 3, name: '이용약관' },
];

const Bottom = () => {
  // 회장 연락처. 원래 로딩 표시가 없어 불러오기 전에는 빈칸으로 둔다
  const { data: chief } = useQuery(memberQueries.chief());

  return (
    <footer className="bg-muted text-caption text-muted-foreground">
      <div className="mx-auto max-w-282 px-6 py-4 md:py-5">
        <div className="flex flex-wrap items-center justify-between gap-x-6">
          <Logo />
          <nav aria-label="약관" className="flex flex-wrap gap-x-4 md:gap-x-6">
            {RULES.map(({ id, name }) => (
              <Link
                key={id}
                to={`/rule/${id}`}
                className="flex min-h-11 items-center hover:text-foreground"
              >
                {name}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-1 flex flex-col gap-x-6 gap-y-2 md:flex-row md:flex-wrap md:justify-between">
          <div>
            <p>Inha Bigdata Analysts Society</p>
            <p>22212 인천광역시 미추홀구 인하로 100 인하대학교</p>
          </div>
          <div className="md:text-right">
            <p>
              <span className="font-bold text-foreground">문의</span> {chief?.name}{' '}
              {chief?.phoneNumber}
              {chief === null && '지금은 회장 연락처를 볼 수 없어요'}
            </p>
            <p>{chief?.email}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-x-6 border-t pt-3 md:flex-row md:flex-wrap">
          <p>2021 Developed By 양태영, 신승연, 김채림, 윤예진, 유동현</p>
          <p>2024 Developed By 조승현, 윤예진, 송민석</p>
        </div>
      </div>
    </footer>
  );
};

export default Bottom;
