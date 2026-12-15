'use client';

// 공유데스크 데모 '오피스 상세' 화면 (/desk/office)
// 첨부 시안 2장(데스크 선택 / 공간정보)을 옮긴 상세 페이지. 상단(사진·제목·위치)과
// 하단(푸터·하단탭)은 공통이고, 가운데를 두 탭으로 갈라 보여준다.
//   - 공간정보: 공간 안내(+AI 관리 안내) · 제공 좌석/인프라/시설 · 이용 규정 · 이용 수칙
//   - 데스크 선택: 즉시입주/정렬/필터 바 + 데스크 카드 리스트 + 더보기 + 가까운 업무 공간 그리드
// 색은 전부 기존 --desk-* 토큰만, 사진은 회색 플레이스홀더. 데이터는 /desk 톤에 맞춘 샘플이다.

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
  instant?: boolean; // 즉시 입주
}

// 이 오피스가 보유한 데스크 4건 — 시안 그대로.
const DESKS: DeskItem[] = [
  { id: 'd1', name: '쉐어룸 데스크 5', area: '성수', address: '서울 송파구 올림픽로 269', price: '150,000', deposit: '60,000', grade: 'BASIC', top: true, instant: true },
  { id: 'd2', name: '쉐어룸 데스크 6', area: '성수', address: '서울 송파구 올림픽로 269', price: '180,000', deposit: '90,000', grade: 'BASIC', top: true, instant: true },
  { id: 'd3', name: '스탠다드 데스크 1', area: '성수', address: '서울 송파구 올림픽로 269', price: '202,000', deposit: '90,000', grade: 'STANDARD', top: true, instant: true },
  { id: 'd4', name: '스탠다드 데스크 1', area: '성수', address: '서울 송파구 올림픽로 269', price: '202,000', deposit: '90,000', grade: 'STANDARD', top: true, instant: true },
];

interface GridItem {
  name: string;
  likes: string;
  reviews: string;
  liked?: boolean;
}

// '가까운 업무 공간 찾기' 그리드 — 4건씩 3페이지(01/03). /desk 홈과 같은 샘플.
const NEARBY: GridItem[] = [
  { name: '위코워킹 강남점', likes: '1,200', reviews: '20', liked: true },
  { name: '오피스버드 역삼점', likes: '200', reviews: '5' },
  { name: '패스트파이브 서초점', likes: '1,846', reviews: '135' },
  { name: '허브스페이스 잠실점', likes: '16', reviews: '12' },
  { name: '코워크라운지 성수점', likes: '842', reviews: '61' },
  { name: '데일리워크 광화문점', likes: '95', reviews: '8' },
  { name: '스페이스온 판교점', likes: '2,310', reviews: '188' },
  { name: '워크베이스 여의도점', likes: '430', reviews: '27' },
  { name: '누크오피스 홍대점', likes: '1,058', reviews: '74' },
  { name: '더데스크 종로점', likes: '61', reviews: '9' },
  { name: '플랫폼워크 마포점', likes: '736', reviews: '52' },
  { name: '리버뷰데스크 강서점', likes: '148', reviews: '15' },
];
const NEARBY_PAGE_SIZE = 4;
const NEARBY_REGIONS = ['전체', '강남/역삼/삼성', '신사/압구정', '서초/교대'];

// 공간정보 탭 본문 — 시안 문구 그대로(오피스명만 클릭한 곳으로 채운다).
const infoIntro = (office: string) =>
  `${office}은 성수 중심가에 위치한 공유 오피스로, 쾌적한 업무 환경과 세련된 편의시설을 갖춰 프리랜서와 직장인 모두에게 최적화된 공간을 제공해요.`;
