import { useMutation } from '@tanstack/react-query';
import { type FormEvent, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import {
  type ScheduleField,
  toSchedule,
  toScheduleValues,
  validateSchedule,
} from '@/functions/scheduleFunctions';
import { notify } from '@/lib/notify';
import { signUpMutations } from '@/queries/signUp';
import type { scheduleInterface } from '@/types/ibas/TypeMyinfo';

interface FieldInfo {
  name: ScheduleField;
  label: string;
  type: 'number' | 'datetime-local';
  optional?: boolean;
  help?: string;
}

const FIELDS: FieldInfo[] = [
  {
    name: 'generation',
    label: '기수',
    type: 'number',
    help: '새로 가입하는 부원이 이 기수가 돼요.',
  },
  { name: 'signupStartDate', label: '신청 시작', type: 'datetime-local' },
  { name: 'signupEndDate', label: '신청 마감', type: 'datetime-local' },
  {
    name: 'interviewStartDate',
    label: '면접 시작',
    type: 'datetime-local',
    optional: true,
    help: '면접을 안 하면 두 칸을 모두 비워 주세요.',
  },
  { name: 'interviewEndDate', label: '면접 끝', type: 'datetime-local', optional: true },
  { name: 'resultAnnounceDate', label: '합격 발표', type: 'datetime-local' },
];

interface ScheduleFormProps {
  schedule: scheduleInterface;
}

// 모집 기수와 일정. 잘못 적은 칸은 바로 아래에 글로 알린다
const ScheduleForm = ({ schedule }: ScheduleFormProps) => {
  const [values, setValues] = useState(() => toScheduleValues(schedule));
  // 한 번 저장을 누른 뒤부터 안내를 보여 주고, 고치는 대로 지운다
  const [isSubmitted, setIsSubmitted] = useState(false);
  const inputs = useRef<Partial<Record<ScheduleField, HTMLInputElement | null>>>({});
  const updateMutation = useMutation(signUpMutations.updateSchedule());
  const errors = isSubmitted ? validateSchedule(values) : {};

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (updateMutation.isPending) return;
    setIsSubmitted(true);

    const found = validateSchedule(values);
    const firstError = FIELDS.find(({ name }) => found[name]);
    if (firstError) {
      inputs.current[firstError.name]?.focus();
      return;
    }
    updateMutation.mutate(toSchedule(values), {
      onSuccess: () => notify.success('모집 일정을 저장했어요'),
    });
  };

  return (
    <form noValidate onSubmit={save}>
      <div className="grid gap-x-4 gap-y-6 md:grid-cols-2">
        {FIELDS.map(({ name, ...field }) => (
          <TextField
            key={name}
            ref={(element) => {
              inputs.current[name] = element;
            }}
            value={values[name]}
            onChange={(event) => setValues((prev) => ({ ...prev, [name]: event.target.value }))}
            error={errors[name]}
            className={name === 'generation' ? 'md:col-span-2' : undefined}
            {...field}
          />
        ))}
      </div>
      <Button
        type="submit"
        size="lg"
        loading={updateMutation.isPending}
        className="mt-8 w-full md:w-auto"
      >
        일정 저장
      </Button>
    </form>
  );
};

export default ScheduleForm;
