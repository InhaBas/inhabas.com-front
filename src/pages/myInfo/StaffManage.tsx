import { useQuery } from '@tanstack/react-query';

import LoadStatus from '@/components/common/LoadStatus';
import PolicyForm from '@/components/staff/PolicyForm';
import ScheduleForm from '@/components/staff/ScheduleForm';
import StaffLayout from '@/components/staff/StaffLayout';
import { signUpQueries } from '@/queries/signUp';

// 서버에 있는 약관은 이 셋뿐이다
const POLICY_IDS = ['1', '2', '3'];

const CARD = 'bg-card px-6 py-8 md:rounded-xl md:p-8';

// 운영진 관리. 회장단이 모집 일정과 약관을 고친다
const StaffManage = () => {
  const scheduleQuery = useQuery(signUpQueries.schedule());

  return (
    <StaffLayout>
      <div className="flex flex-col divide-y md:gap-4 md:divide-y-0">
        <section className={CARD}>
          <h1 className="text-title">운영진 관리</h1>
          <h2 className="mt-6 mb-5 text-heading">모집 일정</h2>
          {scheduleQuery.data ? (
            <ScheduleForm schedule={scheduleQuery.data} />
          ) : (
            <LoadStatus query={scheduleQuery} label="모집 일정을" />
          )}
        </section>
        {POLICY_IDS.map((id) => (
          <section key={id} className={CARD}>
            <PolicyForm id={id} />
          </section>
        ))}
      </div>
    </StaffLayout>
  );
};

export default StaffManage;
