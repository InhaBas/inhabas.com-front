import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import MyRecordList from '@/components/myInfo/MyRecordList';
import { DateFunction } from '@/functions/dateFunction';
import { getPostPath } from '@/functions/getPostPath';
import { myInfoQueries } from '@/queries/myInfo';

const MyCommentContainer = () => {
  const { formatDateDay } = DateFunction();
  const [page, setPage] = useState(1);
  const query = useQuery(myInfoQueries.commentList({ page, size: 7 }));

  return (
    <MyRecordList
      title="작성 댓글"
      label="작성 댓글을"
      emptyText="아직 쓴 댓글이 없어요"
      query={query}
      // id는 댓글이 아니라 댓글을 단 글의 번호다
      toRecord={({ id, menuType, menuName, content, dateCreated, isDeleted }) => ({
        title: content,
        details: [menuName, formatDateDay({ date: dateCreated })],
        path: getPostPath(menuType, id),
        badge: isDeleted
          ? { label: '삭제한 댓글', tone: 'bg-muted text-foreground-sub' }
          : undefined,
      })}
      page={page}
      onPageChange={setPage}
    />
  );
};

export default MyCommentContainer;
