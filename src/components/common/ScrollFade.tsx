/*
  스크롤되는 목록의 맨 끝에 둔다. 아래에 더 있으면 마지막 줄이 흐려 보이고,
  끝까지 내리면 빈 자리에 놓여 아무것도 가리지 않는다. 목록이 따로 스크롤되지 않는 767px 이하에서는 숨긴다
*/
const ScrollFade = () => (
  <div
    aria-hidden
    className="pointer-events-none sticky bottom-0 hidden h-12 shrink-0 bg-linear-to-t from-card to-transparent md:block"
  />
);

export default ScrollFade;
