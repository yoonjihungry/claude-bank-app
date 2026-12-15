'use client';

// 문의하기 — 로그인 사용자만 제목·내용을 써서 보낼 수 있고, 아래에 내가 보낸 문의 목록을 보여 준다.
// 비로그인이면 폼 대신 로그인 안내를 띄운다. 첫 목록은 page.tsx가 서버에서 읽어 넘기고,
// 보낸 문의는 /api/inquiries에 저장된다(지금은 서버 메모리 — lib/inquiryStore 참고).
// 답변 대기 중인 문의가 있으면 목록을 주기적으로 다시 받아 관리자 답변 도착을 반영한다.
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useEffect, useRef, useState } from 'react';
import InquiryForm from '@/components/InquiryForm';
import InquiryList from '@/components/InquiryList';
import LoginSheet from '@/components/LoginSheet';
import { fetchInquiries, INQUIRY_POLL_MS } from '@/storage/inquiries';
import type { Inquiry } from '@/storage/inquiries';

function LoginRequired() {
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <section className="flex flex-col items-center gap-3 rounded-2xl bg-card px-5 py-8 text-center shadow-sm">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
          <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
          <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
        </svg>
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-base font-bold text-ink">문의하기는 로그인 후 이용할 수 있어요</p>
        <p className="text-[13px] text-muted-foreground">로그인하면 보낸 문의를 여기서 다시 볼 수 있어요</p>
      </div>
      <button
        type="button"
        onClick={() => setSheetOpen(true)}
        className="mt-1 rounded-xl bg-accent px-5 py-2.5 text-[15px] font-bold text-accent-foreground transition hover:bg-accent/90"
      >
        로그인하기
      </button>
      <LoginSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </section>
  );
}

export default function InquiryPage({ initialInquiries }: { initialInquiries: Inquiry[] }) {
  const { data: session, status } = useSession();
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);

  // 제출할 때마다 올린다. 제출 전에 출발한 재조회 응답은 방금 보낸 문의가 빠져 있을 수 있어 버린다.
  const submitCount = useRef(0);

  // 답변 대기 중인 문의가 있는 동안만 목록을 주기적으로 다시 받아 답변 도착을 반영한다.
  // 모두 답변을 받거나 화면을 떠나면 멈춘다(진행 중 요청도 abort).
  const hasPending = inquiries.some((q) => !q.answer);
  useEffect(() => {
    if (!hasPending) return;
    const controller = new AbortController();
    const timer = setInterval(() => {
      const sentAt = submitCount.current;
      fetchInquiries(controller.signal)
        .then((list) => {
          if (sentAt === submitCount.current) setInquiries(list);
        })
        .catch(() => {
          // abort(화면 이탈)나 일시적 실패 — 다음 주기에 다시 시도한다.
        });
    }, INQUIRY_POLL_MS);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [hasPending]);

  function handleSubmitted(created: Inquiry) {
    submitCount.current += 1;
    setInquiries((prev) => [created, ...prev]);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-1">
        <Link
          href="/mypage"
          aria-label="마이페이지로"
          className="-ml-2 flex h-9 w-9 items-center justify-center rounded-full text-ink transition hover:bg-muted"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
        <h1 className="text-lg font-extrabold tracking-tight text-ink">문의하기</h1>
      </div>

      {status === 'loading' ? (
        // 세션 확인 중 — 자리만 유지(레이아웃 흔들림 방지)
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      ) : session?.user ? (
        <>
          <InquiryForm onSubmitted={handleSubmitted} />
          <section className="flex flex-col gap-2">
            <h2 className="text-[15px] font-extrabold tracking-tight text-ink">내 문의</h2>
            <InquiryList inquiries={inquiries} />
          </section>
        </>
      ) : (
        <LoginRequired />
      )}
    </div>
  );
}
