import { House, Image, Menu, MessageCircle } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

import { ACTIVITY_GROUP, ALL_MENU_PATH, BOARD_GROUP, isCurrentGroup } from '@/constants/navMenu';
import { useIsLoggedIn } from '@/hooks/useIsLoggedIn';

// 헤더가 없는 화면, 그리고 한 가지 일에 집중하는 상세·글쓰기·지원서 화면에서는 탭을 숨긴다.
// 라우터가 대소문자를 가리지 않으므로(/signUp) 여기서도 가리지 않는다
const HIDDEN_PATHS =
  /^\/(login|signup|rule|notfound)(\/|$)|\/(detail|create|update|application)(\/|$)/i;

// 767px 이하에서 화면 바닥에 붙는 탭. 푸터 다음에 그리면 탭 높이만큼 자리를 비워 아무것도 가리지 않는다
const MobileTabBar = () => {
  const { pathname } = useLocation();
  const isLoggedIn = useIsLoggedIn();

  if (HIDDEN_PATHS.test(pathname)) return null;

  const mainTabs = [
    { name: '홈', path: '/', icon: House, isCurrent: pathname === '/' },
    {
      name: '게시판',
      // 비로그인은 로그인 없이 볼 수 있는 게시판으로 보낸다
      path: isLoggedIn ? '/board/notice' : '/board/opensource',
      icon: MessageCircle,
      isCurrent: isCurrentGroup(BOARD_GROUP, pathname),
    },
    {
      name: '활동',
      path: '/activity',
      icon: Image,
      isCurrent: isCurrentGroup(ACTIVITY_GROUP, pathname),
    },
  ];
  const tabs = [
    ...mainTabs,
    {
      name: '전체',
      path: ALL_MENU_PATH,
      icon: Menu,
      // 회계, 내 정보처럼 앞의 탭에 없는 화면은 모두 전체에서 들어간다
      isCurrent: !mainTabs.some(({ isCurrent }) => isCurrent),
    },
  ];

  return (
    <div className="tw-base h-16 md:hidden">
      <nav
        aria-label="하단 메뉴"
        className="fixed inset-x-0 bottom-0 z-5 flex h-16 border-t bg-background px-2 pt-1"
      >
        {tabs.map(({ name, path, icon: Icon, isCurrent }) => (
          <Link
            key={name}
            to={path}
            aria-current={isCurrent ? 'page' : undefined}
            className="flex h-13 flex-1 flex-col items-center justify-center gap-1 rounded-md text-tab text-muted-foreground aria-[current=page]:font-bold aria-[current=page]:text-foreground"
          >
            <Icon aria-hidden strokeWidth={2.2} className="size-5.5" />
            {name}
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default MobileTabBar;
