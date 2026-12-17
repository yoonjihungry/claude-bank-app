# claude-bank-app

개인용 가계부(수입/지출 기록·통계) 웹앱. 로그인 없이 브라우저에서 바로 동작하는 것을 기본으로 하되,
로그인하면 여러 기기에서 데이터를 이어 볼 수 있도록 서버/DB를 붙여 나가는 중이다.

## Tech Stack
- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- 스타일: Tailwind CSS v4 (`@tailwindcss/postcss` — `postcss.config.mjs`로 연동). CSS 파일은 `src/styles/`에 모은다 — `src/styles/index.css`(진입, `@import "tailwindcss"` + `@theme` 매핑)와 `src/styles/tokens.css`(shadcn HSL 디자인 토큰). 컴포넌트는 유틸리티 클래스로 스타일링한다.
- Recharts (카테고리별 통계 시각화)
- date-fns (날짜 유틸)
- 인증: Auth.js(NextAuth v5) + Google OAuth, DB 세션 전략
- DB: PostgreSQL(Neon) + Prisma 7 (`prisma-client` 제너레이터 + PrismaPg 드라이버 어댑터)

### 데이터 저장의 현재 상태 (중요)
**저장 위치는 로그인 여부로 갈린다.** 비로그인 사용자는 localStorage, 로그인 사용자는
`/api/*` → Postgres를 쓴다. `storage/repository.ts`가 두 구현을 같은 인터페이스 뒤에 두고,
`LedgerContext`가 세션 상태를 보고 둘 중 하나를 고른다.

**최초 로그인 시**(= 계정에 카테고리가 하나도 없을 때) 이 기기에 쓰던 기록이 있으면
`MigrationSheet`로 옮길지 묻는다. 옮기면 `/api/migrate`가 카테고리·규칙 id를 새로 발급하며
한 트랜잭션으로 넣는다. 옮기지 않으면 기본 카테고리만 시드한다.
**어느 쪽이든 로컬 원본은 지우지 않는다** — 로그아웃하면 쓰던 화면이 그대로 돌아온다.

로그인 게이팅은 **정책 B(로그인 선택)** 다. 비로그인 사용자는 localStorage로 그대로 쓰고,
로그인 강제 미들웨어가 없어 auth 설정도 Node 런타임 단일 설정으로 둔다.

## Dependencies
- 도메인: `recharts`, `date-fns`, `uuid`
- 스타일: `tailwindcss`, `@tailwindcss/postcss`, `pretendard`
- 인증/DB: `next-auth`(v5 beta), `@auth/prisma-adapter`, `@prisma/client`, `prisma`

