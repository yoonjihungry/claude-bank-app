'use client';

// 공유데스크 데모 '검색 결과' 화면 (/desk/results)
// 첨부 시안을 옮긴 결과 리스트. 상단: 뒤로 + 지역 검색칸(X로 지역 해제). 그 아래 고정 바:
// 데스크/오피스 보기 토글 · 정렬 · 필터. 본문은 세로 카드 리스트(사진·배지·이름·위치·가격·보증금),
// 하단에 '지도' 플로팅 버튼과 맨 위로 버튼. 색은 /desk와 같은 --desk-* 토큰만 쓴다.
// 오피스 보기는 지도(카카오맵 캡처 배경)가 먼저다. 동의 전엔 탭을 누를 때마다 위치 정보 이용 안내 시트를 띄우고,
// 동의하면 내 위치 점과 하단 오피스 카드 캐러셀(전체)이 나온다. 마커를 누르면 그 마커의 오피스만.
// 지도의 '목록' 버튼은 오피스 목록 화면으로, 목록의 검정 '지도' 버튼은 다시 지도로 보낸다.
//
// '필터' 칩을 누르면 /desk/search로 돌아가고, 지역 검색칸을 누르면 /desk/region으로 간다.
// 지역 표시는 필터 저장소(deskSearchStore)에서 읽어 온다.

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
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
import { loadLocationConsent, saveLocationConsent } from './deskLocationStore';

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

// 지도 클러스터 마커 — 지도 이미지는 마커 없는 깨끗한 지도라, 마커는 코드로 그린다(참고 이미지 배치·숫자).
// 위치는 지도 이미지 기준 퍼센트. 마커 숫자 = 그 마커에 묶인 더미 오피스 수.
const MAP_CLUSTERS = [
  { id: 'c1', count: 5, left: '33%', top: '16%', area: '논현', road: '서울 강남구 논현로' },
  { id: 'c2', count: 24, left: '69%', top: '36%', area: '학동', road: '서울 강남구 학동로' },
  { id: 'c3', count: 1, left: '34%', top: '53%', area: '신사', road: '서울 강남구 도산대로' },
  { id: 'c4', count: 3, left: '86%', top: '62%', area: '강남구청', road: '서울 강남구 선릉로' },
];

// 지도용 더미 오피스 — 마커마다 숫자만큼 만든다. 사진은 회색 placeholder.
const MAP_BRANDS = ['허브스페이스', '오피스버드', '패스트파이브', '누크오피스', '스파크플러스'];
const withComma = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const MAP_OFFICES: (OfficeItem & { cluster: string })[] = MAP_CLUSTERS.flatMap((c, ci) =>
  Array.from({ length: c.count }, (_, i) => {
    const round = Math.floor(i / MAP_BRANDS.length);
    return {
      id: `${c.id}-${i + 1}`,
      cluster: c.id,
      name: `${MAP_BRANDS[(ci + i) % MAP_BRANDS.length]} ${c.area}${round === 0 ? '점' : ` ${round + 1}호점`}`,
      area: c.area,
      address: `${c.road} ${101 + i * 7}`,
      price: withComma(250000 + ((ci * 7 + i * 3) % 12) * 10000),
    };
  }),
);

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
    <circle cx="10" cy="8.5" r="1.9" fill="hsl(var(--desk-brand))" />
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

// ── 오피스 목록 행 ────────────────────────────────────────────────────
// 지도의 '목록' 버튼으로 오는 화면. 시안: 좌 정사각 사진 + 우 이름·'지역 · 주소'·'원/월' 가격, 행 사이 전폭 구분선.
function OfficeRow({ item }: { item: OfficeItem }) {
  const router = useRouter();
  return (
    <article
      className="flex cursor-pointer items-center gap-4 px-4 py-5"
      onClick={() => {
        saveSelection({ kind: 'office', office: item.name, area: item.area, address: item.address, price: item.price });
        router.push('/desk/office');
      }}
    >
      <ImgPlaceholder className="size-20 shrink-0 rounded-lg" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="truncate text-[14px] font-bold text-desk-text-primary">{item.name}</h3>
        <p className="truncate text-[12px] font-medium text-desk-text-placeholder">
          {item.area} · {item.address}
        </p>
        <p className="mt-0.5 flex items-baseline gap-0.5 text-desk-text-primary">
          <span className="text-[16px] font-bold">{item.price}</span>
          <span className="text-[13px] font-medium">원/월</span>
        </p>
      </div>
    </article>
  );
}

