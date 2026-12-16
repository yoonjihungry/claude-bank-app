# 공유데스크 컴포넌트 (`/desk`)

공유데스크 화면에서 쓰는 공용 컴포넌트 규격이다. 코드는 `src/components/desk/`에 있고,
`/desk/components`(PC 전용 레이아웃, 모바일 크기 컴포넌트는 360 프레임)에서 실제로 렌더된 모습을 볼 수 있다.
페이지는 위쪽 그룹 탭으로 나뉜다 — 기본(아이콘·배지·타이틀·구분 띠) / 버튼(버튼·하단 고정 버튼) /
선택·입력(칩·토글·약관 동의·입력창) / 이동(앱바·탭·하단 탭바·페이지 이동) / 콘텐츠(이용내역 카드·자주 묻는 질문).
보던 그룹은 주소 해시(`#basic` 등)로 남아 새로고침해도 유지된다.

- 기준: 사용자가 준 **컴포넌트 시트 이미지**(2026-12-16, 1배율 360폭)를 픽셀로 측정한 값이다.
  시트와 디자인 가이드가 다르면 가이드를 우선한다(`decisions.md` 2026-12-15).
- 색은 전부 `--desk-*` 토큰(`src/styles/tokens.css`)이다. 아래 표의 HEX는 참고용이다.
- 기존 화면 교체는 3단계로 나눠 진행한다.
  - 1단계(완료): 아이콘·앱바·버튼·하단 고정 버튼(하단 탭바도 이때 앞당겨 적용). 화면에서 `BottomCTA`는 `homeIndicator={false}`로 쓴다(웹이라 홈 막대를 그리지 않음).
  - 2단계: 칩·배지·탭·토글·입력창·약관 동의 / 3단계: 이용내역 카드·페이지 이동·구분 띠.
  - 화면에 남겨 둔 로컬 아이콘: 알림 종(빨간 점이 있음), 지도 버튼 핀(구멍 색이 버튼 바탕색),
    외곽선 핀·필터·반짝이·체크 네모·비교 담기(+ 채움) — 시트에 같은 모양이 없다.

## 아이콘 — `icons.tsx`

24×24 격자, 선 1.6, `currentColor`. 크기는 `className="size-6"`, 색은 `text-desk-*`로 준다.

| 이름 | 용도 |
|---|---|
| `HomeIcon` `SearchIcon` `HeartIcon` `CalendarIcon` `UserIcon` | 하단 탭바 |
| `ArrowLeftIcon` `CloseIcon` `ResetIcon` `ShareIcon` | 앱바 |
| `PinFilledIcon` `LocateIcon` `BuildingIcon` `ListIcon` | 지도·오피스 |
| `ClearIcon` | 입력 지우기 (원 색 = 글자색, X는 흰색) |
| `CheckCircleIcon` | 동의 체크 (원 색 = 글자색) |
| `ChevronUp/Down/Left/RightIcon` | 펼침·이동 |
| `RefreshIcon` `BellIcon` `PlusCircleIcon` `InfoIcon` `CheckIcon` `PlusIcon` | 기타 |
| `ImagePlaceholderIcon` | 사진 자리 (시트에는 없다. 실제 사진 전까지 사용) |

> 시트 이미지를 보고 그린 근사치다. 피그마에서 SVG를 받으면 path만 교체한다.

## 버튼 — `Button.tsx`

`<Button variant size pressed?>`

| size | 높이 | 글자 | 라운드 |
|---|---|---|---|
| `L` | 52 | 16 SemiBold | 12 |
| `M` | 44 | 13 SemiBold | 12 |

| variant | 배경 | 글자 | 비고 |
|---|---|---|---|
| `primary` | brand #EB601C | 흰색 | 누르면 `brand-pressed` #CE5419 |
| `subtle` | brand-subtle #FCE7DC | brand | |
| `disabled` | border-default #EEEEEE | placeholder #949494 | `disabled` 속성을 줘도 이 모양 |
| `outline` | 흰색 + 선 #DDDDDD | secondary #333 | |
| `danger` | status-error #D01F3C | 흰색 | |

`pressed`는 미리보기에서 눌린 상태를 고정해 보여주는 용도다.

### 하단 고정 버튼 — `BottomCTA`

- 좌우 여백 20, 위 16. 아래는 홈 인디케이터 영역(34, 막대 128×5)이다.
- 버튼 1개: `primary`만 준다. `links`를 주면 버튼 아래에 12px 텍스트 링크 줄이 붙는다.
  링크 사이는 세로선으로 나누고, 마지막 항목만 굵게 #1A1A1A, 나머지는 caption #757575이다.
- 버튼 2개: `secondary`를 주면 왼쪽에 테두리 버튼(폭 100), 오른쪽에 주요 버튼(나머지 폭)이 놓인다. 간격은 8이다.

## 배지 — `Badge.tsx`

