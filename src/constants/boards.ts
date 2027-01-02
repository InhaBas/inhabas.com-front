import { findCurrentItem } from '@/constants/navMenu';

// 주소 /board/<종류>의 <종류>. 이름·아이콘·메뉴 번호는 navMenu.ts에서 가져온다
export const BOARDS = ['notice', 'opensource', 'alpha', 'beta', 'sponsor', 'usage'] as const;

export type Board = (typeof BOARDS)[number];

export const getBoardMenu = (board: Board) => {
  const item = findCurrentItem(`/board/${board}`);
  if (!item) throw new Error(`navMenu.ts에 ${board} 게시판이 없습니다`);
  return item;
};

// 장학회 게시판은 글마다 날짜를 하나 적는다. 이름이 없으면 날짜가 없는 게시판이다
export const DATE_LABELS: Partial<Record<Board, string>> = {
  sponsor: '후원일',
  usage: '지급일',
};
