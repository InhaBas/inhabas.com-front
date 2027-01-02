import { Menu as MenuPrimitive } from '@base-ui/react/menu';

import { cn } from '@/lib/utils';

/*
  shadcn(base-nova)의 dropdown-menu를 디자인 시스템의 "펼친 메뉴"에 맞게 고쳤다.
  - 페이지로 가는 항목은 DropdownMenuLinkItem에 render={<Link to="..." />}를 준다
  - 지금 있는 항목에는 aria-current="page"를 단다
*/

const DropdownMenu = (props: MenuPrimitive.Root.Props) => (
  <MenuPrimitive.Root modal={false} {...props} />
);

type DropdownMenuActions = MenuPrimitive.Root.Actions;

const DropdownMenuTrigger = MenuPrimitive.Trigger;

interface DropdownMenuContentProps extends Omit<MenuPrimitive.Popup.Props, 'className'> {
  className?: string;
  align?: MenuPrimitive.Positioner.Props['align'];
}

const DropdownMenuContent = ({
  className,
  align = 'start',
  ...props
}: DropdownMenuContentProps) => (
  <MenuPrimitive.Portal>
    <MenuPrimitive.Positioner className="z-20" align={align} sideOffset={8} collisionPadding={12}>
      <MenuPrimitive.Popup
        className={cn(
          'max-h-(--available-height) w-66 overflow-y-auto rounded-xl border bg-popover p-2.5 shadow-float outline-none',
          className,
        )}
        {...props}
      />
    </MenuPrimitive.Positioner>
  </MenuPrimitive.Portal>
);

const DropdownMenuGroup = MenuPrimitive.Group;

const DropdownMenuLabel = (props: Omit<MenuPrimitive.GroupLabel.Props, 'className'>) => (
  <MenuPrimitive.GroupLabel
    className="px-3 pt-2.5 pb-1 text-caption font-semibold text-muted-foreground"
    {...props}
  />
);

// 마우스나 화살표 키로 고른 항목은 바탕색으로 보여 준다
const itemClassName =
  'flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-label outline-none select-none aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-foreground data-highlighted:bg-accent data-highlighted:text-accent-foreground';

const DropdownMenuItem = (props: Omit<MenuPrimitive.Item.Props, 'className'>) => (
  <MenuPrimitive.Item className={itemClassName} {...props} />
);

const DropdownMenuLinkItem = (props: Omit<MenuPrimitive.LinkItem.Props, 'className'>) => (
  <MenuPrimitive.LinkItem className={itemClassName} closeOnClick {...props} />
);

export {
  DropdownMenu,
  type DropdownMenuActions,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
};
