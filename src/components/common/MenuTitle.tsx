import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';

import NavItemIcon from '@/components/common/NavItemIcon';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLoginGuard } from '@/hooks/useLoginGuard';
import type { NavGroup, NavItem } from '@/types/TypeCommon';

interface MenuTitleProps {
  group: NavGroup;
  current: NavItem;
}

// 화면 제목. 왼쪽 메뉴가 없는 1279px 이하에서는 눌러서 같은 묶음의 다른 화면으로 간다
const MenuTitle = ({ group, current }: MenuTitleProps) => {
  const guardLink = useLoginGuard();

  return (
    <>
      <span className="hidden xl:inline">{current.name}</span>
      <DropdownMenu>
        <DropdownMenuTrigger className="-ml-2 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md px-2 text-left hover:bg-accent xl:hidden">
          {current.name}
          <ChevronDown
            aria-hidden
            strokeWidth={2.2}
            className="size-5 shrink-0 text-muted-foreground"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {group.sections.map(({ label, items }, index) => (
            <DropdownMenuGroup key={label ?? index}>
              {label && <DropdownMenuLabel>{label}</DropdownMenuLabel>}
              {items.map((item) => (
                <DropdownMenuLinkItem
                  key={item.name}
                  render={<Link to={item.path} />}
                  aria-current={item === current ? 'page' : undefined}
                  onClick={(event) => guardLink(event, item.path)}
                >
                  <NavItemIcon icon={item.icon} tone={item.tone} />
                  {item.name}
                </DropdownMenuLinkItem>
              ))}
            </DropdownMenuGroup>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

export default MenuTitle;