## Directory Structure
```
claude-bank-app/
├─ next.config.ts
├─ postcss.config.mjs
├─ prisma.config.ts
├─ package.json
├─ tsconfig.json
├─ public/
├─ prisma/
│   ├─ schema.prisma           # User/Account/Session/VerificationToken(NextAuth) + Category/Transaction/Budget
│   └─ migrations/
├─ docs/                       # changelog · decisions · design-system · migration-plan · tasks
└─ src/
   ├─ app/                     # App Router — 라우트 세그먼트만 둔다(얇은 래퍼)
   │   ├─ layout.tsx           # 루트 레이아웃 — html/body + 글로벌 CSS만. 세션·DB 조회 없음
   │   ├─ AppShell.tsx         # 공통 셸(헤더+하단 탭바+LedgerProvider)
   │   ├─ (shell)/             # 가계부 화면 그룹(주소에는 안 나타남). 요청 시점 렌더(ƒ)
   │   │   ├─ layout.tsx       # auth() + loadLedgerData → AuthProvider·AppShell에 주입
   │   │   ├─ page.tsx         # '/'             → screens/DashboardPage
   │   │   ├─ transactions/page.tsx # '/transactions' → screens/TransactionsPage
   │   │   ├─ budget/page.tsx  # '/budget'       → screens/BudgetPage
   │   │   ├─ mypage/page.tsx  # '/mypage'       → screens/MyPage
   │   │   └─ mypage/inquiry/page.tsx # '/mypage/inquiry' → screens/InquiryPage
   │   ├─ desk/page.tsx        # '/desk' → screens/DeskHomePage. 그룹 밖이라 정적(○)
   │   ├─ api/auth/[...nextauth]/route.ts
   │   └─ api/                 # 가계부 데이터 CRUD(로그인 사용자 전용, 전부 세션 검사)
   │       ├─ transactions/    # GET·POST + [id] PATCH·DELETE
   │       ├─ categories/      # GET·POST + [id] PATCH·DELETE + seed(기본 카테고리 시드)
   │       ├─ budgets/         # GET + PUT(upsert, limit<=0이면 삭제)
   │       ├─ recurring/       # GET·POST + [id] PATCH·DELETE + run(밀린 달 생성)
   │       ├─ migrate/         # 로컬 데이터 → 계정 일괄 이전(빈 계정에만 허용)
   │       └─ inquiries/       # 문의 GET·POST — 저장은 아직 서버 메모리(lib/inquiryStore, docs/api-inquiries.md)
   ├─ screens/                 # 화면 본체(예전 pages/). app/의 page.tsx가 이걸 렌더한다
   │   ├─ DashboardPage.tsx    # 오늘의 소비 + 캘린더 + 이번달 소비금액 (3섹션)
   │   ├─ TransactionsPage.tsx # 카테고리/추이 차트 + 거래 입력·목록·필터
   │   ├─ BudgetPage.tsx       # 카테고리 추가·수정 + 예산 설정 + 고정거래 관리
   │   ├─ MyPage.tsx           # 계정 카드 + 문의하기 진입 + 통계
   │   ├─ InquiryPage.tsx      # 문의하기(로그인 전용) — 작성 폼 + 내 문의 목록(답변 대기 중엔 목록 재조회)
   │   └─ DeskHomePage.tsx     # 공유데스크 피그마 시안 데모(--desk-* 토큰, 공통 셸 미적용)
   ├─ lib/
   │   ├─ auth.ts              # NextAuth 중앙 설정(handlers/auth/signIn/signOut)
   │   ├─ prisma.ts            # PrismaClient 싱글턴
   │   └─ inquiryStore.ts      # 문의 임시 저장소(서버 메모리 + 가짜 관리자 답변). 백엔드 작업 시 본문만 Prisma로 교체
   ├─ generated/prisma/        # Prisma 생성물 — gitignore. 직접 수정 금지
   ├─ types/
   │   ├─ index.ts             # TxType, PaymentMethod, Transaction, RecurringRule, Category, Budget, Inquiry
   │   └─ next-auth.d.ts       # Session.user.id 타입 확장
   ├─ constants/
   │   ├─ categories.ts        # 기본 카테고리 시드 + 프리셋 색 팔레트(CATEGORY_PALETTE)
   │   ├─ paymentMethods.ts    # 결제수단 옵션·뱃지·기본값
   │   ├─ installments.ts      # 할부 개월 옵션 + 회차 금액 계산
   │   └─ inquiries.ts         # 문의 제목·내용 글자 수 한도(폼·API 공용)
   ├─ storage/
   │   ├─ repository.ts        # 저장소 추상화 — localStorage 구현 + 서버 API 구현(비동기)
   │   ├─ migration.ts         # 최초 로그인 시 로컬 → 계정 이전 판단·실행
   │   ├─ http.ts              # 서버 API 호출 helper(실패 시 throw)
   │   └─ inquiries.ts         # 문의 제출·목록 조회(/api/inquiries 호출) + 재조회 간격
   ├─ context/
   │   └─ LedgerContext.tsx    # 전역 상태(거래·예산·카테고리·반복규칙) + reducer, CRUD 액션
   ├─ hooks/
   │   ├─ useTransactions.ts   # 거래 조회/필터 로직
   │   ├─ useCategories.ts     # 카테고리 조회/편집(all·byType·byId·nextColor·CRUD)
   │   ├─ useRecurring.ts      # 반복(고정) 규칙 조회/CRUD
   │   ├─ useStatistics.ts     # 월별/카테고리별 집계 + 신용카드 청구 집계(useMemo)
   │   ├─ useDailySpending.ts  # 오늘/어제 지출·증감
   │   └─ useMonthlyCalendar.ts# 날짜별 수입/지출 유무
   ├─ utils/
   │   ├─ format.ts            # 통화(원)·날짜 포맷팅
   │   ├─ dateRange.ts         # 월 시작/끝, 기간 필터 헬퍼
   │   ├─ color.ts             # HSV↔RGB↔HEX 변환(커스텀 색상 선택기용)
   │   ├─ tokenColor.ts        # 디자인 토큰 → 실제 색 해석(차트 등 JS에서 색이 필요할 때)
   │   ├─ recurring.ts         # 밀린 고정거래 생성(순수 함수) — 로컬/서버 공통 규칙
   │   └─ csv.ts               # 거래 목록 → CSV 문자열(엑셀용 BOM·수식 방지) + 내려받기
   ├─ components/
   │   ├─ AuthProvider.tsx         # SessionProvider 클라이언트 경계
   │   ├─ LedgerGate.tsx           # 데이터 로딩/실패 화면(로드 끝난 뒤에만 children 렌더)
   │   ├─ ErrorToast.tsx           # 저장 실패 알림 토스트
   │   ├─ MigrationSheet.tsx       # 로컬 기록을 계정으로 옮길지 묻는 바텀시트
   │   ├─ HeaderAuth.tsx           # 헤더 로그인/아바타/로그아웃
   │   ├─ LoginSheet.tsx           # 로그인 안내 바텀시트
   │   ├─ TransactionForm.tsx      # 수입/지출 입력·수정 폼(결제수단·할부·매달 반복 포함)
   │   ├─ TransactionList.tsx      # 거래 목록 + 삭제/수정
   │   ├─ FilterBar.tsx            # 기간·카테고리·금액 필터
   │   ├─ TodaySpendingCard.tsx    # 오늘의 소비 + 어제 대비(대시보드 섹션1)
   │   ├─ TransactionCalendar.tsx  # 월 캘린더 + 날짜별 수입/지출 dot(섹션2)
   │   ├─ SelectedDayPanel.tsx     # 캘린더에서 클릭한 날짜의 내역 목록
   │   ├─ MonthlySpendingCard.tsx  # 이번달 소비금액 카드(섹션3)
   │   ├─ CreditBillingCard.tsx    # 이번 달 카드 청구 예정(청구월 기준)
   │   ├─ CategoryChart.tsx        # 카테고리별 파이 차트 (Recharts)
   │   ├─ DailyTrendChart.tsx      # 일자별 순액 막대+누적선 (Recharts, --primary)
   │   ├─ BudgetPanel.tsx          # 카테고리별 예산 사용 현황 + 수정(톱니바퀴)
   │   ├─ CategoryModal.tsx        # 카테고리 추가/수정(이름·색상·예산) 모달
   │   ├─ RecurringPanel.tsx       # 고정거래 관리(접힘 섹션)
   │   ├─ RecurringModal.tsx       # 고정거래 규칙 추가/수정 모달
   │   ├─ InquiryForm.tsx          # 문의 작성 폼(제목·내용·글자 수)
   │   ├─ InquiryList.tsx          # 내 문의 목록(누르면 내용 펼침)
   │   └─ MonthNavigator.tsx       # 이전/다음 월 이동
   └─ styles/
       ├─ index.css            # 진입 — @import "tailwindcss" + @theme 매핑
       └─ tokens.css           # 디자인 토큰(Source of Truth)
```

