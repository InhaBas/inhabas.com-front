// 백엔드 MenuType마다 글이 열리는 주소. 없어진 게시판(자유·질문·건의·회장단 등)은 넣지 않는다
const DETAIL_PATHS: Partial<Record<string, string>> = {
  ALBUM: '/activity/detail',
  NOTICE: '/board/notice/detail',
  STORAGE: '/board/opensource/detail',
  ALPHA: '/board/alpha/detail',
  BETA: '/board/beta/detail',
  SPONSOR: '/board/sponsor/detail',
  USAGE: '/board/usage/detail',
  BUDGET_SUPPORT: '/bank/support/detail',
};

// 글을 볼 화면이 없으면 undefined
export const getPostPath = (menuType: string, id?: number) => {
  const detailPath = DETAIL_PATHS[menuType];
  return detailPath && id !== undefined ? `${detailPath}/${id}` : undefined;
};
