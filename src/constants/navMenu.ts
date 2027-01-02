import {
  BookOpen,
  BookText,
  ChartNoAxesColumn,
  FileText,
  HandCoins,
  House,
  Image,
  Megaphone,
  ReceiptText,
  ShieldCheck,
  SquarePen,
  Trophy,
  User,
  Users,
} from 'lucide-react';

import type { NavGroup, NavItem } from '@/types/TypeCommon';

/*
  상단 메뉴, 하단 탭, 전체 화면, 모바일 메인 아래쪽 목록이 함께 쓰는 메뉴 목록.
  메뉴를 추가하거나 이름을 바꿀 때는 이 파일만 고친다
*/

// 모든 메뉴를 모은 화면. 767px 이하의 하단 탭에서 연다
export const ALL_MENU_PATH = '/menu';

const TONE = {
  brand: 'bg-secondary text-secondary-foreground',
  success: 'bg-success-weak text-success',
  info: 'bg-info-weak text-info',
  warning: 'bg-warning-weak text-warning',
  muted: 'bg-muted text-foreground-sub',
};

export const INTRODUCE_GROUP: NavGroup = {
  name: '소개',
  sections: [
    {
      items: [
        { name: '동아리 소개', path: '/introduce', icon: House, tone: TONE.info, menuId: 1 },
        { name: '명예의 전당', path: '/honor', icon: Trophy, tone: TONE.success, menuId: 3 },
      ],
    },
  ],
};

export const ACTIVITY_GROUP: NavGroup = {
  name: '활동',
  sections: [
    {
      label: '함께한 일',
      items: [{ name: '동아리 활동', path: '/activity', icon: Image, tone: TONE.brand, menuId: 2 }],
    },
    {
      label: '프로젝트',
      items: [
        {
          name: '알파테스터',
          path: '/board/alpha',
          icon: ChartNoAxesColumn,
          tone: TONE.success,
          menuId: 16,
        },
        {
          name: '베타테스터',
          path: '/board/beta',
          icon: ChartNoAxesColumn,
          tone: TONE.success,
          menuId: 17,
        },
      ],
    },
  ],
};

export const BOARD_GROUP: NavGroup = {
  name: '게시판',
  sections: [
    {
      items: [
        { name: '공지사항', path: '/board/notice', icon: Megaphone, tone: TONE.brand, menuId: 4 },
        {
          name: '공개 자료실',
          path: '/board/opensource',
          icon: FileText,
          tone: TONE.success,
          menuId: 8,
        },
      ],
    },
  ],
};

export const BUDGET_GROUP: NavGroup = {
  name: '회계',
  sections: [
    {
      items: [
        { name: '회계내역', path: '/bank', icon: BookText, tone: TONE.info, menuId: 15 },
        {
          name: '예산지원신청',
          path: '/bank/support',
          icon: FileText,
          tone: TONE.success,
          menuId: 14,
        },
      ],
    },
  ],
};

export const SCHOLARSHIP_GROUP: NavGroup = {
  name: '장학회',
  sections: [
    {
      items: [
        { name: '장학회 소개', path: '/scholarship', icon: BookOpen, tone: TONE.warning },
        {
          name: '후원 내용',
          path: '/board/sponsor',
          icon: HandCoins,
          tone: TONE.success,
          menuId: 21,
        },
        { name: '사용 내역', path: '/board/usage', icon: ReceiptText, tone: TONE.info, menuId: 22 },
      ],
    },
  ],
};

// 로그인한 사람에게만 보인다. 로그아웃은 이동이 아니라서 여기 넣지 않고 메뉴 끝에 따로 그린다
export const MY_GROUP: NavGroup = {
  name: '내 정보',
  sections: [
    {
      items: [
        { name: '내 정보', path: '/myInfo', icon: User, tone: TONE.info },
        { name: '작성 글', path: '/myInfo/posts', icon: SquarePen, tone: TONE.brand },
      ],
    },
    {
      label: '운영',
      items: [
        {
          name: '회원 관리',
          path: '/staff/member',
          icon: Users,
          tone: TONE.info,
          role: 'OverSecretary',
        },
        {
          name: '운영진 관리',
          path: '/staff/manage',
          icon: ShieldCheck,
          tone: TONE.muted,
          role: 'OverVice',
        },
      ],
    },
  ],
};

export const NAV_GROUPS: NavGroup[] = [
  INTRODUCE_GROUP,
  ACTIVITY_GROUP,
  BOARD_GROUP,
  BUDGET_GROUP,
  SCHOLARSHIP_GROUP,
];

export const getItems = (group: NavGroup) => group.sections.flatMap((section) => section.items);

/*
  지금 주소에 해당하는 메뉴. /board/notice/detail/1처럼 더 깊은 주소도 그 메뉴로 친다.
  /bank와 /bank/support처럼 겹치면 더 긴 쪽, 같은 주소가 둘이면 앞의 것을 고른다
*/
export const findCurrentItem = (pathname: string): NavItem | undefined =>
  [...NAV_GROUPS, MY_GROUP]
    .flatMap(getItems)
    .filter(({ path }) => pathname === path || pathname.startsWith(`${path}/`))
    .reduce<NavItem | undefined>(
      (found, item) => (found && found.path.length >= item.path.length ? found : item),
      undefined,
    );

export const isCurrentGroup = (group: NavGroup, pathname: string) => {
  const current = findCurrentItem(pathname);
  return current !== undefined && getItems(group).includes(current);
};

// 왼쪽 메뉴와 화면 제목이 함께 쓰는 메뉴 묶음
export const findCurrentGroup = (pathname: string): NavGroup => {
  const group = NAV_GROUPS.find((navGroup) => isCurrentGroup(navGroup, pathname));
  if (!group) throw new Error(`${pathname}이 들어 있는 메뉴 묶음이 없습니다`);
  return group;
};

// 로그인하지 않아도 볼 수 있는 주소. 앞의 두 마디만 비교한다
const PUBLIC_PATHS = [
  'board/opensource',
  'board/sponsor',
  'board/usage',
  'activity',
  'activity/detail',
  'introduce',
  'scholarship',
  'login',
  'menu',
];

// 약관은 번호마다, 404는 어디서든 로그인 없이 볼 수 있다
const PUBLIC_PATH_PATTERN = /^\/(rule|notfound)(\/|$)/i;

export const isPublicPath = (pathname: string) =>
  pathname === '/' ||
  PUBLIC_PATH_PATTERN.test(pathname) ||
  PUBLIC_PATHS.includes(pathname.split('/').slice(1, 3).join('/'));
