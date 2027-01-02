import { ChevronRight, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';

import Avatar from '@/components/common/Avatar';
import NavItemIcon from '@/components/common/NavItemIcon';
import { getItems, NAV_GROUPS } from '@/constants/navMenu';
import { useIsLoggedIn } from '@/hooks/useIsLoggedIn';
import { useLoginGuard } from '@/hooks/useLoginGuard';
import { useVisibleMyGroup } from '@/hooks/useVisibleMyGroup';
import { askConfirm } from '@/lib/confirm';
import { useEndSession, useMyInfo } from '@/queries/myInfo';
import { tokenAccess } from '@/recoil/backState';
import { failRefreshing } from '@/recoil/frontState';

const ITEM_CLASS_NAME =
  'flex min-h-14 w-full cursor-pointer items-center gap-2.5 rounded-lg py-2 pr-1 pl-3 text-left text-label hover:bg-accent';

// 하단 탭의 '전체'. 상단 메뉴가 없는 767px 이하에서 모든 화면과 로그아웃으로 가는 길
const AllMenu = () => {
  const navigate = useNavigate();
  const endSession = useEndSession();
  const guardLink = useLoginGuard();
  const info = useMyInfo();
  const isLoggedIn = useIsLoggedIn();
  const isNotLogin = useRecoilValue(failRefreshing);
  const access = useRecoilValue(tokenAccess);
  // 로그인을 되살리는 동안에는 '로그인'이 잠깐 보였다 사라지지 않게 자리만 비워 둔다
  const isRestoring = !isLoggedIn && !isNotLogin && access !== 'signing';
  // 이름이 없는 첫 묶음(내 정보, 작성 글)은 맨 위의 내 정보로 간다
  const staffSections = useVisibleMyGroup().sections.filter(({ label }) => label);
  const groups = [
    ...NAV_GROUPS.map((group) => ({ name: group.name, items: getItems(group) })),
    ...staffSections.map(({ label, items }) => ({ name: label, items })),
  ];

  const logout = async () => {
    const confirmed = await askConfirm({ title: '로그아웃할까요?', confirmLabel: '로그아웃' });
    if (!confirmed) return;
    endSession();
    navigate('/');
  };

  return (
    <main className="tw-base mx-auto max-w-xl pb-4">
      <h1 className="px-6 pt-4 pb-2 text-title">전체</h1>

      <div className="min-h-23 border-b-12 border-muted px-3 pb-3">
        {!isRestoring && (
          <Link
            to={isLoggedIn ? '/myInfo' : '/login'}
            className="flex min-h-17 items-center gap-3.5 rounded-lg p-3 hover:bg-accent"
          >
            <Avatar src={info?.picture} className="size-13" />
            <span className="min-w-0 flex-1">
              <span className="block text-body leading-snug font-semibold wrap-anywhere">
                {isLoggedIn ? info?.name : '로그인'}
              </span>
              <span className="block text-caption text-muted-foreground">
                {isLoggedIn ? info?.major : '부원 메뉴까지 볼 수 있어요'}
              </span>
            </span>
            {isLoggedIn && (
              <span className="shrink-0 text-caption text-muted-foreground">내 정보</span>
            )}
            <ChevronRight
              aria-hidden
              strokeWidth={2.2}
              className="size-4.5 shrink-0 text-muted-foreground"
            />
          </Link>
        )}
      </div>

      <nav aria-label="전체 메뉴" className="px-3 pb-4">
        {groups.map(({ name, items }) => (
          <section key={name} className="pt-3.5">
            <h2 className="px-3 py-1 text-caption font-semibold text-muted-foreground">{name}</h2>
            {/* 글자를 크게 키워 두 칸에 들어가지 않으면 한 칸이 된다 */}
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))]">
              {items.map(({ name: itemName, path, icon, tone }) => (
                <li key={path}>
                  <Link
                    to={path}
                    onClick={(event) => guardLink(event, path)}
                    className={ITEM_CLASS_NAME}
                  >
                    <NavItemIcon icon={icon} tone={tone} />
                    {itemName}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>

      {isLoggedIn && (
        <div className="border-t-12 border-muted px-3 pt-2.5">
          <button type="button" onClick={logout} className={ITEM_CLASS_NAME}>
            <NavItemIcon icon={LogOut} tone="bg-muted text-foreground-sub" />
            로그아웃
          </button>
        </div>
      )}
    </main>
  );
};

export default AllMenu;
