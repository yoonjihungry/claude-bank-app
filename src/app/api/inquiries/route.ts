// 문의 조회 / 등록. 로그인 사용자 전용(다른 API와 같이 세션 검사 → 없으면 401).
// 저장은 아직 DB가 아니라 lib/inquiryStore의 서버 메모리다 — 규격은 docs/api-inquiries.md.
import { NextResponse } from 'next/server';
import { badRequest, getUserId, unauthorized } from '@/lib/apiAuth';
import { createInquiry, listInquiries } from '@/lib/inquiryStore';
import { INQUIRY_CONTENT_MAX, INQUIRY_TITLE_MAX } from '@/constants/inquiries';

export async function GET() {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  return NextResponse.json(await listInquiries(userId));
}

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const body = (await request.json().catch(() => null)) as { title?: unknown; content?: unknown } | null;
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const content = typeof body?.content === 'string' ? body.content.trim() : '';

  if (!title) return badRequest('제목을 입력해 주세요.');
  if (title.length > INQUIRY_TITLE_MAX) return badRequest(`제목은 ${INQUIRY_TITLE_MAX}자까지 쓸 수 있어요.`);
  if (!content) return badRequest('내용을 입력해 주세요.');
  if (content.length > INQUIRY_CONTENT_MAX) return badRequest(`내용은 ${INQUIRY_CONTENT_MAX}자까지 쓸 수 있어요.`);

  const created = await createInquiry(userId, { title, content });
  return NextResponse.json(created, { status: 201 });
}
