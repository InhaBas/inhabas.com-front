import { mutationOptions, queryOptions } from '@tanstack/react-query';

import { queryClient } from './queryClient';
import { createEvent, deleteEvent, getEvent, getEvents, updateEvent } from '../api/event';
import { MonthKey } from '../functions/calendar/calendarDate';
import { CalendarEvent, EventRequest } from '../types/TypeEvent';

export const eventQueries = {
  all: () => ['events'] as const,
  lists: () => [...eventQueries.all(), 'list'] as const,
  details: () => [...eventQueries.all(), 'detail'] as const,

  list: (month: MonthKey) =>
    queryOptions({
      queryKey: [...eventQueries.lists(), { month }] as const,
      queryFn: () => getEvents(month),
    }),
  detail: (id: number) =>
    queryOptions({
      queryKey: [...eventQueries.details(), { id }] as const,
      queryFn: () => getEvent(id),
    }),
};

/*
  이미 받아 둔 월별 목록에서 행사를 찾는다. 없으면 undefined.
  상세 응답에 name·category가 없어서 수정 폼이 이 값으로 채운다. 백엔드가 상세에 넣어 주면 지운다
*/
export const findCachedEvent = (id: number): CalendarEvent | undefined =>
  queryClient
    .getQueriesData<CalendarEvent[]>({ queryKey: eventQueries.lists() })
    .flatMap(([, events]) => events ?? [])
    .find((event) => event.id === id);

// 여러 달에 걸친 행사는 달마다 목록에 들어 있어서, 어느 달이 바뀌었는지 따지지 않고 월별 목록을 모두 다시 받는다
const invalidateEventLists = () => {
  queryClient.invalidateQueries({ queryKey: eventQueries.lists() });
};

export const eventMutations = {
  create: () =>
    mutationOptions({
      mutationFn: (body: EventRequest) => createEvent(body),
      onSuccess: invalidateEventLists,
    }),
  update: () =>
    mutationOptions({
      mutationFn: ({ id, body }: { id: number; body: EventRequest }) => updateEvent(id, body),
      onSuccess: (_data, { id }) => {
        invalidateEventLists();
        queryClient.invalidateQueries({ queryKey: eventQueries.detail(id).queryKey });
      },
    }),
  // 지운 행사의 상세는 무효화하지 않는다. 카드에서 안내를 펼쳐 둔 채 지우면 다시 받다가 404가 난다.
  // 목록을 다시 받으면 카드가 사라지고, 남은 상세 캐시는 gcTime 뒤에 지워진다
  delete: () =>
    mutationOptions({
      mutationFn: (id: number) => deleteEvent(id),
      onSuccess: invalidateEventLists,
    }),
};
