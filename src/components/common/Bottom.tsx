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
    <footer className="tw-base bg-muted text-caption text-muted-foreground">
      <div className="mx-auto max-w-282 px-6 py-12">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo />
            <p>Inha Bigdata Analysts Society</p>
            <p>22212 인천광역시 미추홀구 인하로 100 인하대학교</p>
          </div>
          <div>
            <h2 className="flex min-h-11 items-center font-bold text-foreground">문의</h2>
            <p>{chief?.name}</p>
            <p>{chief?.phoneNumber}</p>
            <p>{chief?.email}</p>
            {chief === null && <p>지금은 회장 연락처를 볼 수 없어요</p>}
          </div>
          <nav aria-label="약관">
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
        <div className="mt-8 border-t pt-6">
          <p>2021 Developed By 양태영, 신승연, 김채림, 윤예진, 유동현</p>
          <p>2024 Developed By 조승현, 윤예진, 송민석</p>
        </div>
      </div>
    </footer>
  );
};

export default Bottom;
