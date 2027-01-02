import { useRecoilValue } from 'recoil';

import { isPublicBoard } from '@/api/board';
import { type Board, DATE_LABELS } from '@/constants/boards';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { useMyRole } from '@/queries/myInfo';
import { tokenAccess } from '@/recoil/backState';
import { failRefreshing } from '@/recoil/frontState';

/*
  게시판에서 내가 할 수 있는 일. 백엔드 MenuType의 권한과 같게 맞춘다.
  isChecking이 true인 동안은 로그인을 확인하는 중이라 나머지 값이 아직 정해지지 않았다
*/
export const useBoardAccess = (board: Board) => {
  const role = useMyRole();
  const isNotLogin = useRecoilValue(failRefreshing);
  const access = useRecoilValue(tokenAccess);
  const {
    isAuthorizedOverVice,
    isAuthorizedOverSecretary,
    isAuthorizedOverBasic,
    isAuthorizedOverDeactivate,
  } = GetRoleAuthorization();

  const isGuest = isNotLogin || access === 'signing';
  const isScholarship = DATE_LABELS[board] !== undefined;
  const isStaffOnly = isScholarship || board === 'notice';

  return {
    isGuest,
    isChecking: !isGuest && role === '',
    isStaffOnly,
    canRead: isPublicBoard(board) || isAuthorizedOverDeactivate,
    canWrite: isStaffOnly ? isAuthorizedOverSecretary : isAuthorizedOverBasic,
    canComment: isScholarship ? isAuthorizedOverBasic : isAuthorizedOverDeactivate,
    canDeleteAny: isAuthorizedOverVice,
  };
};