// 저장된 필터로 데스크 샘플 목록을 실제로 거른다(지역 · 가격 범위 · 등급 · 즉시입주).
// 신뢰등급·편의시설은 샘플 카드에 필드가 없어 여기선 거르지 않는다.
// 오피스 지도는 화면에 보이는 지역의 더미 오피스라 거르지 않고 정렬만 적용한다.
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
      <p className="text-[16px] font-bold text-desk-text-tertiary">선택한 조건에 맞는 공간이 없어요</p>
      <p className="text-[13px] leading-[1.7] text-desk-text-placeholder">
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
        className={`absolute inset-0 bg-desk-text-primary/50 transition-opacity duration-260 motion-reduce:transition-none ${
          shown ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className={`relative mt-auto flex w-full max-w-[420px] flex-col rounded-t-[20px] bg-desk-surface transition-transform duration-260 ease-out will-change-transform motion-reduce:transition-none ${
          shown ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="flex shrink-0 justify-center pb-1 pt-2.5">
          <span className="h-1 w-9 rounded-full bg-desk-border-strong" />
        </div>
        {children(close)}
      </div>
    </div>
  );
}

// ── 오피스 지도 ────────────────────────────────────────────────────────
// 실제 지도 SDK 없이 카카오맵 캡처 이미지를 배경으로 깐다(키·외부 호출 없음).
const ListIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <path d="M7 5h10M7 10h10M7 15h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="3.5" cy="5" r="1" fill="currentColor" />
    <circle cx="3.5" cy="10" r="1" fill="currentColor" />
    <circle cx="3.5" cy="15" r="1" fill="currentColor" />
  </svg>
);
const CrosshairIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <circle cx="12" cy="12" r="6.5" stroke="currentColor" strokeWidth="1.7" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);
const CloseIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);
const ChevronRight = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="m9 6 6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// 지도 배경은 카카오맵 웹에서 학동역 일대를 캡처한 이미지 — public/desk/office-map.png(720×1344, 2배 해상도).
// 폰 지도 영역(약 360×672) 크기로 떠서 거의 확대 없이 들어간다. 마커는 넣지 않은 깨끗한 지도다.
// 실제 지도 SDK를 붙이면 이 이미지 대신 지도를 깔고, 마커·내 위치·카드는 그대로 위에 얹으면 된다.
// 마커·내 위치 좌표는 이 이미지 기준 퍼센트라, 이미지 박스(MapCanvas) 안에 함께 둬야 어긋나지 않는다.
const MAP_IMAGE = '/desk/office-map.png';
const MAP_RATIO = 360 / 672;

// 이미지 비율을 지키면서 지도 영역을 꽉 채우는 박스(object-fit: cover와 같은 효과).
// 컨테이너 쿼리 단위로 폭 = max(영역 폭, 영역 높이×비율)을 잡고 위쪽 기준으로 맞춘다.
function MapCanvas({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="absolute left-1/2 top-0 -translate-x-1/2"
      style={{ width: `max(100cqw, calc(100cqh * ${MAP_RATIO}))`, aspectRatio: `${MAP_RATIO}` }}
    >
      <img src={MAP_IMAGE} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none" />
      {children}
    </div>
  );
}

