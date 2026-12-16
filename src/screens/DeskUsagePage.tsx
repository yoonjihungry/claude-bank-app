'use client';

// 공유데스크 데모 '내 이용'(이용 내역) 목록 화면 (/desk/usage)
// 첨부 시안을 옮긴 이용 내역. 헤더(뒤로+제목) → 상태 탭 4개 → 필터 칩 → 예약 카드 리스트.
// 카드: 날짜·상세 정보 / 상태·안내 / 오피스·데스크 / 이용 시작·종료일 / 문의·결제 버튼.
// 색은 전부 기존 --desk-* 토큰만, 사진은 회색 플레이스홀더. 데이터는 /desk 톤에 맞춘 샘플이다.

import { useState } from 'react';
import { useRouter } from 'next/navigation';

// ── 데이터(플레이스홀더) ────────────────────────────────────────────────
interface UsageItem {
  id: string;
  date: string; // 신청일
  status: string; // 상태 배지
  notice: string; // 안내 문구
  office: string;
  desk: string;
  start: string; // 이용 시작일
  end: string; // 이용 종료일
}

const TABS = ['이용 전', '이용 중', '이용 완료', '취소'];
const CHIPS = ['검토 중', '결제 대기'];

// '이용 전' 탭 샘플 3건 — 시안 그대로.
const USAGES: UsageItem[] = [
  { id: 'u1', date: '2026.07.10(금)', status: '승인 완료', notice: '24시간 내에 결제를 진행해 주세요', office: '허브스페이스 잠실점', desk: '데스크 2', start: '2026.08.00(월)', end: '2026.08.00(월)' },
  { id: 'u2', date: '2026.07.10(금)', status: '승인 완료', notice: '24시간 내에 결제를 진행해 주세요', office: '허브스페이스 잠실점', desk: '데스크 2', start: '2026.08.00(월)', end: '2026.08.00(월)' },
  { id: 'u3', date: '2026.07.10(금)', status: '승인 완료', notice: '24시간 내에 결제를 진행해 주세요', office: '허브스페이스 잠실점', desk: '데스크 2', start: '2026.08.00(월)', end: '2026.08.00(월)' },
];

// ── 아이콘 ─────────────────────────────────────────────────────────────
type IconProps = { className?: string };
const ArrowLeft = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ImagePlaceholderIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" />
    <path d="m4 17 5-4 4 3 3-2 4 3" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);

function ImgPlaceholder({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center bg-muted ${className}`}>
      <ImagePlaceholderIcon className="h-6 w-6 text-desk-text-placeholder" />
    </div>
  );
}

// ── 예약 카드 ──────────────────────────────────────────────────────────
function UsageCard({ item }: { item: UsageItem }) {
  const router = useRouter();
  return (
    <article className="flex flex-col gap-3.5 px-5 py-5">
      {/* 날짜 + 상세 정보 */}
      <div className="flex items-center justify-between">
        <span className="text-[16px] font-bold text-desk-text-primary">{item.date}</span>
        <button
          type="button"
          onClick={() => router.push('/desk/usage/detail')}
          className="text-[13px] text-desk-text-placeholder underline"
        >
          상세 정보
        </button>
      </div>

      {/* 상태 + 안내 */}
      <div className="flex items-center gap-2.5 text-[13px]">
        <span className="font-bold text-desk-brand">{item.status}</span>
        <span className="h-3 w-px bg-desk-border-strong" />
        <span className="text-desk-text-placeholder">{item.notice}</span>
      </div>

      {/* 오피스 + 데스크 */}
      <div className="flex items-center gap-3.5">
        <ImgPlaceholder className="size-16 shrink-0 rounded-xl" />
        <div className="flex flex-col gap-1">
          <h3 className="text-[16px] font-bold text-desk-text-primary">{item.office}</h3>
          <p className="text-[14px] font-medium text-desk-text-secondary">{item.desk}</p>
        </div>
      </div>

      {/* 이용 시작일 · 종료일 */}
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-desk-bg-subtle px-4 py-3.5">
        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] text-desk-text-placeholder">이용 시작일</span>
          <span className="text-[14px] font-bold text-desk-text-primary">{item.start}</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] text-desk-text-placeholder">이용 종료일</span>
          <span className="text-[14px] font-bold text-desk-text-primary">{item.end}</span>
        </div>
      </div>

      {/* 문의 · 결제 */}
      <div className="flex gap-2.5">
        <button type="button" className="flex-1 rounded-xl border border-desk-border-strong py-3 text-[14px] font-bold text-desk-text-secondary">
          문의
        </button>
        <button
          type="button"
          onClick={() => router.push('/desk/usage/detail')}
          className="flex-1 rounded-xl bg-desk-brand py-3 text-[14px] font-bold text-desk-on-dark"
        >
          결제
        </button>
      </div>
    </article>
  );
}

// ── 페이지 ─────────────────────────────────────────────────────────────
export default function DeskUsagePage() {
  const router = useRouter();
  const [tab, setTab] = useState(TABS[0]);
  const [chip, setChip] = useState(CHIPS[1]); // 시안 강조: '결제 대기'

  return (
    <div className="min-h-screen bg-muted-foreground/10">
      <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col bg-desk-surface">
        {/* 헤더 */}
        <header className="sticky top-0 z-30 flex h-14 items-center bg-desk-surface px-3">
          <button type="button" aria-label="뒤로" onClick={() => router.back()} className="p-1 text-desk-text-primary">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <h1 className="absolute left-1/2 -translate-x-1/2 text-[16px] font-bold text-desk-text-primary">내 이용</h1>
        </header>

        {/* 상태 탭 */}
        <div className="sticky top-14 z-20 grid grid-cols-4 border-b border-desk-border-strong/50 bg-desk-surface">
          {TABS.map((t) => {
            const on = tab === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`relative py-3.5 text-[14px] ${on ? 'font-bold text-desk-text-primary' : 'font-medium text-desk-text-placeholder'}`}
              >
                {t}
                {on && <span className="absolute inset-x-3 -bottom-px h-0.5 bg-desk-text-primary" />}
              </button>
            );
          })}
        </div>

        {/* 필터 칩 */}
        <div className="flex gap-2 px-5 py-3.5">
          {CHIPS.map((c) => {
            const on = chip === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setChip(c)}
                aria-pressed={on}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium ${
                  on ? 'border border-desk-brand-subtle bg-desk-brand-weak text-desk-brand-strong' : 'border border-desk-border-strong text-desk-text-secondary'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        {/* 예약 카드 리스트 */}
        <div className="flex flex-col">
          {USAGES.map((it, i) => (
            <div key={it.id} className="flex flex-col">
              {i > 0 && <div className="h-2 bg-desk-bg-subtle" />}
              <UsageCard item={it} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
