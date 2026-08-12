'use client';

// 공유데스크 데모 '검색 결과' 화면 (/desk/results)
// 첨부 시안을 옮긴 결과 리스트. 상단: 뒤로 + 지역 검색칸(X로 지역 해제). 그 아래 고정 바:
// 데스크/오피스 보기 토글 · 정렬 · 필터. 본문은 세로 카드 리스트(사진·배지·이름·위치·가격·보증금),
// 하단에 '지도' 플로팅 버튼과 맨 위로 버튼. 색은 /desk와 같은 --desk-* 토큰만 쓴다.
//
// '필터' 칩을 누르면 /desk/search로 돌아가고, 지역 검색칸을 누르면 /desk/region으로 간다.
// 지역 표시는 필터 저장소(deskSearchStore)에서 읽어 온다.

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CLEARED_FILTERS, DEFAULT_FILTERS, loadFilters, saveFilters, type DeskSearchFilters } from './deskSearchStore';
import {
  AMENITIES,
  GRADES,
  Pill,
  PriceRange,
  SORTS,
  SectionHead,
  TrustRow,
  toggleIn,
} from './deskFilterControls';
import { saveSelection } from './deskSelectionStore';

// 데스크 결과는 전부 한 오피스(성수·올림픽로 269)의 데스크들이라, 클릭 시 이 오피스명을 함께 넘긴다.
const DESK_OFFICE = '허브스페이스 잠실점';

interface ResultItem {
  id: string;
  name: string;
  area: string;
  address: string;
  price: string; // 월 이용료(콤마 포함)
  deposit: string; // 보증금(콤마 포함)
  grade?: string; // BASIC | STANDARD | PREMIUM
  top?: boolean;
  instant?: boolean; // 즉시 입주
}

// 오피스 보기 전용 — 데스크와 달리 배지·등급·보증금 없이 가로형 행 카드로 노출한다.
interface OfficeItem {
  id: string;
  name: string;
  area: string;
  address: string;
  price: string; // 월 이용료 시작가(콤마 포함, '원~'로 표기)
}

// 데스크 결과 샘플 8건 — /desk의 성수(허브스페이스) 톤에 맞춘 플레이스홀더. 사진은 회색 placeholder.
const DESK_RESULTS: ResultItem[] = [
  { id: 'r1', name: '쉐어룸 데스크 5', area: '성수', address: '서울 송파구 올림픽로 269', price: '150,000', deposit: '60,000', grade: 'BASIC', top: true, instant: true },
  { id: 'r2', name: '쉐어룸 데스크 6', area: '성수', address: '서울 송파구 올림픽로 269', price: '180,000', deposit: '90,000', grade: 'BASIC', top: true, instant: true },
  { id: 'r3', name: '스탠다드 데스크 1', area: '성수', address: '서울 송파구 올림픽로 269', price: '202,000', deposit: '90,000', grade: 'STANDARD', top: true, instant: true },
  { id: 'r4', name: '스탠다드 데스크 1', area: '성수', address: '서울 송파구 올림픽로 269', price: '202,000', deposit: '90,000', grade: 'STANDARD', top: true, instant: true },
  { id: 'r5', name: '데스크 4', area: '성수', address: '서울 송파구 올림픽로 269', price: '262,000', deposit: '130,000', grade: 'STANDARD', top: true, instant: true },
  { id: 'r6', name: '데스크 5', area: '성수', address: '서울 송파구 올림픽로 269', price: '264,000', deposit: '100,000', instant: true },
  { id: 'r7', name: '데스크 6', area: '성수', address: '서울 송파구 올림픽로 269', price: '286,000', deposit: '110,000', grade: 'STANDARD', instant: true },
  { id: 'r8', name: '데스크 5', area: '성수', address: '서울 송파구 올림픽로 269', price: '331,000', deposit: '130,000', grade: 'PREMIUM', top: true, instant: true },
];

