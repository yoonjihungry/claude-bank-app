'use client';

// 공유데스크 데모 '신청서 작성' 화면 (/desk/apply)
// 데스크 상세의 '신청하기'로 진입. 예약 정보 → 이용 정보(시작일·기간·전달 내용 폼) →
// 결제 정보 → 하단 고정 '신청하기'. 색은 전부 기존 --desk-* 토큰만 사용. 데이터는 시안 그대로.

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadSelection, DEFAULT_SELECTION, wonToNumber, numberToWon, type DeskSelection } from './deskSelectionStore';

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => i + 1); // 1~12개월

// ── 아이콘 ─────────────────────────────────────────────────────────────
type IconProps = { className?: string };
const ArrowLeft = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const CalendarIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <rect x="3" y="4.5" width="14" height="12.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 8h14M7 3v3M13 3v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const ChevronDown = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="m7 10 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ── 폼 필드 ────────────────────────────────────────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] text-desk-text-placeholder">{label}</span>
      {children}
    </div>
  );
}

// ── 페이지 ─────────────────────────────────────────────────────────────
export default function DeskApplyPage() {
  const router = useRouter();
  // 데스크 상세에서 넘어온 선택(오피스·데스크·금액)을 그대로 신청서에 반영한다.
  const [sel, setSel] = useState<DeskSelection>(DEFAULT_SELECTION);
  useEffect(() => setSel(loadSelection()), []);

  const reservation = [
    { label: '오피스명', value: sel.office },
    { label: '데스크 정보', value: sel.desk ?? '' },
  ];
  const payments = [
    { label: '월 이용료', value: `${sel.price}원` },
    { label: '보증금', value: `${sel.deposit}원` },
  ];
  const total = `${numberToWon(wonToNumber(sel.price) + wonToNumber(sel.deposit))}원`;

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
          <h1 className="text-[24px] font-bold text-desk-text-primary">신청서 작성</h1>
          <section className="flex flex-col gap-3">
            <h2 className="text-[16px] font-bold text-desk-text-primary">예약 정보</h2>
            <div className="flex flex-col">
              {reservation.map((r, i) => (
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

        {/* 이용 정보 */}
        <section className="flex flex-col gap-5 px-5 py-6">
          <h2 className="text-[16px] font-bold text-desk-text-primary">이용 정보</h2>

          <Field label="이용 시작일">
            <button
              type="button"
              className="flex items-center justify-between rounded-xl border border-desk-border-strong px-4 py-3.5 text-left"
            >
              <span className="text-[16px] text-desk-text-placeholder">2026.00.00(월)</span>
              <CalendarIcon className="h-5 w-5 text-desk-text-caption" />
            </button>
          </Field>

          <Field label="이용 기간 (개월 수)">
            <div className="relative">
              <select
                defaultValue="2"
                aria-label="이용 기간 (개월 수)"
                className="w-full appearance-none rounded-xl border border-desk-border-strong px-4 py-3.5 text-[16px] text-desk-text-primary"
              >
                {MONTH_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-desk-text-caption" />
            </div>
          </Field>

          <Field label="사장님께 전달할 내용 (선택)">
            <textarea
              rows={4}
              placeholder="자기소개·이용 목적 등 자유롭게 작성해주세요"
              className="w-full resize-none rounded-xl border border-desk-border-strong px-4 py-3.5 text-[16px] text-desk-text-primary placeholder:text-desk-text-placeholder"
            />
          </Field>
        </section>

        {/* 구분 밴드 */}
        <div className="h-2 bg-desk-bg-subtle" />

        {/* 결제 정보 */}
        <section className="flex flex-col gap-4 px-5 py-6">
          <h2 className="text-[16px] font-bold text-desk-text-primary">결제 정보</h2>
          <div className="flex flex-col gap-3">
            {payments.map((p) => (
              <div key={p.label} className="flex items-center justify-between">
                <span className="text-[14px] text-desk-text-secondary">{p.label}</span>
                <span className="text-[14px] font-medium text-desk-text-primary">{p.value}</span>
              </div>
            ))}
            <div className="mt-1 flex items-center justify-between">
              <span className="text-[16px] font-bold text-desk-text-primary">결제 금액</span>
              <span className="text-[18px] font-bold text-desk-brand">{total}</span>
            </div>
          </div>
        </section>

        {/* 하단 고정 신청하기 */}
        <div className="sticky bottom-0 z-20 mt-auto bg-desk-surface px-5 pb-6 pt-3">
          <button type="button" className="h-13 w-full rounded-xl bg-desk-brand text-[16px] font-semibold text-desk-on-dark">
            신청하기
          </button>
        </div>
      </div>
    </div>
  );
}