function OfficeMap({
  located,
  locateKey,
  selected,
  onSelect,
}: {
  located: boolean;
  locateKey: number;
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ containerType: 'size' }}>
      <MapCanvas>
        {/* 빈 지도를 누르면 마커 선택 해제 */}
        <div className="absolute inset-0" onClick={() => onSelect(null)} />
        {MAP_CLUSTERS.map((c) => {
          // 선택한 마커에 옅은 링. 아무것도 안 골랐으면 참고 이미지처럼 첫 마커(5)에 링.
          const halo = selected ? selected === c.id : c.id === 'c1';
          return (
            <button
              key={c.id}
              type="button"
              aria-label={`오피스 ${c.count}곳`}
              aria-pressed={selected === c.id}
              onClick={() => onSelect(c.id)}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: c.left, top: c.top }}
            >
              {halo && <span className="absolute -inset-3.5 rounded-full bg-desk-brand/25" aria-hidden />}
              <span className="relative flex size-11 items-center justify-center rounded-full border-2 border-desk-surface bg-desk-brand text-[14px] font-bold text-desk-on-dark shadow-desk-float">
                {c.count}
              </span>
            </button>
          );
        })}
        {/* 내 위치 — 위치 정보 이용에 동의한 뒤에만 보인다 */}
        {located && (
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: '50%', top: '40%' }}
            aria-label="내 위치"
          >
            <span
              key={locateKey}
              className="block size-[64px] animate-[ping_0.9s_ease-out_1] rounded-full bg-desk-text-primary/15 motion-reduce:animate-none"
              aria-hidden
            />
            <span className="absolute inset-0 rounded-full bg-desk-text-primary/15" aria-hidden />
            <span className="absolute inset-0 m-auto block size-4 rounded-full border-[3px] border-desk-surface bg-desk-text-primary shadow-desk-float" />
          </div>
        )}
      </MapCanvas>
    </div>
  );
}

