import { EventCategory } from '../types/TypeEvent';

// 행사 종류의 한국어 이름. 객체 순서가 등록 폼의 선택지 순서다
export const EVENT_CATEGORY_LABEL: Record<EventCategory, string> = {
  STUDY: '스터디',
  PYTHON_LECTURE: '파이썬 강의',
  ACADEMIC: '학술적 행사',
  SOCIAL: '친목 행사',
  ALPHA_BETA_TESTER: '알파/베타 테스터',
  OTHER: '기타',
};
