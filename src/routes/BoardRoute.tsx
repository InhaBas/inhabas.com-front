import { Fragment } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { BOARDS } from '@/constants/boards';
import BoardCreate from '@/pages/board/BoardCreate';
import BoardPage from '@/pages/board/BoardPage';

// 권한은 화면이 useBoardAccess로 확인하고, 볼 수 없으면 그 자리에서 이유를 알린다
const BoardRoute = () => (
  <Routes>
    {BOARDS.map((board) => (
      <Fragment key={board}>
        {/* 두 주소가 key가 같은 화면을 쓰므로 글을 골라도 목록이 그대로 남고, 게시판이 바뀌면 새로 그린다 */}
        <Route path={board} element={<BoardPage key={board} board={board} />} />
        <Route path={`${board}/detail/:id`} element={<BoardPage key={board} board={board} />} />
        <Route path={`${board}/create`} element={<BoardCreate key={board} board={board} />} />
        <Route path={`${board}/update/:id`} element={<BoardCreate key={board} board={board} />} />
      </Fragment>
    ))}
    <Route path="*" element={<Navigate to="/notfound" replace />} />
  </Routes>
);

export default BoardRoute;
