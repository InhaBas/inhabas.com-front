import { Dialog } from '@base-ui/react/dialog';
import { Menu, X } from 'lucide-react';
import { type MouseEvent, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { Button, buttonVariants } from '@/components/ui/button';
import { findCurrentItem } from '@/constants/navMenu';
import type { NavGroup } from '@/types/TypeCommon';

interface MobileMenuProps {
  groups: NavGroup[];
  isLoggedIn: boolean;
  onLinkClick: (event: MouseEvent, path: string) => void;
  onLogout: () => void;
}

// 767px 이하에서 쓰는 햄버거 메뉴. 소개와 장학회로 가는 길이 홈에 생기면 지운다
const MobileMenu = ({ groups, isLoggedIn, onLinkClick, onLogout }: MobileMenuProps) => {
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const currentItem = findCurrentItem(pathname);

  // 화면을 돌려 상단 메뉴가 나오는 폭이 되면 닫는다. 열어 두면 메뉴는 안 보이는데 스크롤만 잠긴다
  useEffect(() => {
    const desktop = window.matchMedia('(width >= 48rem)');
    const close = () => setIsOpen(false);
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Trigger
        render={<Button variant="ghost" size="icon" className="-mr-3 md:hidden" />}
        aria-label="메뉴 열기"
      >
        <Menu aria-hidden strokeWidth={2.2} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-20 bg-black/50 md:hidden" />
        <Dialog.Popup className="tw-base fixed inset-y-0 right-0 z-20 w-80 max-w-[88vw] overflow-y-auto overscroll-contain bg-background pb-6 outline-none md:hidden">
          <div className="sticky top-0 flex h-13 items-center justify-between bg-background pr-3 pl-6">
            <Dialog.Title className="text-heading">메뉴</Dialog.Title>
            <Dialog.Close render={<Button variant="ghost" size="icon" />} aria-label="메뉴 닫기">
              <X aria-hidden strokeWidth={2.2} />
            </Dialog.Close>
          </div>
          <nav aria-label="전체 메뉴" className="px-3">
            {groups.map((group) => (
              <section key={group.name} className="border-b py-3">
                <h2 className="px-3 py-1 text-caption font-semibold text-muted-foreground">
                  {group.name}
                </h2>
                <ul>
                  {group.sections
                    .flatMap((section) => section.items)
                    .map((item) => (
                      <li key={item.name}>
                        <Link
                          to={item.path}
                          aria-current={item === currentItem ? 'page' : undefined}
                          className="flex min-h-12 items-center rounded-md px-3 text-label hover:bg-accent aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-foreground"
                          onClick={(event) => {
                            setIsOpen(false);
                            onLinkClick(event, item.path);
                          }}
                        >
                          {item.name}
                        </Link>
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          </nav>
          <div className="px-6 pt-5">
            {isLoggedIn ? (
              <Button
                variant="muted"
                className="w-full"
                onClick={() => {
                  setIsOpen(false);
                  onLogout();
                }}
              >
                로그아웃
              </Button>
            ) : (
              <Link to="/login" className={buttonVariants({ className: 'w-full' })}>
                로그인
              </Link>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default MobileMenu;
