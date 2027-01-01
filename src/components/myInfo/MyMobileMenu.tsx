import { ChevronRight, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import NavItemIcon from '@/components/common/NavItemIcon';
import { BUDGET_GROUP } from '@/constants/navMenu';
import { useVisibleMyGroup } from '@/hooks/useVisibleMyGroup';
import { askConfirm } from '@/lib/confirm';
import { useEndSession } from '@/queries/myInfo';

const ROW_CLASS_NAME =
  'flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-label hover:bg-accent';

// 상단 메뉴가 없는 767px 이하에서 회계·운영 화면과 로그아웃으로 가는 길
const MyMobileMenu = () => {
  const navigate = useNavigate();
  const endSession = useEndSession();
  // 이름이 없는 첫 묶음(내 정보, 작성 글)은 화면 위쪽 탭에 있다
  const staffSections = useVisibleMyGroup().sections.filter(({ label }) => label);
  const sections = [
    { label: BUDGET_GROUP.name, items: BUDGET_GROUP.sections.flatMap(({ items }) => items) },
    ...staffSections,
  ];

  const logout = async () => {
    const confirmed = await askConfirm({ title: '로그아웃할까요?', confirmLabel: '로그아웃' });
    if (!confirmed) return;
    endSession();
    navigate('/');
  };

  return (
    <nav aria-label="내 정보 메뉴" className="border-t-12 border-muted px-2 py-3 md:hidden">
      {sections.map(({ label, items }) => (
        <section key={label} className="pb-3">
          <h2 className="px-3 py-3 text-heading">{label}</h2>
          <ul>
            {items.map(({ name, path, icon, tone }) => (
              <li key={name}>
                <Link to={path} className={ROW_CLASS_NAME}>
                  <NavItemIcon icon={icon} tone={tone} />
                  <span className="flex-1">{name}</span>
                  <ChevronRight
                    aria-hidden
                    strokeWidth={2.2}
                    className="size-5 text-muted-foreground"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <button type="button" onClick={logout} className={ROW_CLASS_NAME}>
        <NavItemIcon icon={LogOut} tone="bg-muted text-foreground-sub" />
        로그아웃
      </button>
    </nav>
  );
};

export default MyMobileMenu;
