import { Download } from 'lucide-react';
import { useEffect } from 'react';
import { useRecoilState, useSetRecoilState } from 'recoil';

import Carousel from '@/components/common/Carousel';
import { downloadFile } from '@/lib/downloadFile';
import { carouselInitialState, carouselOpen } from '@/recoil/frontState';
import type { fileDownloadInterface } from '@/types/TypeCommon';

interface PostAttachmentsProps {
  images: fileDownloadInterface[];
  files: fileDownloadInterface[];
}

// 글에 붙은 사진과 파일. 사진은 크게 보고 파일은 내려받는다
const PostAttachments = ({ images, files }: PostAttachmentsProps) => {
  const [isCarouselOpen, setIsCarouselOpen] = useRecoilState(carouselOpen);
  const setInitialSlide = useSetRecoilState(carouselInitialState);

  // 글을 떠나면 사진 크게 보기를 닫는다
  useEffect(() => () => setIsCarouselOpen(false), [setIsCarouselOpen]);

  return (
    <>
      {isCarouselOpen && <Carousel images={images.map(({ url }) => url)} />}
      {images.length > 0 && (
        <section className="mt-8">
          <h2 className="text-label">사진 {images.length}장</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {images.map(({ id, url }, index) => (
              <li key={id}>
                <button
                  type="button"
                  aria-label={`사진 ${index + 1} 크게 보기`}
                  onClick={() => {
                    setInitialSlide(index);
                    setIsCarouselOpen(true);
                  }}
                  className="block size-24 cursor-pointer overflow-hidden rounded-md bg-muted hover:opacity-80"
                >
                  <img src={url} alt="" className="size-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {files.length > 0 && (
        <section className="mt-8">
          <h2 className="text-label">첨부 파일 {files.length}개</h2>
          <ul className="mt-3 grid gap-2">
            {files.map(({ id, name, url }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => downloadFile(url, name)}
                  className="flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-lg bg-muted px-4 py-2 text-left text-caption font-semibold hover:bg-secondary"
                >
                  <Download
                    aria-hidden
                    strokeWidth={2.2}
                    className="size-5 shrink-0 text-muted-foreground"
                  />
                  <span className="min-w-0 flex-1">{name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
};

export default PostAttachments;
