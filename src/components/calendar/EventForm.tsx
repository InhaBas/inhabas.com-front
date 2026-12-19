import { FormEvent, ReactNode, useState } from 'react';
import styled, { css } from 'styled-components';

import { EVENT_CATEGORY_LABEL } from '../../constants/eventCategory';
import {
  EVENT_DESCRIPTION_MAX,
  EVENT_LOCATION_MAX,
  EVENT_NAME_MAX,
  EventFormValues,
  toEventRequest,
  validateEventForm,
} from '../../functions/calendar/eventForm';
import { media } from '../../styles/theme';
import { EventCategory, EventRequest } from '../../types/TypeEvent';

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
`;

const FieldLabel = styled.label`
  font-size: ${({ theme }) => theme.fontSize.sm};
  font-weight: 700;
  color: ${({ theme }) => theme.color.bk};
`;

const Required = styled.span`
  margin-left: 2px;
  color: ${({ theme }) => theme.color.red};
`;

const Row = styled.div`
  display: flex;
  gap: 8px;

  ${media.mobile} {
    flex-direction: column;
  }
`;

const controlCss = css<{ $invalid?: boolean }>`
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid ${({ theme, $invalid }) => ($invalid ? theme.color.red : theme.color.grey1)};
  border-radius: 6px;
  background: ${({ theme }) => theme.color.wh};
  color: ${({ theme }) => theme.color.bk};
  font: inherit;
  font-size: ${({ theme }) => theme.fontSize.sm};

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.color.bgColorHo};
    outline-offset: 1px;
  }
`;

const Control = styled.input<{ $invalid?: boolean }>`
  ${controlCss}
`;

const Select = styled.select<{ $invalid?: boolean }>`
  ${controlCss}
`;

const TextArea = styled.textarea<{ $invalid?: boolean }>`
  ${controlCss}
  min-height: 160px;
  resize: vertical;
  line-height: 1.5;
`;

const CheckLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  font-size: ${({ theme }) => theme.fontSize.sm};
  color: ${({ theme }) => theme.color.bk};
  cursor: pointer;
`;

const Hint = styled.p`
  margin: 0;
  white-space: normal;
  font-size: ${({ theme }) => theme.fontSize.xs};
  color: ${({ theme }) => theme.color.grey3};
`;

const ErrorText = styled.p`
  margin: 0;
  white-space: normal;
  font-size: ${({ theme }) => theme.fontSize.xs};
  color: ${({ theme }) => theme.color.red};
`;

const FieldFooter = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
`;

const Counter = styled(Hint)`
  flex-shrink: 0;
  margin-left: auto;
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
`;

const ActionButton = styled.button<{ $primary?: boolean }>`
  min-width: 88px;
  padding: 10px 18px;
  border: 1px solid ${({ theme, $primary }) => ($primary ? theme.color.bgColor : theme.color.grey1)};
  border-radius: 6px;
  background: ${({ theme, $primary }) => ($primary ? theme.color.bgColor : theme.color.wh)};
  color: ${({ theme, $primary }) => ($primary ? theme.color.wh : theme.color.bk)};
  font-size: ${({ theme }) => theme.fontSize.sm};
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.color.bgColorHo};
    outline-offset: 2px;
  }
