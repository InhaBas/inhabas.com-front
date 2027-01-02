import { MY_GROUP } from '@/constants/navMenu';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import type { NavGroup } from '@/types/TypeCommon';

// 내 정보 메뉴에서 내 권한으로 볼 수 있는 항목만 남긴다
export const useVisibleMyGroup = (): NavGroup => {
  const { isAuthorizedOverSecretary, isAuthorizedOverVice } = GetRoleAuthorization();
  const hasRole = { OverSecretary: isAuthorizedOverSecretary, OverVice: isAuthorizedOverVice };

  return {
    ...MY_GROUP,
    sections: MY_GROUP.sections
      .map((section) => ({
        ...section,
        items: section.items.filter(({ role }) => !role || hasRole[role]),
      }))
      .filter((section) => section.items.length > 0),
  };
};
