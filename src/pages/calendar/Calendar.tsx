import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';

import CalendarGrid from '../../components/calendar/CalendarGrid';
import EventCardList from '../../components/calendar/EventCardList';
import Loading from '../../components/common/Loading';
import { NAV_MENU_GROUPS } from '../../constants/navMenu';
import { GetRoleAuthorization } from '../../functions/authFunctions';
import {
  DateKey,
  addMonths,
  formatDateWithWeekday,
  formatMonth,
  getGridDays,
  getTodayKST,
  toMonthKey,
} from '../../functions/calendar/calendarDate';
import {
  CalendarView,
  parseCalendarParams,
  toCalendarParams,
} from '../../functions/calendar/calendarParams';
import { getDayMarks } from '../../functions/calendar/dayMarks';
import { eventQueries } from '../../queries/event';
import { Div } from '../../styles/assets/Div';
import { H1, H2 } from '../../styles/assets/H';
import P from '../../styles/assets/P';
import { media } from '../../styles/theme';

const CALENDAR_MENU = NAV_MENU_GROUPS.flatMap((group) => group.menuList).find(
  (menu) => menu.url === 'calendar',
);

// HeaderTitle과 같은 모양의 제목 배너. 캘린더 메뉴가 백엔드 /menu에 없어서 페이지가 직접 그린다
const Banner = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 423px;
  background-image: url('/images/board-name-img.jpg');
  background-size: cover;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: ${({ theme }) => theme.color.bklayer};
  }

  ${media.tablet} {
    height: 320px;
  }

  ${media.mobile} {
    height: 240px;
  }
`;

const BannerContent = styled.div`
  position: relative;
  width: 100%;
  max-width: 1170px;
  padding: 0 24px;
  text-align: center;

  ${media.mobile} {
    padding: 0 16px;
  }
`;

const BannerTitle = styled(H1)`
  margin-bottom: 20px;

  ${media.tablet} {
    font-size: 36px;
  }

  ${media.mobile} {
    margin-bottom: 12px;
    font-size: 28px;
  }
`;

const BannerDescription = styled(P)`
  white-space: normal;

  ${media.tablet} {
    font-size: 16px;
  }

  ${media.mobile} {
    font-size: 14px;
  }
`;

const Content = styled.div`
  box-sizing: border-box;
  width: 100%;
  max-width: 1170px;
  margin: 0 auto;
  padding: 48px 24px 80px;

  ${media.mobile} {
    padding: 24px 16px 56px;
  }
`;

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
`;

const MonthNav = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const MonthLabel = styled(H2)`
  width: auto;
  min-width: 132px;
  margin-right: 6px;

  ${media.mobile} {
    min-width: 108px;
    font-size: ${({ theme }) => theme.fontSize.md};
  }
`;

const ToolButton = styled.button<{ $active?: boolean }>`
  padding: 4px 12px;
  border: 1px solid ${({ theme, $active }) => ($active ? theme.color.bgColor : theme.color.grey1)};
  border-radius: 6px;
  background: ${({ theme, $active }) => ($active ? theme.color.bgColor : theme.color.wh)};
  color: ${({ theme, $active }) => ($active ? theme.color.wh : theme.color.bk)};
  font-size: ${({ theme }) => theme.fontSize.sm};
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.color.bgColorHo};
    outline-offset: 2px;
  }
`;

const Preview = styled.section`
  margin-top: 24px;
`;

const PreviewTitle = styled(H2)`
  margin-bottom: 12px;
`;

const AddButton = styled(ToolButton)`
  font-weight: 700;
`;

const Calendar = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  // 총무 이상만 행사를 등록·수정·삭제한다
  const { isAuthorizedOverSecretary: canManage } = GetRoleAuthorization();

  const today = getTodayKST(new Date());

  const view = parseCalendarParams(searchParams, today);
  const days = getGridDays(view.month);
  const { data } = useQuery(eventQueries.list(view.month));

  const dayMarks = getDayMarks(data ?? [], view.month);
  const selectedMarks = view.date ? (dayMarks[view.date] ?? []) : [];

  // 월 이동만 history에 쌓고, 날짜 선택은 replace
  const go = (next: CalendarView, push: boolean) =>
    setSearchParams(toCalendarParams(next), { replace: !push });

  const moveMonth = (offset: number) =>
    go({ ...view, month: addMonths(view.month, offset), date: null }, true);

  const goToday = () => go({ ...view, month: toMonthKey(today), date: today }, true);

  const selectDate = (date: DateKey) => go({ ...view, date }, false);

  // 고른 날짜를 등록 폼의 시작 날짜로 넘긴다
  const goCreate = () => navigate(view.date ? `/calendar/new?date=${view.date}` : '/calendar/new');

  const renderPreview = () => {
    if (!view.date) return <P color="grey3">날짜를 선택하면 그날의 일정을 볼 수 있어요.</P>;
    if (!data) return <Loading />;
    if (selectedMarks.length === 0) return <P color="grey3">이 날에는 일정이 없습니다.</P>;
    return <EventCardList marks={selectedMarks} canManage={canManage} />;
  };

  return (
    <Div width="100%">
      <Banner>
        <BannerContent>
          <BannerTitle color="wh" fontWeight={700} fontSize="xxxl">
            {CALENDAR_MENU?.name ?? '행사 캘린더'}
          </BannerTitle>
          <BannerDescription color="grey3" fontWeight={300} fontSize="lg" $center>
            {CALENDAR_MENU?.description}
          </BannerDescription>
        </BannerContent>
      </Banner>

      <Content>
        <Toolbar>
          <MonthNav>
            <MonthLabel fontSize="xl" fontWeight={700} aria-live="polite">
              {formatMonth(view.month)}
            </MonthLabel>
            <ToolButton type="button" aria-label="이전 달" onClick={() => moveMonth(-1)}>
              ‹
            </ToolButton>
            <ToolButton type="button" onClick={goToday}>
              오늘
            </ToolButton>
            <ToolButton type="button" aria-label="다음 달" onClick={() => moveMonth(1)}>
              ›
            </ToolButton>
          </MonthNav>
          {canManage && (
            <AddButton type="button" $active onClick={goCreate}>
              + 행사 추가
            </AddButton>
          )}
        </Toolbar>

        <CalendarGrid
          days={days}
          today={today}
          selectedDate={view.date}
          dayMarks={dayMarks}
          onSelect={selectDate}
        />

        <Preview aria-live="polite">
          {view.date && (
            <PreviewTitle fontSize="lg" fontWeight={700}>
              {formatDateWithWeekday(view.date)}
              {data && ` · ${selectedMarks.length}개`}
            </PreviewTitle>
          )}
          {renderPreview()}
        </Preview>
      </Content>
    </Div>
  );
};

export default Calendar;
