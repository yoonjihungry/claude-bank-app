'use client';

// 공유데스크 데모 '상세 내역'(예약 상세) 화면 (/desk/usage/detail)
// 첨부 시안을 옮긴 예약 상세. 헤더(뒤로) → 제목 → 예약 정보(오피스명·데스크·이용기간)
// → 결제 정보(월 이용료·보증금·결제 금액) → 하단 고정 결제 버튼.
// 색은 전부 기존 --desk-* 토큰만 사용. 데이터는 /desk 톤에 맞춘 샘플이다.

import { useRouter } from 'next/navigation';

// ── 데이터(플레이스홀더) — 시안 그대로 ─────────────────────────────────
const RESERVATION: { label: string; value: string }[] = [
  { label: '오피스명', value: '허브스페이스 잠실점' },
  { label: '데스크 정보', value: '데스크 2' },
  { label: '이용기간', value: '2026.08.00(월) ~ 2026.08.00(월) · 1개월' },
];
const PAYMENTS: { label: string; value: string }[] = [
  { label: '월 이용료', value: '220,000원' },
  { label: '보증금', value: '94,000원' },
];
const TOTAL = '294,000원';

// ── 아이콘 ─────────────────────────────────────────────────────────────
type IconProps = { className?: string };
const ArrowLeft = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ── 페이지 ─────────────────────────────────────────────────────────────
export default function DeskUsageDetailPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-muted-foreground/10">
      <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col bg-desk-surface">
        {/* 헤더 */}
        <header className="sticky top-0 z-30 flex h-14 items-center bg-desk-surface px-3">
          <button type="button" aria-label="뒤로" onClick={() => router.back()} className="p-1 text-desk-text-primary">
            <ArrowLeft className="h-6 w-6" />
          </button>
        </header>

        {/* 제목 + 예약 정보 */}
        <div className="flex flex-col gap-6 px-5 pb-6 pt-2">
          <h1 className="text-[24px] font-bold text-desk-text-primary">상세 내역</h1>
          <section className="flex flex-col gap-3">
            <h2 className="text-[16px] font-bold text-desk-text-primary">예약 정보</h2>
            <div className="flex flex-col">
              {RESERVATION.map((r, i) => (
                <div key={r.label} className="flex flex-col">
                  {i > 0 && <div className="h-px bg-desk-border-default" />}
                  <div className="flex flex-col gap-1.5 py-3.5">
                    <span className="text-[13px] text-desk-text-placeholder">{r.label}</span>
                    <span className="text-[14px] font-medium text-desk-text-primary">{r.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* 구분 밴드 */}
        <div className="h-2 bg-desk-bg-subtle" />

        {/* 결제 정보 */}
        <section className="flex flex-col gap-4 px-5 py-6">
          <h2 className="text-[16px] font-bold text-desk-text-primary">결제 정보</h2>
          <div className="flex flex-col gap-3">
            {PAYMENTS.map((p) => (
              <div key={p.label} className="flex items-center justify-between">
                <span className="text-[14px] text-desk-text-secondary">{p.label}</span>
                <span className="text-[14px] font-medium text-desk-text-primary">{p.value}</span>
              </div>
            ))}
            <div className="mt-1 flex items-center justify-between">
              <span className="text-[16px] font-bold text-desk-text-primary">결제 금액</span>
              <span className="text-[18px] font-bold text-desk-brand">{TOTAL}</span>
            </div>
          </div>
        </section>

        {/* 하단 고정 결제 버튼 */}
        <div className="sticky bottom-0 z-20 mt-auto bg-desk-surface px-5 pb-6 pt-3">
          <button type="button" className="h-13 w-full rounded-xl bg-desk-brand text-[16px] font-semibold text-desk-on-dark">
            결제
          </button>
        </div>
      </div>
    </div>
  );
}
