import { Route, Routes } from 'react-router-dom';

import HeaderNav from '@/components/common/HeaderNav';
import HeaderTitleLayout from '@/layout/HeaderTitleLayout';
import AllMenu from '@/pages/home/AllMenu';
import Honor from '@/pages/home/Honor';
import Introduce from '@/pages/home/Introduce';
import Main from '@/pages/home/Main';
import MyInfo from '@/pages/myInfo/MyInfo';
import Scholarship from '@/pages/scholarship/Scholarship';

const HeaderNavPage = () => {
  return (
    <>
      <HeaderNav />
      {/* 옛 화면의 배너와 배경 사진은 이 상자의 왼쪽 위를 기준으로 겹쳐 놓인다 */}
      <div className="relative">
        <Routes>
          {/* header nav만 필요한 ui 는 여기 따로 route를 정의해둔다 */}
          <Route path="/" element={<Main />} />
          <Route path="introduce" element={<Introduce />} />
          <Route path="honor" element={<Honor />} />
          <Route path="menu" element={<AllMenu />} />

          <Route path="myInfo/*" element={<MyInfo />} />

          <Route path="scholarship" element={<Scholarship />} />

          <Route path="/*" element={<HeaderTitleLayout />} />
        </Routes>
      </div>
    </>
  );
};

export default HeaderNavPage;