새 파일을 추가할 때는 위 구조를 따를 것. 예: 새 재사용 컴포넌트는 `src/components/`,
**새 화면은 `src/screens/`에 만들고 `src/app/<route>/page.tsx`는 그것을 렌더하는 얇은 래퍼만 둔다**,
새 집계 로직은 `src/hooks/`. import는 `@/` alias를 쓴다.

## Data Model (`src/types/index.ts`)
```ts
type TxType = 'income' | 'expense';
type PaymentMethod = 'cash' | 'check' | 'credit';  // 지출 전용

interface Transaction {
  id: string;
  type: TxType;
  amount: number;                // 원 단위 정수
  category: string;              // Category.id 참조
  date: string;                  // ISO 'YYYY-MM-DD'
  memo?: string;
  method?: PaymentMethod;        // 없으면 '미지정'
  installmentMonths?: number;    // 신용카드 전용. 2 이상이면 할부
  recurringId?: string;          // 반복 규칙이 자동 생성한 거래면 그 규칙 id
}

interface RecurringRule {        // 매월 반복되는 고정 수입/지출. 주기는 '매월'만 지원
  id: string;
  type: TxType;
  amount: number;
  category: string;
  method?: PaymentMethod;
  dayOfMonth: number;            // 1~31, 그 달에 없는 날이면 말일로 보정
  memo?: string;
  startMonth: string;            // 'YYYY-MM'부터 적용
  active: boolean;
  generatedMonths: string[];     // 이미 생성한 달 — 중복 생성 방지
}

interface Category {
  id: string;
  name: string;
  type: TxType;
  color: string;                 // 차트용
}

interface Budget {
  categoryId: string;
  month: string;                 // 'YYYY-MM'
  limit: number;
}
```
`method`·`installmentMonths`·`recurringId`는 모두 **선택적**이다 — 필드가 없는 기존 localStorage
데이터도 그대로 동작해야 하므로 필수로 바꾸지 않는다.

