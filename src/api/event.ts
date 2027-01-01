import { request } from './client';
import { MonthKey } from '../functions/calendar/calendarDate';
import { CalendarEvent, CalendarEventDetail, EventRequest } from '../types/TypeEvent';

// 그 달과 기간이 겹치는 행사를 시작 시각·id 오름차순으로 받는다. 비로그인 조회.
// 여러 달에 걸친 행사는 달마다 한 번씩 온다
export const getEvents = (month: MonthKey) => request<CalendarEvent[]>(`/events?month=${month}`);

// 비로그인 조회
export const getEvent = (id: number) => request<CalendarEventDetail>(`/events/${id}`);

// 등록·수정·삭제는 총무 이상만 할 수 있다. 등록은 새 행사 id를 돌려준다
export const createEvent = (body: EventRequest) =>
  request<number>('/events', { method: 'POST', auth: true, body });

export const updateEvent = (id: number, body: EventRequest) =>
  request<null>(`/events/${id}`, { method: 'PUT', auth: true, body });

export const deleteEvent = (id: number) =>
  request<null>(`/events/${id}`, { method: 'DELETE', auth: true });
