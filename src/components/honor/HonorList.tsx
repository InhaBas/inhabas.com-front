import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import HonorCard from '@/components/honor/HonorCard';
import { Button } from '@/components/ui/button';
import type { honorDataInterface } from '@/types/ibas/TypeIBAS';

// 옆으로 넘겨 보는 선배 목록. 손가락, 키보드 화살표, 버튼으로 넘긴다
const HonorList = ({ honors }: { honors: honorDataInterface[] }) => {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canGo, setCanGo] = useState({ prev: false, next: false });

  const updateCanGo = () => {
    const track = trackRef.current;
    if (!track) return;
    // 확대한 화면에서는 끝까지 넘겨도 1px 안팎이 남는다
    const prev = track.scrollLeft > 2;
    const next = track.scrollLeft + track.clientWidth < track.scrollWidth - 2;
    setCanGo((current) =>
      current.prev === prev && current.next === next ? current : { prev, next },
    );
  };

  // 처음 그릴 때와 화면 폭이 바뀔 때
  useEffect(() => {
    if (!trackRef.current) return;
    const observer = new ResizeObserver(updateCanGo);
    observer.observe(trackRef.current);
    return () => observer.disconnect();
  }, [honors]);

  const move = (direction: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.firstElementChild;
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap);
    track.scrollBy({
      left: direction * (card.getBoundingClientRect().width + gap),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      <ul
        ref={trackRef}
        aria-label="선배 목록"
        // 목록 안에 누를 것이 없어 목록 자체에 포커스를 주어야 키보드로 넘길 수 있다
        tabIndex={0}
        onScroll={updateCanGo}
        className="flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto overscroll-x-contain px-6 py-2 focus-visible:-outline-offset-3 md:scroll-px-8 md:gap-5 md:px-8 xl:scroll-px-6 xl:px-6"
      >
        {honors.map((honor) => (
          <li key={honor.memberId} className="w-72 shrink-0 snap-start md:w-80">
            <HonorCard honor={honor} />
          </li>
        ))}
      </ul>
      {(canGo.prev || canGo.next) && (
        <div className="mt-5 flex justify-center gap-2">
          <Button
            variant="secondary"
            size="icon"
            aria-label="이전 선배"
            disabled={!canGo.prev}
            focusableWhenDisabled
            onClick={() => move(-1)}
          >
            <ChevronLeft aria-hidden strokeWidth={2.2} />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            aria-label="다음 선배"
            disabled={!canGo.next}
            focusableWhenDisabled
            onClick={() => move(1)}
          >
            <ChevronRight aria-hidden strokeWidth={2.2} />
          </Button>
        </div>
      )}
    </>
  );
};

export default HonorList;
