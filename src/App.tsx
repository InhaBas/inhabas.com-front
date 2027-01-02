import { useEffect } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';

import Bottom from './components/common/Bottom';
import MobileTabBar from './components/common/MobileTabBar';
import { Modal } from './components/common/modal/Modal';
import ScrollToTop from './components/common/ScrollToTop';
import { isPublicPath } from './constants/navMenu';
import HeaderNavLayout from './layout/HeaderNavLayout';
import Login from './pages/member/Login';
import LoginProcess from './pages/member/LoginProcess';
import Rule from './pages/member/Rule';
import Signup from './pages/member/Signup';
import SignupQuestion from './pages/member/SignupQuestion';
import NotFound from './pages/NotFound';
import { failRefreshing } from './recoil/frontState';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Toaster } from '@/components/ui/toaster';
import type { LoginState } from '@/functions/loginReturn';
import { notify } from '@/lib/notify';

import './index.css';

const App = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isNotLogin = useRecoilValue(failRefreshing);

  // 주소로 바로 들어와도 뒤로 가기가 막히지 않게 기록을 바꿔치기하고(replace), 로그인하면 보려던 화면으로 돌려보낸다
  useEffect(() => {
    if (!isNotLogin || isPublicPath(location.pathname)) return;
    notify.warning('로그인을 해주세요');
    const state: LoginState = { returnTo: location.pathname + location.search };
    navigate('/login', { replace: true, state });
  }, [location, isNotLogin, navigate]);

  return (
    <>
      <Modal />
      <ConfirmDialog />
      <Toaster />
      <div className="min-h-screen">
        <ScrollToTop />
        <Routes>
          {/* HeaderNav가 필요 없는 page 일 경우 여기에 Route 정의  */}
          <Route path="login" element={<Login />} />
          <Route path="login/process" element={<LoginProcess />} />
          <Route path="signup" element={<Signup />} />
          <Route path="signup/question" element={<SignupQuestion />} />
          <Route path="rule/:id" element={<Rule />} />
          <Route path="/*" element={<HeaderNavLayout />} />
          <Route path="notfound" element={<NotFound />} />
        </Routes>
        <Bottom />
        <MobileTabBar />
      </div>
    </>
  );
};

export default App;
