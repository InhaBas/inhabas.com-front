import IconLinkRow from '@/components/common/IconLinkRow';
import { useLoginGuard } from '@/hooks/useLoginGuard';
import type { NavItem } from '@/types/TypeCommon';

interface HomeMenuProps {
  title: string;
  items: NavItem[];
}

// 767px 이하의 메인 아래쪽 메뉴. 하단 탭에 없는 화면으로 간다
const HomeMenu = ({ title, items }: HomeMenuProps) => {
  const guardLink = useLoginGuard();

  return (
    <nav aria-label={title} className="border-t-12 border-muted pt-6 pb-3 md:hidden">
      <h2 className="px-6 pb-1.5 text-heading">{title}</h2>
      <ul>
        {items.map(({ name, path, icon, tone }) => (
          <IconLinkRow
            key={path}
            to={path}
            icon={icon}
            tone={tone}
            title={name}
            onClick={(event) => guardLink(event, path)}
          />
        ))}
      </ul>
    </nav>
  );
};

export default HomeMenu;