const INFO_SPECS: { label: string; body: string }[] = [
  { label: '제공 좌석', body: '정규 사무용 데스크 + 의자 1석 (지정 좌석)' },
  { label: '기본 인프라', body: '기업용 고속 Wi-Fi, 멀티탭(개인 콘센트) 완비' },
  { label: '공용 시설', body: '정수기 및 탕비실 이용 가능' },
];
const INFO_NOTE = '※ 본 지점은 보안 및 업무 환경 보호를 위해 회의실 예약 및 프린터(OA)를 이용할 수 없어요.';
const INFO_RULES: { label: string; body: string }[] = [
  { label: '이용 가능 시간', body: '평일 09:00 ~ 18:00 (주말 및 공휴일 휴무)' },
  { label: '주차 안내', body: '건물 내 무료 주차 지원이 불가하여 인근 공영주차장 이용을 권장해요.' },
];
const INFO_REFUND = [
  '이용일 8일 전까지: 100% 전액 환불',
  '이용일 7일~3일 전까지: 50% 환불',
  '이용일 2일 전~당일 및 노쇼: 환불 불가',
];
const INFO_MANNERS = [
  '실제 직원들이 근무하므로 소음은 최소화해 주시고, 통화나 화상 회의는 반드시 외부 공간을 이용해 주세요.',
  '호스트 기업의 보안을 위해 모든 형태의 사진 촬영(문서, PC 화면 등) 및 내부 자료 유출은 엄격히 금지돼요.',
  '지정된 본인 좌석 외에 호스트 기업 직원들의 개인 책상, 서류, 사무용품에는 절대 손대지 말아 주세요.',
  '좌석에서는 음료 섭취가 가능하며, 냄새가 나는 음식물(도시락, 샌드위치 등) 취식은 제한돼요.',
  '퇴실 시 발생한 쓰레기는 분리수거해 주시고, 다음 사용자를 위해 책상 위를 처음과 같이 깨끗이 정돈해 주세요.',
];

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
const ChevronLeft = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="m15 6-6 6 6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ChevronDown = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="m7 10 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const SlidersIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <path d="M3 6h9M3 14h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="15" cy="6" r="2.2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="11" cy="14" r="2.2" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
const InfoIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
    <path d="M8 7.2v3.4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="8" cy="5.2" r="0.7" fill="currentColor" />
  </svg>
);
const SparkleIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden>
    <path d="M8 1c.35 2.9 1.75 4.3 4.65 4.65C9.75 6 8.35 7.4 8 10.3 7.65 7.4 6.25 6 3.35 5.65 6.25 5.3 7.65 3.9 8 1Z" />
  </svg>
);
const CheckSquare = ({ className, checked }: IconProps & { checked?: boolean }) => (
  <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden>
    <rect x="1.5" y="1.5" width="15" height="15" rx="4" fill={checked ? 'hsl(var(--desk-brand))' : 'none'} stroke={checked ? 'hsl(var(--desk-brand))' : 'currentColor'} strokeWidth="1.4" />
    {checked && <path d="m5 9 2.5 2.5L13 6" stroke="hsl(var(--desk-surface))" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);
const PinIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <path d="M10 17.5c3.5-3.6 5.5-6.3 5.5-9a5.5 5.5 0 1 0-11 0c0 2.7 2 5.4 5.5 9Z" fill="currentColor" />
    <circle cx="10" cy="8.5" r="1.9" fill="hsl(var(--desk-surface))" />
  </svg>
);
const HomeIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <path d="M3 8.5 10 3l7 5.5V16a1 1 0 0 1-1 1h-3v-5H7v5H4a1 1 0 0 1-1-1V8.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);
const SearchIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const CalendarIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <rect x="3" y="4.5" width="14" height="12.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 8h14M7 3v3M13 3v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const UserIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 16.5a6 6 0 0 1 12 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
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

