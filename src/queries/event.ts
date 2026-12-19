import { queryOptions } from '@tanstack/react-query';

import { getEvents } from '../api/event';
import { MonthKey } from '../functions/calendar/calendarDate';

export const eventQueries = {
  all: () => ['events'] as const,

  list: (month: MonthKey) =>
    queryOptions({
      queryKey: [...eventQueries.all(), 'list', { month }] as const,
      queryFn: () => getEvents(month),
    }),
};
