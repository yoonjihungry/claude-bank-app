// 문의 제출 — 지금은 화면만 붙인 단계라 네트워크를 부르지 않는 가짜 제출이다(저장 없음).
// 컴포넌트는 이 파일만 바라본다. 백엔드를 붙일 때는 submitInquiry 본문만
// `api<Inquiry>('/api/inquiries', { method: 'POST', body: json(input) })`(storage/http)로 바꾸면 된다.
import { v4 as uuid } from 'uuid';
import { todayISO } from '@/utils/dateRange';

/** 보낸 문의 한 건. 아직 영속 데이터가 아니라 types/index.ts가 아닌 여기에 둔다. */
export interface Inquiry {
  id: string;
  title: string;
  content: string;
  date: string; // 접수일 ISO 'YYYY-MM-DD'(한국 시간)
}

/** 서버 왕복처럼 보이도록 잠깐 기다린 뒤 접수된 문의를 돌려준다. */
export async function submitInquiry(input: { title: string; content: string }): Promise<Inquiry> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return { id: uuid(), title: input.title, content: input.content, date: todayISO() };
}