`<Badge kind>텍스트</Badge>` — 높이 20, 좌우 6, 라운드 4, 11 SemiBold.

| kind | 예 | 배경 | 글자 |
|---|---|---|---|
| `basic` | BASIC | grade-basic-soft #F1F1F1 | grade-basic #666666 |
| `standard` | STANDARD | status-info-soft #E9F1FB | status-info #34659A |
| `premium` | PREMIUM | grade-premium-soft #FDF0DD | grade-premium #965408 |
| `neutral` | 신규 · 접수 완료 | #EEEEEE | tertiary #555 |
| `verified` | 검증 사장님 | status-success-soft #E6F5EF | status-success #14734F |
| `top` | TOP 사장님 | brand | 흰색 |
| `warning` | 주의필요 | status-error-soft #FDF2F2 | status-error |
| `suspended` | 정지 | status-suspended #2C3A4B | 흰색 |
| `dark` | 즉시 입주 | secondary #333 | 흰색 |
| `progress` | 처리 중 | brand-subtle | brand |

`gradeKind('PREMIUM')`은 등급 문자열을 kind로 바꿔 준다.

## 칩 — `Chip.tsx`

`<Chip state size onClick>` — 라운드 999, 선 1px.

| size | 높이 | 글자 | 좌우 |
|---|---|---|---|
| `L` | 36 | 14 Medium | 16 |
| `S` | 32 | 13 Medium | 14 |