`;

interface FieldBoxProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  hint?: string;
  // 도움말 줄 오른쪽에 붙는 내용 (글자 수 등)
  aside?: ReactNode;
  children: ReactNode;
}

const FieldBox = ({ label, htmlFor, required, error, hint, aside, children }: FieldBoxProps) => (
  <Field>
    <FieldLabel htmlFor={htmlFor}>
      {label}
      {required && <Required aria-hidden="true">*</Required>}
    </FieldLabel>
    {children}
    {(error || hint || aside) && (
      <FieldFooter>
        {error ? <ErrorText role="alert">{error}</ErrorText> : hint && <Hint>{hint}</Hint>}
        {aside}
      </FieldFooter>
    )}
  </Field>
);

interface EventFormProps {
  initialValues: EventFormValues;
  submitLabel: string;
  pending: boolean;
  onSubmit: (body: EventRequest) => void;
  onCancel: () => void;
}

const EventForm = ({ initialValues, submitLabel, pending, onSubmit, onCancel }: EventFormProps) => {
  const [values, setValues] = useState(initialValues);
  // 처음 제출하기 전에는 에러를 보이지 않는다. 한 번 제출한 뒤에는 고칠 때마다 다시 검사한다
  const [submitted, setSubmitted] = useState(false);

  const errors = submitted ? validateEventForm(values) : {};

  const set = <K extends keyof EventFormValues>(key: K, value: EventFormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    setSubmitted(true);
    if (Object.keys(validateEventForm(values)).length > 0) return;
    onSubmit(toEventRequest(values));
  };

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <FieldBox label="행사명" htmlFor="event-name" required error={errors.name}>
        <Control
          id="event-name"
          type="text"
          value={values.name}
          maxLength={EVENT_NAME_MAX}
          $invalid={!!errors.name}
          onChange={(e) => set('name', e.target.value)}
        />
      </FieldBox>

      <FieldBox label="행사 종류" htmlFor="event-category" required error={errors.category}>
        <Select
          id="event-category"
          value={values.category}
          $invalid={!!errors.category}
          onChange={(e) => set('category', e.target.value as EventCategory | '')}
        >
          <option value="">선택하세요</option>
          {Object.entries(EVENT_CATEGORY_LABEL).map(([category, label]) => (
            <option key={category} value={category}>
              {label}
            </option>
          ))}
        </Select>
      </FieldBox>

      <CheckLabel>
        <input
          type="checkbox"
          checked={values.allDay}
          onChange={(e) => set('allDay', e.target.checked)}
        />
        종일
      </CheckLabel>

      <FieldBox
        label={values.allDay ? '시작 날짜' : '시작'}
        htmlFor="event-start-date"
        required
        error={errors.startDate ?? errors.startTime}
      >
        <Row>
          <Control
            id="event-start-date"
            type="date"
            aria-label="시작 날짜"
            value={values.startDate}
            $invalid={!!errors.startDate}
            onChange={(e) => set('startDate', e.target.value)}
          />
          {!values.allDay && (
            <Control
              type="time"
              aria-label="시작 시각"
              value={values.startTime}
              $invalid={!!errors.startTime}
              onChange={(e) => set('startTime', e.target.value)}
            />
          )}
        </Row>
      </FieldBox>

      <FieldBox
        label={values.allDay ? '마지막 날' : '종료'}
        htmlFor="event-end-date"
        error={errors.endDate ?? errors.endTime}
        hint={
          values.allDay
            ? '비워 두면 시작 날짜 하루만 진행해요.'
            : '비워 두면 시작 시각에만 표시돼요. 날짜를 비우고 시각만 넣으면 시작한 날에 끝나요.'
        }
      >
        <Row>
          <Control
            id="event-end-date"
            type="date"
            aria-label={values.allDay ? '마지막 날' : '종료 날짜'}
            value={values.endDate}
            min={values.startDate || undefined}
            $invalid={!!errors.endDate}
            onChange={(e) => set('endDate', e.target.value)}
          />
          {!values.allDay && (
            <Control
              type="time"
              aria-label="종료 시각"
              value={values.endTime}
              $invalid={!!errors.endTime}
              onChange={(e) => set('endTime', e.target.value)}
            />
          )}
        </Row>
      </FieldBox>

      <FieldBox label="장소" htmlFor="event-location" error={errors.location}>
        <Control
          id="event-location"
          type="text"
          value={values.location}
          maxLength={EVENT_LOCATION_MAX}
          $invalid={!!errors.location}
          onChange={(e) => set('location', e.target.value)}
        />
      </FieldBox>

      <FieldBox
        label="안내"
        htmlFor="event-description"
        error={errors.description}
        hint="준비물, 진행 방식처럼 참여하는 사람에게 전할 내용을 적어 주세요."
        aside={
          <Counter>
            {values.description.length} / {EVENT_DESCRIPTION_MAX}
          </Counter>
        }
      >
        <TextArea
          id="event-description"
          value={values.description}
          maxLength={EVENT_DESCRIPTION_MAX}
          $invalid={!!errors.description}
          onChange={(e) => set('description', e.target.value)}
        />
      </FieldBox>

      <Actions>
        <ActionButton type="button" onClick={onCancel}>
          취소
        </ActionButton>
        <ActionButton type="submit" $primary disabled={pending}>
          {submitLabel}
        </ActionButton>
      </Actions>
    </Form>
  );
};

export default EventForm;
