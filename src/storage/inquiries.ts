// 문의 제출·조회 — 컴포넌트는 이 파일만 바라본다(fetch를 직접 부르지 않는다).
// 서버는 /api/inquiries(규격: docs/api-inquiries.md). 관리자 답변은 따로 밀어 주는 채널이 없어서
// 화면이 답변 대기 중인 문의가 있는 동안 fetchInquiries로 목록을 다시 받아 확인한다.
import { api, json } from '@/storage/http';
import type { Inquiry } from '@/types';

export type { Inquiry, InquiryAnswer } from '@/types';

/** 답변 대기 중일 때 목록을 다시 받아오는 간격. */
export const INQUIRY_POLL_MS = 3000;

/** 문의를 보낸다. 실패하면 서버가 준 메시지로 throw한다. */
export function submitInquiry(input: { title: string; content: string }): Promise<Inquiry> {
  return api<Inquiry>('/api/inquiries', { method: 'POST', body: json(input) });
}

/** 내 문의 목록(최신순). */
export function fetchInquiries(signal?: AbortSignal): Promise<Inquiry[]> {
  return api<Inquiry[]>('/api/inquiries', { signal });
}