| state | 배경 | 선 | 글자 | 쓰는 곳 |
|---|---|---|---|---|
| `default` | 흰색 | #EEEEEE | #555 | 미선택 |
| `weak` | brand-weak (#FCE7DC 40%) | brand-subtle #FCE7DC | brand | 다중 선택 필터 |
| `solid` | brand | brand | 흰색 SemiBold | 단일 선택 강조 |

## 탭 — `Tabs.tsx`

`<Tabs items value onChange fill?>` — 높이 44, 16px.

- 선택된 탭은 #1A1A1A SemiBold이고 밑줄이 2px #1A1A1A이다.
- 선택 안 된 탭은 quaternary #6B6B6B이고 밑줄이 1px #EEEEEE이다.
- `fill`이면 가로 전체를 항목 수로 나눈다. 아니면 글자 폭(최소 64)만 쓴다.

## 토글 — `Toggle.tsx`

- `<Toggle checked onChange label?>`: 46×27, 흰 원 23.
  꺼짐이면 바탕이 #DDDDDD, 켜짐이면 brand다.
- `<ToggleRow label checked onChange>`: 높이 60. 글자는 14 #333, 토글은 오른쪽 끝에 놓인다.

## 입력창 — `TextField.tsx`

`<TextField error? action? onAction? disabled? …input속성>` — 밑줄형, 높이 52 + 선 1px, 16 Regular.

| 상태 | 모양 |
|---|---|
| 기본 | 밑줄 #DDDDDD, placeholder #949494, 입력값 #1A1A1A |
| `error` | 밑줄 #D01F3C |
| `disabled` | 전체 투명도 40% |
| 포커스 | **시트에 없다.** 기본 밑줄을 그대로 둔다 |

오른쪽 인증 버튼(`action`)은 높이 26, 라운드 999, 12 SemiBold이다.

| action | 문구 | 배경 / 글자 |
|---|---|---|
| `request-off` | 인증 요청 | #EEEEEE / #949494 (누를 수 없음) |
| `request` | 인증 요청 | #333 / 흰색 |
| `done` | 인증 완료 | brand-subtle / brand |

### 폼 필드 — `FormField`

- `<FormField label required? message? error? …TextField속성>`
- 라벨은 13 SemiBold #333이다. 필수면 뒤에 brand 색 `*`가 붙는다.
- 입력창 아래 `message`는 12px이다. 기본은 #333, `error`면 #D01F3C다.

## 앱바 — `AppBar.tsx`

`<AppBar title? titleLeft? onBack? right? search?>` — 높이 56, 좌우 여백 20, 아이콘 24.

- 타이틀은 16 SemiBold로 화면 가운데에 놓는다. `titleLeft`이면 16 Bold로 왼쪽에 놓는다.
- `search={{ value, onClear }}`를 주면 타이틀 대신 검색창이 들어간다.
  검색창은 높이 40, 라운드 999, bg-subtle이고 글자는 14 SemiBold다.
- `right`에는 미리 만든 조각을 넣는다.
  - `AppBarActions.LikeShare`: 하트 + 공유
  - `AppBarActions.Text`: 12px #6B6B6B 글자
  - `AppBarActions.Reset`: 초기화
  - `AppBarActions.Close`: 닫기

시트의 8가지 변형:

| 변형 | 코드 |
|---|---|
| 뒤로 | `onBack` |
| 뒤로 + 하트·공유 | `onBack right={<LikeShare/>}` |
| 뒤로 + 타이틀 | `onBack title` |
| + 수정영역 | `onBack title right={<Text label="수정영역"/>}` |
| + 새로고침 | `onBack title right={<Reset/>}` |
| 뒤로 + 검색창 | `onBack search` |
| 왼쪽 타이틀 | `title titleLeft` |
| 타이틀 + 닫기 | `title right={<Close/>}` |

## 하단 탭바 — `TabBar.tsx`

`<TabBar active onChange?>` — 5칸: 홈 / 검색 / 좋아요 / 이용 내역 / 마이페이지.

- 칸마다 아이콘 24, 라벨 11이다.
- 선택된 칸은 brand SemiBold, 나머지는 #1A1A1A다.
- 한 칸만 쓸 때는 `<TabBarItem label Icon active?>`를 쓴다.

## 타이틀 — `TitleBlock.tsx`

`<TitleBlock title sub? size>`

| size | 제목 |
|---|---|
| `L` | 24 Bold |
| `M` | 20 Bold |
| `S` | 16 Bold |

서브문구는 14 #6B6B6B이고 제목 아래 8 간격으로 붙는다.

### 구분 띠 — `SectionDivider`

화면 폭 전체에 높이 10, bg-subtle #F8F8FA. 큰 섹션 사이에 쓴다.

## 이용내역 카드 — `UsageCard.tsx`

`<UsageCard date status notice? office desk start end actions? onDetail? onAction?>`

위에서부터 다음 순서로 놓인다.

1. 날짜(18 Bold)와 오른쪽 `상세 정보` 링크(13, 밑줄)
2. 상태(13 SemiBold brand) | 안내(13 #555)
3. 썸네일 60(라운드 8)과 오피스·데스크 이름(16 SemiBold, 두 줄)
4. 이용 기간 박스: 높이 64, 라운드 12, bg-subtle, 두 칸.
   라벨은 12 #757575, 값은 14 SemiBold다.
5. `actions=[왼쪽, 오른쪽]`: Medium 버튼 2개(테두리 + 주요)를 1:1로 놓는다.

## 약관 동의 — `Agree.tsx`

- `CheckCircle`: 24 영역에 18 원 + 흰 체크. 꺼짐 border-strong #DDDDDD / 켜짐 brand.
- `<AgreeAll label checked onChange>`: 높이 40, 18 Bold #1A1A1A, 원과 글자 간격 8, 아래 1px #DDDDDD 선.
- `<AgreeRow label checked onChange onView?>`: 높이 40, 14 #333, 원과 글자 간격 14.
  `onView`를 주면 오른쪽에 약관 보기 화살표(24, #949494)가 붙는다.
- 전체 동의 상태는 부모가 계산한다(항목이 모두 켜졌는지). 컴포넌트는 그리기만 한다.

## 페이지 이동 — `Pagination.tsx`

`<Pagination page total onChange>`

- 이전·다음 버튼 40×32, 1px #EEEEEE 테두리, 라운드 8, 버튼과 숫자 간격 16.
- 화살표는 #333. 첫 페이지의 이전, 마지막 페이지의 다음은 #DDDDDD로 비활성.
- 가운데 `01 / 03`: 현재 쪽 14 Medium #333, `/`와 전체 쪽 #949494. 두 자리로 맞춘다.

## 자주 묻는 질문 — `Faq.tsx`

`<FaqList items={[{ q, a }]} defaultOpen?>` — 한 번에 하나만 펼친다.

- 질문 행: 위아래 20, Q 원 24(접힘: bg-subtle 바탕에 #555 글자 / 펼침: brand 바탕에 흰 글자), 간격 12,
  질문 16 SemiBold(접힘 #333 / 펼침 brand), 오른쪽 화살표 20 #949494(아래·위).
- 답변: bg-subtle 박스, 라운드 12, 안쪽 16, 14 #555, 줄높이 1.5.
- 질문 사이: 1px #EEEEEE 선 + 간격 20.
- 시트 답변은 같은 폭에서 한 줄에 더 많이 들어간다(자간이 조금 좁은 듯). 자간 값은 시트에서 확인되지 않아 기본값으로 뒀다.

## 시트에서 새로 딴 토큰

| 토큰 | 값 | 쓰는 곳 |
|---|---|---|
| `--desk-brand-pressed` | #CE5419 | 눌린 버튼 (가이드의 brand/strong이 기본색과 같아서 따로 둠) |
| `--desk-status-error-soft` | #FDF2F2 | 주의필요 배지 |
| `--desk-grade-basic` / `-soft` | #666666 / #F1F1F1 | BASIC 배지 |
| `--desk-grade-premium` / `-soft` | #965408 / #FDF0DD | PREMIUM 배지 |
| `--desk-status-suspended` | #2C3A4B | 정지 배지 |
| `--desk-status-success-soft` | #E6F5EF | 기존 추정값을 시트 값으로 교체 |
| `--desk-status-info-soft` | #E9F1FB | 기존 추정값을 시트 값으로 교체 |
