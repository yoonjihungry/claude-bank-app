# 문의하기 API — `/api/inquiries`

마이페이지 문의하기(`/mypage/inquiry`)가 쓰는 API다. **라우트·검증·인증은 완성돼 있고, 저장만 임시다.**
지금은 DB 없이 서버 메모리(`src/lib/inquiryStore.ts`)에 담는다.

## 현재 상태와 한계

| 항목 | 상태 |
| --- | --- |
| 라우트 | `src/app/api/inquiries/route.ts` — GET·POST |
| 인증 | 다른 API와 같이 `lib/apiAuth`의 `getUserId()`로 세션 확인, 없으면 401 |
| 검증 | 제목 1~100자, 내용 1~2000자(앞뒤 공백 제거 후). 한도는 `constants/inquiries.ts`(폼과 공용) |
| 저장 | **서버 메모리** — 서버 재시작 시 사라짐. 여러 인스턴스(Vercel)에선 인스턴스마다 따로 논다 |
| 관리자 답변 | **가짜** — 접수 5초 뒤 GET 응답에 정해진 문구의 답변이 붙는다 |

## 백엔드 작업 시 할 일

1. `prisma/schema.prisma`에 Inquiry 모델 추가(아래 필드 + `userId`, `createdAt`, 답변 필드). `User`에 relation.
2. `src/lib/inquiryStore.ts`의 `listInquiries(userId)`·`createInquiry(userId, input)` **본문만** Prisma 쿼리로 교체.
   시그니처와 반환 모양(`Inquiry`)을 유지하면 API 라우트·화면은 손댈 필요가 없다.
3. 가짜 답변 함수 `withFakeAnswer`를 지운다. 답변은 관리자 쪽에서 DB에 써 넣고, GET이 그대로 내보내면 된다.
4. 날짜(`date`, `answer.date`)는 한국 시간 'YYYY-MM-DD'로 내려야 한다(`utils/dateRange`의 `todayISO` 기준).

화면은 답변 대기 중인 문의가 있는 동안 3초마다 GET을 다시 불러 답변 도착을 반영한다
(`screens/InquiryPage.tsx`). 첫 목록은 `app/(shell)/mypage/inquiry/page.tsx`가 서버에서
`listInquiries`를 직접 불러 넘긴다.

## 데이터 모양 (`src/types/index.ts`)

```ts
interface Inquiry {
  id: string;
  title: string;
  content: string;
  date: string;            // 접수일 'YYYY-MM-DD'(한국 시간)
  answer?: InquiryAnswer;  // 없으면 '답변 대기'
}

interface InquiryAnswer {
  content: string;
  date: string;            // 답변일 'YYYY-MM-DD'(한국 시간)
}
```

## `GET /api/inquiries`

로그인한 사용자 본인의 문의 목록. 최신순.

**200**
```json
[
  {
    "id": "a15015a9-7446-400c-9a99-9b1e1d258386",
    "title": "카드 청구 금액이 이상해요",
    "content": "이번 달 카드 청구 예정 금액이\n실제 사용 금액과 달라 보여요.",
    "date": "2026-12-11",
    "answer": { "content": "안녕하세요, 가계부 고객지원입니다. ...", "date": "2026-12-11" }
  },
  { "id": "...", "title": "두 번째 문의", "content": "...", "date": "2026-12-11" }
]
```

## `POST /api/inquiries`

문의 접수. 요청 본문:
```json
{ "title": "카드 청구 금액이 이상해요", "content": "이번 달 카드 청구 예정 금액이..." }
```

**201** — 만들어진 `Inquiry`(답변 없음).
```json
{ "id": "...", "title": "카드 청구 금액이 이상해요", "content": "...", "date": "2026-12-11" }
```

## 에러

본문은 항상 `{ "error": string }`. 화면(`storage/http`)은 이 메시지를 그대로 폼에 보여 준다.

| 상태 | 언제 | error |
| --- | --- | --- |
| 401 | 로그인 안 됨 | `Unauthorized` |
| 400 | 제목 없음/공백뿐 | `제목을 입력해 주세요.` |
| 400 | 제목 100자 초과 | `제목은 100자까지 쓸 수 있어요.` |
| 400 | 내용 없음/공백뿐 | `내용을 입력해 주세요.` |
| 400 | 내용 2000자 초과 | `내용은 2000자까지 쓸 수 있어요.` |
| 400 | JSON이 아님·문자열이 아님 | 위 '없음' 메시지와 같음 |
