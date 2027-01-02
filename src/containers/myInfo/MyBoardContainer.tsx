import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import MyRecordList from '@/components/myInfo/MyRecordList';
import { DateFunction } from '@/functions/dateFunction';
import { getPostPath } from '@/functions/getPostPath';
import { myInfoQueries } from '@/queries/myInfo';

const MyBoardContainer = () => {
  const { formatDateDay } = DateFunction();
  const [page, setPage] = useState(1);
  const query = useQuery(myInfoQueries.boardList({ page, size: 7 }));

  return (
    <MyRecordList
      title="작성 글"
      label="작성 글을"
      emptyText="아직 쓴 글이 없어요"
      query={query}
      toRecord={({ id, menuType, menuName, title, dateCreated }) => ({
        title,
        details: [menuName, formatDateDay({ date: dateCreated })],
        path: getPostPath(menuType, id),
      })}
      page={page}
      onPageChange={setPage}
    />
  );
};

export default MyBoardContainer;
