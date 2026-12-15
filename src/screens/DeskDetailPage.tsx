'use client';

// 공유데스크 데모 '데스크 상세' 화면 (/desk/desk)
// 데스크 리스트에서 데스크를 클릭하면 나오는 상세(오피스 상세 /desk/office 와 다르다).
// 단일 데스크(사진·가격·보증금·즉시입주 안내) → 오피스 바로가기 박스 → 이용 규정 → 위치 정보
// → 해당 오피스 데스크 목록 → 하단 고정 '신청하기'. 색은 전부 기존 --desk-* 토큰만, 사진은 회색 플레이스홀더.

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadSelection, saveSelection, DEFAULT_SELECTION, type DeskSelection } from './deskSelectionStore';

// ── 데이터(플레이스홀더) ────────────────────────────────────────────────
interface DeskItem {
  id: string;
  name: string;
  area: string;
  address: string;
  price: string; // 월 이용료(콤마 포함)
  deposit: string; // 보증금(콤마 포함)
  grade?: string; // BASIC | STANDARD | PREMIUM
  top?: boolean;
  instant?: boolean;
}

// 이 오피스가 보유한 데스크 4건 — 오피스 상세와 같은 샘플.
const DESKS: DeskItem[] = [
  { id: 'd1', name: '쉐어룸 데스크 5', area: '성수', address: '서울 송파구 올림픽로 269', price: '150,000', deposit: '60,000', grade: 'BASIC', top: true, instant: true },
  { id: 'd2', name: '쉐어룸 데스크 6', area: '성수', address: '서울 송파구 올림픽로 269', price: '180,000', deposit: '90,000', grade: 'BASIC', top: true, instant: true },
  { id: 'd3', name: '스탠다드 데스크 1', area: '성수', address: '서울 송파구 올림픽로 269', price: '202,000', deposit: '90,000', grade: 'STANDARD', top: true, instant: true },
  { id: 'd4', name: '스탠다드 데스크 1', area: '성수', address: '서울 송파구 올림픽로 269', price: '202,000', deposit: '90,000', grade: 'STANDARD', top: true, instant: true },
];

// 이용 규정 — 오피스 상세와 같은 문구.
const RULES: { label: string; body: string }[] = [
  { label: '이용 가능 시간', body: '평일 09:00 ~ 18:00 (주말 및 공휴일 휴무)' },
  { label: '주차 안내', body: '건물 내 무료 주차 지원이 불가하여 인근 공영주차장 이용을 권장해요.' },
];
const REFUND = [
  '이용일 8일 전까지: 100% 전액 환불',
  '이용일 7일~3일 전까지: 50% 환불',
  '이용일 2일 전~당일 및 노쇼: 환불 불가',
];
const BROKER_NOTE = '공유데스크는 통신판매중개자로, 계약 당사자가 아니에요. 실제 계약은 사용자와 사업자 간에 체결돼요.';

// ── 아이콘 ─────────────────────────────────────────────────────────────
type IconProps = { className?: string };
const ArrowLeft = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const HeartIcon = ({ className, filled }: IconProps & { filled?: boolean }) => (
  <svg viewBox="0 0 16 16" fill={filled ? 'currentColor' : 'none'} className={className} aria-hidden>
    <path d="M8 13.5S2 10 2 5.9A3.4 3.4 0 0 1 8 4a3.4 3.4 0 0 1 6 1.9C14 10 8 13.5 8 13.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);
const ShareIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <circle cx="5" cy="10" r="2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="15" cy="5" r="2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="15" cy="15" r="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="m6.8 9 6.4-3M6.8 11l6.4 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const ChevronRight = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="m9 6 6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const InfoIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
    <path d="M8 7.2v3.4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="8" cy="5.2" r="0.7" fill="currentColor" />
  </svg>
);
const ListIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <path d="M4 6h12M4 10h12M4 14h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const PinIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <path d="M10 17.5c3.5-3.6 5.5-6.3 5.5-9a5.5 5.5 0 1 0-11 0c0 2.7 2 5.4 5.5 9Z" fill="currentColor" />
    <circle cx="10" cy="8.5" r="1.9" fill="hsl(var(--desk-surface))" />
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
      <ImagePlaceholderIcon className="h-8 w-8 text-desk-text-placeholder" />
    </div>
  );
}