## Architecture Rules
- **상태 관리**: 전역 상태는 `LedgerContext` + `useReducer`만 사용한다. 액션 이름:
  `LOAD / ADD_TX / UPDATE_TX / DELETE_TX / SET_BUDGET / ADD_CATEGORY / UPDATE_CATEGORY /
  DELETE_CATEGORY / ADD_RULE / UPDATE_RULE / DELETE_RULE / SYNC_RECURRING`.
- **저장 방식**: 액션마다 저장한다(예전처럼 상태 전체를 useEffect로 저장하지 않는다).
  화면에 먼저 반영하고(낙관적 업데이트) 뒤에서 저장하며, 저장이 실패하면 역방향 액션 대신
  `loadAll()`로 통째로 다시 불러와 덮어쓰고 토스트로 알린다. Context는 `status`
  (`loading/ready/error`)를 노출하고 `AppShell`의 `LedgerGate`가 로딩·실패 화면을 담당한다.
- **저장소 계층**: 데이터 저장·조회는 반드시 `storage/repository.ts`를 통해서만 한다.
  `getRepository('local' | 'server')`가 localStorage 구현과 fetch 구현 중 하나를 돌려주며,
  모든 메서드는 비동기다. 컴포넌트나 훅에서 `localStorage`나 `fetch('/api/...')`를 직접 부르지 않는다.
- **반복거래 계산**: `utils/recurring.ts`의 순수 함수가 원본이다. 로컬 구현은 이 함수를 직접 쓰고,
  서버는 `/api/recurring/run`이 같은 규칙을 수행한다 — 한쪽만 고치지 않는다.
- **카테고리 접근**: 카테고리는 편집 가능한 영속 상태다. 컴포넌트/훅은 `constants`의 정적 목록이 아니라
  `hooks/useCategories`(`all/byType/byId/nextColor` + CRUD)를 통해 접근한다. `DEFAULT_CATEGORIES`는
  최초 시드 용도로만 쓴다.
