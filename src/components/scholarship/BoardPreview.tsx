import type { ReactNode } from 'react';

import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { buttonVariants } from '@/components/ui/button';
import type { scholarshipBoardInterface } from '@/types/ibas/TypeIBAS';

// 미리 보여 주는 글 수
export const PREVIEW_COUNT = 3;

interface BoardPreviewProps {
  title: string;
  // 게시판 주소. 글 주소는 그 아래 detail/:id다
  url: string;
  photo: { src: string; alt: string };
  // 불러오는 중이면 undefined
  posts?: scholarshipBoardInterface[];
  // 제목 아래에 놓는 것. 연도 고르기 등
  children?: ReactNode;
}

// 장학회 소개에서 게시판의 글 몇 개를 보여 주고 게시판으로 보내는 구역
const BoardPreview = ({ title, url, photo, posts, children }: BoardPreviewProps) => (
  <section className="flex min-w-0 flex-col">
    <img
      src={photo.src}
      alt={photo.alt}
      loading="lazy"
      className="aspect-video w-full rounded-xl object-cover"
    />
    <h2 className="mt-6 text-title">{title}</h2>
    {children}
    {posts?.length === 0 && (
      <p className="py-6 text-body text-foreground-sub">아직 올라온 글이 없어요</p>
    )}
    <ul className="my-3">
      {posts?.slice(0, PREVIEW_COUNT).map(({ id, title: postTitle, dateCreated }) => (
        <li key={id}>
          <Link
            to={`${url}/detail/${id}`}
            className="-mx-3 flex min-h-18 flex-col justify-center rounded-lg px-3 py-2.5 hover:bg-accent"
          >
            <span className="text-body leading-snug font-semibold">{postTitle}</span>
            <span className="text-caption text-muted-foreground tabular-nums">
              {dateCreated.slice(0, 10).replaceAll('-', '.')}
            </span>
          </Link>
        </li>
      ))}
    </ul>
    <Link to={url} className={buttonVariants({ variant: 'muted', className: 'mt-auto w-full' })}>
      {title} 모두 보기
      <ChevronRight aria-hidden strokeWidth={2.2} />
    </Link>
  </section>
);

export default BoardPreview;
