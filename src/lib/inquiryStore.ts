// 문의 임시 저장소 — DB 없이 서버 메모리에 담는다. /api/inquiries와 문의 화면(page.tsx)만 쓴다.
//
// ⚠ 임시 구현이다.
//  - 서버 프로세스가 재시작되면 전부 사라진다.
//  - Vercel처럼 요청이 여러 인스턴스로 나뉘는 환경에선 인스턴스마다 목록이 따로 논다.
//
// 백엔드 작업 시: 아래 두 함수(listInquiries·createInquiry)의 시그니처는 그대로 두고 본문만
// Prisma 쿼리로 바꾸면 된다(API 라우트·화면은 손댈 필요 없음). 가짜 답변(withFakeAnswer)은
// 관리자 답변 기능이 생기면 지운다. 요청·응답 규격은 docs/api-inquiries.md.
import { v4 as uuid } from 'uuid';
import { todayISO } from '@/utils/dateRange';
import type { Inquiry } from '@/types';

/** 가짜 관리자 답변이 붙기까지 걸리는 시간. */
const FAKE_ANSWER_DELAY_MS = 5000;

interface StoredInquiry extends Inquiry {
  userId: string;
  createdAt: number; // epoch ms — 정렬·가짜 답변 시점 계산용(응답에는 안 나간다)
}

// dev 서버의 핫 리로드로 모듈이 다시 읽혀도 목록이 유지되도록 globalThis에 둔다(prisma.ts와 같은 요령).
const globalForInquiries = globalThis as unknown as { inquiryStore?: StoredInquiry[] };
const store = (globalForInquiries.inquiryStore ??= []);

/** 접수 후 일정 시간이 지난 문의에 가짜 답변을 한 번 붙인다(붙인 답변은 저장해 날짜가 고정된다). */
function withFakeAnswer(row: StoredInquiry): StoredInquiry {
  if (!row.answer && Date.now() - row.createdAt >= FAKE_ANSWER_DELAY_MS) {
    row.answer = {
      content:
        `안녕하세요, 가계부 고객지원입니다.\n` +
        `문의하신 '${row.title}' 건 확인했습니다. 말씀해 주신 내용을 살펴보고 개선에 반영하겠습니다.\n` +
        `추가로 궁금한 점이 있으면 언제든 다시 문의해 주세요.`,
      date: todayISO(),
    };
  }
  return row;
}

/** 저장용 필드를 떼고 API 응답 모양으로. */
function toInquiry({ id, title, content, date, answer }: StoredInquiry): Inquiry {
  return answer ? { id, title, content, date, answer } : { id, title, content, date };
}

/** 이 사용자의 문의 목록(최신순). */
export async function listInquiries(userId: string): Promise<Inquiry[]> {
  return store
    .filter((row) => row.userId === userId)
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((row) => toInquiry(withFakeAnswer(row)));
}

/** 문의를 접수한다. 입력은 호출하는 쪽(API 라우트)에서 이미 검증했다고 본다. */
export async function createInquiry(
  userId: string,
  input: { title: string; content: string },
): Promise<Inquiry> {
  const row: StoredInquiry = {
    id: uuid(),
    title: input.title,
    content: input.content,
    date: todayISO(),
    userId,
    createdAt: Date.now(),
  };
  store.push(row);
  return toInquiry(row);
}