// ── 데스크 선택 카드 ───────────────────────────────────────────────────
function DeskSelectCard({ item, office }: { item: DeskItem; office: string }) {
  const router = useRouter();
  const [liked, setLiked] = useState(false);
  const isPremium = item.grade === 'PREMIUM';
  const openDesk = () => {
    saveSelection({
      kind: 'desk',
      office,
      desk: item.name,
      area: item.area,
      address: item.address,
      price: item.price,
      deposit: item.deposit,
      grade: item.grade,
    });
    router.push('/desk/desk');
  };
  return (
    <article className="flex cursor-pointer flex-col" onClick={openDesk}>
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

// ── 가까운 업무 공간 그리드 카드 ────────────────────────────────────────
function NearbyCard({ item }: { item: GridItem }) {
  const [liked, setLiked] = useState(!!item.liked);
  return (
    <article className="flex flex-col gap-3">
      <div className="relative">
        <ImgPlaceholder className="aspect-square w-full rounded-xl" />
        <button
          type="button"
          aria-label={liked ? '관심 해제' : '관심'}
          aria-pressed={liked}
          onClick={() => setLiked((v) => !v)}
          className={`absolute bottom-2.5 right-2.5 ${liked ? 'text-desk-brand' : 'text-desk-on-dark'}`}
        >
          <HeartIcon className="h-4 w-4" filled={liked} />
        </button>
      </div>
      <div className="flex flex-col gap-0.5 px-1">
        <h3 className="text-[14px] font-bold text-desk-text-primary">{item.name}</h3>
        <div className="flex items-center gap-1 text-[11px] font-medium text-desk-text-placeholder">
          <span>관심 {item.likes}</span>
          <span>∙</span>
          <span>리뷰 {item.reviews}</span>
        </div>
      </div>
    </article>
  );
}

// ── 탭 본문: 데스크 선택 ────────────────────────────────────────────────
function DeskSelectTab({ office }: { office: string }) {
  const router = useRouter();
  const [instant, setInstant] = useState(false);
  const [region, setRegion] = useState(NEARBY_REGIONS[0]);
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(NEARBY.length / NEARBY_PAGE_SIZE);
  const pages = Array.from({ length: totalPages }, (_, p) =>
    NEARBY.slice(p * NEARBY_PAGE_SIZE, (p + 1) * NEARBY_PAGE_SIZE),
  );

  return (
    <div className="flex flex-col">
      {/* 즉시입주 · 정렬 · 필터 바 */}
      <div className="flex items-center justify-between border-b border-desk-border-strong/50 px-5 py-3">
        <button
          type="button"
          onClick={() => setInstant((v) => !v)}
          aria-pressed={instant}
          className="flex items-center gap-1.5 text-[13px] font-medium text-desk-text-secondary"
        >
          <CheckSquare className="h-[18px] w-[18px] text-desk-text-placeholder" checked={instant} />
          즉시 입주
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push('/desk/search')}
            className="flex items-center gap-0.5 text-[13px] font-medium text-desk-text-secondary"
          >
            가격 낮은 순
            <ChevronDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => router.push('/desk/search')}
            className="flex items-center gap-1 text-[13px] font-medium text-desk-text-secondary"
          >
            <SlidersIcon className="h-4 w-4" />
            필터
          </button>
        </div>
      </div>

      {/* 데스크 카드 리스트 */}
      <div className="flex flex-col gap-6 px-5 py-5">
        {DESKS.map((it) => (
          <DeskSelectCard key={it.id} item={it} office={office} />
        ))}
      </div>

      {/* 더보기 */}
      <button
        type="button"
        className="mx-5 mb-2 flex items-center justify-center gap-1 h-11 rounded-xl border border-desk-border-strong text-[13px] font-semibold text-desk-text-secondary"
      >
        더보기
        <ChevronDown className="h-4 w-4" />
      </button>

      {/* 가까운 업무 공간 찾기 */}
      <section className="flex flex-col gap-4 px-5 pb-4 pt-8">
        <h2 className="text-[18px] font-bold text-desk-text-primary">가까운 업무 공간 찾기</h2>
        <div className="flex flex-wrap gap-1.5">
          {NEARBY_REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              className={`inline-flex h-8 items-center rounded-full px-4 text-[13px] font-medium ${
                region === r ? 'bg-desk-brand text-desk-on-dark' : 'border border-desk-border-strong text-desk-text-tertiary'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <div className="overflow-hidden">
          <div
            className="flex transition-transform duration-300 ease-out"
            style={{ transform: `translateX(-${(page - 1) * 100}%)` }}
          >
            {pages.map((items, i) => (
              <div key={i} className="w-full shrink-0" aria-hidden={i !== page - 1}>
                <div className="grid grid-cols-2 gap-x-3 gap-y-5">
                  {items.map((it) => (
                    <NearbyCard key={it.name} item={it} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-2 flex items-center justify-center gap-2">
          <button
            type="button"
            aria-label="이전"
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="flex h-8 w-10 items-center justify-center rounded-lg border border-desk-border-strong text-desk-text-secondary disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-1 text-[13px] font-semibold">
            <span className="w-7 text-center text-desk-text-secondary">{String(page).padStart(2, '0')}</span>
            <span className="text-desk-text-placeholder">/</span>
            <span className="w-7 text-center text-desk-text-placeholder">{String(totalPages).padStart(2, '0')}</span>
          </div>
          <button
            type="button"
            aria-label="다음"
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="flex h-8 w-10 items-center justify-center rounded-lg border border-desk-border-strong text-desk-text-secondary disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}

// ── 탭 본문: 공간정보 ──────────────────────────────────────────────────
function InfoRow({ label, body }: { label: string; body: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h3 className="text-[14px] font-bold text-desk-text-primary">{label}</h3>
      <p className="text-[13px] leading-[1.6] text-desk-text-secondary">{body}</p>
    </div>
  );
}

function InfoTab({ office }: { office: string }) {
  return (
    <div className="flex flex-col gap-8 px-5 py-6">
      {/* 공간 안내 */}
      <section className="flex flex-col gap-4">
        <h2 className="text-[16px] font-bold text-desk-text-primary">공간 안내</h2>
        <p className="text-[13px] leading-[1.6] text-desk-text-secondary">{infoIntro(office)}</p>
        <div className="flex flex-col gap-1.5 rounded-xl bg-desk-brand-subtle px-4 py-3.5">
          <p className="flex items-center gap-1.5 text-[13px] font-bold text-desk-brand">
            <SparkleIcon className="h-4 w-4" />
            AI 매니저와 사장님이 함께 관리하는 공간
          </p>
          <p className="text-[12px] leading-[1.6] text-desk-text-secondary">
            일일 브리핑·후기 등 이용 관리는 AI매니저가 작성을 돕고 사장님이 꼼꼼히 검토하여 최종 안내해 드려요.
          </p>
        </div>
        <div className="flex flex-col gap-4">
          {INFO_SPECS.map((s) => (
            <InfoRow key={s.label} label={s.label} body={s.body} />
          ))}
        </div>
        <p className="text-[12px] leading-[1.6] text-desk-text-placeholder">{INFO_NOTE}</p>
      </section>

      <div className="h-px bg-desk-border-default" />

      {/* 이용 규정 */}
      <section className="flex flex-col gap-4">
        <h2 className="text-[16px] font-bold text-desk-text-primary">이용 규정</h2>
        {INFO_RULES.map((s) => (
          <InfoRow key={s.label} label={s.label} body={s.body} />
        ))}
        <div className="flex flex-col gap-2">
          <h3 className="text-[14px] font-bold text-desk-text-primary">취소/환불 기준</h3>
          <ul className="flex flex-col gap-1.5">
            {INFO_REFUND.map((r) => (
              <li key={r} className="flex gap-1.5 text-[13px] leading-[1.6] text-desk-text-secondary">
                <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-desk-text-caption" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="h-px bg-desk-border-default" />

      {/* 이용 수칙 */}
      <section className="flex flex-col gap-3">
        <h2 className="text-[16px] font-bold text-desk-text-primary">이용 수칙</h2>
        <ul className="flex flex-col gap-2.5">
          {INFO_MANNERS.map((m) => (
            <li key={m} className="flex gap-1.5 text-[13px] leading-[1.6] text-desk-text-secondary">
              <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-desk-text-caption" />
              <span>{m}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

// ── 푸터 ───────────────────────────────────────────────────────────────
function Footer() {
  const [open, setOpen] = useState(false);
  return (
    <footer className="flex flex-col gap-3.5 px-5 pb-10 pt-12">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-fit items-center gap-1"
      >
        <span className="text-[13px] font-bold text-desk-text-primary">공유데스크</span>
        <ChevronDown className={`h-4.5 w-4.5 text-desk-text-primary transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="flex flex-col gap-0.5 pb-1.5 text-[11px] text-desk-text-caption">
            <span>대표 : 이용현</span>
            <span>주소 : 서울 강남구 봉은사로37길 5, 4층</span>
            <span className="flex gap-1">
              사업자 등록번호 : 584-88-02580
              <span className="text-desk-text-primary underline">사업자정보확인</span>
            </span>
            <span>통신판매업 신고번호 : 준비중</span>
            <span>고객센터 : 1522-2038 · support@sharedesk.co.kr</span>
          </div>
        </div>
      </div>
      <nav className="flex items-center gap-2 text-[11px] text-desk-text-caption">
        <span>회사소개</span>
        <span className="h-2.5 w-px bg-desk-border-strong" />
        <span>이용약관</span>
        <span className="h-2.5 w-px bg-desk-border-strong" />
        <span className="font-bold text-desk-text-primary underline">개인정보 처리방침</span>
        <span className="h-2.5 w-px bg-desk-border-strong" />
        <span>고객지원</span>
      </nav>
    </footer>
  );
}

function BottomNav() {
  const router = useRouter();
  const tabs = [
    { label: '홈', icon: HomeIcon, href: '/desk' as string | undefined },
    { label: '검색', icon: SearchIcon, href: '/desk/search' },
    { label: '이용 내역', icon: CalendarIcon, href: '/desk/usage' },
    { label: '마이페이지', icon: UserIcon, href: '/desk/my' },
  ];
  // 검색 흐름에서 진입하므로 '검색'을 활성으로 둔다.
  const [active, setActive] = useState('검색');
  return (
    <div className="sticky bottom-0 z-20 bg-desk-surface">
      <nav className="flex items-center justify-around py-2">
        {tabs.map(({ label, icon: Icon, href }) => {
          const isActive = active === label;
          return (
            <button
              key={label}
              type="button"
              onClick={() => (href ? router.push(href) : setActive(label))}
              aria-pressed={isActive}
              className={`flex w-[68px] flex-col items-center gap-1.5 py-1 ${isActive ? 'text-desk-brand' : 'text-desk-text-secondary'}`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[11px] font-bold">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

// ── 페이지 ─────────────────────────────────────────────────────────────
export default function DeskOfficePage() {
  const router = useRouter();
  const [tab, setTab] = useState<'desk' | 'info'>('desk');
  const [liked, setLiked] = useState(false);
  // 목록에서 클릭한 오피스를 이어 본다(없으면 기본값). office/address만 이 화면에서 쓴다.
  const [sel, setSel] = useState<DeskSelection>(DEFAULT_SELECTION);
  useEffect(() => setSel(loadSelection()), []);
  const office = sel.office;
  const address = sel.address ?? DEFAULT_SELECTION.address;

  return (
    <div className="min-h-screen bg-muted-foreground/10">
      <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col bg-desk-surface">
        {/* 헤더 — 뒤로 + 찜/공유 */}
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

        {/* 대표 사진 + 페이지 인디케이터 */}
        <div className="relative">
          <ImgPlaceholder className="aspect-16/10 w-full" />
          <span className="absolute bottom-3 right-3 inline-flex h-6 items-center rounded-full bg-desk-text-primary/70 px-2.5 text-[11px] font-medium text-desk-on-dark">
            2 / 5
          </span>
        </div>

        {/* TOP 배지 + 제목 + 위치 */}
        <div className="flex flex-col gap-2 px-5 pb-4 pt-4">
          <span className="inline-flex w-fit items-center gap-0.5 rounded bg-desk-brand-strong px-1.5 py-0.5 text-[11px] font-semibold text-desk-on-dark">
            <span>TOP</span>
            <span>사장님</span>
          </span>
          <h1 className="text-[20px] font-bold text-desk-text-primary">{office}</h1>
          <button type="button" className="flex items-center gap-1 text-[13px] font-medium text-desk-text-secondary">
            <PinIcon className="h-4 w-4 text-desk-brand" />
            {address}
            <ChevronRight className="h-3.5 w-3.5 text-desk-text-caption" />
          </button>
        </div>

        {/* 탭 */}
        <div className="sticky top-14 z-20 grid grid-cols-2 border-b border-desk-border-strong/50 bg-desk-surface">
          {([
            { key: 'desk', label: '데스크 선택' },
            { key: 'info', label: '공간정보' },
          ] as const).map((t) => {
            const on = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`relative py-3.5 text-[16px] ${on ? 'font-bold text-desk-text-primary' : 'font-medium text-desk-text-placeholder'}`}
              >
                {t.label}
                {on && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-desk-text-primary" />}
              </button>
            );
          })}
        </div>

        {/* 탭 본문 */}
        {tab === 'desk' ? <DeskSelectTab office={office} /> : <InfoTab office={office} />}

        <Footer />
        <BottomNav />
      </div>
    </div>
  );
}
