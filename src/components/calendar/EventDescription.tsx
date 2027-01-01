import { useQuery } from '@tanstack/react-query';
import styled from 'styled-components';

import { eventQueries } from '../../queries/event';
import Loading from '../common/Loading';

const Description = styled.p`
  margin: 10px 0 0;
  padding-top: 10px;
  border-top: 1px solid ${({ theme }) => theme.color.border};
  font-size: ${({ theme }) => theme.fontSize.xs};
  line-height: 1.6;
  color: ${({ theme }) => theme.color.bk};
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

const EmptyDescription = styled(Description)`
  color: ${({ theme }) => theme.color.grey3};
`;

// 안내는 월별 목록에 없어서 펼칠 때 상세로 받는다
const EventDescription = ({ id }: { id: number }) => {
  const { data } = useQuery(eventQueries.detail(id));
  if (!data) return <Loading />;
  if (!data.description?.trim()) return <EmptyDescription>등록된 안내가 없어요.</EmptyDescription>;
  return <Description>{data.description}</Description>;
};

export default EventDescription;
