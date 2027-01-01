// 로고 마크와 이름. 헤더와 푸터가 함께 쓴다
const Logo = () => (
  <span className="flex min-h-11 items-center gap-2 text-heading text-foreground">
    <img src="/images/ibas-main-logo_navy.png" alt="" width={32} height={32} className="size-8" />
    IBAS
  </span>
);

export default Logo;
