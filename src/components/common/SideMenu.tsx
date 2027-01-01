import { Link, useLocation } from 'react-router-dom';

import NavItemIcon from '@/components/common/NavItemIcon';
import { findCurrentItem } from '@/constants/navMenu';
import { useLoginGuard } from '@/hooks/useLoginGuard';
import type { NavGroup } from '@/types/TypeCommon';

// 1280px 이상에서 왼쪽에 늘 보이는 메뉴. 더 좁은 화면에서는 화면 제목을 눌러 고른다(MenuTitle)
const SideMenu = ({ group }: { group: NavGroup }) => {
  const currentItem = findCurrentItem(useLocation().pathname);
  const guardLink = useLoginGuard();

  return (
    <nav aria-label={`${group.name} 메뉴`} className="hidden overflow-y-auto xl:block">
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
                  onClick={(event) => guardLink(event, item.path)}
                  className="flex min-h-12 items-center gap-3 rounded-md px-3 text-label text-foreground-sub -outline-offset-3 hover:bg-background aria-[current=page]:bg-background aria-[current=page]:text-foreground"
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
