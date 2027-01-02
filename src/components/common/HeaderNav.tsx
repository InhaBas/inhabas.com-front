import { useQuery } from '@tanstack/react-query';
import { LogOut } from 'lucide-react';
import {
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useRecoilState, useRecoilValue } from 'recoil';

import Logo from '@/components/common/Logo';
import NavItemIcon from '@/components/common/NavItemIcon';
import { AlertDialog } from '@/components/ui/alert-dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  type DropdownMenuActions,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ALL_MENU_PATH,
  findCurrentItem,
  isCurrentGroup,
  isPublicPath,
  MY_GROUP,
  NAV_GROUPS,
} from '@/constants/navMenu';
import { useIsLoggedIn } from '@/hooks/useIsLoggedIn';
import { useVisibleMyGroup } from '@/hooks/useVisibleMyGroup';
import { cn } from '@/lib/utils';
import { myInfoQueries, useEndSession } from '@/queries/myInfo';
import { signUpQueries } from '@/queries/signUp';
import { tokenAccess } from '@/recoil/backState';
import { failRefreshing } from '@/recoil/frontState';
import type { NavGroup } from '@/types/TypeCommon';

type MenuActionsRef = RefObject<DropdownMenuActions>;

interface HeaderMenuProps {
  onOpen: (actionsRef: MenuActionsRef) => void;
  children: ReactNode;
}

/*
  상단 메뉴 하나. 밖에서는 actionsRef의 close()로 닫는다.
  open 값을 바꿔 닫으면 Base UI가 눌러서 열었던 것을 잊지 않아 그 뒤로 마우스를 올려도 열리지 않는다
*/
const HeaderMenu = ({ onOpen, children }: HeaderMenuProps) => {
  const actionsRef = useRef<DropdownMenuActions>(null);

  return (
    <DropdownMenu actionsRef={actionsRef} onOpenChange={(open) => open && onOpen(actionsRef)}>
      {children}
    </DropdownMenu>
  );
};

const HeaderNav = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const endSession = useEndSession();
  const [access, setAccess] = useRecoilState(tokenAccess);
  const isNotLogin = useRecoilValue(failRefreshing);
  const [dialog, setDialog] = useState<'login' | 'logout' | null>(null);
  const openedMenu = useRef<MenuActionsRef | null>(null);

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
    // check 가 false라면 회원가입 진행중인 사람이라는 의미. 'signing'이 되면 /signUp/check를 더 요청하지 않는다
    if (isSignedUp === false) {
      setAccess('signing');
    }
  }, [isSignedUp, setAccess]);

  const isLoggedIn = useIsLoggedIn();
  const visibleMyGroup = useVisibleMyGroup();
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

  // 메뉴는 한 번에 하나만 연다. 눌러서 연 메뉴는 마우스가 벗어나도 열려 있어 다른 메뉴와 겹친다
  const closePreviousMenu = (opened: MenuActionsRef) => {
    if (openedMenu.current !== opened) openedMenu.current?.current?.close();
    openedMenu.current = opened;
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
      <header className="sticky top-0 z-5 flex h-13 items-center justify-between bg-background px-6 md:grid md:h-16 md:grid-cols-[1fr_auto_1fr]">
        <Link to="/" className="justify-self-start rounded-md">
          <Logo />
        </Link>

        <nav aria-label="주 메뉴" className="hidden md:flex">
          {NAV_GROUPS.map((group) => (
            <HeaderMenu key={group.name} onOpen={closePreviousMenu}>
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
            </HeaderMenu>
          ))}
        </nav>

        {/* 767px 이하에서 내 정보는 하단 탭의 전체에 있고, 전체 화면에는 로그인도 따로 있다 */}
        <div
          className={cn(
            'justify-self-end',
            (isLoggedIn || pathname === ALL_MENU_PATH) && 'hidden md:block',
          )}
        >
          {isLoggedIn ? (
            <HeaderMenu onOpen={closePreviousMenu}>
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
            </HeaderMenu>
          ) : (
            <Link to="/login" className={buttonVariants({ variant: 'muted' })}>
              로그인
            </Link>
          )}
        </div>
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
