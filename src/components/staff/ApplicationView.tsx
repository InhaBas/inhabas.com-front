import { useQuery } from '@tanstack/react-query';

import LazyFallback from '@/components/common/LazyFallback';
import { DateFunction } from '@/functions/dateFunction';
import { formatMajorGrade } from '@/functions/memberFunctions';
import { memberQueries } from '@/queries/member';

interface ApplicationViewProps {
  id: string;
}

// 가입 신청자 한 명의 지원서
const ApplicationView = ({ id }: ApplicationViewProps) => {
  const { formatDateMinute } = DateFunction();
  const { data: application, isError } = useQuery(memberQueries.application({ id }));

  if (!application) return <LazyFallback label="지원서를" failed={isError} />;

  const details = [
    {
      label: '지원일',
      value: formatDateMinute({ date: application.dateJoined }).replace(/-/g, '.'),
    },
    { label: '학번', value: application.studentId },
    { label: '학과', value: formatMajorGrade(application) },
    { label: '휴대폰', value: application.phoneNumber },
    { label: '이메일', value: application.email },
  ];

  return (
    <article>
      <h2 className="text-title">{application.name} 님의 지원서</h2>
      <dl className="mt-5 grid grid-cols-[5.5rem_1fr] gap-x-4 gap-y-3 text-body md:grid-cols-[7rem_1fr]">
        {details.map(({ label, value }) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-7 flex flex-col gap-7 border-t pt-7">
        {application.answers.map(({ questionId, question, answer }) => (
          <section key={questionId}>
            <h3 className="text-body font-semibold">{question}</h3>
            <p className="mt-1.5 text-body whitespace-pre-wrap text-foreground-sub">{answer}</p>
          </section>
        ))}
      </div>
    </article>
  );
};

export default ApplicationView;
