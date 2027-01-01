import { useMutation, useQuery } from '@tanstack/react-query';
import { jwtDecode } from 'jwt-decode';
import { ChevronLeft, Download } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useRecoilValue } from 'recoil';

import ActivityPhotos from '@/components/activity/ActivityPhotos';
import CommentInput from '@/components/common/CommentInput';
import CommentList from '@/components/common/CommentList';
import LazyFallback from '@/components/common/LazyFallback';
import TextViewer from '@/components/common/TextViewer';
import { Button, buttonVariants } from '@/components/ui/button';
import { GetRoleAuthorization } from '@/functions/authFunctions';
import { formatDotDate } from '@/functions/dateFunction';
import { askConfirm } from '@/lib/confirm';
import { downloadFile } from '@/lib/downloadFile';
import { notify } from '@/lib/notify';
import { isLoadFailure } from '@/queries/apiErrorEffects';
import { clubActivityMutations, clubQueries } from '@/queries/club';
import { tokenAccess } from '@/recoil/backState';
import type { tokenInterface } from '@/types/TypeCommon';

// 백엔드의 동아리 활동 메뉴 번호
const ACTIVITY_MENU_ID = 2;

const ActivityDetail = () => {
  const navigate = useNavigate();
  const { id = '' } = useParams();
  // 로그인하지 않아도 보는 화면이라 토큰 없이 조회한다
  const { data: detail, error } = useQuery(clubQueries.activityDetail({ id, auth: false }));
  const deleteMutation = useMutation(clubActivityMutations.delete());
  const access = useRecoilValue(tokenAccess);
  const userId = access === 'default' ? undefined : jwtDecode<tokenInterface>(access).memberId;
  const { isAuthorizedOverVice, isAuthorizedOverDeactivate } = GetRoleAuthorization();

  const deleteActivity = async () => {
    const confirmed = await askConfirm({
      title: '이 글을 삭제할까요?',
      description: '삭제한 글은 되돌릴 수 없어요.',
      confirmLabel: '삭제하기',
      destructive: true,
    });
    if (!confirmed) return;
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          notify.success('글을 삭제했어요');
          navigate('/activity');
        },
      },
    );
  };

  if (!detail) {
    return (
      <main className="tw-base w-full py-24">
        <LazyFallback label="글을" failed={isLoadFailure(error)} />
      </main>
    );
  }

  const { title, writerId, writerName, dateCreated, content, images, otherFiles } = detail;
  const isMine = writerId === userId;

  return (
    <main className="tw-base mx-auto w-full max-w-3xl min-w-0 px-6 pt-2 pb-12 md:px-8 md:pt-8 md:pb-20">
      <Link
        to="/activity"
        className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-md pr-3 text-label text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft aria-hidden strokeWidth={2.2} className="size-5.5" />
        동아리 활동
      </Link>
      <article>
        <h1 className="mt-3 text-title">{title}</h1>
        <p className="mt-2 text-caption text-muted-foreground">
          {writerName} · {formatDotDate(dateCreated)} {dateCreated.slice(11, 16)}
        </p>
        <div className="mt-8">
          <TextViewer contents={content} />
        </div>
        <ActivityPhotos images={images} />
        {otherFiles.length > 0 && (
          <ul aria-label="첨부 파일" className="mt-8 grid gap-2">
            {otherFiles.map((file) => (
              <li key={file.id}>
                <button
                  type="button"
                  onClick={() => downloadFile(file.url, file.name)}
                  className="flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-lg bg-muted px-4 py-2 text-left text-label hover:text-secondary-foreground"
                >
                  <Download aria-hidden strokeWidth={2.2} className="size-5 shrink-0" />
                  <span className="min-w-0">{file.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </article>
      {(isMine || isAuthorizedOverVice) && (
        <div className="mt-10 flex justify-end gap-2">
          {isMine && (
            <Link
              to={`/activity/update/${id}`}
              className={buttonVariants({ variant: 'secondary' })}
            >
              글 수정
            </Link>
          )}
          <Button variant="destructive" loading={deleteMutation.isPending} onClick={deleteActivity}>
            글 삭제
          </Button>
        </div>
      )}
      <div className="mt-10">
        <CommentList boardId={id} menuId={ACTIVITY_MENU_ID} token={false} />
        {isAuthorizedOverDeactivate && <CommentInput boardId={id} menuId={ACTIVITY_MENU_ID} />}
      </div>
    </main>
  );
};

export default ActivityDetail;
