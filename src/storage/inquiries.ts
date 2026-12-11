// 문의 제출·답변 — 지금은 화면만 붙인 단계라 네트워크를 부르지 않는 가짜 동작이다(저장 없음).
// 컴포넌트는 이 파일만 바라본다. 백엔드를 붙일 때는
//  - submitInquiry 본문을 `api<Inquiry>('/api/inquiries', { method: 'POST', body: json(input) })`(storage/http)로,
//  - waitForAnswer는 서버 목록 재조회/폴링(관리자가 단 답변을 읽어 오기)으로 바꾸면 된다.
import { v4 as uuid } from 'uuid';
import { todayISO } from '@/utils/dateRange';

/** 관리자 답변. */
export interface InquiryAnswer {
  content: string;
  date: string; // 답변일 ISO 'YYYY-MM-DD'(한국 시간)
}

/** 보낸 문의 한 건. 아직 영속 데이터가 아니라 types/index.ts가 아닌 여기에 둔다. */
export interface Inquiry {
  id: string;
  title: string;
  content: string;
  date: string; // 접수일 ISO 'YYYY-MM-DD'(한국 시간)
  answer?: InquiryAnswer; // 없으면 '답변 대기'
}

/** 가짜 관리자 답변이 도착하기까지 걸리는 시간. */
const FAKE_ANSWER_DELAY_MS = 5000;

/** 서버 왕복처럼 보이도록 잠깐 기다린 뒤 접수된 문의를 돌려준다. */
export async function submitInquiry(input: { title: string; content: string }): Promise<Inquiry> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return { id: uuid(), title: input.title, content: input.content, date: todayISO() };
}

/**
 * 가짜 관리자 답변 — 잠시 뒤 정해진 문구로 답변을 돌려준다.
 * signal이 abort되면(화면을 떠나면) 타이머를 지우고 AbortError로 끝난다.
 */
export function waitForAnswer(inquiry: Inquiry, signal: AbortSignal): Promise<InquiryAnswer> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      resolve({
        content:
          `안녕하세요, 가계부 고객지원입니다.\n` +
          `문의하신 '${inquiry.title}' 건 확인했습니다. 말씀해 주신 내용을 살펴보고 개선에 반영하겠습니다.\n` +
          `추가로 궁금한 점이 있으면 언제든 다시 문의해 주세요.`,
        date: todayISO(),
      });
    }, FAKE_ANSWER_DELAY_MS);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('aborted', 'AbortError'));
    }, { once: true });
  });
}
