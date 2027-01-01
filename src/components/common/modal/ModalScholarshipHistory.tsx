import { useMutation, useQuery } from '@tanstack/react-query';
import { useRecoilValue, useSetRecoilState } from 'recoil';

import HistoryForm, { type HistoryFormValues } from '@/components/common/HistoryForm';
import { notify } from '@/lib/notify';
import { scholarshipMutations, scholarshipQueries } from '@/queries/scholarship';
import { modalInfo, modalOpen } from '@/recoil/frontState';

const ModalScholarshipHistory = () => {
  const setOpen = useSetRecoilState(modalOpen);
  const { type, content: modalContent } = useRecoilValue(modalInfo);
  const isUpdate = type === 'scholarshipUpdate';
  const historyId = Number(modalContent);
  // 장학회 페이지가 조회한 연혁 목록을 구독만 한다. 모달은 그 페이지에서만 열린다
  const { data: histories } = useQuery({
    ...scholarshipQueries.historyList(),
    refetchOnMount: false,
  });
  const history = isUpdate
    ? histories?.flatMap(({ data }) => data).find(({ id }) => id === historyId)
    : undefined;
  const createMutation = useMutation(scholarshipMutations.createHistory());
  const updateMutation = useMutation(scholarshipMutations.updateHistory());

  const onSuccess = () => {
    notify.success('연혁을 저장했어요');
    setOpen(false);
  };

  const save = ({ date, title }: HistoryFormValues) => {
    const body = { title, dateHistory: `${date}T00:00:00` };
    if (isUpdate) updateMutation.mutate({ id: historyId, body }, { onSuccess });
    else createMutation.mutate(body, { onSuccess });
  };

  return (
    // 백엔드가 장학회 연혁의 미래 날짜를 거절한다
    <HistoryForm
      pastOnly
      defaultValues={
        history && { date: history.dateHistory.slice(0, 10), title: history.title, content: '' }
      }
      isPending={createMutation.isPending || updateMutation.isPending}
      onSubmit={save}
    />
  );
};

export default ModalScholarshipHistory;
