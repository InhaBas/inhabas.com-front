import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

import IconLinkRow from '@/components/common/IconLinkRow';
import LazyFallback from '@/components/common/LazyFallback';
import { formatDotDate } from '@/functions/dateFunction';
import { isLoadFailure } from '@/queries/apiErrorEffects';
import { boardQueries } from '@/queries/board';
import type { boardListInterface } from '@/types/TypeBoard';
import type { NavItem } from '@/types/TypeCommon';

const POST_COUNT = 4;

// 상단 고정 글을 먼저 보여 준다. 고정 글이 일반 목록에 또 있으면 한 번만 보인다
const pickPosts = (pinned: boardListInterface[], posts: boardListInterface[]) => {
  const pinnedIds = new Set(pinned.map(({ id }) => id));
  return [...pinned, ...posts.filter(({ id }) => !pinnedIds.has(id))].slice(0, POST_COUNT);
};

interface HomePostsProps {
  // 주소 /board/<board>의 <board>
  board: string;
  menu: NavItem;
}

// 메인의 게시판 최근 글
const HomePosts = ({ board, menu: { name, path, icon, tone } }: HomePostsProps) => {
  const { data, error } = useQuery(
    boardQueries.list({ board, page: 1, size: POST_COUNT, search: '' }),
  );
  const posts = data && pickPosts(data.pinnedData ?? [], data.data);

  return (
    <section className="overflow-hidden border-t-12 border-muted bg-card pb-3 md:rounded-xl md:border-0">
      <div className="flex min-h-14 items-center justify-between px-6 pt-5">
        <h2 className="text-heading">{name}</h2>
        <Link
          to={path}
          aria-label={`${name} 더 보기`}
          className="flex min-h-11 items-center text-caption text-muted-foreground hover:text-foreground"
        >
          더 보기
        </Link>
      </div>
      {!posts ? (
        <LazyFallback label="글을" failed={isLoadFailure(error)} />
      ) : posts.length === 0 ? (
        <p className="px-6 py-8 text-body text-muted-foreground">아직 올라온 글이 없어요</p>
      ) : (
        <ul>
          {posts.map(({ id, title, dateCreated }) => (
            <IconLinkRow
              key={id}
              to={`${path}/detail/${id}`}
              icon={icon}
              tone={tone}
              title={title}
              caption={formatDotDate(dateCreated)}
            />
          ))}
        </ul>
      )}
    </section>
  );
};

export default HomePosts;
