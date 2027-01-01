# 스타일 컨벤션

이 문서는 inhabas.com-front 프로젝트의 코드 스타일 규약을 설명합니다.

---

## 코드 포매터 / 린터

ESLint(`eslint.config.js`, flat config) + Prettier(`.prettierrc`)를 사용합니다.
설정 근거와 상세 옵션은 [ESLint + Prettier](./frontend/PRETTIER.md) 문서를
참고하세요.

- `npm run lint` — ESLint 검사
- `npm run format` — Prettier 전체 포매팅
- `npm run format:check` — 포매팅 위반 확인 (CI에서 실행)

PR을 올리기 전에 `npm run lint`와 `npm run format`을 실행하세요. 저장 시
자동 포매팅되도록 VSCode 확장을 설정하는 방법도
[ESLint + Prettier 문서](./frontend/PRETTIER.md#vscode-설정-팀원-공유)에 있습니다.

---

## 네이밍 컨벤션

### 파일 및 폴더

| 대상           | 규칙                                 | 예시                              |
| -------------- | ------------------------------------ | --------------------------------- |
| 폴더           | `kebab-case` 또는 `camelCase` 소문자 | `components/`, `myInfo/`          |
| 컴포넌트 파일  | `PascalCase.tsx`                     | `BoardDetail.tsx`                 |
| 훅 파일        | `camelCase.ts`                       | `useFetch.ts`                     |
| 유틸/타입 파일 | `camelCase.ts`                       | `dateFunction.ts`, `TypeBoard.ts` |
| shadcn 부품    | `kebab-case.tsx` (shadcn 기본값)     | `components/ui/button.tsx`        |

### 변수 및 함수

| 대상              | 규칙                                 | 예시                                |
| ----------------- | ------------------------------------ | ----------------------------------- |
| 변수, 함수        | `camelCase`                          | `fetchBoardData`, `currentPage`     |
| React 컴포넌트    | `PascalCase`                         | `BoardDetail`, `CommentList`        |
| 커스텀 훅         | `use` 접두사 + `PascalCase`          | `useFetch`, `useRoleAuthorization`  |
| 상수              | `UPPER_SNAKE_CASE`                   | `BOARD_URL_MAP`, `MODAL_COMPONENTS` |
| 타입 / 인터페이스 | `PascalCase`                         | `BoardInfo`, `PaginationProps`      |
| Recoil atom       | `camelCase` + `Info` / `Atom` 접미사 | `bankHistoryInfo`, `modalInfo`      |

---

## TypeScript

- `any` 타입 사용을 **지양**합니다. 불가피한 경우 주석으로 이유를 명시합니다.
- 타입 정의는 `src/types/` 폴더에 모아서 관리합니다.
- JSX가 없는 파일은 `.ts`, JSX가 있는 파일은 `.tsx`를 사용합니다.
- 함수의 반환 타입은 복잡한 경우 명시적으로 선언합니다.

```typescript
// ✅ 좋은 예
const fetchBoard = async (url: string): Promise<BoardInfo[]> => { ... };

// ❌ 지양
const fetchBoard = async (url: any): Promise<any> => { ... };
```

---

## React 컴포넌트

- 함수형 컴포넌트만 사용합니다. (클래스 컴포넌트 사용 금지)
- 컴포넌트 파일 하나에 하나의 컴포넌트를 원칙으로 합니다.
- Props 타입은 인라인 또는 별도 `interface`로 명시합니다.

```typescript
// ✅ Props 타입 명시
interface BoardCardProps {
    title: string;
    createdAt: string;
    isAuthor: boolean;
}

const BoardCard = ({ title, createdAt, isAuthor }: BoardCardProps) => {
    return <div>...</div>;
};
```

---

## 스타일

styled-components에서 Tailwind CSS v4로 옮기는 중입니다. 결정 이유는
[ADR 0001](./adr/0001-tailwind-and-shadcn.md)에 있습니다.

- **새 화면과 개편하는 화면은 Tailwind로** 씁니다. 아직 옮기지 않은 화면을 작게 고칠 때는 styled-components를 그대로 씁니다.
- **한 컴포넌트에 둘을 섞지 않습니다.** 같은 요소에 섞으면 styled-components가 항상 이겨 Tailwind 클래스가 먹지 않습니다.
- 새 화면은 **가장 바깥 요소에 `tw-base`**를 답니다. 여백·목록 점·버튼 테두리 같은 브라우저 기본 모양을 그 안쪽에서만 지웁니다. 대화상자처럼 `body` 아래에 따로 그려지는 부품에도 답니다.
- 색·글자·모서리·그림자는 **`src/styles/tailwind.css`의 토큰만** 씁니다. Tailwind 기본 색(`bg-blue-500`)과 글자 크기(`text-sm`)는 지워 두어 동작하지 않습니다.
- 글자 크기 토큰은 줄 높이와 굵기까지 함께 정합니다. `text-title` 하나면 됩니다.
- 다크 모드는 지원하지 않습니다. `dark:` 클래스를 넣지 않습니다.

```tsx
// ✅ 좋은 예
<section className="tw-base rounded-xl bg-card p-6">
  <h2 className="text-heading">공지사항</h2>
  <p className="text-body text-foreground-sub">본문</p>
</section>

// ❌ 지양: 토큰에 없는 값을 직접 적는다
<h2 className="text-[21px] text-[#1a1d2b]">공지사항</h2>
```

### 부품

- 버튼·대화상자·메뉴는 `src/components/ui/`에 있는 것을 먼저 씁니다.
- 없으면 `npx shadcn@latest add <이름>`으로 가져온 뒤 크기와 색을 디자인 시스템에 맞게 고칩니다. `dark:` 클래스는 지웁니다.
- 클래스를 조건에 따라 합칠 때는 `@/lib/utils`의 `cn`을 씁니다. `--text-*`나 `--shadow-*` 토큰을 추가하면 `src/lib/utils.ts`에도 이름을 등록합니다.
- 아이콘은 `lucide-react`를 쓰고 `strokeWidth={2.2}`로 맞춥니다. 아이콘만 있는 버튼에는 `aria-label`을 답니다.
- 알림과 확인은 `alert`·`confirm` 대신 아래 함수를 씁니다. 컴포넌트 밖에서도 부를 수 있습니다.
- `modalInfo.type`으로 여는 모달은 `src/components/common/modal/Modal.tsx`의 목록에 제목과 내용을 등록합니다. 제목·닫기 버튼·Esc·포커스·바텀시트는 틀(`components/ui/dialog.tsx`)이 맡으므로 내용에 넣지 않습니다.

```tsx
import { askConfirm } from '@/lib/confirm';
import { notify } from '@/lib/notify';

const confirmed = await askConfirm({
  title: '이 댓글을 삭제할까요?',
  confirmLabel: '삭제하기', // 누르면 일어나는 일을 적는다
  destructive: true,
});
if (confirmed) notify.success('댓글을 삭제했어요');
```

---

## import 순서

아래 순서로 그룹을 나누고, 그룹 사이에 빈 줄을 둡니다.

```typescript
// 1. React / 외부 라이브러리
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecoilState } from 'recoil';

// 2. 내부 컴포넌트
import BoardCard from '../components/board/BoardCard';

// 3. 훅 / 유틸
import { useFetch } from '../hooks/useFetch';

// 4. 타입
import type { BoardInfo } from '../types/TypeBoard';

// 5. 스타일
import { Wrapper } from './BoardList.styles';
```

> 와일드카드(`*`) import는 사용하지 않습니다.

> `src/` 아래 파일은 `@/` 별칭으로도 부를 수 있습니다(`@/components/ui/button`).
> 새 화면은 별칭을 쓰고, 기존 상대 경로는 화면을 옮길 때 함께 바꿉니다.

> ESLint의 `import/order`가 강제하는 건 "react 계열을 다른 외부 패키지보다
> 앞세우고, 나머지는 알파벳순" 까지입니다. 위 2~5번처럼 상대 경로 import를
> 세분화하는 건 컨벤션일 뿐 기계적으로 강제되지 않습니다 — 자동 정렬 규칙이
> 오히려 저장할 때마다 순서가 바뀌는 불안정한 규칙이 돼서 포기했습니다.
> 자세한 내용은 [ESLint + Prettier 문서](./frontend/PRETTIER.md#import-순서) 참고.

---

## 커밋 · 브랜치

- 커밋 메시지: [커밋 메시지 규칙](../.claude/rules/commits.md)
- 브랜치: [브랜치 규칙](../.claude/rules/branching.md)