// 오피스 결과 샘플 — 시안 기준 가로형 행 리스트. 사진은 회색 placeholder.
const OFFICE_RESULTS: OfficeItem[] = [
  { id: 'o1', name: '허브스페이스 성수점', area: '성수', address: '서울 송파구 올림픽로 269', price: '265,000' },
  { id: 'o2', name: '허브스페이스 잠실점', area: '성수', address: '서울 송파구 올림픽로 269', price: '300,000' },
  { id: 'o3', name: '오피스버드 역삼점', area: '성수', address: '서울 송파구 올림픽로 269', price: '300,000' },
  { id: 'o4', name: '패스트파이브 서초점', area: '성수', address: '서울 송파구 올림픽로 269', price: '300,000' },
  { id: 'o5', name: '누크오피스 홍대점', area: '성수', address: '서울 송파구 올림픽로 269', price: '300,000' },
  { id: 'o6', name: '스파크플러스 선릉점', area: '성수', address: '서울 송파구 올림픽로 269', price: '330,000' },
];

// ── 아이콘 ─────────────────────────────────────────────────────────────
type IconProps = { className?: string };
const ArrowLeft = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const XCircle = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <circle cx="10" cy="10" r="8" fill="currentColor" opacity="0.28" />
    <path d="m7.5 7.5 5 5m0-5-5 5" stroke="hsl(var(--desk-surface))" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
const SlidersIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <path d="M3 6h9M3 14h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="15" cy="6" r="2.2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="11" cy="14" r="2.2" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
const ChevronDown = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="m7 10 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ChevronUp = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="m7 14 5-5 5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const CheckIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <path d="m5 10.5 3.5 3.5L15 6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const HeartIcon = ({ className, filled }: IconProps & { filled?: boolean }) => (
  <svg viewBox="0 0 16 16" fill={filled ? 'currentColor' : 'none'} className={className} aria-hidden>
    <path d="M8 13.5S2 10 2 5.9A3.4 3.4 0 0 1 8 4a3.4 3.4 0 0 1 6 1.9C14 10 8 13.5 8 13.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);
const InfoIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
    <path d="M8 7.2v3.4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="8" cy="5.2" r="0.7" fill="currentColor" />
  </svg>
);
const PinIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <path d="M10 17.5c3.5-3.6 5.5-6.3 5.5-9a5.5 5.5 0 1 0-11 0c0 2.7 2 5.4 5.5 9Z" fill="currentColor" />
    <circle cx="10" cy="8.5" r="1.9" fill="hsl(var(--desk-accent))" />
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
      <ImagePlaceholderIcon className="h-8 w-8 text-desk-line" />
    </div>
  );
}