- **집계/통계 로직**: 컴포넌트 내부에서 직접 계산하지 않고, `hooks/` 아래 `useMemo` 기반 커스텀 훅으로 분리한다.
- **반복거래 멱등성**: 자동 생성 거래의 id는 `규칙id__YYYY-MM` 결정적 값이고, 생성한 달은 규칙의
  `generatedMonths`에 기록한다. 같은 달을 두 번 만들지 않고, 사용자가 자동 생성분을 지워도 되살아나지 않는다.
- **서버/클라이언트 경계**: `src/app/`은 기본 서버 컴포넌트다. 상태·이벤트·브라우저 API를 쓰는 컴포넌트에는
  `'use client'`를 명시한다(`AppShell`, `LedgerContext`, 대부분의 `components/`·`screens/`).
- **독립 전체화면 라우트**: 자체 헤더/내비/푸터를 가진 완결형 화면은 `(shell)` 그룹 **밖**에 둔다
  (현재 `/desk`). 공통 셸·전역 Context는 물론 세션·DB 조회도 거치지 않아 정적으로 남는다.
  ~~`AppShell`의 `BARE_ROUTES` 배열에 등록~~ — 런타임 분기로는 레이아웃이 이미 한 서버 작업을
  되돌릴 수 없어서 라우트 그룹으로 바꿨다.
- **서버에서 읽고 넘기기**: 로그인 사용자에게 필요한 데이터는 `(shell)/layout.tsx`가 서버에서 읽어
  props로 내린다. 클라이언트에서 `useEffect` + `fetch`로 첫 데이터를 가져오지 않는다 — 로그인 확인과
  데이터 조회가 순서대로 쌓여 빈 화면이 길어진다.
- **서버가 그리는 화면에 '지금 시각'을 넣지 않는다**: 서버가 그린 시각과 브라우저가 붙는 시각은
  반드시 어긋나 하이드레이션 오류가 난다. 초 단위 값은 마운트 후에 채운다(`TodaySpendingCard` 참고).
- **'오늘'은 반드시 `utils/dateRange`의 `todayISO`/`currentMonth`로 구한다.** `new Date()`로
  직접 날짜를 만들면 실행 환경 시간대를 타서, UTC로 도는 배포 서버와 한국 브라우저가
  서로 다른 날짜를 그린다. 두 함수는 항상 한국 시간으로 계산한다.

## Figma 시안 (`/desk`)

`/desk`는 피그마 시안을 이식한 화면이다. **시안이 Source of Truth이므로 눈대중으로 고치지 말고 항상 노드를 읽어서 대조한다.**

- **fileKey**: `OjcyAOZ0bY7bFhQxGKaQig` (파일명 "메모장")
- **nodeId**: `685:1814` (프레임 "Main_on", 360×2860)
- URL: `https://figma.com/design/OjcyAOZ0bY7bFhQxGKaQig/메모장?node-id=685-1814`
- 조회: Figma MCP `get_figma_data`(레이아웃·텍스트·색) / `download_figma_images`(아이콘·사진 에셋)

**시안에 없는 것을 지어내지 않는다.** `get_figma_data`는 벡터 아이콘의 도형 데이터를 주지 않는다.
아이콘이 필요하면 `download_figma_images`로 실제 에셋을 받는다. 노드에 없는 요소(아이콘·장식·문구)를
"있을 법하니까" 추가하지 않는다 — 시안에 그 자식 노드가 없으면 화면에도 없어야 한다.
어떤 이유로든 시안대로 못 옮긴 부분이 생기면 임의로 메우지 말고 **먼저 사용자에게 알린다.**

## Styling Rules
- **색상은 디자인 토큰만 사용한다**: `src/styles/tokens.css`(Source of Truth)에 정의된 토큰의 Tailwind
  유틸리티(`bg-primary`, `text-income` 등)만 쓰고, HEX/`rgb()` 하드코딩이나 Tailwind 기본 팔레트
  (`text-red-500` 등)를 쓰지 않는다. 필요한 색이 없으면 `tokens.css`에 토큰을 먼저 추가한다.
