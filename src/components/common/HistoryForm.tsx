import { useId, useRef, useState, type FormEvent } from 'react';
import { useSetRecoilState } from 'recoil';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DateFunction } from '@/functions/dateFunction';
import { modalOpen } from '@/recoil/frontState';

// 백엔드 Title이 100자 미만만 받는다
const TITLE_MAX_LENGTH = 99;

export interface HistoryFormValues {
  date: string; // yyyy-MM-dd
  title: string;
  content: string;
}

interface HistoryFormProps {
  defaultValues?: HistoryFormValues;
  // 설명 칸을 보여 준다
  hasContent?: boolean;
  // 오늘까지만 고를 수 있다
  pastOnly?: boolean;
  isPending: boolean;
  onSubmit: (values: HistoryFormValues) => void;
}

// 동아리 연혁과 장학회 연혁의 추가·수정 대화상자가 함께 쓰는 입력 폼
const HistoryForm = ({
  defaultValues = { date: '', title: '', content: '' },
  hasContent = false,
  pastOnly = false,
  isPending,
  onSubmit,
}: HistoryFormProps) => {
  const id = useId();
  const setOpen = useSetRecoilState(modalOpen);
  const [values, setValues] = useState(defaultValues);
  const [errors, setErrors] = useState<{ date?: string; title?: string }>({});
  const dateRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  const today = DateFunction().formatDateT().slice(0, 10);

  const change = (name: keyof HistoryFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const getDateError = () => {
    if (!values.date) return '날짜를 골라 주세요';
    if (pastOnly && values.date > today) return '오늘이나 지난 날짜를 골라 주세요';
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isPending) return;

    const title = values.title.trim();
    const nextErrors = {
      date: getDateError(),
      title: title ? undefined : '제목을 적어 주세요',
    };
    setErrors(nextErrors);

    if (nextErrors.date) dateRef.current?.focus();
    else if (nextErrors.title) titleRef.current?.focus();
    else onSubmit({ ...values, title, content: values.content.trim() });
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <label htmlFor={`${id}-date`} className="mb-2 block text-label">
          날짜
        </label>
        <Input
          ref={dateRef}
          id={`${id}-date`}
          type="date"
          max={pastOnly ? today : '9999-12-31'}
          value={values.date}
          onChange={(event) => change('date', event.target.value)}
          aria-invalid={errors.date ? true : undefined}
          aria-describedby={errors.date && `${id}-date-error`}
        />
        {errors.date && (
          <p id={`${id}-date-error`} className="mt-1.5 text-caption text-destructive">
            {errors.date}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${id}-title`} className="mb-2 block text-label">
          제목
        </label>
        <Input
          ref={titleRef}
          id={`${id}-title`}
          maxLength={TITLE_MAX_LENGTH}
          value={values.title}
          onChange={(event) => change('title', event.target.value)}
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={errors.title && `${id}-title-error`}
        />
        {errors.title && (
          <p id={`${id}-title-error`} className="mt-1.5 text-caption text-destructive">
            {errors.title}
          </p>
        )}
      </div>

      {hasContent && (
        <div>
          <label htmlFor={`${id}-content`} className="mb-2 block text-label">
            설명 <span className="text-caption font-normal text-muted-foreground">선택</span>
          </label>
          <Textarea
            id={`${id}-content`}
            value={values.content}
            onChange={(event) => change('content', event.target.value)}
          />
        </div>
      )}

      <div className="grid grid-cols-[1fr_2fr] gap-2">
        <Button size="lg" variant="muted" className="px-0" onClick={() => setOpen(false)}>
          닫기
        </Button>
        <Button type="submit" size="lg" className="px-0" loading={isPending}>
          저장하기
        </Button>
      </div>
    </form>
  );
};

export default HistoryForm;
