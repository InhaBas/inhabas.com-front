import { request } from './client';
import { MonthKey } from '../functions/calendar/calendarDate';
import { CalendarEvent } from '../types/TypeEvent';

// 그 달과 기간이 겹치는 행사를 시작 시각·id 오름차순으로 받는다. 비로그인 조회.
// 여러 달에 걸친 행사는 달마다 한 번씩 온다
export const getEvents = (month: MonthKey) => request<CalendarEvent[]>(`/events?month=${month}`);
