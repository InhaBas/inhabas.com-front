import { Navigate, NavLink, Route, Routes } from 'react-router-dom';

import SideMenu from '@/components/common/SideMenu';
import MyMobileMenu from '@/components/myInfo/MyMobileMenu';
import MyProfile from '@/components/myInfo/MyProfile';
import { Spinner } from '@/components/ui/spinner';
import MyBankSupportContainer from '@/containers/myInfo/MyBankSupportContainer';
import MyBoardContainer from '@/containers/myInfo/MyBoardContainer';
import MyCommentContainer from '@/containers/myInfo/MyCommentContainer';
import MyInfoContainer from '@/containers/myInfo/MyInfoContainer';
import { useVisibleMyGroup } from '@/hooks/useVisibleMyGroup';
import { useMyInfo } from '@/queries/myInfo';

const TABS = [
  { name: '내 정보', path: '/myInfo' },
  { name: '작성 글', path: '/myInfo/posts' },
  { name: '작성 댓글', path: '/myInfo/comments' },
  { name: '예산지원신청', path: '/myInfo/supports' },
];

const MyInfo = () => {
  const info = useMyInfo();
  const visibleMyGroup = useVisibleMyGroup();

  return (
    <main className="tw-base md:min-h-[calc(100dvh-4rem)] md:bg-muted md:p-4 xl:grid xl:grid-cols-[216px_1fr] xl:gap-4">
      <div className="hidden xl:block">
        <SideMenu group={visibleMyGroup} />
      </div>

      <div className="min-w-0 bg-card md:rounded-xl">
        <div className="mx-auto max-w-3xl px-5 py-6 md:px-8 md:py-10">
          <h1 className="text-title">내 정보</h1>
          {!info ? (
            <Spinner label="내 정보 불러오는 중" />
          ) : (
            <>
              <div className="mt-5">
                <MyProfile info={info} />
              </div>
              <nav aria-label="내 정보 탭" className="mt-6 mb-3 flex gap-1 border-b">
                {TABS.map(({ name, path }) => (
                  <NavLink
                    key={path}
                    to={path}
                    end
                    className="-mb-px flex min-h-12 items-center justify-center border-b-2 border-transparent px-2 text-label text-muted-foreground aria-[current=page]:border-foreground aria-[current=page]:text-foreground md:px-3"
                  >
                    {name}
                  </NavLink>
                ))}
              </nav>
              <Routes>
                <Route index element={<MyInfoContainer info={info} />} />
                <Route path="posts" element={<MyBoardContainer />} />
                <Route path="comments" element={<MyCommentContainer />} />
                <Route path="supports" element={<MyBankSupportContainer />} />
                <Route path="*" element={<Navigate to="/myInfo" replace />} />
              </Routes>
            </>
          )}
        </div>
        {info && (
          <Routes>
            <Route index element={<MyMobileMenu />} />
            <Route path="*" element={null} />
          </Routes>
        )}
      </div>
    </main>
  );
};

export default MyInfo;
