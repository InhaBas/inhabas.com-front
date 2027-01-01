import { useQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import Avatar from '@/components/common/Avatar';
import { Button } from '@/components/ui/button';
import { ConvertLabel } from '@/functions/convertLabelFunctions';
import { cn } from '@/lib/utils';
import { memberQueries } from '@/queries/member';

// 모바일에서 처음에 보여 주는 인원
const MOBILE_COUNT = 6;

// 동아리 소개의 운영진 구역
const StaffList = () => {
  const { data: staff } = useQuery(memberQueries.executiveList());
  const { convertRoleLabel } = ConvertLabel();
  const [isExpanded, setIsExpanded] = useState(false);
  const firstRevealedRef = useRef<HTMLLIElement>(null);

  // 누른 버튼이 사라지므로 새로 펼친 첫 사람으로 포커스를 옮긴다
  useEffect(() => {
    if (isExpanded) firstRevealedRef.current?.focus();
  }, [isExpanded]);

  // 원래 로딩 표시가 없어 불러오기 전에는 구역을 비워 둔다
  if (!staff?.length) return null;

  return (
    <section className="border-t-12 border-muted md:border-t-0">
      <div className="mx-auto max-w-282 px-6 pt-10 pb-8 md:py-24">
        <h2 className="text-headline">
          운영진 <span className="text-muted-foreground tabular-nums">{staff.length}명</span>
        </h2>
        <ul className="mt-3 grid gap-x-6 md:mt-7 md:grid-cols-2 md:gap-y-2 xl:grid-cols-3">
          {staff.map(({ name, studentId, role, major, picture }, index) => (
            <li
              key={studentId}
              ref={index === MOBILE_COUNT ? firstRevealedRef : undefined}
              tabIndex={index === MOBILE_COUNT && isExpanded ? -1 : undefined}
              className={cn(
                'flex min-h-20 items-center gap-3.5',
                !isExpanded && index >= MOBILE_COUNT && 'max-md:hidden',
              )}
            >
              <Avatar src={picture} />
              <div className="min-w-0">
                <p className="text-body leading-snug font-semibold">
                  {name}{' '}
                  <span className="text-caption font-normal text-muted-foreground">
                    {convertRoleLabel(role)}
                  </span>
                </p>
                <p className="text-caption text-muted-foreground">
                  {major} {studentId.substring(2, 4)}학번
                </p>
              </div>
            </li>
          ))}
        </ul>
        {!isExpanded && staff.length > MOBILE_COUNT && (
          <Button
            variant="muted"
            className="mt-2 w-full md:hidden"
            onClick={() => setIsExpanded(true)}
          >
            {staff.length - MOBILE_COUNT}명 더 보기
            <ChevronDown aria-hidden strokeWidth={2.2} />
          </Button>
        )}
      </div>
    </section>
  );
};

export default StaffList;
