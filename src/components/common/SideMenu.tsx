import { Link, useLocation } from 'react-router-dom';

import NavItemIcon from '@/components/common/NavItemIcon';
import { findCurrentItem } from '@/constants/navMenu';
import type { NavGroup } from '@/types/TypeCommon';

interface SideMenuProps {
  group: NavGroup;
}

// 1280px 이상에서 본문 왼쪽에 보이는 메뉴. 더 좁으면 상단 메뉴로 옮겨 다닌다
const SideMenu = ({ group }: SideMenuProps) => {
  const currentItem = findCurrentItem(useLocation().pathname);

  return (
    <nav aria-label={`${group.name} 메뉴`} className="hidden xl:block">
      {group.sections.map(({ label = group.name, items }) => (
        <section key={label}>
          <h2 className="px-3 pt-3.5 pb-1.5 text-caption font-semibold text-muted-foreground">
            {label}
          </h2>
          <ul>
            {items.map((item) => (
              <li key={item.name}>
                <Link
                  to={item.path}
                  aria-current={item === currentItem ? 'page' : undefined}
                  className="flex min-h-12 items-center gap-3 rounded-md px-3 text-label text-foreground-sub hover:bg-card aria-[current=page]:bg-card aria-[current=page]:text-foreground"
                >
                  <NavItemIcon icon={item.icon} tone={item.tone} />
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
};

export default SideMenu;
