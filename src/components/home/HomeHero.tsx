import { Link } from 'react-router-dom';

import HeroGraphic from '@/components/home/HeroGraphic';
import { buttonVariants } from '@/components/ui/button';

const HomeHero = ({ canApply }: { canApply: boolean }) => (
  <section className="relative overflow-hidden px-6 pt-27 pb-9 text-center md:py-20 xl:py-26">
    <HeroGraphic />
    <div className="relative">
      <p className="text-caption font-bold text-secondary-foreground md:text-body md:font-bold">
        인하대학교 빅데이터 학술동아리
      </p>
      <h1 className="mt-2 mb-7 text-display md:mt-3 md:mb-10">
        INHA BIGDATA
        <br />
        ANALYSTS SOCIETY
      </h1>
      <div className="flex flex-col justify-center gap-2.5 md:flex-row">
        {canApply && (
          <Link to="/login" className={buttonVariants({ size: 'lg', className: 'md:px-8' })}>
            지원서 쓰기
          </Link>
        )}
        <Link
          to="/introduce"
          className={buttonVariants({
            variant: canApply ? 'secondary' : 'primary',
            size: 'lg',
            className: 'md:px-8',
          })}
        >
          동아리 소개 보기
        </Link>
      </div>
    </div>
  </section>
);

export default HomeHero;
