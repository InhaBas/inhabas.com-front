import { useQuery } from '@tanstack/react-query';
import { LogOut } from 'lucide-react';
import { type MouseEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';

import Logo from '@/components/common/Logo';
import MobileMenu from '@/components/common/MobileMenu';
import NavItemIcon from '@/components/common/NavItemIcon';
import { AlertDialog } from '@/components/ui/alert-dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  findCurrentItem,
  isCurrentGroup,
  isPublicPath,
  MY_GROUP,
  NAV_GROUPS,
} from '@/constants/navMenu';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { useIsLoggedIn } from '@/hooks/useIsLoggedIn';
import { cn } from '@/lib/utils';
import { myInfoQueries, useEndSession } from '@/queries/myInfo';
import { signUpQueries } from '@/queries/signUp';
import { tokenAccess } from '@/recoil/backState';
import { failRefreshing, menuId } from '@/recoil/frontState';
import type { NavGroup } from '@/types/TypeCommon';

const HeaderNav = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isAuthorizedOverSecretary, isAuthorizedOverVice } = GetRoleAuthorization();
  const endSession = useEndSession();
  const [access, setAccess] = useRecoilState(tokenAccess);
  const isNotLogin = useRecoilValue(failRefreshing);
  const setCurrentMenuId = useSetRecoilState(menuId);
  const [dialog, setDialog] = useState<'login' | 'logout' | null>(null);

  /*
    로그인 상태와 내 정보 조회의 주인이다. 다른 화면은 useMyInfo()·useMyRole()로 이 결과를 구독만 한다.
    - 가입 중('signing')이 아니면 /signUp/check를 요청한다. 비로그인도 'default' 토큰을 실어 A005를 받고,
      refresh가 성공하면 실패한 이 쿼리만 다시 요청되어 로그인이 복원된다
    - 가입을 마쳤으면(check === true) /myInfo를 요청한다
  */
  const { data: signUpCheckData } = useQuery({
    ...signUpQueries.check(),
    enabled: access !== 'signing',
  });
  const isSignedUp = signUpCheckData?.check;
  useQuery({ ...myInfoQueries.detail(), enabled: isSignedUp === true });

  useEffect(() => {
    setCurrentMenuId(findCurrentItem(pathname)?.menuId ?? 0);
    // 처음 열 때만 정한다. 그 뒤에는 파일 첨부(DragNDrop)가 주소에 맞게 바꾼다
  }, []);

  useEffect(() => {
    // check 가 false라면 회원가입 진행중인 사람이라는 의미. 'signing'이 되면 /signUp/check를 더 요청하지 않는다
    if (isSignedUp === false) {
      setAccess('signing');
    }
  }, [isSignedUp, setAccess]);

  const isLoggedIn = useIsLoggedIn();
  const hasRole = { OverSecretary: isAuthorizedOverSecretary, OverVice: isAuthorizedOverVice };
  const visibleMyGroup: NavGroup = {
    ...MY_GROUP,
    sections: MY_GROUP.sections
      .map((section) => ({
        ...section,
        items: section.items.filter(({ role }) => !role || hasRole[role]),
      }))
      .filter((section) => section.items.length > 0),
  };
  const currentItem = findCurrentItem(pathname);

  // 로그인해야 볼 수 있는 화면이면 옮기지 않고 그 자리에서 알린다
  const guardLink = (event: MouseEvent, path: string) => {
    if (isNotLogin && !isPublicPath(path)) {
      event.preventDefault();
      setDialog('login');
    }
  };

  const logout = () => {
    setDialog(null);
    endSession();
    navigate('/');
  };

  const renderSections = (group: NavGroup) =>
    group.sections.map((section, index) => (
      <DropdownMenuGroup key={section.label ?? index}>
        {section.label && <DropdownMenuLabel>{section.label}</DropdownMenuLabel>}
        {section.items.map((item) => (
          <DropdownMenuLinkItem
            key={item.name}
            render={<Link to={item.path} />}
            aria-current={item === currentItem ? 'page' : undefined}
            onClick={(event) => guardLink(event, item.path)}
          >
            <NavItemIcon icon={item.icon} tone={item.tone} />
            {item.name}
          </DropdownMenuLinkItem>
        ))}
      </DropdownMenuGroup>
    ));

  return (
    <>
      <header className="tw-base sticky top-0 z-5 flex h-13 items-center justify-between bg-background px-6 md:grid md:h-16 md:grid-cols-[1fr_auto_1fr]">
        <Link to="/" className="justify-self-start rounded-md">
          <Logo />
        </Link>

        <nav aria-label="주 메뉴" className="hidden md:flex">
          {NAV_GROUPS.map((group) => (
            <DropdownMenu key={group.name}>
              {/* 스치기만 해서는 열리지 않고, 메뉴로 내려가는 동안 닫히지 않게 조금 늦춘다. 클릭과 터치로도 열린다 */}
              <DropdownMenuTrigger
                openOnHover
                delay={100}
                closeDelay={150}
                className={cn(
                  'min-h-11 cursor-pointer rounded-md px-3.5 text-label text-muted-foreground hover:bg-accent data-popup-open:bg-accent data-popup-open:text-foreground',
                  isCurrentGroup(group, pathname) && 'font-bold text-foreground',
                )}
              >
                {group.name}
              </DropdownMenuTrigger>
              <DropdownMenuContent>{renderSections(group)}</DropdownMenuContent>
            </DropdownMenu>
          ))}
        </nav>

        <div className="hidden justify-self-end md:block">
          {isLoggedIn ? (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="muted" />}>
                {MY_GROUP.name}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {renderSections(visibleMyGroup)}
                <DropdownMenuItem onClick={() => setDialog('logout')}>
                  <NavItemIcon icon={LogOut} tone="bg-muted text-foreground-sub" />
                  로그아웃
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link to="/login" className={buttonVariants({ variant: 'muted' })}>
              로그인
            </Link>
          )}
        </div>

        {/* key가 바뀌면 새로 그려져 닫힌다. 뒤로 가기로 화면이 바뀔 때도 메뉴가 남지 않는다 */}
        <MobileMenu
          key={pathname}
          groups={isLoggedIn ? [...NAV_GROUPS, visibleMyGroup] : NAV_GROUPS}
          isLoggedIn={isLoggedIn}
          onLinkClick={guardLink}
          onLogout={() => setDialog('logout')}
        />
      </header>

      <AlertDialog
        open={dialog === 'login'}
        onOpenChange={() => setDialog(null)}
        title="로그인이 필요해요"
        description="로그인하면 볼 수 있어요."
      >
        <Button
          onClick={() => {
            setDialog(null);
            navigate('/login');
          }}
        >
          로그인하기
        </Button>
      </AlertDialog>
      <AlertDialog
        open={dialog === 'logout'}
        onOpenChange={() => setDialog(null)}
        title="로그아웃할까요?"
      >
        <Button onClick={logout}>로그아웃</Button>
      </AlertDialog>
    </>
  );
};

export default HeaderNav;
