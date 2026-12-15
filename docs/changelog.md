# CHANGELOG

의미 있는 변경 사항을 "날짜 — 무엇을 바꿨는지" 형식으로 최신순으로 기록한다.

## 2026-12-15 — 내역 화면 상단 검색창 + CSV 내보내기

- 검색창: 필터 시트 안에 숨어 있던 메모 검색을 내역 화면 맨 위로 꺼냈다. 메모와 **카테고리 이름**을
  찾고, 대소문자·앞뒤 공백을 무시한다(`useTransactions`). 검색하는 동안에는 기간 제한을 풀어
  전체 기간에서 찾고, 검색어를 지우면 보던 달로 돌아간다. 요약 카드 라벨은 "'검색어' 검색 결과 · 전체 기간".
  필터 시트의 메모 검색칸은 지웠고, 시트의 '초기화'는 검색어를 남긴다.
- CSV 내보내기: 요약 카드의 '내보내기' 버튼이 지금 보이는 목록(필터·검색 적용 결과)을 CSV로 내려받는다.
  열은 날짜·구분·카테고리·금액·결제수단·할부(개월)·메모·고정거래. 엑셀 한글 깨짐 방지 BOM,
  `= + - @`로 시작하는 값은 `'`를 붙여 수식 실행을 막는다(`utils/csv.ts`). 0건이면 버튼이 꺼진다.
  파일명은 `가계부_{YYYY-MM | YYYY-MM-DD | 검색_검색어 | 전체}.csv`.

## 2026-12-11 — 문의하기 API 추가(`/api/inquiries`, DB 없이 서버 메모리 저장)

- `GET`(내 문의 최신순)·`POST`(접수, 201) 라우트. 세션 검사(401)와 제목 1~100자·내용 1~2000자 검증(400)은
  완성 상태이고, 저장만 `lib/inquiryStore.ts`의 서버 메모리다(재시작 시 사라짐). 규격은 `docs/api-inquiries.md`.
- 가짜 관리자 답변을 화면 타이머에서 서버로 옮겼다 — 접수 5초 뒤 GET 응답에 답변이 붙는다.
- 화면: 가짜 제출 → 실제 API 호출. 첫 목록은 `page.tsx`가 서버에서 읽어 넘기고, 답변 대기 중인 문의가
  있는 동안 3초마다 목록을 다시 받아 답변을 반영한다(모두 답변되면 멈춤). 서버 400 메시지는 폼에 그대로 표시.
- `Inquiry`/`InquiryAnswer` 타입을 `types/index.ts`로, 글자 수 한도를 `constants/inquiries.ts`로 옮겨 폼·API가 공유.
- 백엔드 작업은 `inquiryStore`의 두 함수 본문만 Prisma로 바꾸고 가짜 답변을 지우면 된다.

## 2026-12-11 — 마이페이지 문의하기 화면 추가(로그인 전용, 화면만 — 저장 없음)

- `/mypage` 프로필 카드 아래 '문의하기' 행 → `/mypage/inquiry`. 제목·내용만 써서 보낸다.
- 로그인 여부는 `useSession`으로 판단. 비로그인이면 폼 대신 로그인 안내(`LoginSheet`).
- 제출은 `storage/inquiries`의 가짜 제출(네트워크·DB 없음)이고, 보낸 문의는 같은 화면 '내 문의'
  목록에 화면 상태로만 쌓인다(새로고침하면 사라짐). 백엔드를 붙일 때는 `submitInquiry`만 바꾼다.
- 답변 표시: 목록 행에 '답변 대기/답변 완료' 뱃지, 펼치면 내 문의 아래에 '관리자 답변' 블록(없으면 대기 안내).
  답변은 제출 약 5초 뒤 도착하는 가짜 답변(`waitForAnswer`, 화면을 떠나면 abort). 백엔드에선 목록 재조회로 교체.

## 2026-08-12 — 공유데스크 결과 화면 정렬·필터를 바텀시트로

결과 화면(`/desk/results`)에서 정렬·필터를 누르면 둘 다 `/desk/search`(지역 포함 전체 화면)로
이동해 시안과 달랐다. 시안대로 결과 위에 뜨는 바텀시트로 바꿨다(새 라우트 없이 모달).
- 정렬 바텀시트: 최신순/가격 낮은 순/가격 높은 순/신뢰도 높은 순/평점 높은 순. 현재 정렬은 굵은
  오렌지 + 체크, 고르면 즉시 반영·닫힘. 정렬을 실제로 적용 — 가격 낮은/높은 순만 재정렬하고
  최신순·신뢰도·평점은 정렬축 필드가 없어 원래 순서 유지(등급·신뢰·편의시설 미반영과 같은 이유).
- 필터 바텀시트: 지역 없이 데스크 등급·사장님 신뢰 등급·가격 범위·편의시설·정렬 + 하단 고정 초기화/검색.
  시트에서 바꾸면 검색 화면과 같은 방식으로 즉시 반영·저장(deskSearchStore).
- 공통 컨트롤 추출: `deskFilterControls.tsx` 신규(Pill·PriceRange·SectionHead·TrustRow + 상수).
  `/desk/search`와 필터 시트가 같이 쓴다 — 가격 듀얼 슬라이더 로직을 두 벌로 두지 않기 위해.
- 정렬 라벨 정리: 시안대로 `최신 순` → `최신순`(deskSearchStore 기본값·정렬 목록).

## 2026-08-12 — 공유데스크 상세/신청서가 클릭한 항목을 반영(오피스명 고정 제거)

상세·신청서의 오피스명·데스크·금액이 시안값으로 하드코딩돼 있어 클릭한 항목과 무관했다. 이를 실제
선택값으로 흐르게 바꿨다.
- `deskSelectionStore.ts`(sessionStorage) 신규: 목록에서 클릭한 오피스/데스크 선택을 상세·신청서로
  넘긴다(필터 저장소 deskSearchStore와 같은 방식).
- 결과 목록: 데스크 카드·오피스 카드 클릭 시 선택(오피스명·데스크·주소·가격·보증금·등급)을 저장 후 이동.
- 오피스 상세: 제목·주소·공간 안내 문구의 오피스명을 선택값으로. 데스크 카드 클릭 시 그 오피스로 선택 저장.
- 데스크 상세: 히어로 데스크·오피스 바로가기·주소를 선택값으로. '해당 오피스 데스크'에서 다른 데스크를
  고르면 같은 라우트라 재이동 대신 히어로를 즉시 교체.
- 신청서 작성: 오피스명·데스크·월 이용료·보증금을 선택값으로, 결제 금액 = 월 이용료 + 보증금으로 계산
  (기존 시안 고정값 220,000/94,000/294,000 → 선택 데스크 기준으로 동적).

## 2026-08-12 — 공유데스크 신청서 작성 화면 추가

`/desk/apply`(`DeskApplyPage`) 신규: 데스크 상세의 `신청하기`로 진입하는 신청서. 첨부 시안을 옮겼다.
- 예약 정보(오피스명·데스크) → 이용 정보(이용 시작일·이용 기간(개월 수) select·사장님께 전달할 내용 textarea)
  → 결제 정보(월 이용료·보증금·결제 금액) → 하단 고정 `신청하기`. 섹션 사이 회색 밴드.
- 데스크 상세(`DeskDetailPage`)의 `신청하기` → `/desk/apply` 연결.
- 오피스명은 시안 표기 그대로 `더블에스코어 신논현점`을 넣었다(데스크 상세의 `허브스페이스 잠실점`과 다르나
  시안이 그러함 — 데모 샘플 값).

## 2026-08-12 — 공유데스크 데스크 상세 분리(오피스 상세와 구분)

데스크 리스트에서 데스크를 클릭할 때의 상세를 오피스 상세(`/desk/office`)와 다른 화면으로 분리했다.
- `/desk/desk`(`DeskDetailPage`) 신규: 단일 데스크 중심 상세. 사진(2/5) → TOP·등급·이름·가격(원/월)·보증금·
  즉시입주 안내 → 오피스 바로가기 박스(→ `/desk/office`) → 이용 규정(이용 가능 시간·주차·취소/환불) →
  위치 정보(주소·지도 플레이스홀더) → 해당 오피스 데스크 목록 → 하단 고정 `신청하기`. 탭 없음.
- 라우팅 분리: 검색 결과의 데스크 카드·오피스 상세의 데스크 카드는 `/desk/desk`로, 오피스 카드는
  기존대로 `/desk/office`로 이동한다.
- 전부 기존 `--desk-*` 토큰만. 이용 규정·환불 문구는 오피스 상세와 동일 텍스트.

## 2026-08-12 — 공유데스크 이용 내역·상세 내역 추가

`/desk/usage`(`DeskUsagePage`)·`/desk/usage/detail`(`DeskUsageDetailPage`) 신규: 첨부 시안 2장을 옮겼다.
- 내 이용(목록): 헤더(뒤로+제목) → 상태 탭 4개(이용 전/중/완료/취소) → 필터 칩(검토 중/결제 대기) →
  예약 카드(날짜·상세 정보 / 상태·안내 / 오피스·데스크 / 이용 시작·종료일 / 문의·결제 버튼). 카드 사이 회색 밴드.
- 상세 내역: 헤더(뒤로) → 제목 → 예약 정보(오피스명·데스크·이용기간) → 결제 정보(월 이용료·보증금·결제 금액)
  → 하단 고정 결제 버튼. `상세 정보`/`결제`로 목록 → 상세 이동.
- 전부 기존 `--desk-*` 토큰만. 홈·오피스 상세·마이페이지의 하단 탭 `이용 내역`을 `/desk/usage`로 연결.
- 시안값 그대로 반영: 결제 금액 294,000원(월 이용료 220,000 + 보증금 94,000의 합과는 다르나 시안 표기를 따름).

## 2026-08-12 — 공유데스크 마이페이지 추가

`/desk/my`(`DeskMyPage`) 신규: 첨부 시안을 옮긴 마이페이지. 헤더(GONGDE+알림) → 프로필(이름·로그아웃)
→ 이용/찜/후기 요약 카드 → 메뉴 그룹 3개(혜택·결제 / 계정·약관 / 고객 지원, 사이 구분선) → 고객센터
(이메일·운영시간 + 채팅/전화 상담 버튼) → 하단 탭(마이페이지 활성). 전부 기존 `--desk-*` 토큰만 사용.
홈·오피스 상세의 하단 탭 `마이페이지`를 `/desk/my`로 연결해 도달 가능하게 했다.

## 2026-08-12 — 공유데스크 오피스 상세·오피스 뷰·필터 실제 적용

`/desk` 검색 흐름을 이어, 결과 화면에 오피스 뷰와 상세 페이지를 붙이고 필터를 실제로 반영했다.
모두 기존 `--desk-*` 토큰만, 사진은 회색 플레이스홀더. 데이터는 성수/송파 톤의 샘플이다.

- `DeskResultsPage`: '오피스 보기'가 이제 데스크와 다른 가로형 행 리스트(좌 정사각 사진 + 이름·위치·`원~`
  가격)를 보여준다(기존엔 토글만 되고 데스크 목록 그대로였음).
- `/desk/office`(`DeskOfficePage`) 신규: 오피스 상세. 상단 사진(2/5)·TOP·제목·위치 공통 + `데스크 선택`/
  `공간정보` 두 탭. 데스크 선택은 필터바+데스크 카드+더보기+가까운 업무 공간(칩·2열 그리드·페이지네이션),
  공간정보는 공간 안내(+AI 관리 안내)·제공 좌석/인프라/시설·이용 규정·이용 수칙. 결과 카드 클릭 시 진입.
- 필터 실제 적용: 결과 화면이 저장된 필터로 샘플을 거른다 — 지역·가격·등급·즉시입주. 조건에 맞는 게
  0건이면 여기어때식 빈 안내(`선택한 조건에 맞는 공간이 없어요`)를 띄운다. 신뢰등급·편의시설은 카드에
  필드가 없어 아직 미반영.
