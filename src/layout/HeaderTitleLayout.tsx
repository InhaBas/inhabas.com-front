import { matchPath, Route, Routes, useLocation } from 'react-router-dom';

import HeaderTitle from '../components/common/HeaderTitle';
import RoleGuard from '../components/common/RoleGuard';
import MemberManage from '../pages/myInfo/MemberManage';
import StaffManage from '../pages/myInfo/StaffManage';
import BoardRoute from '../routes/BoardRoute';
import MainRoute from '../routes/MainRoute';
import { FlexDiv } from '../styles/assets/Div';

/*
  제목 배너를 쓰지 않는 화면. 새 디자인으로 옮긴 화면의 주소를 여기 더한다(예: '/activity/*').
  '/activity/*'는 /activity와 그 아래 주소 전부, '/activity'는 그 주소 하나만 뜻한다
*/
const PATHS_WITHOUT_BANNER: string[] = ['/board/*', '/bank/*', '/staff/*'];

const HeaderTitlePage = () => {
  const { pathname } = useLocation();
  const hasBanner = !PATHS_WITHOUT_BANNER.some((path) => matchPath(path, pathname));

  return (
    <>
      {hasBanner && <HeaderTitle />}
      <FlexDiv width="100%">
        <Routes>
          <Route path="/*" element={<MainRoute />} />
          <Route path="/board/*" element={<BoardRoute />} />
          {/* 목록과 지원서를 오가도 쪽수와 고른 사람이 남도록 한 화면이 아래 주소를 모두 맡는다 */}
          <Route
            path="staff/member/*"
            element={
              <RoleGuard role="OverSecretary">
                <MemberManage />
              </RoleGuard>
            }
          />
          <Route
            path="staff/manage"
            element={
              <RoleGuard role="OverVice">
                <StaffManage />
              </RoleGuard>
            }
          />
        </Routes>
      </FlexDiv>
    </>
  );
};

export default HeaderTitlePage;
