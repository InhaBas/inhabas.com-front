import { useEffect } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import { useRecoilValue } from 'recoil';

import { GetRoleAuthorization } from '../functions/authFunctions';
import BoardCreate from '../pages/board/BoardCreate';
import BoardDetail from '../pages/board/BoardDetail';
import BoardList from '../pages/board/BoardList';
import { useMyRole } from '../queries/myInfo';
import { failRefreshing } from '../recoil/frontState';

const BoardRoute = () => {
  const navigate = useNavigate();
  const { isAuthorizedOverBasic, isAuthorizedOverSecretary, isAuthorizedOverDeactivate } =
    GetRoleAuthorization();
  const role = useMyRole();
  const isNotLogin = useRecoilValue(failRefreshing);

  useEffect(() => {
    if (role !== '') {
      if (
        !isNotLogin &&
        !isAuthorizedOverBasic &&
        !isAuthorizedOverSecretary &&
        !isAuthorizedOverDeactivate
      ) {
        alert('권한이 없습니다');
        setTimeout(() => {
          navigate(-1); // 이전 페이지로 돌아감
        }, 0);
      }
    }
  }, [role]);

  return (
    <Routes>
      {isAuthorizedOverDeactivate && (
        <>
          <Route path="notice" element={<BoardList />} />
          <Route path="notice/detail/:id" element={<BoardDetail />} />

          <Route path="alpha" element={<BoardList />} />
          <Route path="alpha/detail/:id" element={<BoardDetail />} />

          <Route path="beta" element={<BoardList />} />
          <Route path="beta/detail/:id" element={<BoardDetail />} />

          <Route path="opensource/create" element={<BoardCreate />} />
        </>
      )}

      {isAuthorizedOverBasic && (
        <>
          <Route path="alpha/create" element={<BoardCreate />} />
          <Route path="beta/create" element={<BoardCreate />} />
        </>
      )}

      {isAuthorizedOverSecretary && (
        <>
          <Route path="notice/create" element={<BoardCreate />} />
        </>
      )}

      <Route path="opensource" element={<BoardList />} />
      <Route path="opensource/detail/:id" element={<BoardDetail />} />

      <Route path="sponsor" element={<BoardList />} />
      <Route path="sponsor/detail/:id" element={<BoardDetail />} />
      <Route path="sponsor/create" element={<BoardCreate />} />

      <Route path="usage" element={<BoardList />} />
      <Route path="usage/detail/:id" element={<BoardDetail />} />
      <Route path="usage/create" element={<BoardCreate />} />

      {/* update */}
      <Route path="opensource/update/:id" element={<BoardCreate />} />
      <Route path="alpha/update/:id" element={<BoardCreate />} />
      <Route path="beta/update/:id" element={<BoardCreate />} />
      <Route path="notice/update/:id" element={<BoardCreate />} />
      <Route path="sponsor/update/:id" element={<BoardCreate />} />
      <Route path="usage/update/:id" element={<BoardCreate />} />
    </Routes>
  );
};

export default BoardRoute;