- 가격 범위: 기본 최소값을 200,000 → 0으로 내려 첫 진입 시 최소·최대 금액이 모두 회색으로 뜨고,
  손잡이를 움직여 값을 지정하면(양 끝값에서 벗어나면) 해당 금액이 검정으로 바뀐다(여기어때식).

## 2026-08-06 — 공유데스크(/desk) 데모에 검색 흐름 3화면 추가

기존 `/desk`(공유데스크 피그마 데모 홈) 위에 사용자 스크린샷 기준 검색 흐름을 새로 붙였다.
모두 `(shell)` 밖 독립 라우트 + 얇은 래퍼(`app/desk/*/page.tsx`) + 화면 본체(`screens/Desk*Page.tsx`)이고,
색은 기존 `--desk-*` 오렌지 토큰만 쓴다(사진은 회색 플레이스홀더).

- `/desk/search`(`DeskSearchPage`): 데스크 찾기 필터. 고정 섹션탭 + 스크롤스파이, 데스크 등급·사장님
  신뢰 등급·가격범위(듀얼 슬라이더)·편의시설·정렬·즉시입주, 하단 초기화/검색 고정바.
- `/desk/region`(`DeskRegionPage`): 지역 선택. 좌 시/도 레일(선택=주황 알약) + 우 세부 지역. 서울은
  시안 그대로, 나머지 시/도는 대표 시·군을 채움(`REGION_DISTRICTS`).
- `/desk/results`(`DeskResultsPage`): 검색 결과 세로 카드 리스트(사진·배지·가격·보증금), 보기 토글·정렬·필터, 지도 플로팅 버튼.
- 흐름 연결: 홈 하단 `검색` 탭 → search → 검색 → results → 필터/정렬 → search. 지역칸 → region → 복귀.
  필터 상태는 `screens/deskSearchStore.ts`(sessionStorage)로 두 화면이 공유해 지역 왕복에도 유지.

## 2026-07-30 — 컬러/레이아웃 리디자인(4a 미니멀 블루)

디자인 handoff(`design_handoff_ledger_color_redesign`)의 4a 안 반영. 이전 "무채색+파랑 #2f6bff"
단색 톤을 흰 배경 + 얕은 회색 표면 + 토스 블루 `#3182f6` 포인트 하나의 미니멀 톤으로 다시 잡음.

- `styles/tokens.css`: `:root` 색 토큰 교체. 배경/카드 순백(`0 0% 100%`), 카드 안 구획은
  `--muted`(`210 20% 98%`) 회색 표면으로, 잉크 `#191f28`·보조 `#8b95a1`, 포인트
  `--primary`/`--accent`/`--ring` = `#3182f6`, 경고·삭제 `#f04452`, 주말 일=레드·토=블루.
  수입/지출/신용은 색 없이 잉크 무채색으로 통일(방향은 +/− 부호·굵기로만). `--kakao`/`--naver`/`--desk-*`는 보존.
- `screens/MyPage.tsx`: 수입/지출/잔액 요약을 3열 그리드(`grid-cols-3`)에서 세로 리스트로 교체.
  좁은 칸에서 큰 금액이 줄바꿈으로 깨지던 문제 해결. `SummaryCell`(가운데 3단) → `SummaryRow`
  (왼쪽 라벨+전월 대비 / 오른쪽 금액, 항목 사이 `divide-y`)로 재작성 — 시안 그대로.

## 2026-07-30 — 네이버 로그인 연동 추가

Google·Kakao에 이어 네이버를 로그인 수단으로 추가. DB 스키마는 provider 범용 구조라 변경 없음.

- `lib/auth.ts`: `Naver` provider 추가. **네이버는 PKCE 미지원 + authorize에 `state` 필수**인데
  Auth.js 기본값이 PKCE를 켜고 state를 빼며 OIDC용 `openid` 스코프를 붙여서, 그대로 두면 네이버가
  `client info invalid`/404("페이지를 찾을 수 없습니다")를 낸다. `checks: ['state']` + 스코프 비움으로
  네이버 규격에 맞춘다. `events.signIn`은 네이버 프로필(`response.nickname`/`name`/`profile_image`)도 훑도록 확장.
- `LoginSheet.tsx`: "네이버로 계속하기" 버튼(초록 `#03C75A` + N 로고). 겸사겸사 상단 💰 브랜드 아이콘 제거.
- `tokens.css`·`index.css`: `--naver` 토큰(카카오처럼 단색 시스템의 의도적 예외).
- `.env.example`: `AUTH_NAVER_ID`/`AUTH_NAVER_SECRET`. 네이버 콘솔 Callback URL에 `/api/auth/callback/naver`
  (로컬·프로덕션) 등록 필요. '개발 중' 상태에선 [멤버관리] 등록 아이디만 로그인되고, 전체 공개는 검수 필요.

## 2026-07-30 — '이번 달 소비'를 청구 기준으로 통일(할부는 회차분만)

메인의 '소비'는 할부 **총액 전체**를 긁은 달에 잡는데(구매 기준), 바로 옆 '카드 청구 예정'은
**이번 달 회차분만**(청구 기준)이라 두 숫자의 기준이 어긋났다. 예) 60만원 6개월 할부 → 소비 60만원 /
청구 10만원. 소비를 청구 기준으로 통일해, 실제 이번 달 빠져나가는 돈과 일치시켰다.

- `useStatistics.ts`: 청구액 계산을 `billForMonth(tx, targetIdx)` 헬퍼로 뽑아, 지출 집계 전체
  (`totalExpense`·`expenseByCategory`·`expenseByMethod`·`budgetUsage`·`avgDailyExpense`·`savingsRate`)를
  청구 기준으로 계산한다. 현금·체크·일시불은 거래한 달에 전액, 할부는 이번 달 회차분만(다른 달에 산
  할부의 이번 달 회차도 포함). `creditBillingTotal`은 이제 `totalExpense`의 부분집합.
- **일별 순액·추이·캘린더(`dailyTrend`/`dailyNet`)는 거래일 기준 유지** — 할부를 미래 날짜로 흩을 수
  없어 실제 거래일을 반영한다. `creditCardTotal`(구매 기준 신용 전액)은 참고용으로 남겨둠.
- 대시보드·예산·통계 화면은 모두 `useStatistics`를 통해 값을 받으므로 컴포넌트 수정 없이 반영된다.

## 2026-07-29 — OAuth 프로필 이름·사진을 로그인마다 동기화

카카오 로그인 후 헤더에 이름이 안 뜨고 '사용자'로 표시되던 문제 수정. PrismaAdapter는 최초 가입
(`createUser`) 때만 프로필을 저장해서, 동의항목(닉네임)을 나중에 켠 기존 계정은 재로그인해도 이름이
빈 채로 남았다.

- `lib/auth.ts`: `events.signIn` 추가 — 로그인마다 OAuth 프로필의 이름·사진을 `prisma.user.update`로
  반영. 구글/카카오의 필드 위치가 달라 `properties.nickname` / `kakao_account.profile.nickname` /
  `name` 순으로, 사진도 `profile_image` / `profile_image_url` / `picture` 순으로 훑는다.

## 2026-07-29 — 카카오 로그인 연동 추가

Google에 이어 카카오(Auth.js Kakao provider)를 로그인 수단으로 추가. DB 스키마는 provider 범용
구조라 변경 없음. `Account` 테이블에 provider만 하나 더 붙는다.

