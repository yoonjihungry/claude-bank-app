'use client';

// 공유데스크 데모 비교하기 공용 조각 — 하단 '데스크 비교하기 n/3' 시트와 그 안의 아이콘·배지·가격 표기.
// 두 곳에서 쓴다: /desk/compare(고르는 화면)와 /desk 홈(카드 ⊕를 누르면 아래에서 올라오는 시트).
// 색은 전부 --desk-* 토큰만 사용.

import { useEffect, useRef, useState } from 'react';
import { COMPARE_MAX, type CompareItem, type Trust } from './deskCompareStore';

const MAX = COMPARE_MAX;
const SHEET_MS = 260;

// ── 마우스 드래그 가로 스크롤 ──────────────────────────────────────────
// 터치는 기본 가로 스크롤로 충분하지만 PC 마우스는 끌어도 안 넘어가서 직접 붙인다.
// wheel=true면 세로 휠도 가로로 넘긴다(세로 스크롤할 게 없는 시트 칸 줄 전용).
export function useDragScroll<T extends HTMLElement>(wheel = false) {
  const ref = useRef<T>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  return {
    ref,
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !ref.current) return;
      drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false };
      suppressClick.current = false;
    },
    onPointerMove: (e: React.PointerEvent) => {
      const d = drag.current;
      const el = ref.current;
      if (!d || !el) return;
      const dx = e.clientX - d.x;
      if (!d.moved) {
        if (Math.abs(dx) < 5) return;
        d.moved = true;
        el.setPointerCapture(e.pointerId);
      }
      el.scrollLeft = d.left - dx;
    },
    onPointerUp: () => {
      if (drag.current?.moved) suppressClick.current = true; // 끌기를 끝낸 mouseup이 버튼 클릭이 되지 않게
      drag.current = null;
    },
    onPointerCancel: () => {
      drag.current = null;
    },
    onClickCapture: (e: React.MouseEvent) => {
      if (!suppressClick.current) return;
      suppressClick.current = false;
      e.stopPropagation();
    },
    onWheel: wheel
      ? (e: React.WheelEvent) => {
          const el = ref.current;
          if (!el || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
          el.scrollLeft += e.deltaY;
        }
      : undefined,
  };
}

