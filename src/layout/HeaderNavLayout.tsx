import { Navigate, Route, Routes } from 'react-router-dom';

import HeaderNav from '@/components/common/HeaderNav';
import RoleGuard from '@/components/common/RoleGuard';
import Activity from '@/pages/activity/Activity';
import ActivityCreate from '@/pages/activity/ActivityCreate';
import ActivityDetail from '@/pages/activity/ActivityDetail';
import Bank from '@/pages/budget/Bank';
import BankSupport from '@/pages/budget/BankSupport';
import BankSupportCreate from '@/pages/budget/BankSupportCreate';
import AllMenu from '@/pages/home/AllMenu';
import Honor from '@/pages/home/Honor';
import Introduce from '@/pages/home/Introduce';
import Main from '@/pages/home/Main';
import MemberManage from '@/pages/myInfo/MemberManage';
import MyInfo from '@/pages/myInfo/MyInfo';
import StaffManage from '@/pages/myInfo/StaffManage';
import Scholarship from '@/pages/scholarship/Scholarship';
import BoardRoute from '@/routes/BoardRoute';

// 상단 메뉴가 있는 화면은 모두 여기에 등록한다
const HeaderNavLayout = () => (
  <>
    <HeaderNav />
    <Routes>
      <Route index element={<Main />} />
      <Route path="introduce" element={<Introduce />} />
      <Route path="honor" element={<Honor />} />
      <Route path="menu" element={<AllMenu />} />
      <Route path="scholarship" element={<Scholarship />} />

      <Route path="activity" element={<Activity />} />
      <Route path="activity/detail/:id" element={<ActivityDetail />} />
      <Route path="activity/create" element={<ActivityCreate />} />
      <Route path="activity/update/:id" element={<ActivityCreate />} />

      <Route path="board/*" element={<BoardRoute />} />

      <Route path="bank" element={<Bank />} />
      <Route path="bank/detail/:id" element={<Bank />} />
      <Route path="bank/support" element={<BankSupport />} />
      <Route path="bank/support/detail/:id" element={<BankSupport />} />
      <Route path="bank/support/create" element={<BankSupportCreate />} />
      <Route path="bank/support/update/:id" element={<BankSupportCreate />} />

      <Route path="myInfo/*" element={<MyInfo />} />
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

      {/* 404 화면은 상단 메뉴가 없어 주소를 옮겨 그린다 */}
      <Route path="*" element={<Navigate to="/notfound" replace />} />
    </Routes>
  </>
);

export default HeaderNavLayout;