- `lib/auth.ts`: `providers`에 `Kakao` 추가(`AUTH_KAKAO_ID`/`AUTH_KAKAO_SECRET` 자동 인식).
- `LoginSheet`: "카카오로 계속하기" 버튼 추가(`signIn('kakao')`). 카카오 브랜드 규정색(#FEE500)을
  `--kakao`/`--kakao-foreground` 토큰으로 `tokens.css`·`index.css`에 추가 — 앱 단색 시스템의 의도적 예외.
- `.env.example`: `AUTH_KAKAO_ID`(REST API 키)·`AUTH_KAKAO_SECRET`(카카오 로그인 클라이언트 시크릿) 문서화.
- 콘솔: Redirect URI에 `/api/auth/callback/kakao`(로컬·프로덕션) 등록. 이름·아바타는 카카오 동의항목
  (닉네임/프로필 사진)을 켜야 받으며, 안 켜면 이름이 비어 헤더에 '사용자'로 표시된다.

## 2026-07-29 — 프로필 아바타 이미지 깨짐 수정

일부 Google 계정에서 헤더/마이페이지 아바타가 깨진 이미지 아이콘으로 표시되던 문제 수정.

- `HeaderAuth`·`ProfileCard`: 프로필 `<img>`에 `referrerPolicy="no-referrer"` 추가 —
  Google 이미지 서버(`lh3.googleusercontent.com`)가 referrer 붙은 요청에 429를 돌려줘 로드가
  실패하던 것을 회피. 그래도 실패하면 `onError`로 이니셜 아바타 폴백으로 전환(깨진 아이콘 방지).

## 2026-07-29 — 마이·차트 단색화 + 고정거래/디테일 정리 (리디자인 4화면 완료)

무채색+파랑 단색 시스템을 마지막 화면(마이)과 차트까지 적용해, 홈·거래·카테고리·마이 4개 화면 통일 완료.

- `utils/chartColor.ts` 신설(`blueRamp`/`rankedBlueByKey`/`SERIES_EXPENSE·INCOME`): 차트의 여러 색을
  **파랑 한 색의 농담**으로. `CategoryChart` 도넛·`PaymentMethodBar` 스택 = **큰 값일수록 진한 파랑**,
  `MonthlyTrendChart` = 지출 진파랑/수입 연파랑, `DailyTrendChart`는 이미 파랑(카드 테두리만 정리).
- `MyPage`: 프로필·요약·지표 카드 테두리 제거(흰 카드+그림자), 저축률=파랑 강조, 섹션 제목 톤 통일.
  `ProfileCard` 로그인 유도 이모지(👤) → 인라인 SVG.
- 홈 '오늘 소비' 행에 남아 있던 회색 카테고리 아이콘 제거.
- 고정거래(`RecurringPanel`): 무지개 색점 제거 + 개별 테두리 카드 → **통합 카드(구분선)**,
  '고정거래 직접 추가' 버튼 점선 스타일로 정리.
- 예산 미설정 안내 문구 축약("예산 미설정 — 톱니바퀴로…" → "예산 미설정").

## 2026-07-29 — 단색 전환: 앱 전체를 '무채색 + 파랑 하나'로 통일 (+ 카테고리 재구성)

카카오페이 옐로 톤 직후 "무지개색·상태색 때문에 촌스럽다"는 피드백 → 색을 다 빼고 포인트 색
하나로 통일하기로. 후보(블루/청록/인디고) 비교 후 **파랑 #2f6bff** 확정. 토큰 한 곳을 바꿔
앞서 적용한 옐로/청록/초록/빨강을 한 번에 정리했다.

- `tokens.css`: `--primary`·`--accent`·`--ring`·`--warning`·`--hero-*` = `222 100% 59%`(파랑),
  `--accent-foreground` = 흰색. 옐로 accent가 파랑으로 바뀌며 홈·거래의 CTA/FAB/뱃지/진행바가 일괄 전환.
  **의미색 제거**: `--income`·`--expense`·`--credit`를 잉크(`60 20% 9%`)로 통일 → 수입/지출은 색이 아니라
  **+/− 부호로만** 구분. `--destructive`(빨강)만 삭제 등 위험 동작용으로 남김.
- **카테고리 재구성**(`BudgetPage`/`BudgetPanel`): 상단 **'이번 달 예산 사용' 요약 카드** 추가,
  카테고리들을 **한 흰 카드에 줄 목록**으로 통합 — **색점 제거·파랑 단색 진행바·초과는 잉크 태그**,
  상태색(초록/주황/빨강) 미사용. 추가 버튼 파랑. 긴 설명 문단 제거.
- 홈 '오늘 소비' 행의 카테고리 색점도 무채색으로.
- **남은 것**: 마이 페이지 차트(`CategoryChart` 파이·`DailyTrendChart` 등)는 아직 데이터/토큰 색을
  써서, 파랑 한 색의 농담(진하기)으로 정리 예정.

## 2026-07-29 — 거래·홈을 카카오페이 톤으로 리디자인 (옐로 포인트·흰 카드·검정 볼드 숫자)

기존 화면이 "밋밋하다/톤이 안 맞는다"는 피드백으로 카카오페이(kakaopay.com) 톤에 맞춰
거래·홈을 다시 그렸다. 데이터·집계·기능은 그대로 두고 배치·표현만 바꿨다.

- **공통 톤**: 배경 회색(`--background` 220 13% 96%) 위에 **흰 카드 + 그림자**(테두리 지양),
  포인트 = 옐로 `--accent`(#fee500, index.css `@theme`에 `--color-accent(-foreground)` 매핑).
  **옐로는 CTA·FAB·작은 뱃지·진행바 같은 '배경'으로만, 그 위 글자는 근검정(`--accent-foreground`).**
  큰 면을 통째로 노랑으로 칠하지 않는다(홈 히어로 전체 노랑은 반려됨). 금액 = 숫자 크게 + 뒤에 작은 "원",
  지출은 잉크(검정)·수입만 초록. 아이콘은 인라인 SVG. 하단 nav에 위쪽 그림자.
- **거래**: 입력 폼을 상단에서 빼 우하단 **옐로 FAB → 바텀시트**(`TransactionSheet`). 목록은
  **하루=흰 카드 하나**로 묶고(`TransactionGroupList`) 행 탭→수정 시트(삭제 포함). 상단은
  **월 지출 요약 카드 + pill 필터(전체/지출/수입) + '필터'→`FilterSheet`**(기간·금액·검색·고정숨기기
  보존, `FilterBar`에 `bare` prop 추가).
- **홈**: 히어로를 **흰 카드 + 검정 숫자**로(옐로는 뱃지·진행바 작은 포인트만). 히어로 아래
  **빠른 메뉴 4개**(`QuickMenu`: 기록·통계·예산·고정), **'오늘 소비'를 위로**, **'이번 달 한눈에'**
  (`MonthGlanceCard`)로 소비·수입·카드청구를 **한 카드 3줄 요약**(각 줄 탭→상세). 이에 따라
  `IncomeSummaryLine`·`MonthlySpendingCard`·`CreditBillingCard`는 **홈에서 미사용**(파일은 보존 —
  Top3 막대·현금/신용 분해는 추후 '소비' 상세로 이설 여지).

## 2026-07-27 — 본문 폰트를 Pretendard GOV → 표준 Pretendard로 교체

공공기관용 변형인 `pretendard-gov` 대신 표준 `pretendard`를 쓴다. 숫자·일부 글리프가
표준 형태로 바뀐다. `index.css`의 `@import`와 `--font-sans("Pretendard Variable")`,
`layout.tsx` 주석을 갱신하고 안 쓰게 된 `pretendard-gov` 의존성을 제거했다.

## 2026-07-27 — 홈(대시보드) A안 리디자인: 예산 잔액 히어로 + 오늘 내역

홈이 "앱답지 않고 밋밋하다"는 피드백으로 정보 위계를 재구성했다. 데이터·집계는 그대로 두고
배치와 표현만 바꿨다(위=매번 보는 상태 → 아래=궁금하면 보는 상세).

- 구성: **예산 잔액 히어로 → 이번 달 수입(슬림) → 이번 달 소비 → 카드 청구 예정 → 오늘 내역**.
- 신규 `BudgetHeroCard`(쓸 수 있는 돈 = 예산 합계 − 지출, 진행바·격려 뱃지. 예산이 없으면
  '이번 달 소비'로 폴백), `IncomeSummaryLine`, `TodayTransactions`, `HighlightTitle`(형광펜 밑줄 제목).
- `MonthlySpendingCard`: 총액 반복을 빼고 **카테고리 Top3 막대 + 현금·체크/신용(이달 구매) 분해**.
  `CreditBillingCard`: 파스텔 카드·아이콘 칩·"이달 청구" 라벨로 정리.
- 예산 합계는 `useStatistics.budgetUsage`의 limit 합으로 계산(새 집계 훅 없음). 파스텔 톤은 새 색 없이
  기존 시맨틱 토큰의 투명도 유틸(`bg-expense/10` 등)로 내고, 카테고리 색은 데이터(hex)를 그대로 쓴다.
- 홈에서 캘린더(`TransactionCalendar`·`SelectedDayPanel`)와 월 네비게이터를 내렸다(파일은 보존 —
  [decisions.md](decisions.md) 참조). `TodaySpendingCard`는 히어로로 대체돼 미사용.
- nav(하단 탭바)는 `AppShell` 소관이라 이번 변경에서 제외(홈 본문만 교체).

## 2026-07-27 — 마이페이지 보강(계정 카드·핵심 지표·수입 시각화·결제수단)

마이페이지가 지출 위주에다 거래 페이지(카테고리 파이·일자별)와 겹쳐 얇았다. "종합" 성격을 더했다.

- **계정 카드**(`ProfileCard`, 최상단): 로그인 시 아바타·이름·이메일·로그아웃, 비로그인 시
  로그인 유도(눌러 `LoginSheet`). '마이'의 정체성을 채운다.
- **핵심 지표**: 저축률(잔액÷수입)·하루 평균 지출을 요약 아래 2칸으로. `useStatistics`에
  `savingsRate`·`avgDailyExpense`(당월은 오늘까지 경과일, 지난달은 그 달 전체 일수로 나눔) 추가.
- **결제수단별 지출**(`PaymentMethodBar`, 신규): 현금/체크/신용/미지정을 가로 스택 바 + 범례로.
  `useStatistics.expenseByMethod` 집계 추가. 색은 토큰 배정(현금=warning·체크=primary·신용=credit·미지정=회색).
- **수입 시각화**: 최근 6개월 차트(`MonthlyTrendChart`)를 지출만 → **수입·지출 그룹 막대**로 바꾸고
  월 평균 수입/지출을 함께 표시. 카테고리 차트에 **지출/수입 토글**을 달아(`CategoryChart`에 `kind`
  prop, `useStatistics.incomeByCategory` 추가) 수입 카테고리도 본다. `CategoryChart`는 거래 페이지도
  쓰지만 `kind` 기본값이 'expense'라 그쪽은 종전과 같다.

## 2026-07-27 — 마이페이지 일자별 추이에 주차(週) 구간 선택 추가

마이페이지의 "일자별 수입·지출 추이"(막대+누적선 `DailyTrendChart`)는 한 달치를 좁은 폭에
전부 그려 막대·X축 라벨이 겹쳤다. 차트는 그대로 두고 **한 번에 보는 구간을 주 단위로 좁혔다**.

- 차트 위에 `[전체][1주][2주]…` **칩**을 두고, 선택한 주의 날짜만 그래프에 넘긴다. 주는
  7일 블록(1~7 / 8~14 / …)이라 달의 일수에 따라 칩이 4~5개 생긴다. 선택 주가 있으면 제목 옆에
  날짜 범위(예 `7/8 ~ 7/14`)를 캡션으로 보여주고, 그 주에 거래가 없으면 "이 주는 거래가 없어요".
- 기본 선택은 **현재 월이면 오늘이 속한 주**, 과거/다른 달이면 "전체". 월을 넘기면 그 달 기준으로
  다시 잡는다.
- 필터는 마이페이지에서만 하고 `useStatistics`는 손대지 않았다 — 거래 페이지의 같은 차트는
  종전대로 한 달 전체를 그린다.
- 좁은 구간에서 순액 막대와 누적선을 함께 그리니 둘의 스케일이 안 맞아(막대는 하루치, 누적선은
  월 1일부터의 합) 막대가 희미하게 눌려붙고 서로 따로 놀았다. `DailyTrendChart`에 옵션 `lineOnly`를
  더해, 켜면 **막대를 빼고 누적 순액 꺾은선 하나만** 그린다. 마이페이지는 이 옵션을 써 선만 그리고
  (점이 8개 이하일 때만 점별 금액 라벨 표시), 거래 페이지는 기본값(false)이라 막대+선을 그대로 유지한다.

  (앞서 같은 문제를 지출 히트맵 달력으로 풀어봤으나 "원래 그래프가 낫다"는 피드백으로 되돌리고
  구간 선택 방식으로 바꿨다.)

## 2026-07-24 — 도넛 중앙 라벨 위치 · 바텀시트 그림자 누출 수정

배포된 화면에서 눈에 띈 렌더링 버그 두 건을 고쳤다.

- **도넛 중앙 라벨**(`CategoryChart`): 총 지출 텍스트가 도넛 한가운데가 아니라 왼쪽 위로 밀려
  잘려 나왔다. Recharts `<Label>`이 넘겨주는 `viewBox`에서 `cx/cy`를 못 받아 `0`으로 떨어진 탓.
  **SVG `<Label>`을 걷어내고 차트 컨테이너(`relative`) 위 HTML 오버레이**(`absolute inset-0`
  + flex 중앙 정렬, `pointer-events-none`)로 바꿔 좌표 의존을 없앴다. 색도 런타임 `tokenColor`
  대신 토큰 유틸리티 클래스(`text-muted-foreground`/`text-foreground`)를 쓴다.
- **바텀시트 그림자 누출**(`DatePickerField` / `PeriodPickerField` / `LoginSheet`): 닫힌 시트의
  그림자가 하단 탭바 위에 회색 띠로 남았다. 시트는 애니메이션 때문에 닫혀도 마운트된 채
  `translate-y-full`로 밀려날 뿐인데, 그림자가 `0 -10px 40px -12px`로 **위로 퍼지는** 값이라
  몸통만 화면 밖으로 나가고 그림자는 시트 윗변에서 계속 번졌다. 시트 컨테이너가 `z-50`이라
  `z-30`인 탭바를 덮어 더 두드러졌다. **`open`일 때만 그림자를 칠하도록** 고쳤다 — 스크림이 없는
  닫힌 상태에선 그릴 이유가 없다. (`MigrationSheet`는 필요할 때만 마운트돼 해당 없음.)
- 교훈: 상시 마운트되는 오버레이는 **닫힌 상태에서 박스 경계를 넘는 속성**(그림자·아웃라인·필터)이
  새지 않는지 함께 확인한다. transform은 몸통만 옮기고 그림자는 따라 나가지 않는다.

## 2026-07-24 — 마이페이지 그래프 리디자인(둥근 막대·도넛)

학습앱 시안 스타일을 참고해 마이페이지 두 차트의 시각 디자인을 바꿨다. 데이터·집계는 그대로고
표현만 교체했다. (사전 목업으로 방향 확인 후 반영.)

- **최근 6개월 지출**(`MonthlyTrendChart`): 수입·지출 2계열 막대 → **지출 1계열**로 좁히고,
  둥근 pill 막대(`radius={8}`)로 바꿨다. **기준(마지막) 달만 `--primary`로 강조 + 값 말풍선**을
  띄우고 나머지 달은 `--muted` 회색(`<Cell>` per-bar). 차트 아래 **월 평균 지출** 요약 행 추가.
  (섹션 제목도 "최근 6개월 추세" → "최근 6개월 지출".)
- **카테고리별 지출**(`CategoryChart`): 파이 → **도넛**(가운데 뚫고 `<Label>`로 총 지출액 표시),
  하단 기본 범례 대신 **오른쪽 커스텀 범례**(색·이름·비율%).
- **포맷터**(`utils/format`): 좁은 자리용 `formatWonCompact` 추가(만/억 축약, 예 `185만원`).
- 색은 전부 tokens.css 토큰(`tokenColor`)만 사용, 하드코딩 없음.

## 2026-07-24 — 마이페이지(통계) 추가

하단 탭바에 네 번째 탭 **마이**(`/mypage`)를 카테고리 오른쪽에 추가하고, 계정 정보와
통계를 한 화면에 모았다.

- **탭바**(`AppShell`): `UserIcon` 추가, `TABS`에 `/mypage` 등록, 하단 탭 그리드
  `grid-cols-3` → `grid-cols-4`.
- **라우트/화면**(`app/(shell)/mypage/page.tsx` 래퍼 + `screens/MyPage` 신규):
  ① `MonthNavigator`로 기준 월 이동
  ② 이번 달 수입/지출/잔액 요약 + **전월 대비 증감**
  ③ 최근 6개월 추세 · ④ 카테고리별 지출 · ⑤ 일자별 추이.
  (계정 정보/로그아웃은 헤더 아바타 메뉴에 그대로 있어 마이페이지에는 두지 않는다.)
- **집계**(`hooks/useMonthlyTrend` 신규): 기준 월 기준 최근 N개월 월별 수입/지출을 `useMemo`로
  집계해 전월 대비와 추세 차트 데이터를 함께 파생한다(집계는 훅에 둔다는 규칙 준수).
- **추세 차트**(`components/MonthlyTrendChart` 신규): 월별 수입·지출 막대(Recharts,
  `--income`/`--expense` 토큰 색). 카테고리 파이·일자별 추이 차트는 기존 컴포넌트를 재사용한다.

## 2026-07-24 — 네이티브 달력 → 커스텀 날짜/기간 선택기

브라우저 기본 달력(`<input type="date">`·`<input type="month">`의 팝업)은 CSS로 스타일을
못 바꾸고 OS·브라우저마다 모양이 달라, 앱 디자인(토큰 색 + `TransactionCalendar` 스타일)의
커스텀 바텀시트 선택기로 교체했다.

- **거래 추가 날짜 선택기**(`DatePickerField` 신규 · `TransactionForm`): 날짜칸을 네이티브
  `<input type="date">`에서 커스텀 컴포넌트로 바꿨다. 트리거를 누르면 바텀시트(`LoginSheet`와
  같은 스크림·슬라이드·Esc·`useBodyScrollLock` 패턴)가 올라오고, 안에는 `MonthNavigator` +
  대시보드와 같은 달력 그리드(주말색·선택=채운 primary·오늘=옅은 primary)를 그린다. 헤더에
  '오늘' 바로가기, 하단 '취소·완료'. `draft`로 임시 선택 후 완료를 눌러야 확정.
- **내역 필터 기간 선택기**(`PeriodPickerField` 신규 · `FilterBar`): 네이티브
  `<input type="month">`을 **월별/일별 토글** 선택기로 바꿨다. 한 시트 안에서 세그먼트 토글로
  전환 — 월별은 12개월 그리드로 `month`를, 일별은 날짜 달력으로 `date`(+그 달 `month`)를 고른다.
  통계/차트가 `filter.month`를 보므로 일별에서도 그 달 기준이 유지된다. 헤더 바로가기 라벨은
  월별 '이번 달' / 일별 '오늘'. `FilterBar`의 `isActive`·초기화도 `filter.date`까지 반영.
- 두 선택기 모두 '오늘' 계산은 `utils/dateRange`(한국 시간) 기준, 색은 디자인 토큰만 사용.

## 2026-07-24 — 선택일 패널 시안 정합·아코디언 + 거래 목록 월 스코프

- **선택일 패널 시안 정합**(`SelectedDayPanel`·`TransactionList`): 뉴스캐시 시안대로 행을
  다듬었다. 제목은 `메모 · 카테고리` 한 줄, 결제수단 뱃지는 이름 **아래**로(같은 날 앞선 항목에서
  이름 오른쪽으로 옮겼던 걸 시안 기준으로 되돌림), 금액은 `formatSignedWon`으로 `₩` 대신 `원`
  표기 통일(거래 페이지 목록도 함께). `TransactionList`의 `hideColorDot`/`hideDate`는 `flush`
  하나로 합쳤다.
- **선택일 패널 아코디언화**(`SelectedDayPanel`): 헤더의 '닫기'가 섹션을 통째로 없애던 걸,
  헤더를 눌러 본문(요약+내역)을 접었다 폈다 하는 아코디언으로 바꿨다. 캘린더 선택은 유지되고,
  다른 날짜를 고르면 다시 펼친다. 높이는 CSS `grid-template-rows: 0fr↔1fr` 트랜지션으로만 처리.
- **거래 목록 기본 '이번 달'**(`TransactionsPage`): 필터가 비어 전체 기간을 쏟아내 매달 쌓이는
  고정거래로 목록이 지저분하던 걸, 진입 시 이번 달만 보도록 기본값을 `{ month: currentMonth() }`로
  뒀다. 다른 달은 기존 월 선택기로 이동.
- **고정거래 숨기기 토글**(`FilterBar`·`useTransactions`): 보조 수단으로 필터에 `hideRecurring`을
  추가. 체크하면 반복 규칙이 자동 생성한(`recurringId`) 거래를 목록에서 숨긴다(기본 꺼짐).

## 2026-07-24 — 모달·목록 UX 다듬기 + 고정거래 소급 방지

대시보드 리뉴얼 후속으로 손에 걸리던 잔가지를 정리했다.

- **모달 가운데 정렬 + 배경 스크롤 잠금**(`CategoryModal`·`RecurringModal`): 바텀시트가
  화면 아래에 붙어 열릴 때 입력칸 포커스마다 페이지가 밀려 화면이 튀었다. 항상 화면 중앙에
  띄우고, 열려 있는 동안 `body` 스크롤을 잠근다. 잠금 로직은 재사용 훅 `useBodyScrollLock`
  (`overflow:hidden` + 스크롤바 폭만큼 패딩 보정)으로 분리.
- **헤더 로고 → 홈 링크**(`AppShell`): `₩ 가계부`를 누르면 `/`로 이동한다.
- **고정거래 소급 생성 방지**(`RecurringModal`·`utils/recurring.ts`): 새 규칙을 넣으면
  시작월부터 이번 달까지 지난 달치가 한꺼번에 내역에 쏟아졌다. 새 규칙의 `generatedMonths`를
  `monthsBeforeCurrent()`로 이번 달 직전까지 미리 채워, 이번 달부터만 생성한다(앞으로만 쌓임).
  수정·서버(`/api/recurring/run`) 동작은 그대로.
- **선택일 패널 목록 정리**(`SelectedDayPanel`·`TransactionList`): 카드(패널) 안에 행마다
  또 카드가 겹쳐 '박스 속 박스'로 보이던 걸 `flush` 옵션(구분선만 있는 납작한 목록)으로 없앴다.
  결제수단 뱃지(체크·현금·카드)는 카테고리 이름 아래줄 → 이름 오른쪽으로 옮기고, 날짜·할부·고정
  아래줄은 내용이 있을 때만 그린다(거래 페이지 목록은 카드·날짜 그대로).

## 2026-07-23 — 대시보드 디자인 리뉴얼 (뉴스캐시 시안 반영)

gdweb 뉴스캐시(SBS) 스타일을 참고해 대시보드 스킨을 바꿨다. 기존 항목·데이터는 그대로 두고
표현만 바꿨다(기능 변경 없음).

- **오늘의 소비**(`TodaySpendingCard`): 흰 카드 → 파란 그라데이션 히어로. 색은 하드코딩 대신
  `tokens.css`에 `--hero-from/mid/to` 3-스톱 트리플릿을 추가하고 컴포넌트에서 `hsl()`로 합성.
  히어로 위 텍스트는 `text-primary-foreground`, 비교 배지는 `bg-primary-foreground/20`.
  돈주머니 아이콘 대신 증감 방향 화살표(↑/↓)만 표시.
- **하단 탭바**(`AppShell`): 텍스트만 있던 탭에 라인 아이콘 추가(홈=집, 거래=교환 화살표,
  카테고리=2×2 격자). NH앱 nav의 얇은 아웃라인 스타일 참고. 활성 탭 상단에 인디케이터 바.
- **헤더**(`AppShell`): 💰 이모지 → ₩ 마크(둥근 사각형)+"가계부". 로그인 버튼(`HeaderAuth`)은
  파란 알약(`bg-primary/10 text-primary`)으로.
- **이번달 소비금액**(`MonthlySpendingCard`): 현금·체크/신용카드 분해를 인라인 텍스트 →
  두 개의 타일(`bg-muted/50`)로.
- **선택일 패널**(`SelectedDayPanel`): 각 거래 행의 좌측 색 점·날짜를 숨겼다. 패널 헤더에 이미
  날짜가 있어 중복이라 시안처럼 이름·결제수단·금액만 남긴다. 공유 컴포넌트 `TransactionList`에
  `hideColorDot`/`hideDate` 옵션을 추가해 이 패널에서만 적용(거래 페이지 목록은 그대로).
- 신용카드 청구 카드·캘린더는 이미 시안과 같은 표현이라 손대지 않았다.

## 2026-07-21 — 로그인 사용자의 첫 화면을 서버에서 그린다 (새로고침 체감 개선)

8-3/8-4 이후 새로고침하면 화면이 한참 비어 있다가 채워졌다. 원인은 대기가 순서대로 쌓인 것.

```
1. 브라우저가 JS 받고 실행          ← 이 동안 화면 비어 있음
2. GET /api/auth/session   ~750ms  ← 로그인 여부를 알아야
3. 데이터 4종 병렬 조회     ~2.8s   ← 어디서 읽을지 정해진다
4. POST /api/recurring/run ~1.3s
```

2번이 끝나야 3번을 시작할 수 있는 구조였다. 서버는 1번 시점에 이미 답을 알고 있으므로 실어 보냈다.

- `layout.tsx`가 `auth()`로 세션을, `lib/ledgerData.ts`로 가계부 데이터를 읽어
  `AuthProvider`/`AppShell`에 넘긴다. → 위 2·3번이 사라진다.
- `LedgerProvider`가 `initialData`로 시작한다. 첫 렌더부터 화면이 채워져 로딩 문구를 볼 일이 없다.
- `AppShell`의 마운트 대기는 **비로그인일 때만** 적용한다. 로그인 사용자는 서버 HTML과
  클라이언트 첫 렌더가 같은 값을 쓰므로 기다릴 이유가 없다.
- 고정거래 규칙이 하나도 없으면 `/api/recurring/run`을 호출하지 않는다(위 4번 절약).

**라우트 그룹 도입**: 처음엔 루트 레이아웃에서 세션·데이터를 읽었는데, 그러면 가계부와 무관한
`/desk`까지 매 요청 DB를 읽고 정적 렌더를 잃는다. `(shell)` 그룹을 만들어 가계부 화면
(`/`·`/transactions`·`/budget`)만 그 안에 넣었다. 주소는 그대로다.
`AppShell`의 `BARE_ROUTES` 배열도 함께 제거했다 — 런타임 분기로는 레이아웃이 이미 한
서버 작업을 되돌릴 수 없어서, 애초에 거치지 않게 하는 편이 맞다.

**대가**: 가계부 화면이 요청 시점 렌더(`ƒ`)가 됐다. 사람마다 내용이 다르니 당연한 귀결이다.
`/desk`는 정적(`○`)으로 남는다.

**하이드레이션 불일치 수정**: `TodaySpendingCard`가 '기준 시각'을 초 단위로 찍는데, 서버가 그린
시각과 브라우저가 붙는 시각은 반드시 어긋난다(`14:23:41` vs `14:23:42`). 시간대 설정으로는
해결되지 않는 종류라, 초기값을 `null`로 두고 마운트 후에 채우도록 바꿨다 —
'마지막으로 확인한 시각'은 브라우저에서만 의미가 있으므로 서버에서는 아예 그리지 않는다.

**'오늘'의 기준을 한국 시간으로 고정**: 화면이 서버에서 그려지므로 '오늘의 소비'·캘린더가
서버가 아는 '오늘'을 쓴다. 배포 서버는 UTC라 그대로 두면 한국 시간 오전 9시 이전에
하루 어긋난 화면이 나온다(로컬 PC는 KST라 재현되지 않는다).

처음엔 `TZ=Asia/Seoul` 환경변수로 해결하려 했으나 **Vercel이 `TZ`를 예약어로 막아둔다.**
결국 `utils/dateRange.ts`의 `todayISO`/`currentMonth`가 `Intl.DateTimeFormat`으로 항상
한국 시간을 계산하도록 바꿨다. 환경 설정에 기대지 않으니 어느 서버에서 돌든 결과가 같고,
로컬과 배포가 갈리지 않는다는 점에서 원래 이 편이 낫다.
`TransactionForm`의 날짜 기본값도 같은 함수를 쓰도록 통일했다.

## 2026-07-21 — 처음 로그인하면 이 기기의 기록을 옮길지 묻는다 (Phase 8-5)

8-3/8-4 직후에는 로그인하면 화면이 비어 보였다. 로컬에 쌓인 기록이 계정으로 넘어가지
않았기 때문이다. 그 빈 화면 자리에 이전 안내를 띄우는 것으로 마무리했다.

- `POST /api/migrate` — 로컬 데이터 전체를 한 번에 받아 하나의 트랜잭션으로 넣는다.
  카테고리·규칙 id를 새로 발급하고 그걸 참조하는 거래·예산을 전부 갈아끼운다.
  **빈 계정에만 허용**하고 이미 데이터가 있으면 409로 거절한다(중복 방지).
  삽입 순서는 FK 때문에 카테고리 → 반복규칙 → 거래 → 예산으로 고정이다.
- `storage/migration.ts` — 옮길 게 있는지 판단하고 실행한다. 거래·예산·고정거래가
  전부 비어 있으면(기본 카테고리만 있는 상태) 안내를 띄우지 않는다.
- `components/MigrationSheet.tsx` — 옮길 항목 개수를 보여주고 "계정으로 옮기기 / 나중에".
- 기본 카테고리 시드를 `loadAll`에서 빼내 이전 결정 이후로 미뤘다. 시드부터 하면
  기본 카테고리와 옮겨온 카테고리가 겹친다.
- `storage/http.ts` — API 호출 helper를 repository에서 분리(migration도 쓴다).

**로컬 원본은 옮긴 뒤에도 지우지 않는다.** 로그아웃하면 쓰던 화면이 그대로 돌아온다.

**알려진 한계**: "나중에"를 고르면 기본 카테고리가 시드되어 계정이 더 이상 비어 있지 않게 되고,
그 뒤로는 이전 안내가 다시 뜨지 않는다. 나중에 마음이 바뀌면 옮길 방법이 없다.

## 2026-07-21 — 로그인하면 서버에 저장된다 (Phase 8-3, 8-4)

지금까지 만들어둔 API 라우트를 실제로 앱에 연결했다. **로그인 사용자의 가계부 데이터가
Postgres에 저장되고 다른 기기에서도 보인다.**

- `storage/repository.ts`를 갈아엎었다. 동기 함수 8개(`getX`/`saveX`)를 걷어내고
  `LedgerRepository` 인터페이스 + 구현 두 개(localStorage / 서버 API)로 바꿨다.
  `getRepository('local' | 'server')`로 고르며 모든 메서드가 비동기다.
- `LedgerContext`가 `useSession()`으로 로그인 여부를 보고 저장 위치를 정한다.
  로그인/로그아웃으로 위치가 바뀌면 자동으로 다시 불러온다.
- 저장 방식이 "상태 전체를 useEffect로 통째 저장"에서 **액션별 저장**으로 바뀌었다.
  화면에 먼저 반영하고 뒤에서 저장하며, 실패하면 `loadAll()`로 되돌리고 토스트를 띄운다.
- `RUN_RECURRING` 액션이 사라지고 `LOAD`·`SYNC_RECURRING`이 생겼다. 반복거래 생성 계산은
  `utils/recurring.ts` 순수 함수로 빼서 로컬 구현과 `/api/recurring/run`이 같은 규칙을 쓴다.
- 새 파일: `components/LedgerGate.tsx`(로딩·실패 화면), `components/ErrorToast.tsx`(저장 실패 알림),
  `app/api/categories/seed/route.ts`(기본 카테고리 시드).

**기본 카테고리 시드를 서버가 하는 이유**: `DEFAULT_CATEGORIES`의 id는 `'food'`처럼 고정
문자열인데 `Category.id`는 전역 PK다. 클라이언트가 그대로 POST하면 두 번째 사용자부터 충돌한다.
서버에서 cuid를 새로 발급해 계정마다 다른 id를 갖게 했다.

**아직 안 되는 것**: 로그인 전 로컬에 쌓아둔 기록은 서버로 넘어가지 않는다(Phase 8-5).
로그아웃하면 로컬 데이터가 그대로 다시 보인다 — 지워지지는 않는다.

## 2026-07-20 — 프로덕션 Google 로그인 복구 (Vercel 환경변수 누락)

**코드 변경 없음. 원인은 전부 Vercel/Google 콘솔 설정이었다.** 다만 화면만으로는 진단이 불가능했던
케이스라 과정을 남긴다.

- **로컬**: `redirect_uri_mismatch`. dev 서버 포트를 3100으로 고정한 뒤 구글 콘솔에
  `http://localhost:3100/api/auth/callback/google`을 등록하지 않아서였다. 프로덕션 쪽은
  `https://claude-bank-app-eta.vercel.app/api/auth/callback/google`.
- **프로덕션**: Auth.js의 "Server error / problem with the server configuration" 화면은 원인을
  알려주지 않는다. **Vercel 사이드바 Logs**의 `[auth][details]`에 실제 사유가 찍힌다. 여기서
  `invalid_client`(시크릿이 틀림) → 값 교체 후 한 번 성공 → 다시 `client_secret is missing`
  (시크릿이 아예 없음)으로 증상이 옮겨갔다.
- **함정**: Vercel 환경변수 목록에 `AUTH_GOOGLE_SECRET`이 **보이는데도 런타임에는 값이 없었다.**
  Sensitive 변수는 값을 되읽을 수 없어 "있어 보이는데 비어 있는" 상태가 화면상 정상과 구분되지 않는다.
  기존 항목 Edit으로는 갱신되지 않았고, **삭제 후 재생성**해야 실제로 실렸다.
- **진단 방법**: 임시 라우트 `/api/debug-env`로 런타임의 환경변수 존재 여부·길이·배포 ID를 찍어
  `present: false`를 확인하고 나서야 원인이 특정됐다(확인 후 제거). 자격증명 쌍 자체의 유효성은
  가짜 code로 구글 토큰 엔드포인트를 쳐서 판별할 수 있다 — `invalid_grant`면 정상, `invalid_client`면 불량.
- 처음에 "PC는 되는데 모바일만 안 된다"로 보였던 것도 브라우저 차이가 아니라, 시크릿이 빠진 배포를
  만난 것이었다.

## 2026-07-20 — 버튼에 손가락 커서 복구 (Tailwind v4 preflight 대응, 앱 전역)

`/desk`의 지역 펼치기 버튼에 마우스를 올려도 커서가 안 바뀐다는 지적에서 출발했는데, 원인은 그
버튼이 아니라 **Tailwind v4의 preflight가 `button`/`[role=button]`에 `cursor: default`를 주도록
바뀐 것**이었다(v3까지는 `pointer`). 전수 확인 결과 이 저장소에서 `cursor-pointer`를 명시한 곳은
`TransactionForm`의 label 하나뿐이라, **가계부 화면을 포함한 앱 전체의 모든 버튼**이 같은 상태였다.

- `src/styles/index.css`의 base 레이어에 `button:not(:disabled)`·`[role="button"]:not(:disabled)`
  → `cursor: pointer`, 비활성 버튼 → `cursor: not-allowed`를 추가했다.
- base 레이어라 개별 요소가 `cursor-default`/`cursor-grab` 유틸리티로 덮어쓴 곳
  (`LoginSheet`·`HeaderAuth`의 배경 클릭 영역, `/desk` 캐러셀 트랙)은 그대로 유지된다.
- 검증: 빌드된 `layout.css`에 규칙이 포함된 것을 응답으로 확인했다.

## 2026-07-20 — /desk 새로 등록된 데스크 카드 재배치 + 그리드 페이지 슬라이드 + 푸터 접힘

**이번 작업은 시안 노드를 읽지 못한 채 진행했다.** CLAUDE.md에 적힌 nodeId `685:1814`가 파일에서
사라졌고(프레임 "Main_on"이 `747:1195`, 360×3242로 재생성됨), 대조하려는 시점에 Figma REST API가
rate limit(429, 재시도까지 약 79시간)에 걸렸다. 그래서 **사용자가 첨부한 시안 스크린샷을 비율로
환산해 옮겼고, 그 사실을 먼저 알린 뒤 진행했다.** 아래 수치는 시안 실측값이 아니므로 API가 풀리면
`747:1195`(펼침)·`747:811`(접힘)로 다시 대조해야 한다. CLAUDE.md의 nodeId도 갱신 대상이다.

- **'새로 등록된 데스크' 카드 레이아웃**: 썸네일 104×104 정사각 → 120×146 세로형(가로 120px은
  사용자가 지정, 세로는 이미지 환산값). 이름과 좌석명을 `이름 | 좌석` 한 줄(구분선)에서 **두 줄로 분리**,
  등급 배지를 테두리형 → 채움형(BASIC 연회색 / PREMIUM 연한 오렌지), 가격 16 → 18px,
  찜/담기를 가격 우측 → **가격 아래 줄 좌측**으로 내리고 담기는 원형 테두리 안의 +로 바꿨다.
  좌석 표기도 이미지대로 `쉐어 데스크` → `쉐어룸 데스크`.
- **'어디서 일하세요?' 페이지네이션이 실제로 동작하도록**: `page` state가 `01/03` 표시에만 쓰이고
  그리드는 `GRID_DESKS` 전체를 그리고 있어 **화살표를 눌러도 숫자만 바뀌었다.** 샘플을 4건 → 12건으로
  늘리고 `GRID_PAGE_SIZE=4`로 잘라 3페이지를 한 트랙에 깐 뒤 `translateX(-(page-1)*100%)`로 민다.
  `totalPages`도 하드코딩 3 → `Math.ceil(전체/4)` 계산값. 전환은 기존 `SLIDE_TRANSITION`
  (350ms `cubic-bezier(0.22,1,0.36,1)`)을 재사용해 아티클·데스크 캐러셀과 손맛을 맞췄다.
  `px-5` 여백은 트랙이 아니라 **각 페이지가** 들고 있다 — overflow는 padding box에서 잘리므로
  바깥에 패딩을 주면 넘어가는 페이지가 좌우 여백 위로 비친다. 부수 효과로 카드가 언마운트되지 않아
  하트 상태가 페이지를 오가도 유지된다.
- **푸터를 접힘 기본으로**: 상호+화살표를 버튼(`aria-expanded`)으로 묶고 사업자 정보 블록을
  접힘 기본 → 클릭 시 펼침으로 바꿨다. 높이 전환은 `grid-rows-[0fr]↔[1fr]`(300ms)로 준다 —
  내용 높이를 JS로 재지 않아도 걸린다. 링크 줄과의 20px 간격 중 6px을 접히는 블록 안쪽
  `pb-1.5`로 넣어, 접히면 여백까지 같이 사라지고 펼치면 원래 간격이 된다.
  "개인정보 처리방침"에 밑줄 추가(같은 푸터의 "사업자정보확인"과 스타일 일치).
- **토큰 2개 추가**(`tokens.css`): `--desk-accent-soft`(#ffe6d6, PREMIUM 배지 배경) /
  `--desk-badge`(#eeeeee, BASIC 배지 배경). 필요한 색이 없으면 토큰부터 추가한다는 규칙대로 처리했다.
- **참고**: 페이지 전환 효과는 사용자가 지정한 sscore.co.kr의 Project 섹션을 참고했다. 해당 섹션은
  Swiper(`centeredSlides`, `autoplay 5s`, `loop`, `navigation`, `threshold:4`, `resistanceRatio:0.85`)로
  **슬라이드를 모두 깔아두고 트랙을 미는** 방식이다. 우리 그리드에는 이동 방식만 가져오고
  autoplay·loop·드래그는 넣지 않았다 — 훑어보는 목록이라 자동 재생이 방해된다고 판단했다.
- 검증: `tsc --noEmit`·`oxlint` 통과, 3100에서 `/desk` 200. 3페이지 12건이 모두 DOM에 깔리고
  트랙 transform/transition이 붙은 것, 푸터가 접힘으로 렌더되는 것을 응답 HTML로 확인했다.

## 2026-07-16 — dev 서버를 webpack + 포트 3100 고정으로 (로컬 실행 시 시스템 마비 대응)

로컬 서버를 띄우면 컴퓨터 전체가 느려진다는 문제를 조사하고 스크립트를 바꿨다.

- **`dev`를 `next dev --webpack -p 3100`으로**: Next 16의 기본 번들러인 Turbopack을 끈다. 되돌릴 수 있도록 `dev:turbo`(`next dev -p 3100`)를 함께 남겼다. Next 버전은 그대로다.
- **`start`도 `-p 3100`으로**: 프로덕션 빌드 로컬 실행도 포트를 고정했다. 기본값 3000은 이 머신의 다른 프로젝트 개발 서버가 점유하고 있어, 가계부가 조용히 3001로 밀리고 있었다(`localhost:3000`을 열면 다른 앱이 떴다).
- **확인된 원인 — 종료해도 안 죽는 고아 서버**: `npm run dev`를 중지하면 npm 껍데기만 죽고 `next dev` **본체가 살아남는다**. 실측으로 본체가 848MB, 자식(빌드 워커·실행기)까지 트리 합계 약 1GB를 문 채 계속 돌고 있었다. 껐다 켤 때마다 이게 하나씩 쌓여 램이 고갈된다. Next 16은 새 서버를 띄울 때 `Another next dev server is already running (PID ...)`로 이 상태를 알려주므로, 이 메시지가 뜨면 이전 서버가 안 죽은 것이다.
- **미확정 — node 프로세스 1,665개 폭주**: 초당 40~64개씩 2분 넘게 생성되고 각 프로세스 메모리가 0MB인(뜨자마자 죽는) 크래시 재시작 루프가 관측됐다. 같은 시점에 다른 명령이 `Thread failed to start`(자원 고갈)로 실패했다. Turbopack도 `filesystem cache has been deleted because we previously detected an internal error`를 남겨 내부 오류가 있었음은 확실하나, **폭주가 Turbopack 때문인지 npx로 뜨는 figma MCP의 재시작 루프 때문인지는 재현이 안 돼 가리지 못했다.** 고아 서버 여러 개가 같은 `.next`를 동시에 쓰면 캐시가 깨지고 서로의 파일 변경으로 리빌드를 유발하므로 이 경로도 후보다. webpack 전환은 1순위 용의자를 제거하는 조치이지 원인 확정이 아니다.
- 검증: webpack으로 3100에서 기동(Ready 345ms, Turbopack은 4.4s) 후 `/`·`/desk`·`/transactions`·`/budget` 네 라우트 모두 200. 가계부가 쓰는 node 프로세스는 4개(848MB 포함) → 2개로 줄었다.

## 2026-07-15 — /desk 시안 대조: 숨김 레이어로 생긴 오차 수정 (공데AI 버튼·화살표·칩 페이드)

시안에 없는 아이콘이 화면에 들어가 있다는 지적을 받고 노드를 다시 읽어 대조했다. 원인은 **시안을 안 읽은 게 아니라 숨김 레이어를 읽은 것**이었다. 최초 이식 때 노드 트리를 텍스트로 덤프해 그걸 보고 옮겼는데, 그 덤프에 `visible` 플래그가 없어 **꺼져 있는 레이어까지 실재하는 요소로 보고 그렸다.** 렌더된 시안과 한 번도 대조하지 않아 계속 남아 있었다.

- **공데AI CTA 버튼 아이콘 제거**: 덤프상 버튼(`685:1828`)에는 `Left Icon`/`Right Icon`(12x12 `#006ffd`)이 있으나 둘 다 숨김이라 시안에는 텍스트만 보인다. REST API로 같은 노드를 조회하면 숨김 노드가 걸러져 `TEXT` 하나만 나오는 것으로 확인했다. 아이콘 2개와 쓰이지 않게 된 `SparkleIcon` 정의를 지웠다.
- **화살표 방향 수정**: 시안의 arrow 벡터는 탭 확장 `10x5`, 푸터 `8x4`로 가로:세로가 2:1인 **아래쪽 chevron**이다. `ChevronRight`를 `rotate-90`으로 돌려 쓰던 것을 전용 `ChevronDown`으로 교체했다(푸터는 16px → 18px로 크기도 보정). 탭 확장은 펼침 시 `rotate-180`.
- **칩 줄 페이드**: 시안의 `Button - 탭 확장`은 `r=100` 흰 원이 칩 줄 위에 얹힌 구조라, 접힘 상태의 칩이 버튼에 닿기 전 사라져야 한다. 하드 컷을 `mask-[linear-gradient(...)]` 페이드로 바꾸고 버튼을 `absolute`로 올렸다. 펼치면 페이드를 걷고 `wrap`한다.
- **시안 출처를 저장소에 고정**: `CLAUDE.md`에 fileKey(`OjcyAOZ0bY7bFhQxGKaQig`)·nodeId(`685:1814`)와 "시안에 없는 것을 지어내지 말고, 못 옮기면 임의로 메우지 말고 먼저 알린다"는 규칙을 적었다. 임시 폴더에만 있던 노드 덤프는 `docs/desk-figma-spec.txt`로 옮겼다. **단 이 덤프에는 visible 정보가 없으므로 "화면에 보이는지"의 근거로 쓸 수 없다** — 그건 API 조회나 렌더 화면으로 확인한다.
- 검증: Playwright로 `/desk`를 띄워 접힘·펼침·푸터·CTA 네 군데를 캡처해 확인했다.

## 2026-07-15 — /desk 데스크 캐러셀도 1장씩 드래그로 + 드래그 로직 공통화 + 샘플 8+8건

- **`useOneStepDrag` 공통 훅 신설**: 아티클과 데스크 캐러셀이 같은 "한 번 끌면 딱 1장" 코드를 쓰도록 드래그 로직(포인터 핸들러·임계값 40px·오프셋 1칸 클램프)을 한곳으로 모았다. 방향(`dir`)만 넘기고 인덱스 해석은 호출측이 정한다 — 아티클은 무한 순환, 데스크는 양끝 고정으로 서로 다르기 때문. 아티클의 이동 공식과 순환 복귀 시점(`pointerdown`)은 그대로 두어 동작이 바뀌지 않게 했다.
- **`DeskCarousel`을 네이티브 스크롤 → `translateX` 드래그로**: 참고한 react-slick(`slidesToScroll: 1`, `infinite: false`)처럼 한 번에 1장만 넘어가고 양끝에서 멈춘다. 레이아웃(`px-5`·`gap-3`·`pb-1`·카드 `w-60`)은 건드리지 않고 이동 메커니즘만 교체했다. 센터 모드·무한 순환은 아티클 전용이라 적용하지 않았다.
- **마지막 칸 死구간 버그 수정**: 카드 8장이면 끝까지 1,624px인데 step은 252px이라 나눠떨어지지 않는다. 위치를 `-index*step`으로 잡고 결과만 자르면 마지막 인덱스의 계산값(−1764)과 실제 위치(−1624) 사이 **140px만큼 끌어도 안 움직이는 구간**이 생겼다. 인덱스의 확정 위치를 `min(i*step, max)`로 먼저 정하고 거기에 드래그를 얹도록 고쳤다. 마지막 칸만 112px로 짧게 이동해 마지막 카드가 오른쪽 여백 20px을 남기고 끝에 붙는다.
- **`ResizeObserver`로 실측 전환**: `window.resize`는 세로 스크롤바가 생겼다 사라질 때 오지 않아 뷰포트 폭 변화를 놓친다. 뷰포트를 직접 관찰하고, 정수로 반올림되는 `offsetLeft`/`clientWidth` 대신 `getBoundingClientRect()`로 잰다.
- **샘플 데이터 8+8건**(sharedesk.co.kr 참고): 인기 데스크 = 허브스페이스 잠실점 5 + 코워크라운지 성수점 3, 맞춤 추천 = 위코워킹 강남점 5 + 데일리워크 광화문점 3(두 섹션이 안 겹치게 분리). 좌석 표기를 `데스크 5` → `베이직석 #5`(등급+번호)로 바꿔 메인 배너의 "등급별 데스크 가이드"와 맞췄다. 주소는 원본 카드에 없어 지역에 맞게 채웠다. TOP 뱃지는 원본이 전부 붙어 있으나 비-TOP 카드 스타일도 보이도록 각 섹션 마지막 1건만 뺐다.
- **중복 key 버그 수정**: `DeskCarousel`이 `key={it.name}`을 쓰는데 같은 지점의 좌석이 여러 건이라 업체명이 반복된다. `name-desks` 조합으로 바꿨다. 기존 데이터는 업체명이 전부 달라 드러나지 않던 문제다.

## 2026-07-15 — /desk 아티클 캐러셀 재작성(1장씩 드래그) + 중앙 정렬 버그 수정

- **아티클 캐러셀을 `translateX` 드래그 방식으로 재작성**: 네이티브 스크롤(+스크롤 정지 후 JS 정렬)을 걷어냈다. **한 번 끌면 아무리 길게 끌어도 딱 1장만** 넘어간다(임계값 40px, 미만이면 제자리 복귀). 판정만 막으면 길게 끌 때 트랙이 따라갔다 되돌아와 튕기므로 드래그 오프셋 자체를 1칸으로 클램프했다. 센터 모드·무한 순환·자동 이동 없음은 그대로고, 활성 카드 확대 효과는 넣지 않았다. 그동안의 드래그 떨림은 스크롤 관성과 JS가 같은 `scrollLeft`를 두고 경합해서 생긴 것이라, 위치를 JS 단독으로 만들면서 원인이 사라졌다. 복제는 5벌 → 3벌, 무한 순환 복귀 시점은 `transitionend` → 다음 `pointerdown`(정확히 한 칸을 끌면 transform이 안 바뀌어 `transitionend`가 오지 않는다). 배경은 `docs/decisions.md` 2026-07-15 항목 참조.
- **아티클 카드가 중앙에서 미세하게 어긋나던 버그 수정**: 정렬 기준을 `offsetLeft`로 잡았는데 스크롤러부터 `<body>`까지 positioned 조상이 없어 `offsetParent`가 `<body>`가 됐고, 그 결과 프레임 `mx-auto` 좌측 여백이 계산에 섞여 창 너비에 따라 카드가 밀렸다. 재작성 과정에서 좌표계를 뷰포트 실측 기준으로 바꿔 해소했다.

## 2026-07-15 — CLAUDE.md를 Next.js 현재 구조에 맞게 갱신 (Phase 9 일부)

마이그레이션 Phase 9의 "`CLAUDE.md` 업데이트" 항목이 체크되지 않은 채 남아 있었다. 그 사이 Next.js
전환이 main에 머지(`b1334f7`)돼, CLAUDE.md만 Vite 시절 내용으로 굳어 실제 코드와 어긋나 있었다.
마지막으로 CLAUDE.md를 건드린 커밋이 `3e8b972`(카테고리 CRUD)로 마이그레이션보다 앞선다.

- **Tech Stack**: React+Vite SPA → Next.js 16(App Router, Turbopack) + React 19. `@tailwindcss/vite`
  → `@tailwindcss/postcss`. 인증(Auth.js v5 + Google)·DB(Neon Postgres + Prisma 7) 항목 신설.
- **데이터 저장의 현재 상태**를 명시했다 — 가계부 데이터는 여전히 localStorage이고, Prisma/Postgres는
  인증 테이블만 쓴다. 스키마에 Transaction/Category/Budget이 있지만 앱은 아직 읽지 않는다(Phase 8 과제).
  이걸 안 적으면 "DB 있으니 DB에서 읽겠지"로 오해하기 쉬운 지점이다.
- **Directory Structure**: `vite.config.ts`·`index.html`·`main.tsx`·`App.tsx` 제거, `app/`(라우트 래퍼)
  `screens/`(화면 본체) 분리 구조와 `lib/`·`generated/prisma`·`prisma/` 반영. 누락돼 있던 파일들
  (`constants/paymentMethods·installments`, `hooks/useRecurring·useDailySpending·useMonthlyCalendar`,
  `utils/color·tokenColor`, `components/AuthProvider·HeaderAuth·LoginSheet·CreditBillingCard·Recurring*`) 추가.
- **Data Model**: `PaymentMethod`·`RecurringRule`과 `Transaction.method/installmentMonths/recurringId` 반영.
  선택적 필드를 필수로 바꾸지 말라는 이유(기존 localStorage 데이터 호환)를 명시.
- **Architecture Rules**: reducer 액션에 `ADD/UPDATE/DELETE_RULE`·`RUN_RECURRING` 추가. 반복거래 멱등성,
  서버/클라이언트 경계(`'use client'`) 규칙 신설.
- 이 문서는 **main 기준**으로 썼다. `/desk` 데모(`BARE_ROUTES`·`--desk-*`·`screens/DeskHomePage`)는 아직
  `feat/desk-home`에만 있어 의도적으로 넣지 않았다 — 그 브랜치가 머지될 때 함께 반영한다.
- **Commands**: `next dev/build/start`, `oxlint`, `npx tsc --noEmit`, `db:push/migrate/studio`,
  `postinstall`의 `prisma generate`로 갱신. **Environment**(`.env.local` 키 목록)·**Docs** 섹션 신설.
- `docs/migration-plan.md` Phase 9 체크리스트 정리: CLAUDE.md 항목 체크. `decisions.md`·`changelog.md`
  기록 항목은 이미 작성돼 있어 체크(연결 항목 명시). `design-system.md` 경로 갱신 항목은 `src/styles/`가
  그대로라 불필요로 표시.

## 2026-07-14 — 공유데스크 데모 홈 화면(/desk) 추가 (피그마 시안 이식)

가계부 본 서비스와 별개로, 피그마 시안 "Main_on"(360×2860, 공유데스크 코워킹 서비스 모바일 홈)을 새 라우트로 이식했다. Figma MCP(framelink `figma-developer-mcp`, PAT `file_content:read`)로 노드 데이터를 읽어 레이아웃·간격·텍스트를 옮겼다.

- **독립 전체화면 라우트 `/desk`**: 시안이 자체 헤더·하단 내비·푸터를 가진 완결형이라, 공통 셸(💰가계부 헤더+탭바)을 씌우지 않는다. `AppShell`에 `BARE_ROUTES`(`/desk`) 예외를 두어 해당 경로는 전역 Context/크롬 없이 페이지만 렌더한다. 라우트 래퍼는 `src/app/desk/page.tsx`, 화면은 `src/screens/DeskHomePage.tsx`(섹션·아이콘·데이터 로컬 구성).
- **구현 섹션(9개)**: 헤더(알림벨) · 메인배너(등급별 가이드) · 검색+인기지역칩 · 지금 인기 데스크(가로 캐러셀) · 회원님 맞춤 추천(캐러셀) · 공데AI CTA · 어디서 일하세요(칩+2열 그리드+페이지네이션) · 첫 달 50% 할인 프로모 배너 · 아티클 슬라이드 01~06 · 푸터+하단 내비. 시안의 아이폰 기기 크롬(상태바 09:41·홈 인디케이터)은 웹에선 불필요해 옮기지 않았다.
- **배너 캐러셀(메인·프로모)**: 공용 `AutoCarousel` — 전환주기 5초, 이동 애니메이션 0.7초, 첫 슬라이드 복제로 무한 순환. 페이징(`1/N`)은 슬라이드마다 두지 않고 캐러셀 위 고정 오버레이 하나로 현재 인덱스를 표시한다(메인 우하단 24/20px, 프로모 우하단 10px — 시안 좌표).
- **아티클 슬라이드**: 첫 렌더부터 센터 모드(좌우 이웃이 걸쳐 보임), 마우스 드래그로만 이동하고 자동 슬라이드는 없다. CSS `snap-mandatory`는 드래그 중 카드를 강제로 당겨 떨림이 생겨 쓰지 않고, 스크롤이 멈춘 뒤 JS로 무한 루프 복귀 + 가장 가까운 카드로 부드럽게 중앙 정렬한다.
- **디자인 토큰(`--desk-*`) 신설**: 시안 팔레트가 본 앱과 달라 `tokens.css`에 별도 네임스페이스로 추가하고 `index.css`에 매핑했다(`--desk-primary` #006ffd, `--desk-accent` #eb601c, `--desk-accent-strong` #dc5714, `--desk-ink/body/muted/soft/hint/line`, `--desk-surface/on-dark`). 화면 내 색은 전부 이 토큰 유틸리티만 사용(HEX/기본 팔레트 미사용).
- **이미지는 회색 플레이스홀더**로 두었다(실제 사진은 추후 `download_figma_images`로 교체 예정).


## 2026-07-08 — 고정지출/반복거래 + 커스텀 색상 선택기

로그인/DB(Phase 8)는 미룬 채, 현재 localStorage 기반 앱에 실용 기능을 보완했다.

- **고정지출/반복거래(매월)**: `RecurringRule` 타입(카테고리·금액·결제수단·매달 며칠·시작월·활성·`generatedMonths`)과 `Transaction.recurringId?`를 추가. `repository`에 `getRecurringRules/saveRecurringRules`(키 `bankapp.recurringRules`), `LedgerContext`에 `ADD/UPDATE/DELETE_RULE`·`RUN_RECURRING` 액션과 저장 구독을 추가했다. 앱을 열 때(마운트 1회) 각 활성 규칙의 시작월~이번 달 중 미생성 달의 거래를 자동 생성한다. 거래 id를 `규칙id__YYYY-MM` 결정적 값으로 만들고 `generatedMonths`에 기록해 **중복 생성을 막고, 자동 생성분을 지워도 되살아나지 않게** 했다(멱등). 조회/CRUD는 `hooks/useRecurring`으로 일원화.
- **등록 진입은 거래 입력 폼의 '매달 반복' 체크박스**: 신규 입력에서만 노출. 체크 시 그 거래를 이번 달치로 두고(해당 월을 `generatedMonths`에 시드) 다음 달부터 자동 생성되는 규칙을 함께 만든다. 거래 목록에는 자동 생성분에 **'고정' 뱃지**를 표시.
- **관리(수정·해지)는 카테고리 페이지 하단 '고정거래 관리 (N건)' 접힘 섹션**(`RecurringPanel`/`RecurringModal`): 자주 안 건드리는 설정성 항목이라 기본 접힘. 펼치면 목록·on/off 토글·삭제 + 직접 추가. 규칙 삭제 시 이미 생성된 과거 거래는 남긴다.
- **커스텀 색상 선택기(CategoryModal)**: OS 기본 `input[type=color]` 팝업을 걷어내고 **앱 내 색상 선택기 패널**(채도/명도 박스 + 색조 슬라이더 + RGB/HEX, 우상단 ✓로 확정)로 교체했다. 고른 색은 팔레트에 **새 스와치로 추가·선택**되고, 이미 카테고리가 쓰는 색은 다음에도 스와치로 노출된다(팔레트 = 기본색 ∪ 사용 중인 색 ∪ 이번에 추가한 색). HSV↔RGB↔HEX 변환은 `utils/color.ts` 신설.

## 2026-07-07 — 로그인 진입 UX: 안내 바텀시트

- 헤더 "로그인" 클릭이 곧바로 구글로 리다이렉트되던 것을, 먼저 **안내 바텀시트**(`components/LoginSheet.tsx` 신설)를 여는 방식으로 바꿨다. 시트 안의 "Google로 계속하기"를 눌렀을 때만 `signIn('google')`이 실행된다.
- 시트 구성: 💰 브랜드 + 헤드라인("로그인하고 어디서나 이어보기") + 안내 문구 + Google 공식 스타일 버튼 + "나중에 하기"(hover 시 밑줄, 배경 없음) + 약관 문구. 스크림·Esc·바깥클릭·X로 닫힌다. 색은 전부 디자인 토큰, 앱 콘텐츠 폭(480/600) 중앙 정렬.
- `HeaderAuth`는 비로그인 시 로그인 버튼이 `signIn` 직접 호출 대신 `sheetOpen` 상태로 시트를 열도록 변경. 게이팅 정책 B(로그인 선택)에 맞춰 "로그인 안 해도 그대로 사용"을 시트에서 안내한다.

## 2026-07-07 — Vite → Next.js 마이그레이션 (Phase 1~7)

`feat/migrate-to-nextjs` 브랜치에서 진행. 전환 전 상태는 `v0.1-vite-final` 태그로 백업. 상세 체크리스트는 `docs/migration-plan.md`, 결정 배경은 `docs/decisions.md` 참조. (main 브랜치는 아직 Vite 유지 — Phase 8~9 후 머지 예정.)

- **Phase 1 골격**: Vite → Next.js 16(App Router, Turbopack, `src/`) 전환. `@tailwindcss/vite` → `@tailwindcss/postcss`. 의존성(recharts·date-fns·uuid·pretendard-gov) 이관.
- **Phase 2 스타일**: `src/styles/tokens.css`·`index.css` 그대로 이관, `app/layout.tsx`에서 글로벌 CSS import, Pretendard GOV 폰트 명시 적용.
- **Phase 3 코드 이관**: types·utils·hooks·constants·components 이관, 상태/이벤트 컴포넌트와 `LedgerContext`에 `'use client'` 경계 지정, `@/` 경로 alias 반영.
- **Phase 4 라우팅**: `App.tsx` 탭 state 라우팅 → `app/` 파일 라우팅(`/`, `/transactions`, `/budget`). 하단 탭은 `next/link`+`usePathname`. 공통 셸을 `app/AppShell.tsx`(헤더+탭바+Provider)로 분리.
- **Phase 5 배포**: Vercel 자동 빌드·Next.js 프리셋 자동 감지·프리뷰 동작 확인.
- **Phase 6 DB**: Vercel(Neon) Postgres + Prisma 7 도입. 스키마에 User/Account/Session/VerificationToken(NextAuth) + Transaction/Category/Budget(각 `userId` 포함) 정의 후 마이그레이션 실행. `prisma-client` 제너레이터(`src/generated/prisma`, gitignore), PrismaPg 드라이버 어댑터, 풀링(`DATABASE_URL`)/논풀링(`DATABASE_URL_UNPOOLED`) URL 분리.
- **Phase 7 인증**: Auth.js v5(NextAuth) + `@auth/prisma-adapter`, DB 세션 전략. `lib/auth.ts` 중앙 설정, `app/api/auth/[...nextauth]/route.ts`, `AuthProvider`(SessionProvider 경계), `HeaderAuth`(로그인/아바타/로그아웃). Google OAuth 연동, 로컬·Vercel 프리뷰 로그인 동작 확인.
- **아직 안 함**: Phase 8(localStorage → 서버 API 저장소 교체), Phase 9(로딩/에러 처리·`CLAUDE.md`/`design-system.md` 갱신).

## 2026-07-06 — 헤더 로그인 버튼 + 콘텐츠 폭 480px + 하단 탭바 full-width

- **콘텐츠 폭 규칙 변경**: 모바일 상한을 `360px` → `480px`로 넓혔다(`App.tsx`의 `CONTENT`, PC는 600px 유지). 헤더·본문·탭바에 공통 적용되는 전역 규칙이라 `design-system.md` Layout 섹션도 480/600으로 갱신(뒤집혀 있던 서술도 정정).
- **헤더 개편**: 좌측 로고 유지, 우측에 **로그인 버튼** 추가(`justify-between`, 토큰만 사용). 로그인 기능 자체는 요구사항 미정이라 지금은 **버튼 UI만** 두고 동작은 없다(tasks.md "대기 중").
- **하단 탭바 full-width화**: 좌우·하단 여백을 두고 떠 있던 카드형(`rounded-2xl`·`shadow-lg`)을 화면 하단에 밀착하는 **완전 사각 + 상단 보더(`border-t`)** 고정바로 변경. 버튼 행은 콘텐츠 폭 중앙 정렬을 유지하고, 본문 하단 여백(`pb-20`)과 탭바에 `env(safe-area-inset-bottom)` 안전영역 패딩을 적용해 겹침을 방지했다.

## 2026-07-06 — 지출 결제수단·신용카드 할부 + 대시보드 카드 청구 예정

- **지출 결제수단(현금/체크/신용) 추가**: `Transaction.method?`(선택적), `constants/paymentMethods.ts`(옵션·뱃지·기본값=현금). 입력 폼은 지출일 때만 세그먼트 노출, 거래 목록에 뱃지 표시. 신용카드 강조용 `--credit` 토큰을 `tokens.css`에 추가(하드코딩 없이 토큰만).
- **신용카드 할부(일시불~24개월)**: `Transaction.installmentMonths?`, `constants/installments.ts`(옵션 목록 + 원금 균등분할 `installmentAmount`, 나머지는 1회차에 몰아 합계 일치). 신용카드일 때만 할부 드롭다운 노출, 매달 청구액 미리보기.
- **대시보드 카드 청구 예정 카드(`CreditBillingCard`) 신설**: 이번 달 실제 청구액을 집계한다. 다른 달에 산 할부도 이번 달 회차분(예: `3/7`)만 합산하고, 항목별로 회차/일시불 뱃지와 **메모**를 함께 보여 어떤 지출인지 구분한다.
- **`useStatistics` 확장**: `creditCardTotal`(구매월 기준 신용카드 합계), `creditBillingTotal`·`creditBillingItems`(청구월 기준). `MonthlySpendingCard`는 소비금액을 현금·체크 / 신용카드로 분해 표시.
- **콘텐츠 폭 규칙 정정**: 기존 `max-w-5xl`(1024px)/뒤집혀 있던 규칙을 **모바일 360px / PC(≥768px) 600px**로 바로잡아 `App.tsx` 헤더·본문·하단 탭바에 공통 적용.
- **거래 페이지**: 상단 그래프 2개(카테고리·추이) 임시 숨김, 좁은 폭에서 목록 레이아웃 정리(카테고리명 말줄임, 금액·버튼 세로 스택). **금액 입력에 천단위 콤마 표시**(저장은 숫자만, 표시는 콤마).

## 2026-07-03 — 카테고리 추가/수정/삭제 기능 (예산 페이지)

- 카테고리를 상수에서 **편집 가능한 영속 상태로 승격**했다. `repository`에 `getCategories/saveCategories`(키 `bankapp.categories`, 최초 실행 시 `DEFAULT_CATEGORIES`로 시드), `LedgerContext`에 `ADD/UPDATE/DELETE_CATEGORY` 액션과 저장 구독을 추가했다.
- 정적 `getCategory/categoriesByType`를 제거하고 **`hooks/useCategories`**(all·byType·byId·nextColor·CRUD)로 일원화했다. 소비처(`FilterBar`·`TransactionForm`·`TransactionList`·`BudgetPanel`·`useStatistics`)를 모두 이 훅 기반으로 교체했다.
- **예산 페이지 UI 개편**: "카테고리별 예산" 제목 오른쪽 **＋ 버튼**으로 카테고리 추가, 각 행 오른쪽 **톱니바퀴 버튼**으로 수정/삭제. 기존 인라인 예산 입력칸은 제거하고 사용률 막대/퍼센트만 표시한다.
- **카테고리 모달**(`CategoryModal`): 헤더(닫기·제목·완료) + 이름 + 색상 + 이 달 예산. 색상은 **프리셋 팔레트 스와치 + 자유 색상 선택기(`input[type=color]`)** 둘 다 제공. 수정 모드에는 삭제 버튼.
- **삭제 정합성**: 카테고리를 지우면 그 카테고리의 예산도 함께 삭제하고, 이미 기록된 거래는 남겨 ‘미분류/알 수 없음’으로 표시한다. 지출 카테고리가 1개뿐이면 삭제를 막는다.

## 2026-07-03 — 대시보드를 3섹션(오늘의 소비·캘린더·이번달 소비금액)으로 재구성

- 참조 이미지에 맞춰 대시보드를 3개 섹션으로 재구성했다:
  - **`TodaySpendingCard`**(섹션1) — 오늘 지출 + "어제와 비교" 증감. 월 네비게이터와 무관하게 항상 실제 오늘 기준. 서버가 없어 새로고침은 기준 시각만 갱신한다(데이터는 항상 최신).
  - **`TransactionCalendar`**(섹션2) — 월 캘린더. "출석" 표기를 없애고, 거래가 있는 날짜 아래 dot 표시(지출 `--expense`, 수입 `--income`).
  - **`MonthlySpendingCard`**(섹션3) — 이번달 지출 합계. 참조의 "주 사용 카드" 목록은 제외.
- 기존 `SummaryCards`(요약 카드)는 섹션3과 중복이라 삭제했다.
- 카테고리 파이 차트·추이 차트·최근 내역 리스트는 **거래 탭으로 이동**했다.
- 월별 막대 `MonthlyChart`를 참조 이미지4 스타일의 **`DailyTrendChart`**(일자별 순액 막대 + 누적 순액 꺾은선, `ComposedChart`)로 대체했다. 색은 `--primary` 계열(dataviz 검증: 인접 CVD ΔE 15.4 통과).
- 집계 훅 추가: `useDailySpending`(오늘/어제 지출·증감), `useMonthlyCalendar`(날짜별 수입/지출 유무). `useStatistics`는 `monthlySeries`(6개월)를 `dailyTrend`(선택 월 일자별 순액·누적)로 교체.
- 캘린더 주말색용 `--weekend-sun`/`--weekend-sat` 토큰을 `tokens.css`에 추가하고 매핑했다. 대시보드 카드용 '원' 표기 헬퍼(`formatWon`/`formatSignedWon`)를 `utils/format.ts`에 추가.
- **캘린더 날짜 클릭 → 그 날 내역 표시**: 날짜를 누르면 캘린더 아래 `SelectedDayPanel`에 해당 날짜의 수입/지출 합계와 목록(삭제 가능)이 뜬다. 같은 날짜를 다시 누르거나 '닫기'로 해제, 월 변경 시 자동 해제. `useTransactions` 필터에 `date`(정확 날짜) 옵션과 `formatDayLabel`('M월 D일 (요일)') 헬퍼를 추가했다.

## 2026-07-03 — 밝은 핀테크 비비드 팔레트로 톤 전환 (라이트 전용)

- 색 톤을 "신뢰감 있고 차분한"에서 **"밝고 친근한 핀테크"**로 전환했다. `tokens.css`의 시맨틱 색을 비비드로 교체: primary/ring `#3987e5`, income `#22b479`, expense `#ef6b63`, warning `#f5b53a`, destructive `#e05656`. 포인트 컬러는 primary(밝은 블루).
- `constants/categories.ts`의 카테고리 8색을 동일한 비비드 팔레트로 교체했다(파이·뱃지·태그에 자동 반영). dataviz 검증 통과(명도·채도·색맹 구분 ΔE 최소 24.2).
- **다크 모드는 지원하지 않기로** 확정했다(라이트 전용). 후보 팔레트 3종을 미리보기로 비교 후 A안(밝은 핀테크)을 선택, 그 비비드 색값을 라이트 배경에 적용.
- `docs/design-system.md`의 톤·토큰 HEX 표를 갱신했다.

## 2026-07-03 — Pretendard GOV 폰트 적용

- `pretendard-gov` npm 패키지를 설치해 폰트를 **번들**했다(CDN 런타임 의존 없음). `index.css`에서 dynamic-subset CSS를 import하고 `@theme`의 `--font-sans`를 `"Pretendard GOV Variable"`로 지정해 앱 전체 기본 폰트로 적용했다.

## 2026-07-03 — 디자인 문서 통합(design-system.md) 및 `--ink` 토큰 추가

- 색상 전용이던 `docs/style-tokens.md`를 삭제하고, 그 상세 토큰 사용 가이드를 `docs/design-system.md`(레이아웃/타이포그래피/색상/spacing 통합 가이드)로 흡수했다. CLAUDE.md의 Styling Rules 참조도 `design-system.md`로 변경했다.
- 따뜻한 근검정 텍스트(`#1b1b12`)를 `tokens.css`에 `--ink` 토큰(`60 20% 9%`)으로 추가하고 `index.css`에 `--color-ink`로 매핑했다(하드코딩 대신 `text-ink` 사용). "HEX 하드코딩 금지" 규칙과의 모순 해소.
- `design-system.md`의 Tailwind 설명에서 `tailwind.config` 언급을 제거했다(이 프로젝트는 Tailwind v4라 config 파일이 없고 `@theme`만 사용).

## 2026-07-02 — 디자인 토큰을 전체 컴포넌트에 적용

- 중립 토큰(`--card`, `--card-foreground`, `--muted`, `--muted-foreground`, `--input`, `--ring`)을 `tokens.css`에 추가하고 `index.css`에 매핑했다.
- 모든 컴포넌트·페이지의 하드코딩 색(`text-red-500`, `bg-blue-600`, `bg-white`, `text-gray-*` 등)을 시맨틱/중립 토큰 유틸리티(`text-expense`, `bg-primary`, `bg-card`, `text-muted-foreground` 등)로 교체했다.
- Recharts 막대 차트의 하드코딩 hex(`#22c55e`/`#ef4444`)를 `tokenColor()` 유틸로 토큰 값을 읽어 쓰도록 변경했다(색의 Source of Truth를 tokens.css로 일원화).
- `docs/style-tokens.md`에 신규 중립 토큰을 문서화했다.

## 2026-07-02 — 디자인 토큰(색상 팔레트) 도입

- shadcn HSL 컨벤션으로 `src/styles/tokens.css`에 색상 토큰을 정의했다(background, foreground, primary, income, expense, warning, destructive, border 및 각 foreground). 톤은 "신뢰감 있고 차분한 / 지출·경고는 눈에 띄게".
- `src/index.css`의 `@theme inline`에서 `hsl(var(--x))`로 매핑해 `bg-primary`·`text-income` 등 Tailwind v4 색 유틸리티를 생성했다(tailwind.config.js 대신 v4 CSS 방식).
- 팔레트는 dataviz 검증 스크립트로 확인(명도/채도/적록 색맹 구분 통과, warning 앰버는 라벨 동반 전제). 다크 모드는 `:root`만 우선 정의하고 보류.
- 아직 컴포넌트 색상에는 적용하지 않음(토큰 인프라만 준비).

## 2026-07-02 — 가계부 웹앱 초기 구현 및 탭 레이아웃 정리

- React + Vite + TypeScript 프로젝트를 스캐폴딩하고 `recharts`, `date-fns`, `uuid` 의존성을 추가했다.
- 스타일을 Tailwind CSS v4(`@tailwindcss/vite`)로 설정했다.
- 저장소 계층(`storage/repository.ts`), 전역 상태(`context/LedgerContext.tsx`), 집계 훅(`hooks/useTransactions.ts`, `hooks/useStatistics.ts`)을 작성했다.
- 거래 CRUD, 카테고리/월별 통계 차트, 월별 예산(80%/100% 경고), 필터 기능을 구현했다.
- 임시로 세로 나열돼 있던 대시보드·거래·예산 페이지를 상단 **탭 네비게이션**으로 정리하고, 헤더/배경/여백 레이아웃을 다듬었다. 미사용 Vite 데모 파일(`src/App.css`, `src/assets/`)을 삭제하고 문서 제목/언어를 `가계부`/`ko`로 변경했다.