// ── 해당 오피스 데스크 카드 ────────────────────────────────────────────
function DeskCard({ item, onSelect }: { item: DeskItem; onSelect: (item: DeskItem) => void }) {
  const [liked, setLiked] = useState(false);
  const isPremium = item.grade === 'PREMIUM';
  return (
    <article className="flex cursor-pointer flex-col" onClick={() => onSelect(item)}>
      <div className="relative">
        <ImgPlaceholder className="aspect-16/10 w-full rounded-xl" />
        {item.top && (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-0.5 rounded bg-desk-brand-strong px-1.5 py-0.5 text-[11px] font-semibold text-desk-on-dark">
            <span>TOP</span>
            <span>사장님</span>
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {item.instant && (
              <span className="inline-flex items-center rounded bg-desk-border-default px-1.5 py-0.5 text-[11px] font-semibold text-desk-text-tertiary">
                즉시 입주
              </span>
            )}
            {item.grade && (
              <span
                className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                  isPremium ? 'bg-desk-brand-subtle text-desk-brand-strong' : 'bg-desk-border-default text-desk-text-tertiary'
                }`}
              >
                {item.grade}
              </span>
            )}
          </div>
          <button
            type="button"
            aria-label={liked ? '찜 해제' : '찜'}
            aria-pressed={liked}
            onClick={(e) => {
              e.stopPropagation();
              setLiked((v) => !v);
            }}
            className={liked ? 'text-desk-brand' : 'text-desk-text-secondary'}
          >
            <HeartIcon className="h-[18px] w-[18px]" filled={liked} />
          </button>
        </div>
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-[16px] font-bold text-desk-text-primary">{item.name}</h3>
            <p className="mt-1 truncate text-[12px] font-medium text-desk-text-placeholder">
              {item.area} · {item.address}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="flex items-baseline justify-end gap-0.5">
              <span className="text-[16px] font-bold text-desk-text-primary">{item.price}</span>
              <span className="text-[12px] font-medium text-desk-text-primary">원/월</span>
            </p>
            <p className="mt-1 flex items-center justify-end gap-1 text-[11px] text-desk-text-placeholder">
              <span>보증금 {item.deposit}원</span>
              <InfoIcon className="h-3.5 w-3.5" />
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

// ── 페이지 ─────────────────────────────────────────────────────────────
export default function DeskDetailPage() {
  const router = useRouter();
  const [liked, setLiked] = useState(false);
  // 목록/오피스 상세에서 클릭한 데스크를 이어 본다(없으면 기본값).
  const [sel, setSel] = useState<DeskSelection>(DEFAULT_SELECTION);
  useEffect(() => setSel(loadSelection()), []);
  const office = sel.office;
  const address = sel.address ?? DEFAULT_SELECTION.address;

  // '해당 오피스 데스크'에서 다른 데스크를 고르면(같은 라우트라 재이동 대신) 히어로를 바로 교체한다.
  const selectDesk = (item: DeskItem) => {
    const next: DeskSelection = {
      kind: 'desk',
      office,
      desk: item.name,
      area: item.area,
      address: item.address,
      price: item.price,
      deposit: item.deposit,
      grade: item.grade,
    };
    setSel(next);
    saveSelection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-muted-foreground/10">
      <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col bg-desk-surface">
        {/* 헤더 */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-desk-surface px-3">
          <button type="button" aria-label="뒤로" onClick={() => router.back()} className="p-1 text-desk-text-primary">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={liked ? '찜 해제' : '찜'}
              aria-pressed={liked}
              onClick={() => setLiked((v) => !v)}
              className={`p-1.5 ${liked ? 'text-desk-brand' : 'text-desk-text-primary'}`}
            >
              <HeartIcon className="h-[22px] w-[22px]" filled={liked} />
            </button>
            <button type="button" aria-label="공유" className="p-1.5 text-desk-text-primary">
              <ShareIcon className="h-[22px] w-[22px]" />
            </button>
          </div>
        </header>

        {/* 대표 사진 + 인디케이터 */}
        <div className="relative">
          <ImgPlaceholder className="aspect-16/10 w-full" />
          <span className="absolute bottom-3 right-3 inline-flex h-6 items-center rounded-full bg-desk-text-primary/70 px-2.5 text-[11px] font-medium text-desk-on-dark">
            2 / 5
          </span>
        </div>

        {/* 데스크 요약 */}
        <div className="flex flex-col gap-3 px-5 pb-5 pt-4">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-0.5 rounded bg-desk-brand-strong px-1.5 py-0.5 text-[11px] font-semibold text-desk-on-dark">
              <span>TOP</span>
              <span>사장님</span>
            </span>
            {sel.grade && (
              <span className="inline-flex items-center rounded bg-desk-border-default px-1.5 py-0.5 text-[11px] font-semibold text-desk-text-tertiary">
                {sel.grade}
              </span>
            )}
          </div>
          <h1 className="text-[20px] font-bold text-desk-text-primary">{sel.desk}</h1>
          <div className="flex flex-col gap-0.5">
            <p className="flex items-baseline gap-0.5">
              <span className="text-[20px] font-bold text-desk-text-primary">{sel.price}</span>
              <span className="text-[14px] font-medium text-desk-text-primary">원/월</span>
            </p>
            <p className="text-[12px] text-desk-text-placeholder">보증금 {sel.deposit}원 포함 (이용 종료 시 환불)</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="mt-0.5 inline-flex shrink-0 items-center rounded bg-desk-border-default px-1.5 py-0.5 text-[11px] font-semibold text-desk-text-tertiary">
              즉시 입주
            </span>
            <div className="flex flex-col text-[12px] leading-[1.5] text-desk-text-placeholder">
              <span>신청 후 대부분 바로 결제할 수 있어요</span>
              <span>(상황에 따라 서류상 확인이 필요할 수 있어요)</span>
            </div>
          </div>
        </div>

        {/* 오피스 바로가기 */}
        <button
          type="button"
          onClick={() => router.push('/desk/office')}
          className="mx-5 flex items-center gap-3 rounded-xl border border-desk-border-strong/70 px-4 py-3.5 text-left"
        >
          <ListIcon className="h-5 w-5 shrink-0 text-desk-text-secondary" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-[14px] font-bold text-desk-text-primary">{office}</span>
            <span className="text-[12px] text-desk-text-placeholder">사진 · 운영시간 · 편의시설 보기</span>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-desk-text-caption" />
        </button>

        {/* 이용 규정 */}
        <section className="flex flex-col gap-4 px-5 pb-4 pt-8">
          <h2 className="text-[16px] font-bold text-desk-text-primary">이용 규정</h2>
          {RULES.map((r) => (
            <div key={r.label} className="flex flex-col gap-1.5">
              <h3 className="text-[14px] font-bold text-desk-text-primary">{r.label}</h3>
              <p className="text-[13px] leading-[1.6] text-desk-text-secondary">{r.body}</p>
            </div>
          ))}
          <div className="flex flex-col gap-2">
            <h3 className="text-[14px] font-bold text-desk-text-primary">취소/환불 기준</h3>
            <ul className="flex flex-col gap-1.5">
              {REFUND.map((r) => (
                <li key={r} className="flex gap-1.5 text-[13px] leading-[1.6] text-desk-text-secondary">
                  <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-desk-text-caption" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 위치 정보 */}
        <section className="flex flex-col gap-4 px-5 pb-4 pt-6">
          <h2 className="text-[16px] font-bold text-desk-text-primary">위치 정보</h2>
          <div className="flex flex-col gap-1.5">
            <h3 className="text-[14px] font-bold text-desk-text-primary">주소</h3>
            <p className="text-[13px] text-desk-text-secondary">{address}</p>
          </div>
          <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-xl bg-muted">
            <PinIcon className="h-9 w-9 text-desk-text-placeholder" />
          </div>
        </section>

        {/* 해당 오피스 데스크 */}
        <section className="flex flex-col gap-5 px-5 pb-8 pt-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-[16px] font-bold text-desk-text-primary">해당 오피스 데스크</h2>
            <p className="text-[12px] leading-[1.6] text-desk-text-placeholder">{BROKER_NOTE}</p>
          </div>
          <div className="flex flex-col gap-6">
            {DESKS.map((it) => (
              <DeskCard key={it.id} item={it} onSelect={selectDesk} />
            ))}
          </div>
        </section>

        {/* 하단 고정 신청하기 */}
        <div className="sticky bottom-0 z-20 mt-auto bg-desk-surface px-5 pb-6 pt-3">
          <button
            type="button"
            onClick={() => router.push('/desk/apply')}
            className="h-13 w-full rounded-xl bg-desk-brand text-[16px] font-semibold text-desk-on-dark"
          >
            신청하기
          </button>
        </div>
      </div>
    </div>
  );
}
