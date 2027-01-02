import { useEffect } from 'react';
import { useRecoilState, useSetRecoilState } from 'recoil';

import Carousel from '@/components/common/Carousel';
import { carouselInitialState, carouselOpen } from '@/recoil/frontState';
import type { fileDownloadInterface } from '@/types/TypeCommon';

// 원본 사진은 용량이 커서 여기까지만 미리 보여 준다. 나머지는 크게 보기에서 넘겨 본다
const PREVIEW_COUNT = 4;

const ActivityPhotos = ({ images }: { images: fileDownloadInterface[] }) => {
  const [isOpen, setIsOpen] = useRecoilState(carouselOpen);
  const setInitialSlide = useSetRecoilState(carouselInitialState);
  const hiddenCount = images.length - PREVIEW_COUNT;

  // 화면을 떠나면 사진 크게 보기를 닫는다
  useEffect(() => () => setIsOpen(false), [setIsOpen]);

  if (images.length === 0) return null;

  return (
    <section aria-label="활동 사진" className="mt-10">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {images.slice(0, PREVIEW_COUNT).map(({ id, url }, index) => (
          <li key={id}>
            <button
              type="button"
              aria-label={`사진 ${index + 1} 크게 보기`}
              onClick={() => {
                setInitialSlide(index);
                setIsOpen(true);
              }}
              className="relative block aspect-square w-full cursor-pointer overflow-hidden rounded-lg bg-muted"
            >
              <img
                src={url}
                alt=""
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
              />
              {hiddenCount > 0 && index === PREVIEW_COUNT - 1 && (
                <span className="absolute inset-0 grid place-items-center bg-black/50 text-heading text-white">
                  +{hiddenCount}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      {isOpen && <Carousel images={images.map(({ url }) => url)} />}
    </section>
  );
};

export default ActivityPhotos;