- **라이트 전용**: 다크 모드는 지원하지 않기로 확정했다. 토큰은 `:root` 하나만 둔다.
- 도메인이 다른 데모 화면은 별도 네임스페이스 토큰을 쓴다(예: `/desk`의 `--desk-*`).
- 타이포그래피/레이아웃/텍스트 색상 등 전체 디자인 가이드는 `docs/design-system.md` 참조.

## Commands
- `npm run dev` — 개발 서버 실행 (`next dev`, Turbopack)
- `npm run build` — 프로덕션 빌드 (`next build`)
- `npm start` — 빌드 결과 실행
- `npm run lint` — oxlint
- `npx tsc --noEmit` — 타입 체크만
- `npm run db:push` / `db:migrate` / `db:studio` — Prisma 스키마 반영 / 마이그레이션 / 스튜디오
- `postinstall`에서 `prisma generate`가 자동 실행된다(`src/generated/prisma`)

## Environment
- 비밀값은 `.env.local`에만 둔다. `.env`도 커밋 금지(`.env.example`만 커밋).
- 필요한 키: `DATABASE_URL`(풀링) / `DATABASE_URL_UNPOOLED`(논풀링) / `AUTH_SECRET` /
  `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`
- **시간대 환경변수는 두지 않는다.** '오늘'의 기준은 `utils/dateRange.ts`에 한국 시간으로
  못박혀 있어 서버가 어느 시간대로 돌든 결과가 같다. (Vercel은 `TZ`를 예약어로 막아둔다.)

## Docs
의미 있는 변경/결정은 아래에 누적 기록한다.
- `docs/changelog.md` — "날짜 — 무엇을 바꿨는지" 최신순. 과거 항목은 그 시점의 사실이므로 보존하고 새 항목을 얹는다.
- `docs/decisions.md` — "배경 / 대안 / 결정 이유" 최신순. 뒤집힌 결정은 지우지 말고 접은 이유를 남긴다.
- `docs/design-system.md` — 디자인 가이드
- `docs/migration-plan.md` — Vite → Next.js 마이그레이션 체크리스트(Phase 8~9 미완)
- `docs/tasks.md` — 대기 중 과제
- `docs/api-inquiries.md` — 문의하기 API 규격(백엔드 인계용)

## Workflow Rules

작업 지시를 받으면 다음 순서를 따른다.

1. **지시 확인 및 검토**
   - 요청받은 작업을 바로 시작하기 전에, 더 나은 접근 방식이 있다면
     제안하고 사용자 확인을 받는다.
   - 명백히 지시대로만 하면 되는 단순 작업은 이 단계를 생략해도 된다.

2. **작업 수행**
   - 확인된 방향대로 구현한다.

3. **커밋 여부 확인**
   - 작업이 끝나면 커밋 여부를 먼저 물어본다. 자동으로 커밋하지 않는다.

4. **브랜치 확인**
   - 커밋을 원하면, 현재 브랜치가 맞는지 확인한다.

5. **커밋**
   - 확인 후 커밋한다. 커밋 메시지는 Conventional Commits 형식
     (feat/fix/refactor/docs/style 등)을 따른다.

6. **푸시 여부 확인**
   - 커밋 후 바로 푸시하지 않는다. 푸시할지 다시 한번 확인받은 후에만 푸시한다.

7. **compact 준비**
   - 푸시까지 끝나면 따로 말하지 않아도 무조건 compact 준비까지 한다.
   - 메모리(진행 중 작업 파일 + `MEMORY.md` 색인)에 이번 커밋 해시, 사용자 결정, 시안과 다르게 처리한 점,
     다음 후보를 적어 두고, 작업 트리가 깨끗한지 확인한 뒤 "compact 하셔도 된다"고 알린다.
