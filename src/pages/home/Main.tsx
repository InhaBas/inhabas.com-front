import { useEffect } from 'react';
import { useRecoilValue } from 'recoil';

import HomeActivities from '@/components/home/HomeActivities';
import HomeHero from '@/components/home/HomeHero';
import HomeMenu from '@/components/home/HomeMenu';
import HomePosts from '@/components/home/HomePosts';
import RecruitmentCard from '@/components/home/RecruitmentCard';
import {
  ACTIVITY_GROUP,
  BOARD_GROUP,
  BUDGET_GROUP,
  getItems,
  INTRODUCE_GROUP,
  SCHOLARSHIP_GROUP,
} from '@/constants/navMenu';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { useRecruitment } from '@/hooks/useRecruitment';
import { cn } from '@/lib/utils';
import { failRefreshing, relogin } from '@/recoil/frontState';

const [NOTICE_MENU, STORAGE_MENU] = getItems(BOARD_GROUP);
// 후원 내용과 사용 내역은 장학회 소개 화면에서 이어진다
const ABOUT_MENUS = [...getItems(INTRODUCE_GROUP), getItems(SCHOLARSHIP_GROUP)[0]];
// 동아리 활동은 하단 탭에 있다
const MEMBER_MENUS = [...getItems(ACTIVITY_GROUP).slice(1), ...getItems(BUDGET_GROUP)];

const Main = () => {
  const needsReload = useRecoilValue(relogin);
  const isNotLogin = useRecoilValue(failRefreshing);
  const { isAuthorizedOverDeactivate } = GetRoleAuthorization();
  const recruitment = useRecruitment();
  // 이미 가입한 사람에게는 지원 버튼을 보이지 않는다. 로그인을 되살리는 동안에도 잠깐 보였다 사라지지 않게 기다린다
  const canApply = recruitment !== null && isNotLogin;

  // 가입을 마치면 권한이 바뀐 새 토큰을 받아야 한다
  useEffect(() => {
    if (needsReload) window.location.reload();
  }, [needsReload]);

  return (
    <main className="tw-base">
      <HomeHero canApply={canApply} />
      <HomeActivities />
      <div className="md:bg-muted md:py-16 xl:py-24">
        <div
          className={cn(
            'md:mx-auto md:grid md:max-w-282 md:items-start md:gap-5 md:px-8 xl:px-6',
            isAuthorizedOverDeactivate && 'md:grid-cols-2',
          )}
        >
          {/* 승인받지 않은 회원은 공지사항을 읽을 권한이 없다 */}
          {isAuthorizedOverDeactivate && <HomePosts board="notice" menu={NOTICE_MENU} />}
          <HomePosts board="opensource" menu={STORAGE_MENU} />
        </div>
      </div>
      {canApply && <RecruitmentCard endDate={recruitment.signupEndDate} />}
      <HomeMenu title="IBAS 알아보기" items={ABOUT_MENUS} />
      {isAuthorizedOverDeactivate && <HomeMenu title="부원 메뉴" items={MEMBER_MENUS} />}
    </main>
  );
};

export default Main;
