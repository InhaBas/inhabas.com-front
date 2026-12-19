import { Route, Routes } from 'react-router-dom';

import HeaderTitleLayout from './HeaderTitleLayout';
import HeaderNav from '../components/common/HeaderNav';
import Calendar from '../pages/calendar/Calendar';
import EventEditor from '../pages/calendar/EventEditor';
import Honor from '../pages/home/Honor';
import Introduce from '../pages/home/Introduce';
import Main from '../pages/home/Main';
import MyInfo from '../pages/myInfo/MyInfo';
import Scholarship from '../pages/scholarship/Scholarship';
import { Div } from '../styles/assets/Div';

const HeaderNavPage = () => {
  return (
    <Div width="100%" $position="relative">
      <HeaderNav />
      <Routes>
        {/* header nav만 필요한 ui 는 여기 따로 route를 정의해둔다 */}
        <Route path="/" element={<Main />} />
        <Route path="introduce" element={<Introduce />} />
        <Route path="honor" element={<Honor />} />
        {/* 비로그인 공개. App.tsx 화이트리스트에도 있다 */}
        <Route path="calendar" element={<Calendar />} />
        {/* 행사 등록·수정. 총무 이상만. 비로그인은 화이트리스트 밖이라 App.tsx가 막고, 권한은 페이지가 검사한다 */}
        <Route path="calendar/new" element={<EventEditor />} />
        <Route path="calendar/:id/edit" element={<EventEditor />} />

        <Route path="myInfo" element={<MyInfo />} />

        <Route path="scholarship" element={<Scholarship />} />

        <Route path="/*" element={<HeaderTitleLayout />} />
      </Routes>
      {/* </Div> */}
    </Div>
  );
};

export default HeaderNavPage;
