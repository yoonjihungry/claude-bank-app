'use client';

// 공유데스크 데모 필터 컨트롤 공용 조각.
// 두 곳에서 같은 컨트롤을 쓴다 — /desk/search(데스크 찾기 전체 화면)와
// /desk/results의 '필터' 바텀시트. 가격 듀얼 슬라이더처럼 미세한 로직을 두 벌로
// 두면 어긋나므로 여기 한 곳에만 둔다. 색은 전부 --desk-* 토큰만 사용.

import { useRef } from 'react';
import { PRICE_MAX } from './deskSearchStore';

export const PRICE_STEP = 10000;

export const GRADES = ['BASIC', 'STANDARD', 'PREMIUM'];
export const TRUST_LEVELS = ['전체', '운영 이상', '검증 이상', '최고 등급'];
export const AMENITIES = [
  'Wi-Fi', '주차', '카페·라운지', '탕비실', '모니터', '사물함',
  '회의실', '샤워실', '폰부스', '엘리베이터', '휠체어',
];
// 정렬 라벨은 시안(바텀시트) 기준 — '최신순'은 공백 없이 쓴다.
export const SORTS = ['최신순', '가격 낮은 순', '가격 높은 순', '신뢰도 높은 순', '평점 높은 순'];

/** 천 단위 콤마(서버/클라이언트 동일 결과 — 로케일 함수 대신 정규식). */
export function comma(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 다중 선택 리스트 토글. */
export const toggleIn = (list: string[], value: string) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

/** 토글/선택 칩 — 활성이면 옅은 오렌지 배경+오렌지 글자, 아니면 외곽선. */
export function Pill({
  active,
  onClick,
  children,
  className = '',
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`h-9 rounded-full px-4 text-[13px] font-semibold transition ${
        active ? 'border border-desk-brand-subtle bg-desk-brand-weak text-desk-brand-strong' : 'border border-desk-border-strong text-desk-text-tertiary'
      } ${className}`}
    >
      {children}
    </button>
  );
}

/** 섹션 머리(제목 + 우측 보조 액션). */
export function SectionHead({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-[16px] font-bold text-desk-text-primary">{title}</h2>
      {action}
    </div>
  );
}

/**
 * 가격 범위 듀얼 슬라이더 — 두 개의 손잡이 사이 구간을 오렌지로 채운다.
 * 포인터 캡처로 잡은 손잡이만 움직이고, 최소는 최대를, 최대는 최소를 넘지 못한다.
 */
export function PriceRange({
  min,
  max,
  onChange,
}: {
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<'min' | 'max' | null>(null);
  const minPct = (min / PRICE_MAX) * 100;
  const maxPct = (max / PRICE_MAX) * 100;

  const update = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || !activeRef.current) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const raw = Math.round((ratio * PRICE_MAX) / PRICE_STEP) * PRICE_STEP;
    if (activeRef.current === 'min') onChange(Math.min(raw, max), max);
    else onChange(min, Math.max(raw, min));
  };

  const thumb = (which: 'min' | 'max', pct: number) => (
    <button
      type="button"
      aria-label={which === 'min' ? '최소 가격' : '최대 가격'}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        activeRef.current = which;
      }}
      onPointerMove={(e) => {
        if (activeRef.current) update(e.clientX);
      }}
      onPointerUp={() => {
        activeRef.current = null;
      }}
      onPointerCancel={() => {
        activeRef.current = null;
      }}
      className="absolute top-1/2 z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 touch-none rounded-full border-2 border-desk-brand bg-desk-surface shadow-desk-card"
      style={{ left: `${pct}%` }}
    />
  );

  return (
    <div className="px-1 pt-1">
      <div className="flex items-center justify-between text-[12px] text-desk-text-placeholder">
        <span>0</span>
        <span>{comma(PRICE_MAX)}</span>
      </div>
      <div ref={trackRef} className="relative mt-3 h-1.5 rounded-full bg-desk-border-strong">
        <div
          className="absolute h-full rounded-full bg-desk-brand"
          style={{ left: `${minPct}%`, width: `${maxPct - minPct}%` }}
        />
        {thumb('min', minPct)}
        {thumb('max', maxPct)}
      </div>
      {/* 값을 지정하면(양 끝값에서 벗어나면) 금액을 검정으로, 아니면 회색으로 둔다 */}
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-desk-border-strong px-4 py-2.5 text-center">
          <p className="text-[11px] text-desk-text-placeholder">최소</p>
          <p className={`mt-0.5 text-[16px] font-bold ${min > 0 ? 'text-desk-text-primary' : 'text-desk-text-placeholder'}`}>{comma(min)}</p>
        </div>
        <div className="rounded-xl border border-desk-border-strong px-4 py-2.5 text-center">
          <p className="text-[11px] text-desk-text-placeholder">최대</p>
          <p className={`mt-0.5 text-[16px] font-bold ${max < PRICE_MAX ? 'text-desk-text-primary' : 'text-desk-text-placeholder'}`}>{comma(max)}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * 사장님 신뢰 등급 — 4칸 균등 그리드는 좁아 라벨이 두 줄로 접히므로
 * flex-1로 폭을 나눠 채우고 whitespace-nowrap으로 한 줄 고정한다.
 */
export function TrustRow({
  value,
  onSelect,
}: {
  value: string;
  onSelect: (t: string) => void;
}) {
  return (
    <div className="flex gap-2">
      {TRUST_LEVELS.map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => onSelect(t)}
          aria-pressed={value === t}
          className={`h-9 flex-1 whitespace-nowrap rounded-full px-1 text-[13px] font-semibold transition ${
            value === t ? 'border border-desk-brand-subtle bg-desk-brand-weak text-desk-brand-strong' : 'border border-desk-border-strong text-desk-text-tertiary'
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
