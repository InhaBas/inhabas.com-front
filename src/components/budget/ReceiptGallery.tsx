import { useEffect } from 'react';
import { useRecoilState, useSetRecoilState } from 'recoil';

import Carousel from '@/components/common/Carousel';
import { carouselInitialState, carouselOpen } from '@/recoil/frontState';
import type { fileDownloadInterface } from '@/types/TypeCommon';

interface ReceiptGalleryProps {
  receipts: fileDownloadInterface[];
}

// 영수증 사진. 누르면 크게 보여 준다
const ReceiptGallery = ({ receipts }: ReceiptGalleryProps) => {
  const [isOpen, setIsOpen] = useRecoilState(carouselOpen);
  const setInitialSlide = useSetRecoilState(carouselInitialState);

  // 크게 본 채로 화면을 떠나면 다음 화면에서 열려 있지 않게 닫는다
  useEffect(() => () => setIsOpen(false), [setIsOpen]);

  const openAt = (index: number) => {
    setInitialSlide(index);
    setIsOpen(true);
  };

  return (
    <section>
      <h3 className="mt-8 mb-3 text-heading md:mt-9">영수증 {receipts.length}장</h3>
      <ul className="grid max-w-140 grid-cols-2 gap-3">
        {receipts.map(({ id, url }, index) => (
          <li key={id}>
            <button
              type="button"
              aria-label={`영수증 사진 ${index + 1} 크게 보기`}
              onClick={() => openAt(index)}
              className="block h-45 w-full cursor-pointer overflow-hidden rounded-lg bg-muted md:h-55"
            >
              <img src={url} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          </li>
        ))}
      </ul>
      {isOpen && <Carousel images={receipts.map(({ url }) => url)} />}
    </section>
  );
};

export default ReceiptGallery;
