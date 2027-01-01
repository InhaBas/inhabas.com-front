# 마이그레이션 계획

이 문서는 inhabas.com-front 프로젝트의 기술 스택 마이그레이션 계획을 담고 있습니다.

> ⚠️ **주의**: 마이그레이션은 기능 개발과 병행하여 **점진적으로** 진행합니다. 급하게 전환할 필요는 없으며, 팀 일정과 리스크를 고려하여 결정합니다.

> 📚 **관련 문서**: [리팩토링 체크리스트](./CHECKLIST.md) | [테스트 전략](./TESTING.md) | [TanStack Query 컨벤션](./TANSTACK-QUERY.md)

---

## ✅ 완료된 마이그레이션

| 항목                             | 완료 시점              | 비고                                                                                  |
| -------------------------------- | ---------------------- | ------------------------------------------------------------------------------------- |
| **CRA → Vite**                   | 완료                   | `vite.config.ts`, `@vitejs/plugin-react` 적용                                         |
| **폴더 구조 재설계**             | 완료                   | feature 기반 구조 (`components/`, `pages/`, `containers/`)                            |
| **폴더명 소문자 통일**           | 완료                   | 전체 폴더명 소문자 변경                                                               |
| **환경변수 마이그레이션**        | 완료                   | `process.env.REACT_APP_*` → `import.meta.env.VITE_*`                                  |
| **TypeScript 4.9 → 5.9.3**       | 2026-09-28 (#652)      | `moduleResolution` 정합성 복구, `npm run typecheck` 추가                              |
| **useFetch → TanStack Query v5** | 2026-11-09 (#661–#674) | PR 12개, `useFetch`·서버 상태 atom·`axios` 제거. 규칙은 [컨벤션](./TANSTACK-QUERY.md) |

---

## 🔴 즉시 필요 (버그/오류)

### 1. `@types/react-router-dom` 버전 불일치 수정

**현재 상황:**

```json
// package.json - 버전 불일치
"react-router-dom": "^6.14.2",           // 실제 라이브러리: v6
"@types/react-router-dom": "^5.3.3",     // 타입 정의: v5 ← ⚠️ 불일치
```

React Router DOM v6은 자체 타입 정의를 포함하므로 별도 `@types` 패키지가 불필요. v5 타입을 사용하면 일부 API 타입이 잘못 추론될 수 있음.

**마이그레이션 방법:**

```bash
# v5 타입 제거 (v6에는 내장 타입이 있음)
npm uninstall @types/react-router-dom
```

**마이그레이션 난이도:** 매우 낮음  
**예상 소요 시간:** 10분

**체크리스트:**

- [ ] `@types/react-router-dom` 제거
- [ ] 타입 에러 없는지 확인

---

### 2. TypeScript 4.9 → 5.9.3 업그레이드 — ✅ 완료

2026-09-28 #652로 main에 병합했다(이슈 #627).

- TS 4.9.5가 `moduleResolution: "bundler"`를 인식하지 못해 `tsc --noEmit`이 설정 단계에서 실패하던 문제를 해결했다.
- 타입 검사용 `npm run typecheck` 스크립트를 추가했다.
- 타입 에러는 `ActivityDetail`의 효과 없는 styled prop 1곳만 고쳤다. 런타임 동작은 같다.

**남은 항목:**

- [ ] `tsconfig.json`의 `target: "ES2015"` → `"ES2020"` 이상 상향 검토

---

## 🟡 중간 우선순위

### 3. 절대 경로 alias (`@/`) 설정

`@/`는 `src/`를 가리킨다. 경로는 `tsconfig.json`의 `paths` 한 곳에서 정하고, Vite는 `resolve.tsconfigPaths`로 그 값을 읽는다.

기존 상대 경로는 한꺼번에 바꾸지 않는다. 디자인 개편으로 화면을 옮길 때 함께 바꾼다.

- [x] `tsconfig.json` paths, `vite.config.ts` 설정
- [ ] 기존 `../../` import 경로 `@/`로 변환 (화면별 개편 PR에서)

---

### 4. TanStack Query 전환 후속 작업

전환 자체는 끝났다(위 "✅ 완료" 표). 규칙은 [TanStack Query 컨벤션](./TANSTACK-QUERY.md)에 있다. 아래는 전환 범위에서 일부러 뺀 일과 아직 확인하지 못한 QA다.

**후속 작업** (각각 별도 PR)

- [ ] 과도기 QueryClient 기본값 해제 (해제 조건은 컨벤션 문서 8절), `setQueryData`·낙관적 업데이트 검토
- [ ] 에러·인증 UX 개선: alert → 토스트, refresh 뒤 원 요청 재시도, 죽은 A007·401 분기 정리
- [ ] Suspense·ErrorBoundary와 에러 화면
- [ ] 자동 테스트 (Vitest, MSW, CI)

파일·이미지 blob 다운로드 3곳(Carousel, BoardDetail, ActivityDetail의 직접 `fetch`)은 서버 상태가 아니라 전환 대상이 아니다.

**미확인 QA** (모두 상용 배포 후 읽기 확인까지만 했다)

| PR                       | 미확인                                                                  |
| ------------------------ | ----------------------------------------------------------------------- |
| 2 홈·소개 (#663)         | 에러 경로 5번(`code` 없는 500), 연혁 추가·수정·삭제, `Button :disabled` |
| 3 장학 (#664)            | 변경, 404/403                                                           |
| 4 인증·내정보 (#665)     | 모달 저장, signing                                                      |
| 5 가입·회칙 (#667)       | 가입 흐름 전체                                                          |
| 6 게시판 (#668)          | 글·댓글 변경                                                            |
| 7 활동·공모전 (#669)     | 작성·저장·삭제                                                          |
| 8 회계 내역 (#670)       | 총무 화면, 변경                                                         |
| 9 예산 신청 (#671)       | 상태 변경, 작성                                                         |
| 10 회원 관리 표 (#672)   | 뮤테이션, 체크박스, 이름 수정 요청 목록, 403                            |
| 11 회원 관리 기타 (#674) | `/staff/manage`, 지원서 내용, 일정 저장, 회칙 수정, 합격·불합격         |

---

> 💡 **참고:** `package.json`의 `dependencies`에 `"npm": "^10.0.0"`이 포함되어 있음 (의도치 않게 추가된 것으로 보임). pnpm 전환 여부와 무관하게 **이 항목은 삭제 필요**.

---

## 🟢 장기 검토 (선택사항)

### 6. Recoil → Jotai 마이그레이션

**현재 상황:**

Recoil 사용: 전체 74개 파일, 436곳. Recoil은 Meta에서 적극적으로 유지보수하지 않는 상태.

**옵션 비교:**

|                     | Jotai            | Zustand           |
| ------------------- | ---------------- | ----------------- |
| Recoil 유사성       | 높음 (atom 기반) | 낮음 (store 기반) |
| 마이그레이션 난이도 | 낮음             | 중간              |
| 번들 크기           | ~3KB             | ~1KB              |
| TypeScript 지원     | 우수             | 우수              |
| 커뮤니티            | 활발             | 매우 활발         |

TanStack Query 도입 후 서버 상태 atom이 제거되면 Recoil 의존도가 크게 줄어들어 마이그레이션 비용도 낮아짐. **TanStack Query 마이그레이션 완료 후** 진행 권장.

**마이그레이션 난이도:** 중간  
**예상 소요 시간:** 2~4주

**체크리스트:**

- [x] TanStack Query 마이그레이션 완료 후 진행
- [ ] atom 목록 정리 (UI 상태만 남긴 것 확인)
- [ ] Jotai로 점진적 전환
- [ ] Recoil 완전 제거

---

### 7. styled-components → Tailwind CSS v4

Tailwind CSS v4와 shadcn(Base UI)으로 정했다. 이유와 검토한 다른 방법은 [ADR 0001](../adr/0001-tailwind-and-shadcn.md), 쓰는 법은 [스타일 컨벤션](../STYLE-CONVENTION.md#스타일)에 있다.

디자인 개편과 함께 화면별 PR로 옮긴다.

- [x] Tailwind, 디자인 토큰, shadcn 설정
- [ ] 화면별 전환
- [ ] styled-components 제거, Preflight 켜기, `tw-base` 제거

---

### 8. TypeScript strict mode 강화

**현재 상황:**

`tsconfig.json`에 `"strict": true`가 활성화되어 있으나, 코드베이스에 `any` 타입이 다수 존재 (약 50개 이상 파일, [CHECKLIST.md](./CHECKLIST.md) 2번 항목 참고).

**목표:**

```json
// tsconfig.json 추가 검토 옵션
{
  "compilerOptions": {
    "strict": true, // 현재 활성화
    "noImplicitReturns": true, // 검토
    "noUnusedLocals": true, // 검토
    "noUnusedParameters": true, // 검토
    "exactOptionalPropertyTypes": true // 검토 (영향 큼)
  }
}
```

**마이그레이션 전략:**

`any` 타입 제거 → `useFetch` 제네릭화 → strict 옵션 점진적 추가.

**마이그레이션 난이도:** 중간 (옵션 하나씩 추가하며 에러 수정)  
**예상 소요 시간:** 주당 1개 옵션 추가 기준 4~6주

---

## 마이그레이션 우선순위 요약

| 우선순위 | 항목                                   | 난이도    | 예상 기간   |
| -------- | -------------------------------------- | --------- | ----------- |
| ✅ 완료  | CRA → Vite                             | -         | -           |
| ✅ 완료  | 환경변수 `REACT_APP_` → `VITE_`        | -         | -           |
| ✅ 완료  | TypeScript 5.9.3 업그레이드 (#652)     | -         | -           |
| 🔴 즉시  | `@types/react-router-dom` v5 타입 제거 | 매우 낮음 | 10분        |
| 🟡 중간  | 상대 경로 → `@/` 변환 (설정은 완료)    | 낮음      | 개편과 함께 |
| ✅ 완료  | useFetch → TanStack Query (#661–#674)  | -         | -           |
| 🟢 장기  | Recoil → Jotai                         | 중간      | 2~4주       |
| 🔴 진행  | styled-components → Tailwind CSS v4    | 중간~높음 | 개편과 함께 |
| 🟢 장기  | TypeScript strict 강화                 | 중간      | 4~6주       |

---

## 마이그레이션 원칙

**진행해야 하는 경우:**

- 실제 버그나 타입 오류가 발생하고 있음
- 유지보수가 어려워지고 있음
- 팀이 학습할 여유가 있음

**보류해야 하는 경우:**

- 단순히 "최신 기술"이라는 이유만으로
- 프로젝트가 안정적으로 작동 중
- 다른 우선순위 높은 작업이 많음
