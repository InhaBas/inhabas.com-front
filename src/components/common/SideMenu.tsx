import { Link, useLocation } from 'react-router-dom';

import NavItemIcon from '@/components/common/NavItemIcon';
import { findCurrentItem } from '@/constants/navMenu';
import type { NavGroup } from '@/types/TypeCommon';

interface SideMenuProps {
  group: NavGroup;
}

// 1280px부터 본문 왼쪽에 보이는 메뉴. 그보다 좁으면 상단 메뉴로 옮겨 다닌다
const SideMenu = ({ group }: SideMenuProps) => {
  const { pathname } = useLocation();
  const currentItem = findCurrentItem(pathname);

  return (
    <nav aria-label={group.name} className="hidden w-54 shrink-0 xl:block">
      {group.sections.map((section, index) => (
        <div key={section.label ?? index} className="pt-3">
          <p className="px-3 pb-1.5 text-caption font-semibold text-muted-foreground">
            {section.label ?? group.name}
          </p>
          <ul>
            {section.items.map((item) => (
              <li key={item.name}>
                <Link
                  to={item.path}
                  aria-current={item === currentItem ? 'page' : undefined}
                  className="flex min-h-12 items-center gap-3 rounded-lg px-3 text-label text-foreground-sub hover:bg-background aria-[current=page]:bg-background aria-[current=page]:text-foreground"
                >
                  <NavItemIcon icon={item.icon} tone={item.tone} />
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
};

export default SideMenu;
