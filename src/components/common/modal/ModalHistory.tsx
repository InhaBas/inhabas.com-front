import { useMutation, useQuery } from '@tanstack/react-query';
import { useRecoilValue, useSetRecoilState } from 'recoil';

import HistoryForm, { type HistoryFormValues } from '@/components/common/HistoryForm';
import LazyFallback from '@/components/common/LazyFallback';
import { notify } from '@/lib/notify';
import { clubMutations, clubQueries } from '@/queries/club';
import { modalInfo, modalOpen } from '@/recoil/frontState';
import type { historyInterface } from '@/types/ibas/TypeIBAS';

const toFormValues = ({ dateHistory, title, content }: historyInterface): HistoryFormValues => ({
  date: dateHistory.slice(0, 10),
  title,
  // 설명 없이 저장한 연혁은 제목이 설명에 들어 있다. 화면처럼 빈칸으로 보여 준다
  content: content?.trim() === title.trim() ? '' : (content ?? ''),
});

const ModalHistory = () => {
  const setOpen = useSetRecoilState(modalOpen);
  const { type, content: modalContent } = useRecoilValue(modalInfo);
  const isPut = type === 'historyPut';
  const historyId = Number(modalContent);
  const {
    data: history,
    isError,
    isFetchedAfterMount,
  } = useQuery({
    ...clubQueries.historyDetail({ id: historyId }),
    enabled: isPut,
  });
  const createMutation = useMutation(clubMutations.createHistory());
  const updateMutation = useMutation(clubMutations.updateHistory());

  const onSuccess = () => {
    notify.success('연혁을 저장했어요');
    setOpen(false);
  };

  const save = ({ date, title, content }: HistoryFormValues) => {
    // 백엔드가 빈 설명을 거절해, 설명을 비우면 제목을 대신 보낸다
    const body = { title, content: content || title, dateHistory: `${date}T00:00:00` };
    if (isPut) updateMutation.mutate({ id: historyId, body }, { onSuccess });
    else createMutation.mutate(body, { onSuccess });
  };

  // 캐시에 남은 내용으로 열면 그사이 다른 사람이 고친 것을 덮어쓸 수 있어, 새로 받은 뒤에 폼을 그린다
  if (isPut && (!history || !isFetchedAfterMount || isError)) {
    return <LazyFallback label="연혁을" failed={isError} />;
  }

  return (
    <HistoryForm
      hasContent
      defaultValues={isPut && history ? toFormValues(history) : undefined}
      isPending={createMutation.isPending || updateMutation.isPending}
      onSubmit={save}
    />
  );
};

export default ModalHistory;
