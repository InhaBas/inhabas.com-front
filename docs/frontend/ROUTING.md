# 라우팅 구조

이 문서는 inhabas.com-front 프로젝트의 라우팅 구조와 권한별 접근 제한을 설명합니다.

> 📚 **관련 문서**: [리팩토링 체크리스트](./CHECKLIST.md) | [마이그레이션 계획](./MIGRATION.md)

---

## 권한 체계

### 사용자 역할

| 역할        | 코드           | 설명                      |
| ----------- | -------------- | ------------------------- |
| 회장        | `CHIEF`        | 최고 권한                 |
| 부회장      | `VICE_CHIEF`   | 부회장 권한               |
| 운영팀      | `EXECUTIVES`   | 운영팀 권한               |
| 총무        | `SECRETARY`    | 총무 권한                 |
| 활동회원    | `BASIC`        | 일반 활동회원             |
| 비활동회원  | `DEACTIVATED`  | 비활동 회원 (졸업생 포함) |
| 미승인 회원 | `NOT_APPROVED` | 승인 대기 중              |
| 회원가입 중 | `SIGNING_UP`   | 소셜로그인 직후           |

### 권한 레벨

| 레벨             | 포함 역할                            |
| ---------------- | ------------------------------------ |
| `OverVice`       | 회장, 부회장                         |
| `OverExecutives` | 회장, 부회장, 운영팀                 |
| `OverSecretary`  | 회장, 부회장, 운영팀, 총무           |
| `OverBasic`      | 회장, 부회장, 운영팀, 총무, 활동회원 |
| `OverDeactivate` | 모든 승인된 회원 (비활동회원 포함)   |

---

## 라우팅 구조

### 1. 최상위 라우트 (`App.tsx`)

`HeaderNav`가 필요 없는 페이지는 `App.tsx`에서 직접 처리한다.

#### 인증 불필요 (공개)

```
/login                    # 로그인
/login/process            # 로그인 처리 (OAuth 콜백)
/signup                   # 회원가입
/signup/question          # 회원가입 추가 질문
/rule/:id                 # 규정 페이지
/notfound                 # 404
```

#### 인증 필요

```
/*                        # HeaderNavLayout 하위로 위임
```

---

### 2. 상단 메뉴가 있는 라우트 (`HeaderNavLayout.tsx`)

```
/                         # 메인 페이지
/introduce                # 동아리 소개
/honor                    # 명예의 전당
/menu                     # 전체 메뉴 (767px 이하 하단 탭의 '전체')
/myInfo                   # 내 정보
/myInfo/posts             # 작성 글
/myInfo/comments          # 작성 댓글
/myInfo/supports          # 예산지원신청 목록
/scholarship              # 장학금
/board/*                  # BoardRoute 하위로 위임
/*                        # 없는 주소. /notfound로 옮긴다
```

#### 관리자 전용

| 경로                             | 설명                                                 | 필요 권한       |
| -------------------------------- | ---------------------------------------------------- | --------------- |
| `/staff/member`                  | 회원 관리(가입 신청 탭, `?tab=names`는 이름 변경 탭) | `OverSecretary` |
| `/staff/member/newStudents`      | 가입 신청 탭                                         | `OverSecretary` |
| `/staff/member/application/:id`  | 지원서                                               | `OverSecretary` |
| `/staff/member/students`         | 부원 탭                                              | `OverSecretary` |
| `/staff/member/graduateStudents` | 졸업생 탭                                            | `OverSecretary` |
| `/staff/manage`                  | 운영진 관리                                          | `OverVice`      |

---

#### 활동 (공개)

```
/activity                 # 활동 목록
/activity/detail/:id      # 활동 상세
/activity/create          # 활동 생성
/activity/update/:id      # 활동 수정
```

#### 은행 · 예산 (`OverDeactivate` 이상)

```
/bank                     # 회계 내역
/bank/detail/:id          # 회계 내역 상세 (같은 화면의 본문 칸)
/bank/support             # 지원금 목록
/bank/support/detail/:id  # 지원금 상세
/bank/support/create      # 지원금 신청
/bank/support/update/:id  # 지원금 수정
```

---

### 3. 게시판 라우트 (`BoardRoute.tsx`)

각 게시판은 아래 4개의 경로 패턴을 공유한다. 없는 게시판 주소는 `/notfound`로 옮긴다.

```
/board/{type}             # 목록
/board/{type}/detail/:id  # 상세
/board/{type}/create      # 작성
/board/{type}/update/:id  # 수정
```

#### 비로그인 접근 가능

| `{type}`     | 게시판          |
| ------------ | --------------- |
| `opensource` | 오픈소스 게시판 |
| `sponsor`    | 후원 게시판     |
| `usage`      | 이용안내        |

#### `OverDeactivate` (비활동회원 이상)

| `{type}` | 게시판   |
| -------- | -------- |
| `notice` | 공지사항 |

#### `OverBasic` (활동회원 이상)

| `{type}` | 게시판        |
| -------- | ------------- |
| `alpha`  | 알파 프로젝트 |
| `beta`   | 베타 프로젝트 |

---

## 비로그인 접근 가능 경로 요약

```
/login
/signup
/signup/question
/introduce
/activity
/activity/detail
/board/opensource
/board/opensource/detail/:id
/board/sponsor
/board/sponsor/detail/:id
/board/usage
/board/usage/detail/:id
```

> ⚠️ 비로그인 상태에서 **작성(create) · 수정(update)** 경로는 접근 불가.

---

## 라우팅 파일 구조

```
src/
├── App.tsx                     # 상단 메뉴가 없는 화면
├── layout/
│   └── HeaderNavLayout.tsx     # 상단 메뉴가 있는 화면
└── routes/
    └── BoardRoute.tsx          # 게시판
```

---

## 주의사항

1. **권한 검사**: 각 라우트는 `GetRoleAuthorization` 함수를 통해 권한을 검사한다. ([CHECKLIST.md](./CHECKLIST.md) 참고 — 커스텀 훅 분리 예정)
2. **로그인 상태 확인**: `failRefreshing` Recoil 상태로 토큰 갱신 실패 여부 확인. 비로그인으로 로그인이 필요한 주소를 열면 `App.tsx`가 `/login`으로 옮기고, 로그인을 마치면 원래 주소로 돌려보낸다(`functions/loginReturn.ts`).
3. **자동 리다이렉트**: 권한이 없는 페이지 접근 시 이전 페이지(`navigate(-1)`)로 리다이렉트. `/staff` 아래는 `RoleGuard`가 맡아 알림을 띄우고 홈으로 보낸다.
4. **동적 라우트**: `:id` 파라미터는 게시글 ID를 의미.

---

## 업데이트 이력

| 날짜       | 내용                                                                                |
| ---------- | ----------------------------------------------------------------------------------- |
| 2024-12-19 | 초기 라우팅 문서 작성                                                               |
| 2026-05-19 | 문서 구조 개편, Layout Route 분리 계획 추가, 삭제 예정 라우트 표기                  |
| 2027-01-01 | 백엔드 API가 없어진 강의, 공모전·대외활동, 자유·질문·건의·회장단 게시판 라우트 삭제 |
| 2027-01-02 | 합쳐진 레이아웃에 맞춰 구조 갱신, 없는 주소와 로그인 뒤 돌아가기 추가               |
