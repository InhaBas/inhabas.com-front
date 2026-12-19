// 행사 등록·수정 폼의 값과 API 본문 사이 변환, 입력 검증.
// 폼은 사람이 보는 그대로 받고(종일 행사는 마지막 날), 보낼 때 백엔드 규칙(종료 시각 제외)으로 바꾼다.
// 검증 규칙은 백엔드 EventRequest와 calendar.md를 따른다.

import { DateKey, addDays, formatTime, isValidDateKey, toDateKey } from './calendarDate';
import { getLastDay } from './dayMarks';
import { EventCategory, EventRequest } from '../../types/TypeEvent';

export const EVENT_NAME_MAX = 255;
export const EVENT_LOCATION_MAX = 255;
export const EVENT_DESCRIPTION_MAX = 4000;

export interface EventFormValues {
  name: string;
  // ''이면 아직 고르지 않음
  category: EventCategory | '';
  allDay: boolean;
  startDate: DateKey | '';
  // `HH:mm`. 종일 행사는 쓰지 않는다
  startTime: string;
  // 종일 행사는 마지막 날(포함), 시간 지정 행사는 종료 날짜. ''이면 생략
  endDate: DateKey | '';
  endTime: string;
  location: string;
  description: string;
}

export type EventFormErrors = Partial<Record<keyof EventFormValues, string>>;

// 수정 폼을 채우는 데 쓰는 값. name·category는 상세 응답에 아직 없어서 없을 수 있다
export interface EventFormSource {
  name?: string;
  category?: EventCategory;
  startsAt: string;
  endsAt: string | null;
  allDay: boolean;
  location: string | null;
  description?: string | null;
}

export const emptyEventForm = (startDate: DateKey | null): EventFormValues => ({
  name: '',
  category: '',
  allDay: false,
  startDate: startDate ?? '',
  startTime: '',
  endDate: '',
  endTime: '',
  location: '',
  description: '',
});

export const toEventForm = (source: EventFormSource): EventFormValues => {
  const { startsAt, endsAt, allDay } = source;
  const base: Pick<
    EventFormValues,
    'name' | 'category' | 'allDay' | 'startDate' | 'location' | 'description'
  > = {
    name: source.name ?? '',
    category: source.category ?? '',
    allDay,
    startDate: toDateKey(startsAt),
    location: source.location ?? '',
    description: source.description ?? '',
  };

  if (allDay) {
    // 종료 시각(다음 날 자정)을 사람이 보는 마지막 날로 바꾼다. 하루짜리면 비워 둔다
    const lastDay = getLastDay({ startsAt, endsAt });
    return {
      ...base,
      startTime: '',
      endDate: lastDay === base.startDate ? '' : lastDay,
      endTime: '',
    };
  }

  return {
    ...base,
    startTime: formatTime(startsAt),
    endDate: endsAt ? toDateKey(endsAt) : '',
    endTime: endsAt ? formatTime(endsAt) : '',
  };
};

const isValidTime = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

const toDateTime = (date: DateKey, time: string) => `${date}T${time}:00`;

// 시간 지정 행사의 종료 시각. 종료 날짜를 비우고 시각만 넣으면 시작한 날로 본다
const timedEndsAt = ({ startDate, endDate, endTime }: EventFormValues) => {
  if (!endDate && !endTime) return null;
  return toDateTime(endDate || startDate, endTime);
};

export const validateEventForm = (values: EventFormValues): EventFormErrors => {
  const errors: EventFormErrors = {};
  const name = values.name.trim();

  if (!name) errors.name = '행사명을 입력해 주세요.';
  else if (name.length > EVENT_NAME_MAX)
    errors.name = `행사명은 ${EVENT_NAME_MAX}자까지 쓸 수 있어요.`;

  if (!values.category) errors.category = '행사 종류를 골라 주세요.';

  if (!isValidDateKey(values.startDate)) errors.startDate = '시작 날짜를 입력해 주세요.';

  if (values.allDay) {
    if (values.endDate && !isValidDateKey(values.endDate)) {
      errors.endDate = '마지막 날을 올바르게 입력해 주세요.';
    } else if (values.endDate && values.startDate && values.endDate < values.startDate) {
      errors.endDate = '마지막 날은 시작 날짜와 같거나 뒤여야 해요.';
    }
  } else {
    if (!isValidTime(values.startTime)) errors.startTime = '시작 시각을 입력해 주세요.';

    if (values.endDate && !isValidDateKey(values.endDate)) {
      errors.endDate = '종료 날짜를 올바르게 입력해 주세요.';
    } else if (values.endDate && !values.endTime) {
      errors.endTime = '종료 시각을 입력해 주세요.';
    } else if (values.endTime && !isValidTime(values.endTime)) {
      errors.endTime = '종료 시각을 올바르게 입력해 주세요.';
    } else if (values.endTime && !errors.startDate && !errors.startTime) {
      const endsAt = timedEndsAt(values);
      if (endsAt && endsAt <= toDateTime(values.startDate, values.startTime)) {
        errors.endTime = '종료는 시작보다 뒤여야 해요.';
      }
    }
  }

  if (values.location.trim().length > EVENT_LOCATION_MAX) {
    errors.location = `장소는 ${EVENT_LOCATION_MAX}자까지 쓸 수 있어요.`;
  }
  if (values.description.trim().length > EVENT_DESCRIPTION_MAX) {
    errors.description = `안내는 ${EVENT_DESCRIPTION_MAX}자까지 쓸 수 있어요.`;
  }

  return errors;
};

// validateEventForm을 통과한 값만 넣는다
export const toEventRequest = (values: EventFormValues): EventRequest => {
  const { allDay, startDate } = values;
  const location = values.location.trim();
  const description = values.description.trim();

  return {
    name: values.name.trim(),
    category: values.category as EventCategory,
    allDay,
    // 종일 행사는 자정 시각이어야 하고, 종료는 마지막 날의 다음 날 자정이다
    startsAt: allDay ? toDateTime(startDate, '00:00') : toDateTime(startDate, values.startTime),
    endsAt: allDay
      ? toDateTime(addDays(values.endDate || startDate, 1), '00:00')
      : timedEndsAt(values),
    location: location || null,
    description: description || null,
  };
};