// 지도 하단 오피스 카드 캐러셀 — 가로 스냅 스크롤, 카드 폭 85%라 다음 카드가 살짝 보인다.
// 터치는 브라우저 기본 가로 스크롤로 넘어가지만, PC 마우스는 끌어도 안 움직이고(스크롤바도 숨김)
// 세로 휠도 가로로 안 가서 마우스 드래그·휠을 직접 처리한다. 놓으면 끈 방향의 다음 카드로 붙는다.
const CAROUSEL_GAP = 12; // gap-3
function OfficeMapCarousel({ items }: { items: OfficeItem[] }) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const wheelAt = useRef(0);

  const step = () => {
    const card = ref.current?.firstElementChild as HTMLElement | null;
    return card ? card.offsetWidth + CAROUSEL_GAP : 0;
  };
  const goTo = (index: number) => {
    const el = ref.current;
    const s = step();
    if (!el || !s) return;
    const i = Math.max(0, Math.min(items.length - 1, index));
    el.scrollTo({ left: i * s, behavior: 'smooth' });
  };

  const endDrag = (e: ReactPointerEvent) => {
    const d = drag.current;
    drag.current = null;
    const el = ref.current;
    if (!d?.moved || !el) return;
    suppressClick.current = true; // 끌기를 끝낸 mouseup이 카드 클릭으로 처리되지 않게
    el.style.scrollSnapType = '';
    const s = step();
    const dx = e.clientX - d.x;
    const from = Math.round(d.left / s);
    goTo(dx < -30 ? from + 1 : dx > 30 ? from - 1 : from);
  };

  return (
    <div
      ref={ref}
      className="pointer-events-auto flex cursor-grab snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-5 select-none [scrollbar-width:none] active:cursor-grabbing"
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0 || !ref.current) return;
        drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false };
        suppressClick.current = false;
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        const el = ref.current;
        if (!d || !el) return;
        const dx = e.clientX - d.x;
        if (!d.moved) {
          if (Math.abs(dx) < 5) return;
          d.moved = true;
          el.style.scrollSnapType = 'none'; // 끄는 동안은 스냅이 손을 따라오지 못하게 막아 둔다
          el.setPointerCapture(e.pointerId);
        }
        el.scrollLeft = d.left - dx;
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(e) => {
        if (!suppressClick.current) return;
        suppressClick.current = false;
        e.stopPropagation();
      }}
      onWheel={(e) => {
        // 트랙패드 가로 스와이프는 기본 동작에 맡기고, 세로 휠만 한 칸씩 넘긴다.
        if (Math.abs(e.deltaX) >= Math.abs(e.deltaY) || Math.abs(e.deltaY) < 4) return;
        const now = Date.now();
        if (now - wheelAt.current < 350) return;
        wheelAt.current = now;
        const el = ref.current;
        const s = step();
        if (el && s) goTo(Math.round(el.scrollLeft / s) + Math.sign(e.deltaY));
      }}
    >
      {items.map((item) => (
        <article
          key={item.id}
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
          className="flex w-[85%] shrink-0 cursor-pointer snap-start items-center gap-3.5 rounded-xl bg-desk-surface p-3 shadow-desk-card"
        >
          <ImgPlaceholder className="size-20 shrink-0 rounded-lg" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h3 className="truncate text-[16px] font-bold text-desk-text-primary">{item.name}</h3>
            <p className="truncate text-[12px] font-medium text-desk-text-placeholder">
              {item.area} · {item.address}
            </p>
            <p className="mt-0.5 flex items-baseline gap-0.5 text-desk-text-primary">
              <span className="text-[18px] font-bold">{item.price}</span>
              <span className="text-[13px] font-medium">원/월</span>
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

// 위치 정보 이용 안내 시트 — 동의하면 onAgree, X·스크림으로 닫으면 동의 없이 닫힘.
function LocationConsentSheet({ onAgree, onClose }: { onAgree: () => void; onClose: () => void }) {
  const [checked, setChecked] = useState(true);
  return (
    <BottomSheet onClose={onClose}>
      {(close) => (
        <div className="px-5 pb-[max(env(safe-area-inset-bottom),20px)] pt-3">
          {/* 시안: X는 시트 바깥 위 오른쪽(스크림 위) */}
          <button
            type="button"
            aria-label="닫기"
            onClick={close}
            className="absolute -top-12 right-3 p-1.5 text-desk-on-dark"
          >
            <CloseIcon className="h-7 w-7" />
          </button>
          <h2 className="text-center text-[18px] font-bold text-desk-text-primary">위치 정보 이용 안내</h2>
          <p className="mt-3 text-center text-[14px] leading-[1.6] text-desk-text-caption">
            위치 권한을 켜면 내 주변의 빈 책상과 오피스를
            <br />
            실시간으로 찾을 수 있어요
          </p>
          <div className="mt-6 flex items-center gap-2.5 border-t border-desk-border-strong/50 py-5">
            <button
              type="button"
              role="checkbox"
              aria-checked={checked}
              aria-label="위치 정보 이용 약관 동의"
              onClick={() => setChecked((v) => !v)}
              className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
                checked ? 'bg-desk-brand text-desk-on-dark' : 'border border-desk-border-strong text-desk-text-placeholder'
              }`}
            >
              <CheckIcon className="h-4 w-4" />
            </button>
            <span className="flex-1 text-[14px] text-desk-text-secondary">[선택] 위치 정보 이용 약관</span>
            <ChevronRight className="h-5 w-5 text-desk-text-placeholder" />
          </div>
          <button
            type="button"
            onClick={() => {
              onAgree();
              close();
            }}
            className="h-14 w-full rounded-xl bg-desk-brand text-[16px] font-bold text-desk-on-dark"
          >
            동의하고 계속하기
          </button>
        </div>
      )}
    </BottomSheet>
  );
}

// ── 페이지 ─────────────────────────────────────────────────────────────
export default function DeskResultsPage() {
  const router = useRouter();
  const [filters, setFilters] = useState<DeskSearchFilters>(DEFAULT_FILTERS);
  const [view, setView] = useState<'desk' | 'office'>('desk');
  // 정렬·필터는 새 라우트로 나가지 않고 결과 위에 뜨는 바텀시트로 연다.
  const [sheet, setSheet] = useState<'none' | 'sort' | 'filter' | 'location'>('none');
  // 위치 정보 이용 동의(sessionStorage). 동의 전엔 오피스 보기 탭을 누를 때마다 안내 시트를 띄운다.
  const [located, setLocated] = useState(false);
  const [locateKey, setLocateKey] = useState(0);
  // 지도에서 누른 클러스터 마커 — 없으면 전체 오피스, 있으면 그 마커의 오피스만 카드로 보인다.
  const [cluster, setCluster] = useState<string | null>(null);
  // 오피스 보기는 지도가 먼저 — 지도의 '목록' 버튼으로 오피스 목록, 목록의 '지도' 버튼으로 복귀.
  const [officeMode, setOfficeMode] = useState<'map' | 'list'>('map');

  // 마운트 후 필터·위치 동의 저장소를 읽어 온다(하이드레이션 안전).
  useEffect(() => {
    setFilters(loadFilters());
    setLocated(loadLocationConsent());
  }, []);

  // 오피스 지도로 들어가는 모든 경로(탭·지도 버튼)가 이 함수를 지난다.
  const openOfficeMap = () => {
    setView('office');
    setOfficeMode('map');
    if (!located) setSheet('location');
  };
  const onMap = view === 'office' && officeMode === 'map';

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
  // 지도 카드·오피스 목록 — 마커를 안 눌렀으면 전체, 눌렀으면 그 마커의 오피스만(정렬은 적용).
  const mapCards = sortByPrice(
    cluster ? MAP_OFFICES.filter((o) => o.cluster === cluster) : MAP_OFFICES,
    sort,
  );
  // 하단 카드는 동의 후 또는 마커를 눌렀을 때 보인다.
  const showCards = located || cluster !== null;

  return (
    <div className="min-h-screen bg-muted-foreground/10">
      <div
        className={`relative mx-auto flex w-full max-w-[420px] flex-col bg-desk-surface ${
          onMap ? 'h-dvh overflow-hidden' : 'min-h-screen'
        }`}
      >
        {/* 헤더 — 뒤로 + 지역 검색칸 */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 bg-desk-surface px-3">
          <button type="button" aria-label="뒤로" onClick={() => router.back()} className="p-1 text-desk-text-primary">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div className="flex h-10 flex-1 items-center gap-2 rounded-full bg-desk-bg-subtle px-4">
            <button
              type="button"
              onClick={() => router.push('/desk/region')}
              className={`flex-1 truncate text-left text-[14px] ${region ? 'font-medium text-desk-text-primary' : 'text-desk-text-placeholder'}`}
            >
              {region || '지역·데스크 검색'}
            </button>
            {region && (
              <button type="button" aria-label="지역 지우기" onClick={clearRegion} className="text-desk-text-caption">
                <XCircle className="h-5 w-5" />
              </button>
            )}
          </div>
        </header>

        {/* 고정 바 — 보기 토글 · 정렬 · 필터 */}
        {/* 데스크·오피스 보기 모두 같은 모양 — 구분선 토글 + 테두리 pill(누르면 정렬·필터 시트) */}
        <div className="sticky top-14 z-20 flex items-center gap-3 bg-desk-surface px-4 py-2">
          <button
            type="button"
            onClick={() => setView('desk')}
            className={`text-[14px] ${view === 'desk' ? 'font-bold text-desk-text-primary' : 'font-medium text-desk-text-placeholder'}`}
          >
            데스크 보기
          </button>
          <span className="h-3 w-px bg-desk-border-strong" aria-hidden />
          <button
            type="button"
            onClick={openOfficeMap}
            className={`text-[14px] ${view === 'office' ? 'font-bold text-desk-text-primary' : 'font-medium text-desk-text-placeholder'}`}
          >
            오피스 보기
          </button>
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSheet('sort')}
              className="rounded-full border border-desk-border-strong/70 px-3.5 py-2 text-[13px] font-medium text-desk-text-secondary"
            >
              {sort}
            </button>
            <button
              type="button"
              onClick={() => setSheet('filter')}
              className="rounded-full border border-desk-border-strong/70 px-3.5 py-2 text-[13px] font-medium text-desk-text-secondary"
            >
              필터
            </button>
          </div>
        </div>

        {/* 결과 — 오피스 지도 / 오피스 목록 / 빈 안내 / 데스크 세로 카드 */}
        {onMap ? (
          <div className="relative flex-1">
            <OfficeMap located={located} locateKey={locateKey} selected={cluster} onSelect={setCluster} />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col [&_button]:pointer-events-auto [&_article]:pointer-events-auto">
              {/* 목록(가운데) + 현재 위치(오른쪽) — 카드가 나오면 카드 위로 올라간다 */}
              <div className="relative flex items-center justify-center px-4 pb-5">
                <button
                  type="button"
                  onClick={() => {
                    setOfficeMode('list');
                    window.scrollTo({ top: 0 });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-desk-text-primary px-4.5 py-2.5 text-[14px] font-bold text-desk-on-dark shadow-desk-float"
                >
                  <ListIcon className="h-4.5 w-4.5" />
                  목록
                </button>
                <button
                  type="button"
                  aria-label="현재 위치"
                  onClick={() => {
                    // 동의 후엔 내 위치로 돌아오며 전체 오피스 카드(마커 선택 해제), 동의 전엔 안내 시트
                    if (located) {
                      setCluster(null);
                      setLocateKey((k) => k + 1);
                    } else setSheet('location');
                  }}
                  className="absolute right-4 flex h-12 w-12 items-center justify-center rounded-full bg-desk-surface text-desk-text-primary shadow-desk-float"
                >
                  <CrosshairIcon className="h-6 w-6" />
                </button>
              </div>
              {showCards && <OfficeMapCarousel key={cluster ?? 'all'} items={mapCards} />}
            </div>
          </div>
        ) : view === 'office' ? (
          <div className="flex flex-col divide-y divide-desk-border-default pb-24">
            {mapCards.map((it) => (
              <OfficeRow key={it.id} item={it} />
            ))}
          </div>
        ) : deskResults.length === 0 ? (
          <EmptyResults />
        ) : (
          <div className="flex flex-col gap-6 px-4 py-4 pb-24">
            {deskResults.map((it) => (
              <ResultCard key={it.id} item={it} />
            ))}
          </div>
        )}

        {/* 플로팅 — 지도 버튼(가운데) + 맨 위로(오른쪽). 높이 0으로 흐름을 차지하지 않고 뷰포트 하단에 고정 */}
        {/* 오피스 목록 — 검정 '지도' 버튼(가운데)으로 지도 복귀 */}
        {view === 'office' && !onMap && (
          <div className="pointer-events-none sticky bottom-0 z-30 h-0">
            <div className="absolute inset-x-0 bottom-5 flex justify-center px-4">
              <button
                type="button"
                onClick={openOfficeMap}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-desk-text-primary px-4.5 py-2.5 text-[14px] font-bold text-desk-on-dark shadow-desk-float"
              >
                <PinIcon className="h-4.5 w-4.5" />
                지도
              </button>
            </div>
          </div>
        )}

        {view === 'desk' && (
        <div className="pointer-events-none sticky bottom-0 z-30 h-0">
          <div className="absolute inset-x-0 bottom-5 flex items-center justify-center px-4">
            <button
              type="button"
              onClick={openOfficeMap}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-desk-brand px-4 py-2.5 text-[14px] font-bold text-desk-on-dark shadow-desk-float"
            >
              <PinIcon className="h-4.5 w-4.5" />
              지도
            </button>
            <button
              type="button"
              aria-label="맨 위로"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="pointer-events-auto absolute right-4 flex h-11 w-11 items-center justify-center rounded-full border border-desk-border-strong bg-desk-surface text-desk-text-secondary shadow-desk-float"
            >
              <ChevronUp className="h-5 w-5" />
            </button>
          </div>
        </div>
        )}

        {/* 위치 정보 이용 안내 — 동의 전엔 오피스 보기 탭·현재 위치 버튼을 누를 때마다. 동의하면 내 주변 전체 오피스 카드 */}
        {sheet === 'location' && (
          <LocationConsentSheet
            onAgree={() => {
              saveLocationConsent(true);
              setLocated(true);
              setCluster(null);
            }}
            onClose={() => setSheet('none')}
          />
        )}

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
                      <span className={`text-[16px] ${selected ? 'font-bold text-desk-brand' : 'font-medium text-desk-text-secondary'}`}>
                        {s}
                      </span>
                      {selected && <CheckIcon className="h-5 w-5 text-desk-brand" />}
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
              <h2 className="shrink-0 pb-2 text-center text-[16px] font-bold text-desk-text-primary">필터</h2>

              <div className="flex-1 divide-y divide-desk-border-default overflow-y-auto">
                {/* 데스크 등급 */}
                <section className="flex flex-col gap-3.5 px-5 py-6">
                  <SectionHead
                    title="데스크 등급"
                    action={
                      <button
                        type="button"
                        onClick={() => update({ grades: filters.grades.length === GRADES.length ? [] : [...GRADES] })}
                        className="text-[13px] text-desk-text-caption"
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
                        className="text-[13px] text-desk-text-caption"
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
              <div className="flex shrink-0 gap-2.5 border-t border-desk-border-strong/70 bg-desk-surface px-5 py-3 pb-[max(env(safe-area-inset-bottom),12px)]">
                <button
                  type="button"
                  onClick={() => update(CLEARED_FILTERS)}
                  className="h-13 flex-1 rounded-xl border border-desk-border-strong text-[16px] font-semibold text-desk-text-tertiary"
                >
                  초기화
                </button>
                <button
                  type="button"
                  onClick={close}
                  className="h-13 flex-[2] rounded-xl bg-desk-brand text-[16px] font-semibold text-desk-on-dark"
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