// ── 아이콘 ─────────────────────────────────────────────────────────────
export type IconProps = { className?: string };
export const ArrowLeft = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M20 12H4m0 0 6-6m-6 6 6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Chevron = ({ className, up }: IconProps & { up?: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d={up ? 'm7 14 5-5 5 5' : 'm7 10 5 5 5-5'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const ChevronRight = ({ className }: IconProps) => (
  <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
    <path d="m6 3.5 4.5 4.5L6 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const HeartIcon = ({ className, filled }: IconProps & { filled?: boolean }) => (
  <svg viewBox="0 0 16 16" fill={filled ? 'currentColor' : 'none'} className={className} aria-hidden>
    <path d="M8 13.5S2 10 2 5.9A3.4 3.4 0 0 1 8 4a3.4 3.4 0 0 1 6 1.9C14 10 8 13.5 8 13.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);
export const PlusCircle = ({ className, filled }: IconProps & { filled?: boolean }) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.3" fill={filled ? 'currentColor' : 'none'} />
    <path d="M10 6.5v7M6.5 10h7" stroke={filled ? 'hsl(var(--desk-surface))' : 'currentColor'} strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);
export const RemoveDot = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <circle cx="10" cy="10" r="9" fill="currentColor" />
    <path d="m7 7 6 6m0-6-6 6" stroke="hsl(var(--desk-surface))" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
const ImagePlaceholderIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" />
    <path d="m4 17 5-4 4 3 3-2 4 3" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);

export function ImgPlaceholder({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center bg-muted ${className}`}>
      <ImagePlaceholderIcon className="h-7 w-7 text-desk-text-placeholder" />
    </div>
  );
}

// ── 배지 ───────────────────────────────────────────────────────────────
export function GradeBadge({ grade }: { grade: string }) {
  const tone =
    grade === 'STANDARD'
      ? 'bg-desk-status-info-soft text-desk-status-info'
      : grade === 'PREMIUM'
        ? 'bg-desk-brand-subtle text-desk-brand-strong'
        : 'bg-desk-border-default text-desk-text-tertiary';
  return <span className={`inline-flex rounded px-1.5 py-0.5 text-[12px] font-semibold ${tone}`}>{grade}</span>;
}

export function TrustBadge({ trust }: { trust: Trust }) {
  const tone =
    trust === 'TOP 사장님'
      ? 'bg-desk-brand-strong text-desk-on-dark'
      : trust === '검증'
        ? 'bg-desk-status-success-soft text-desk-status-success'
        : 'bg-desk-border-default text-desk-text-tertiary';
  return <span className={`inline-flex rounded px-1.5 py-0.5 text-[12px] font-semibold ${tone}`}>{trust}</span>;
}

export const Won = ({ price, big }: { price: string; big?: boolean }) => (
  <p className="text-desk-text-primary">
    <span className={`font-bold ${big ? 'text-[18px]' : 'text-[14px]'}`}>{price}</span>
    <span className={big ? 'text-[14px]' : 'text-[13px]'}> 원/월</span>
  </p>
);

// ── 비교 시트 ──────────────────────────────────────────────────────────
export function CompareSheet({
  label,
  picked,
  open,
  onToggleOpen,
  onRemove,
  onReset,
  onCompare,
  popup = false,
}: {
  label: string;
  picked: CompareItem[];
  open: boolean;
  onToggleOpen: () => void;
  onRemove: (id: string) => void;
  onReset: () => void;
  onCompare: () => void;
  /** 홈처럼 열릴 때만 그리는 팝업 — 아래에서 올라오고, 닫을 땐 내려간 뒤 onToggleOpen을 부른다. */
  popup?: boolean;
}) {
  const [shown, setShown] = useState(!popup);
  useEffect(() => {
    if (!popup) return;
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [popup]);
  const toggleOpen = () => {
    if (!popup) return onToggleOpen();
    setShown(false);
    setTimeout(onToggleOpen, SHEET_MS);
  };
  const slotDrag = useDragScroll<HTMLDivElement>(true);
  const slots = Array.from({ length: MAX }, (_, i) => picked[i]);
  const ready = picked.length > 0;
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="비교 시트 접기"
          onClick={toggleOpen}
          className={`fixed inset-0 z-40 bg-desk-text-primary/50 transition-opacity duration-260 motion-reduce:transition-none ${shown ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
      <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center">
        <section
          className={`w-full max-w-[420px] rounded-t-[20px] bg-desk-surface shadow-desk-overlay transition-transform duration-260 ease-out motion-reduce:transition-none ${
            shown ? 'translate-y-0' : 'translate-y-full'
          }`}
        >
          <button
            type="button"
            onClick={toggleOpen}
            aria-expanded={open}
            className="flex w-full items-center justify-between px-5 pb-4 pt-6"
          >
            <span className="text-[16px] font-bold text-desk-text-primary">
              {label} 비교하기 {picked.length}/{MAX}
            </span>
            <Chevron up={!open} className="h-6 w-6 text-desk-text-primary" />
          </button>

          {open && (
            <>
              <div
                {...slotDrag}
                className="flex cursor-grab gap-3 overflow-x-auto px-5 pb-2 pt-2 select-none [scrollbar-width:none] active:cursor-grabbing"
              >
                {slots.map((item, i) =>
                  item ? (
                    <div
                      key={item.id}
                      className="relative flex h-[148px] w-[120px] shrink-0 flex-col rounded-xl border border-desk-border-default px-3 pt-3"
                    >
                      <button
                        type="button"
                        aria-label={`${item.desk ?? item.office} 빼기`}
                        onClick={() => onRemove(item.id)}
                        className="absolute -right-2 -top-2 text-desk-text-placeholder"
                      >
                        <RemoveDot className="h-5 w-5" />
                      </button>
                      <ImgPlaceholder className="h-[60px] w-[60px] rounded-lg" />
                      <p className="mt-2 truncate text-[11px] text-desk-text-secondary">{item.desk ? item.office : item.area}</p>
                      <p className="truncate text-[12px] font-bold text-desk-text-primary">{item.desk ?? item.office}</p>
                      <p className="mt-1.5 whitespace-nowrap text-desk-text-primary">
                        <span className="text-[14px] font-bold">{item.price}</span>
                        <span className="text-[12px]"> 원/월</span>
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      key={`empty-${i}`}
                      onClick={toggleOpen}
                      className="flex h-[148px] w-[120px] shrink-0 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-desk-border-strong text-center"
                    >
                      <span className="text-[12px] leading-snug text-desk-text-caption">
                        비교할 {label}를
                        <br />
                        추가해 보세요
                      </span>
                      <PlusCircle className="h-5 w-5 text-desk-text-placeholder" />
                    </button>
                  ),
                )}
              </div>
              <div className="flex gap-2 px-5 pb-8 pt-6">
                <button
                  type="button"
                  onClick={onReset}
                  className="h-[52px] w-[100px] shrink-0 rounded-xl border border-desk-border-strong text-[16px] font-bold text-desk-text-primary"
                >
                  초기화
                </button>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={onCompare}
                  className={`h-[52px] flex-1 rounded-xl text-[16px] font-bold ${
                    ready ? 'bg-desk-brand text-desk-on-dark' : 'bg-desk-border-default text-desk-text-placeholder'
                  }`}
                >
                  비교하기
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}

