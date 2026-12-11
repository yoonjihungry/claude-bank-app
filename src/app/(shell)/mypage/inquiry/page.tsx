import InquiryPage from '@/screens/InquiryPage';
import { auth } from '@/lib/auth';
import { listInquiries } from '@/lib/inquiryStore';

/**
 * 문의하기 라우트: '/mypage/inquiry'
 * 로그인 사용자면 '내 문의' 첫 목록을 서버에서 읽어 넘긴다(클라이언트가 마운트 후 따로 받아오지 않게).
 */
export default async function Page() {
  const session = await auth();
  const initialInquiries = session?.user?.id ? await listInquiries(session.user.id) : [];
  return <InquiryPage initialInquiries={initialInquiries} />;
}