// ── 결과 카드 ──────────────────────────────────────────────────────────
function ResultCard({ item }: { item: ResultItem }) {
  const router = useRouter();
  const [liked, setLiked] = useState(false);
  const isPremium = item.grade === 'PREMIUM';
  return (
    <article
      className="flex cursor-pointer flex-col"
      onClick={() => {
        saveSelection({
          kind: 'desk',
          office: DESK_OFFICE,
          desk: item.name,
          area: item.area,
          address: item.address,
          price: item.price,
          deposit: item.deposit,
          grade: item.grade,
        });
        router.push('/desk/desk');
      }}
    >
      <div className="relative">
        <ImgPlaceholder className="aspect-16/10 w-full rounded-xl" />
        {item.top && (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-0.5 rounded bg-desk-accent-strong px-1.5 py-0.5 text-[11px] font-semibold text-desk-on-dark">
            <span>TOP</span>
            <span>사장님</span>
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {item.instant && (
              <span className="inline-flex items-center rounded bg-desk-badge px-1.5 py-0.5 text-[11px] font-semibold text-desk-muted">
                즉시 입주
              </span>
            )}
            {item.grade && (
              <span
                className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                  isPremium ? 'bg-desk-accent-soft text-desk-accent' : 'bg-desk-badge text-desk-muted'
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
            className={liked ? 'text-desk-accent' : 'text-desk-body'}
          >
            <HeartIcon className="h-[18px] w-[18px]" filled={liked} />
          </button>
        </div>

        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-[16px] font-bold text-desk-ink">{item.name}</h3>
            <p className="mt-1 truncate text-[12px] font-medium text-desk-hint">
              {item.area} · {item.address}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="flex items-baseline justify-end gap-0.5">
              <span className="text-[17px] font-bold text-desk-ink">{item.price}</span>
              <span className="text-[12px] font-medium text-desk-ink">원/월</span>
            </p>
            <p className="mt-1 flex items-center justify-end gap-1 text-[11px] text-desk-hint">
              <span>보증금 {item.deposit}원</span>
              <InfoIcon className="h-3.5 w-3.5" />
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

// ── 오피스 카드 ────────────────────────────────────────────────────────
// 시안: 좌 정사각 사진 + 우 이름·위치·'원~' 가격. 배지·찜·등급 없음, 행 사이는 구분선만.
function OfficeCard({ item }: { item: OfficeItem }) {
  const router = useRouter();
  return (
    <article
      className="flex cursor-pointer items-center gap-3.5 py-4"
      onClick={() => {
        saveSelection({
          kind: 'office',
          office: item.name,
          area: item.area,
          address: item.address,
          price: item.price,
        });
        router.push('/desk/office');
      }}
    >
      <ImgPlaceholder className="size-22 shrink-0 rounded-xl" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="truncate text-[16px] font-bold text-desk-ink">{item.name}</h3>
        <p className="truncate text-[13px] font-medium text-desk-hint">
          {item.area} · {item.address}
        </p>
        <p className="mt-0.5 flex items-baseline gap-1 text-desk-ink">
          <span className="text-[17px] font-bold">{item.price}</span>
          <span className="text-[13px] font-medium">원~</span>
        </p>
      </div>
    </article>
  );
}

// 저장된 필터로 샘플 목록을 실제로 거른다. 카드가 가진 축만 적용한다:
//   - 데스크: 지역 · 가격 범위 · 등급 · 즉시입주
//   - 오피스: 지역 · 가격 범위 (등급·즉시입주 필드가 없어 해당 필터는 통과)
// 신뢰등급·편의시설은 샘플 카드에 필드가 없어 여기선 거르지 않는다.
const won = (s: string) => Number(s.replace(/,/g, ''));
const inPrice = (price: string, f: DeskSearchFilters) => {
  const p = won(price);
  return p >= f.priceMin && p <= f.priceMax;
};

// 지역 매칭 — 데모 데이터는 전부 서울 성수/송파라 그 기준으로 판정한다.
//   '' → 전체 통과 / 'OO 전체' → 주소에 그 도가 있을 때(서울 전체만 통과)
//   세부 지역 → 지역 라벨에 항목 지역명이 포함될 때('성수/서울숲' ⊇ '성수')
const inRegion = (area: string, address: string, region: string) => {
  if (!region) return true;
  if (region.endsWith('전체')) return address.includes(region.replace(/\s*전체$/, ''));
  return region.includes(area);
};

// 정렬 — 데모 카드는 가격만 정렬축이 있다. 가격 낮은/높은 순만 실제로 재정렬하고,
// 최신순·신뢰도·평점은 정렬축(등록일·신뢰등급·평점) 필드가 없어 원래 순서를 유지한다.
function sortByPrice<T extends { price: string }>(items: T[], sort: string): T[] {
  if (sort === '가격 낮은 순') return [...items].sort((a, b) => won(a.price) - won(b.price));
  if (sort === '가격 높은 순') return [...items].sort((a, b) => won(b.price) - won(a.price));
  return items;
}

// ── 빈 결과 안내 ───────────────────────────────────────────────────────
function EmptyResults() {
  return (
    <div className="flex flex-1 flex-col items-center gap-3 px-6 pb-24 pt-32 text-center">
      <p className="text-[16px] font-bold text-desk-muted">선택한 조건에 맞는 공간이 없어요</p>
      <p className="text-[13px] leading-[1.7] text-desk-hint">
        지역·가격 또는 조건을 변경하거나
        <br />
        필터를 재설정 해보세요.
      </p>
    </div>
  );
}

// ── 바텀시트 껍데기 ────────────────────────────────────────────────────
// 결과 위에 뜨는 모달. 스크림(잉크 40%) + 하단 패널(드래그 핸들). 폰 프레임 폭에 맞춘다.
// 열릴 때 아래에서 위로 슬라이드, 닫힐 때 아래로 슬라이드(스크림은 페이드).
// 닫기는 애니메이션을 마친 뒤 실제 언마운트(onClose)하도록 children에 close를 넘긴다.
const SHEET_MS = 260;
function BottomSheet({ onClose, children }: { onClose: () => void; children: (close: () => void) => React.ReactNode }) {
  const [shown, setShown] = useState(false);
  const closing = useRef(false);

  // 마운트 직후 한 프레임 뒤에 열린 상태로 전환해 슬라이드-업 트랜지션을 발동한다.
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    setShown(false); // 아래로 슬라이드 시작
    setTimeout(onClose, SHEET_MS); // 다 내려간 뒤 언마운트
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-center" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label="닫기"
        onClick={close}
        className={`absolute inset-0 bg-desk-ink/50 transition-opacity duration-260 motion-reduce:transition-none ${
          shown ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className={`relative mt-auto flex w-full max-w-[420px] flex-col rounded-t-2xl bg-desk-surface transition-transform duration-260 ease-out will-change-transform motion-reduce:transition-none ${
          shown ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="flex shrink-0 justify-center pb-1 pt-2.5">
          <span className="h-1 w-9 rounded-full bg-desk-line/70" />
        </div>
        {children(close)}
      </div>
    </div>
  );
}

// ── 페이지 ─────────────────────────────────────────────────────────────
export default function DeskResultsPage() {
  const router = useRouter();
  const [filters, setFilters] = useState<DeskSearchFilters>(DEFAULT_FILTERS);
  const [view, setView] = useState<'desk' | 'office'>('desk');
  // 정렬·필터는 새 라우트로 나가지 않고 결과 위에 뜨는 바텀시트로 연다.
  const [sheet, setSheet] = useState<'none' | 'sort' | 'filter'>('none');

  // 마운트 후 필터 저장소에서 전체 필터를 읽어 온다(하이드레이션 안전).
  useEffect(() => {
    setFilters(loadFilters());
  }, []);

  // 시트에서 조건을 바꾸면 검색 화면과 같은 방식으로 즉시 반영·저장한다.
  const update = (patch: Partial<DeskSearchFilters>) => {
    setFilters((prev) => {
      const next = { ...prev, ...patch };
      saveFilters(next);
      return next;
    });
  };

  const region = filters.region;
  const sort = filters.sort;

  const clearRegion = () => update({ region: '' });

  const deskResults = sortByPrice(
    DESK_RESULTS.filter(
      (it) =>
        inRegion(it.area, it.address, filters.region) &&
        inPrice(it.price, filters) &&
        (filters.grades.length === 0 || (!!it.grade && filters.grades.includes(it.grade))) &&
        (!filters.instantOnly || !!it.instant),
    ),
    sort,
  );
  const officeResults = sortByPrice(
    OFFICE_RESULTS.filter(
      (it) => inRegion(it.area, it.address, filters.region) && inPrice(it.price, filters),
    ),
    sort,
  );
  const isEmpty = view === 'office' ? officeResults.length === 0 : deskResults.length === 0;

  return (
    <div className="min-h-screen bg-muted-foreground/10">
      <div className="relative mx-auto flex min-h-screen w-full max-w-[420px] flex-col bg-desk-surface">
        {/* 헤더 — 뒤로 + 지역 검색칸 */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 bg-desk-surface px-3">
          <button type="button" aria-label="뒤로" onClick={() => router.back()} className="p-1 text-desk-ink">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div className="flex h-10 flex-1 items-center gap-2 rounded-full bg-desk-badge/50 px-4">
            <button
              type="button"
              onClick={() => router.push('/desk/region')}
              className={`flex-1 truncate text-left text-[14px] ${region ? 'font-medium text-desk-ink' : 'text-desk-hint'}`}
            >
              {region || '지역·데스크 검색'}
            </button>
            {region && (
              <button type="button" aria-label="지역 지우기" onClick={clearRegion} className="text-desk-soft">
                <XCircle className="h-5 w-5" />
              </button>
            )}
          </div>
        </header>

        {/* 고정 바 — 보기 토글 · 정렬 · 필터 */}
        <div className="sticky top-14 z-20 flex items-center gap-4 border-b border-desk-line/60 bg-desk-surface px-4 py-2.5">
          <button
            type="button"
            onClick={() => setView('desk')}
            className={`text-[14px] ${view === 'desk' ? 'font-bold text-desk-ink' : 'font-medium text-desk-hint'}`}
          >
            데스크 보기
          </button>
          <button
            type="button"
            onClick={() => setView('office')}
            className={`text-[14px] ${view === 'office' ? 'font-bold text-desk-ink' : 'font-medium text-desk-hint'}`}
          >
            오피스 보기
          </button>
          <div className="ml-auto flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSheet('sort')}
              className="flex items-center gap-0.5 text-[13px] font-medium text-desk-body"
            >
              {sort}
              <ChevronDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSheet('filter')}
              className="flex items-center gap-1 text-[13px] font-medium text-desk-body"
            >
              <SlidersIcon className="h-4 w-4" />
              필터
            </button>
          </div>
        </div>

        {/* 결과 리스트 — 조건에 맞는 게 없으면 빈 안내, 데스크는 세로 카드·오피스는 가로 행 */}
        {isEmpty ? (
          <EmptyResults />
        ) : view === 'office' ? (
          <div className="flex flex-col divide-y divide-desk-line/60 px-4 pb-24">
            {officeResults.map((it) => (
              <OfficeCard key={it.id} item={it} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-6 px-4 py-4 pb-24">
            {deskResults.map((it) => (
              <ResultCard key={it.id} item={it} />
            ))}
          </div>
        )}

        {/* 플로팅 — 지도 버튼(가운데) + 맨 위로(오른쪽). 높이 0으로 흐름을 차지하지 않고 뷰포트 하단에 고정 */}
        <div className="pointer-events-none sticky bottom-0 z-30 h-0">
          <div className="absolute inset-x-0 bottom-5 flex items-center justify-center px-4">
            <button
              type="button"
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-desk-accent px-4 py-2.5 text-[14px] font-bold text-desk-on-dark shadow-lg"
            >
              <PinIcon className="h-4.5 w-4.5" />
              지도
            </button>
            <button
              type="button"
              aria-label="맨 위로"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="pointer-events-auto absolute right-4 flex h-11 w-11 items-center justify-center rounded-full border border-desk-line bg-desk-surface text-desk-body shadow-md"
            >
              <ChevronUp className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 정렬 바텀시트 — 현재 정렬값은 굵은 오렌지 + 체크. 고르면 즉시 반영·닫힘 */}
        {sheet === 'sort' && (
          <BottomSheet onClose={() => setSheet('none')}>
            {(close) => (
              <div className="pb-[max(env(safe-area-inset-bottom),20px)]">
                {SORTS.map((s) => {
                  const selected = sort === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        update({ sort: s });
                        close();
                      }}
                      className="flex w-full items-center justify-between px-6 py-4 text-left"
                    >
                      <span className={`text-[16px] ${selected ? 'font-bold text-desk-accent' : 'font-medium text-desk-body'}`}>
                        {s}
                      </span>
                      {selected && <CheckIcon className="h-5 w-5 text-desk-accent" />}
                    </button>
                  );
                })}
              </div>
            )}
          </BottomSheet>
        )}

        {/* 필터 바텀시트 — 지역 없이 등급·신뢰·가격·편의시설·정렬. 하단 초기화/검색 고정 */}
        {sheet === 'filter' && (
          <BottomSheet onClose={() => setSheet('none')}>
            {(close) => (
            <div className="flex max-h-[82vh] flex-col">
              <h2 className="shrink-0 pb-2 text-center text-[17px] font-bold text-desk-ink">필터</h2>

              <div className="flex-1 divide-y divide-desk-line/50 overflow-y-auto">
                {/* 데스크 등급 */}
                <section className="flex flex-col gap-3.5 px-5 py-6">
                  <SectionHead
                    title="데스크 등급"
                    action={
                      <button
                        type="button"
                        onClick={() => update({ grades: filters.grades.length === GRADES.length ? [] : [...GRADES] })}
                        className="text-[13px] text-desk-soft"
                      >
                        모두 선택
                      </button>
                    }
                  />
                  <div className="grid grid-cols-3 gap-2">
                    {GRADES.map((g) => (
                      <Pill
                        key={g}
                        active={filters.grades.includes(g)}
                        onClick={() => update({ grades: toggleIn(filters.grades, g) })}
                        className="w-full"
                      >
                        {g}
                      </Pill>
                    ))}
                  </div>
                </section>

                {/* 사장님 신뢰 등급 */}
                <section className="flex flex-col gap-3.5 px-5 py-6">
                  <SectionHead title="사장님 신뢰 등급" />
                  <TrustRow value={filters.trust} onSelect={(t) => update({ trust: t })} />
                </section>

                {/* 가격 범위 */}
                <section className="flex flex-col gap-3.5 px-5 py-6">
                  <SectionHead title="가격 범위" />
                  <PriceRange
                    min={filters.priceMin}
                    max={filters.priceMax}
                    onChange={(priceMin, priceMax) => update({ priceMin, priceMax })}
                  />
                </section>

                {/* 편의시설 */}
                <section className="flex flex-col gap-3.5 px-5 py-6">
                  <SectionHead
                    title="편의시설"
                    action={
                      <button
                        type="button"
                        onClick={() =>
                          update({ amenities: filters.amenities.length === AMENITIES.length ? [] : [...AMENITIES] })
                        }
                        className="text-[13px] text-desk-soft"
                      >
                        모두 선택
                      </button>
                    }
                  />
                  <div className="flex flex-wrap gap-2">
                    {AMENITIES.map((a) => (
                      <Pill
                        key={a}
                        active={filters.amenities.includes(a)}
                        onClick={() => update({ amenities: toggleIn(filters.amenities, a) })}
                      >
                        {a}
                      </Pill>
                    ))}
                  </div>
                </section>

                {/* 정렬 */}
                <section className="flex flex-col gap-3.5 px-5 py-6">
                  <SectionHead title="정렬" />
                  <div className="flex flex-wrap gap-2">
                    {SORTS.map((s) => (
                      <Pill key={s} active={filters.sort === s} onClick={() => update({ sort: s })}>
                        {s}
                      </Pill>
                    ))}
                  </div>
                </section>
              </div>

              {/* 하단 액션바 */}
              <div className="flex shrink-0 gap-2.5 border-t border-desk-line/70 bg-desk-surface px-5 py-3 pb-[max(env(safe-area-inset-bottom),12px)]">
                <button
                  type="button"
                  onClick={() => update(CLEARED_FILTERS)}
                  className="h-13 flex-1 rounded-xl border border-desk-line text-[15px] font-bold text-desk-muted"
                >
                  초기화
                </button>
                <button
                  type="button"
                  onClick={close}
                  className="h-13 flex-[2] rounded-xl bg-desk-accent text-[15px] font-bold text-desk-on-dark"
                >
                  검색
                </button>
              </div>
            </div>
            )}
          </BottomSheet>
        )}
      </div>
    </div>
  );
}
