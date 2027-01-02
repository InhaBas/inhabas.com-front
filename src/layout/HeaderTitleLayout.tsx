import { matchPath, Route, Routes, useLocation } from 'react-router-dom';

import HeaderTitle from '../components/common/HeaderTitle';
import { GetRoleAuthorization } from '../functions/authFunctions';
import MyApplication from '../pages/myInfo/MyApplication';
import MyManageExistUser from '../pages/myInfo/MyManageExistUser';
import MyManageGraduateUser from '../pages/myInfo/MyManageGraduateUser';
import MyManageNewUser from '../pages/myInfo/MyManageNewUser';
import MyManageUser from '../pages/myInfo/MyManageUser';
import MyStaff from '../pages/myInfo/MyStaff';
import BoardRoute from '../routes/BoardRoute';
import MainRoute from '../routes/MainRoute';
import { FlexDiv } from '../styles/assets/Div';

/*
  제목 배너를 쓰지 않는 화면. 새 디자인으로 옮긴 화면의 주소를 여기 더한다(예: '/activity/*').
  '/activity/*'는 /activity와 그 아래 주소 전부, '/activity'는 그 주소 하나만 뜻한다
*/
const PATHS_WITHOUT_BANNER: string[] = ['/board/*', '/bank/*'];

const HeaderTitlePage = () => {
  const { pathname } = useLocation();
  const hasBanner = !PATHS_WITHOUT_BANNER.some((path) => matchPath(path, pathname));
  const { isAccessible } = GetRoleAuthorization();

  return (
    <>
      {hasBanner && <HeaderTitle />}
      <FlexDiv width="100%">
        <Routes>
          <Route path="/*" element={<MainRoute />} />
          <Route path="/board/*" element={<BoardRoute />} />
          {isAccessible('OverSecretary') && (
            <>
              <Route path="staff/member" element={<MyManageUser />} />
              <Route path="staff/member/newStudents" element={<MyManageNewUser />} />
              <Route path="staff/member/application/:id" element={<MyApplication />} />
              <Route path="staff/member/students" element={<MyManageExistUser />} />
              <Route path="staff/member/graduateStudents" element={<MyManageGraduateUser />} />
            </>
          )}
          {isAccessible('OverVice') && (
            <>
              <Route path="staff/manage" element={<MyStaff />} />
            </>
          )}
        </Routes>
      </FlexDiv>
    </>
  );
};

export default HeaderTitlePage;
