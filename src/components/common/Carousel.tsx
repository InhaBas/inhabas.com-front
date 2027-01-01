import { Dialog } from '@base-ui/react/dialog';
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';
import { type KeyboardEvent, useCallback, useRef, useState } from 'react';
import { useRecoilValue, useSetRecoilState } from 'recoil';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { carouselInitialState, carouselOpen } from '@/recoil/frontState';
import type { carouselInterface } from '@/types/TypeCommon';

/*
  사진 크게 보기. 가로 스크롤 스냅이라 손가락으로 넘기면 브라우저가 알아서 멈춘다.
  화면에 그려져 있는 동안 열려 있다. 여닫기는 부르는 쪽이 carouselOpen으로 정한다
*/
const Carousel = ({ images }: carouselInterface) => {
  const setIsCarouselOpen = useSetRecoilState(carouselOpen);
  const initialSlide = useRecoilValue(carouselInitialState);
  const [currentSlide, setCurrentSlide] = useState(initialSlide);
  const trackRef = useRef<HTMLUListElement | null>(null);
  const hasMany = images.length > 1;

  // 대화상자가 그려지는 순간, 누른 사진이 보이는 자리에서 시작한다
  const attachTrack = useCallback(
    (track: HTMLUListElement | null) => {
      trackRef.current = track;
      if (track) track.scrollLeft = initialSlide * track.clientWidth;
    },
    [initialSlide],
  );

  // 끝에서 더 넘기면 반대쪽 끝으로 돌아간다
  const moveTo = (index: number) => {
    const next = (index + images.length) % images.length;
    setCurrentSlide(next);
    const track = trackRef.current;
    if (track) track.scrollLeft = next * track.clientWidth;
  };

  const updateCurrentSlide = () => {
    const track = trackRef.current;
    if (track) setCurrentSlide(Math.round(track.scrollLeft / track.clientWidth));
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const targets: Partial<Record<string, number>> = {
      ArrowLeft: currentSlide - 1,
      ArrowRight: currentSlide + 1,
      Home: 0,
      End: images.length - 1,
    };
    const target = targets[event.key];
    if (target === undefined || !hasMany) return;
    event.preventDefault();
    moveTo(target);
  };

  const handleDownload = async () => {
    const response = await fetch(images[currentSlide]);
    const downloadUrl = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `image_${currentSlide + 1}.jpg`;
    link.click();
    URL.revokeObjectURL(downloadUrl);
  };

  return (
    <Dialog.Root open onOpenChange={(open) => !open && setIsCarouselOpen(false)}>
      <Dialog.Portal>
        <Dialog.Popup
          onKeyDown={handleKeyDown}
          className="tw-base fixed inset-0 z-50 flex flex-col bg-background outline-none"
        >
          <div className="flex items-center gap-1 border-b border-border py-1 pr-2 pl-6">
            <Dialog.Title className="flex-1 text-label">
              <span className="sr-only">사진 크게 보기 </span>
              <span aria-live="polite">
                {currentSlide + 1} / {images.length}
              </span>
            </Dialog.Title>
            <Button variant="ghost" size="icon" aria-label="사진 내려받기" onClick={handleDownload}>
              <Download aria-hidden strokeWidth={2.2} />
            </Button>
            <Dialog.Close aria-label="닫기" render={<Button variant="ghost" size="icon" />}>
              <X aria-hidden strokeWidth={2.2} />
            </Dialog.Close>
          </div>

          <div className="relative min-h-0 flex-1">
            <ul
              ref={attachTrack}
              onScroll={updateCurrentSlide}
              className="flex h-full snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain"
            >
              {images.map((image, index) => (
                <li
                  key={image}
                  aria-hidden={index !== currentSlide}
                  className="h-full w-full shrink-0 snap-center snap-always p-2 md:p-6"
                >
                  <img
                    src={image}
                    alt={`사진 ${index + 1}`}
                    className="h-full w-full object-contain"
                  />
                </li>
              ))}
            </ul>
            {hasMany && (
              <>
                <Button
                  variant="muted"
                  size="icon"
                  aria-label="이전 사진"
                  onClick={() => moveTo(currentSlide - 1)}
                  className="absolute top-1/2 left-2 -translate-y-1/2 md:left-6"
                >
                  <ChevronLeft aria-hidden strokeWidth={2.2} />
                </Button>
                <Button
                  variant="muted"
                  size="icon"
                  aria-label="다음 사진"
                  onClick={() => moveTo(currentSlide + 1)}
                  className="absolute top-1/2 right-2 -translate-y-1/2 md:right-6"
                >
                  <ChevronRight aria-hidden strokeWidth={2.2} />
                </Button>
              </>
            )}
          </div>

          {hasMany && (
            <ul className="flex gap-2 overflow-x-auto border-t border-border p-3 md:px-6">
              {images.map((image, index) => (
                <li key={image} className="shrink-0 first:ml-auto last:mr-auto">
                  <button
                    type="button"
                    aria-label={`사진 ${index + 1} 보기`}
                    aria-current={index === currentSlide}
                    onClick={() => moveTo(index)}
                    className={cn(
                      'block size-16 cursor-pointer overflow-hidden rounded-md border-3 border-transparent focus-visible:-outline-offset-3 md:size-20',
                      index === currentSlide && 'border-primary',
                    )}
                  >
                    <img src={image} alt="" className="size-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default Carousel;
