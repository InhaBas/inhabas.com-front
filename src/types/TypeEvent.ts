// 행사 캘린더 API(GET /events?month) 응답 타입. 백엔드 inhabas.com-api의
// CalendarEventRepository.Summary를 따른다 (docs/back-end/calendar.md).
// 날짜·시각 문자열은 `yyyy-MM-dd'T'HH:mm:ss`(KST, 오프셋 없음)이다.

// 행사 분류. 색은 서버가 분류에 따라 정해서 color로 준다
export type EventCategory =
  'STUDY' | 'PYTHON_LECTURE' | 'ACADEMIC' | 'SOCIAL' | 'ALPHA_BETA_TESTER' | 'OTHER';

// 행사: 시작~종료 기간 하나를 가진 일정 단위
export interface CalendarEvent {
  id: number;
  name: string;
  startsAt: string;
  // 종료 시각은 포함하지 않는다. null이면 시작일에만 표시하는 시점 일정.
  // 종일 행사는 항상 있고 마지막 날의 다음 날 00:00:00이다
  endsAt: string | null;
  // true면 startsAt·endsAt의 시간 부분이 00:00:00이다
  allDay: boolean;
  location: string | null;
  category: EventCategory;
  // `#RRGGBB`
  color: string;
}
