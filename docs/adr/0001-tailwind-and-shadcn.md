# 0001. 스타일은 Tailwind CSS v4, 부품은 shadcn(Base UI)으로 바꾼다

- 날짜: 2027-01-01
- 상태: 확정

## 배경

홈페이지 디자인을 전면 개편하면서 모든 화면의 스타일을 다시 쓴다. 지금은 styled-components로 그리고, 색과 크기가 화면마다 흩어져 있다. 공용 대화상자(`Modal.tsx`)는 직접 만들어 Esc로 닫기와 화면 낭독기용 역할 표시가 빠져 있다. 어차피 다시 쓰는 김에 스타일 도구와 부품을 함께 정한다.

## 결정

1. **Tailwind CSS v4**를 쓴다. 색·글자·모서리·그림자 값은 `src/styles/tailwind.css`의 `@theme`에만 둔다.
2. 부품은 **shadcn의 Base UI판**을 `src/components/ui/`로 가져와 디자인 시스템에 맞게 고쳐 쓴다.
3. 아이콘은 **Lucide**, 글꼴은 시스템 폰트를 쓴다.
4. 화면별 PR로 하나씩 옮기고, 마지막 PR에서 styled-components를 제거한다.

## 이유

- **Tailwind**: 빌드할 때 CSS를 만들어 실행 중에 스타일을 계산하지 않는다. 정해 둔 토큰만 클래스로 나오므로 화면마다 값이 달라지는 일을 막는다.
- **shadcn**: 부품 코드를 레포로 복사해 오는 방식이라 버튼 높이나 모서리를 시안대로 직접 고칠 수 있다.
- **Base UI**: 대화상자, 바텀시트, 메뉴, 알림, 검색 선택까지 한 패키지에 있다. Radix로 같은 구성을 만들면 `vaul`(바텀시트), `cmdk`(검색 선택) 같은 패키지를 따로 붙여야 한다.

## 감수하는 것

- **용량**: 8개 부품을 모두 쓴 실험에서 Base UI가 Radix 조합보다 gzip 기준 약 42KB 컸다. 대화상자만 쓰면 차이는 약 2KB다. 필요한 부품만 가져온다.
- **지원 브라우저**: Safari 16.4, Chrome 111, Samsung Internet 22, Firefox 128 이상만 지원한다. 그보다 오래된 브라우저에서는 화면이 깨질 수 있다.
- **두 방식의 공존**: 옮기는 동안 styled-components와 Tailwind가 함께 있다. 같은 요소에 섞으면 styled-components가 이긴다. 한 컴포넌트에는 한 가지만 쓴다.
- **Preflight를 아직 켜지 않는다**: 켜면 옮기지 않은 화면의 모양이 바뀐다. 그동안 새 화면은 `tw-base` 클래스로 그 안쪽만 초기화한다. styled-components를 제거할 때 Preflight를 켜고 `tw-base`를 지운다.

## 검토한 다른 방법

- **vanilla-extract, Panda CSS, CSS Modules**: 실행 비용은 비슷하게 없지만, 가져다 고쳐 쓸 부품 모음을 따로 찾아야 한다.
- **shadcn의 Radix판**: 용량은 작지만 위처럼 부품마다 다른 패키지를 섞어야 한다.
