import type { MouseEvent } from 'react';

import { useNavigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';

import IconLinkRow from '@/components/common/IconLinkRow';
import { isPublicPath } from '@/constants/navMenu';
import { askConfirm } from '@/lib/confirm';
import { failRefreshing } from '@/recoil/frontState';
import type { NavItem } from '@/types/TypeCommon';

interface HomeMenuProps {
  title: string;
  items: NavItem[];
}

// 767px 이하의 메인 아래쪽 메뉴. 하단 탭에 없는 화면으로 간다
const HomeMenu = ({ title, items }: HomeMenuProps) => {
  const navigate = useNavigate();
  const isNotLogin = useRecoilValue(failRefreshing);

  // 로그인해야 볼 수 있는 화면이면 옮기지 않고 먼저 묻는다
  const guardLink = async (event: MouseEvent, path: string) => {
    if (!isNotLogin || isPublicPath(path)) return;
    event.preventDefault();
    const confirmed = await askConfirm({
      title: '로그인이 필요해요',
      description: '로그인하면 볼 수 있어요.',
      confirmLabel: '로그인하기',
    });
    if (confirmed) navigate('/login');
  };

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
