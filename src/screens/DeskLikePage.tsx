'use client';

// 공유데스크 데모 '좋아요' 화면 (/desk/like) — 하단 탭 '좋아요'.
// 사용자가 준 시안 2장(데스크 탭·오피스 탭)을 옮겼다. 목록은 deskLikeStore(sessionStorage)에서 읽는다 —
// 홈·결과·오피스 상세·데스크 상세의 하트를 누른 항목이 여기에 모인다. 처음엔 비어 있다.
//
// 데스크 탭: '좋아요한 데스크 N' + 공데 AI 비교하기 · 입주 날짜 칸 · 즉시 입주 체크 + 정렬·필터 · 가로형 카드 · '지도' 버튼.
// 오피스 탭: 사진 + 이름 · 지역·주소 · 원/월 행 목록(시안에 개수·필터·하트 없음).
// 사용자와 정한 것: AI 비교하기·⊕(비교 담기)·입주 날짜 칸은 모양만, '지도'는 결과 화면 오피스 지도로.
// 정렬·필터는 결과 화면과 같은 시트(deskSheets)지만 값은 이 화면 안에서만 쓴다(검색 조건을 건드리지 않음).

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppBar } from '@/components/desk/AppBar';
import { Badge, gradeKind } from '@/components/desk/Badge';
import { Chip } from '@/components/desk/Chip';
import { Tabs } from '@/components/desk/Tabs';
import { TAB_HREF, TabBar } from '@/components/desk/TabBar';
import { CheckIcon, ChevronDownIcon, HeartIcon, ImagePlaceholderIcon, PlusIcon } from '@/components/desk/icons';
import { CLEARED_FILTERS, type DeskSearchFilters } from './deskSearchStore';
import { FilterSheet, SortSheet } from './deskSheets';
import { saveSelection } from './deskSelectionStore';
import { toggleDeskLike, useLikes, type LikedDesk, type LikedOffice } from './deskLikeStore';

const LIKE_TABS = ['데스크', '오피스'] as const;

// 시안의 정렬 칩이 '가격 낮은 순'이라 그걸 처음 값으로 둔다.
const INITIAL_FILTERS: DeskSearchFilters = { ...CLEARED_FILTERS, sort: '가격 낮은 순' };

type IconProps = { className?: string };
// 검정 '지도' 버튼의 핀 — 흰 핀 + 버튼색 구멍(시안).
const PinIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <path d="M10 17.5c3.5-3.6 5.5-6.3 5.5-9a5.5 5.5 0 1 0-11 0c0 2.7 2 5.4 5.5 9Z" fill="currentColor" />
    <circle cx="10" cy="8.5" r="1.9" fill="hsl(var(--desk-text-primary))" />
  </svg>
);

function ImgPlaceholder({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center bg-muted ${className}`}>
      <ImagePlaceholderIcon className="h-8 w-8 text-desk-text-placeholder" />
    </div>
  );
}

// 결과 화면과 같은 규칙 — 등급·가격·즉시 입주만 거르고, 정렬은 가격 순만 실제로 바뀐다.
// 신뢰 등급·편의시설·최신순·신뢰도·평점은 항목에 그 정보가 없어 반영하지 않는다.
const won = (s?: string) => Number((s ?? '0').replace(/,/g, '')) || 0;
function applyFilters(items: LikedDesk[], f: DeskSearchFilters): LikedDesk[] {
  const out = items.filter(
    (d) =>
      won(d.price) >= f.priceMin &&
      won(d.price) <= f.priceMax &&
      (f.grades.length === 0 || (!!d.grade && f.grades.includes(d.grade))) &&
      (!f.instantOnly || !!d.instant),
  );
  if (f.sort === '가격 낮은 순') return [...out].sort((a, b) => won(a.price) - won(b.price));
  if (f.sort === '가격 높은 순') return [...out].sort((a, b) => won(b.price) - won(a.price));
  return out;
}

// ── 빈 안내 ───────────────────────────────────────────────────────────
// 빈 화면은 시안에 없다 — 결과 화면 빈 안내와 같은 모양으로 짧게만 둔다.
function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 pt-24 pb-32 text-center">
      <p className="text-[16px] font-bold text-desk-text-tertiary">{title}</p>
      <p className="text-[13px] leading-[1.7] text-desk-text-placeholder">{body}</p>
    </div>
  );
}

// ── 데스크 카드(가로형) ────────────────────────────────────────────────
// 시안: 좌 세로형 사진 + 우 배지 → 오피스/데스크 2줄 → 지역·주소 → 가격(원/월) → 하트·⊕.
function LikedDeskCard({ item }: { item: LikedDesk }) {
  const router = useRouter();
  return (
    <article
      className="flex cursor-pointer gap-4 px-5"
      onClick={() => {
        saveSelection({
          kind: 'desk',
          office: item.office,
          desk: item.desk,
          area: item.area,
          address: item.address,
          price: item.price,
          deposit: item.deposit,
          grade: item.grade,
          top: item.top,
          instant: item.instant,
          likeId: item.id,
        });
        router.push('/desk/desk');
      }}
    >
      <ImgPlaceholder className="h-40 w-30 shrink-0 rounded-xl" />
      <div className="flex min-w-0 flex-1 flex-col">
        {(item.top || item.grade) && (
          <div className="mb-2.5 flex items-center gap-1.5">
            {item.top && <Badge kind="top">TOP 사장님</Badge>}
            {item.grade && <Badge kind={gradeKind(item.grade)}>{item.grade}</Badge>}
          </div>
        )}
        <h3 className="truncate text-[14px] font-bold leading-[1.5] text-desk-text-primary">{item.office}</h3>
        <p className="truncate text-[14px] font-bold leading-[1.5] text-desk-text-primary">{item.desk}</p>
        <p className="mt-1 truncate text-[12px] font-medium text-desk-text-placeholder">
          {item.area} · {item.address}
        </p>
        <p className="mt-1.5 flex items-baseline gap-0.5 text-desk-text-primary">
          <span className="text-[18px] font-bold">{item.price}</span>
          <span className="text-[13px] font-medium">원/월</span>
        </p>
        <div className="mt-auto flex items-center gap-2 pt-2.5">
          {/* 좋아요 화면이라 채운 하트 — 누르면 목록에서 빠진다 */}
          <button
            type="button"
            aria-label="좋아요 취소"
            aria-pressed
            onClick={(e) => {
              e.stopPropagation();
              toggleDeskLike(item);
            }}
            className="text-desk-brand"
          >
            <HeartIcon className="h-[18px] w-[18px]" filled />
          </button>
          {/* 비교 담기 — 이번엔 모양만(사용자 결정) */}
          <button
            type="button"
            aria-label="비교에 담기"
            onClick={(e) => e.stopPropagation()}
            className="flex h-[18px] w-[18px] items-center justify-center rounded-full border border-desk-border-strong text-desk-text-secondary"
          >
            <PlusIcon className="h-3 w-3" />
          </button>
        </div>
      </div>
    </article>
  );
}

// ── 오피스 행 ─────────────────────────────────────────────────────────
// 주소·가격이 없는 항목(홈·오피스 상세의 이름만 있는 격자 카드)은 시안 오피스 탭의 값으로 채운다.
const OFFICE_ROW_FALLBACK = { area: '성수', address: '서울 송파구 올림픽로 269', price: '300,000' };

function LikedOfficeRow({ item }: { item: LikedOffice }) {
  const router = useRouter();
  const area = item.area ?? OFFICE_ROW_FALLBACK.area;
  const address = item.address ?? OFFICE_ROW_FALLBACK.address;
  const price = item.price ?? OFFICE_ROW_FALLBACK.price;
  return (
    <article
      className="flex cursor-pointer items-center gap-4 px-5 py-5"
      onClick={() => {
        saveSelection({ kind: 'office', office: item.office, area, address, price });
        router.push('/desk/office');
      }}
    >
      <ImgPlaceholder className="size-20 shrink-0 rounded-lg" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="truncate text-[14px] font-bold text-desk-text-primary">{item.office}</h3>
        <p className="truncate text-[12px] font-medium text-desk-text-placeholder">
          {area} · {address}
        </p>
        <p className="mt-0.5 flex items-baseline gap-0.5 text-desk-text-primary">
          <span className="text-[16px] font-bold">{price}</span>
          <span className="text-[13px] font-medium">원/월</span>
        </p>
      </div>
    </article>
  );
}

// ── 탭 본문: 데스크 ────────────────────────────────────────────────────
function DeskTab({ items }: { items: LikedDesk[] }) {
  const router = useRouter();
  const [filters, setFilters] = useState<DeskSearchFilters>(INITIAL_FILTERS);
  const [sheet, setSheet] = useState<'none' | 'sort' | 'filter'>('none');
  const update = (patch: Partial<DeskSearchFilters>) => setFilters((prev) => ({ ...prev, ...patch }));
  const shown = applyFilters(items, filters);

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-col gap-4 px-5 pt-6 pb-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-baseline gap-2 text-[18px] font-bold text-desk-text-primary">
            좋아요한 데스크
            <span className="text-desk-text-caption">{items.length}</span>
          </h2>
          {/* 공데 AI 비교하기 — 이번엔 모양만(사용자 결정). 시안의 주황 테두리 pill은 공용 버튼에 없어 여기서 그린다 */}
          <button
            type="button"
            className="h-8 shrink-0 rounded-full border border-desk-brand px-3 text-[13px] font-semibold text-desk-brand"
          >
            공데 AI 비교하기
          </button>
        </div>

        {/* 입주 날짜 — 이번엔 모양만(사용자 결정. 샘플에 입주 가능 날짜 정보가 없음) */}
        <button
          type="button"
          className="flex h-12 items-center justify-between rounded-xl border border-desk-border-default px-4 text-[14px] text-desk-text-placeholder"
        >
          입주 날짜 선택하기
          <ChevronDownIcon className="h-5 w-5 text-desk-text-primary" />
        </button>

        <div className="flex items-center justify-between">
          {/* 즉시 입주 — 시안의 네모 체크는 공용 부품에 없어 여기서 그린다 */}
          <button
            type="button"
            role="checkbox"
            aria-checked={filters.instantOnly}
            onClick={() => update({ instantOnly: !filters.instantOnly })}
            className="flex items-center gap-2 text-[13px] text-desk-text-secondary"
          >
            <span
              className={`flex size-5 items-center justify-center rounded border ${
                filters.instantOnly ? 'border-desk-brand bg-desk-brand text-desk-on-dark' : 'border-desk-border-strong'
              }`}
            >
              {filters.instantOnly && <CheckIcon className="h-3.5 w-3.5" />}
            </span>
            즉시 입주
          </button>
          <div className="flex items-center gap-1.5">
            <Chip size="S" onClick={() => setSheet('sort')}>
              {filters.sort}
            </Chip>
            <Chip size="S" onClick={() => setSheet('filter')}>
              필터
            </Chip>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <Empty title="좋아요한 데스크가 없어요" body="마음에 드는 데스크의 하트를 눌러 보세요." />
      ) : shown.length === 0 ? (
        <Empty title="선택한 조건에 맞는 데스크가 없어요" body="조건을 변경하거나 필터를 재설정 해보세요." />
      ) : (
        <div className="flex flex-col gap-5 pb-24">
          {shown.map((d) => (
            <LikedDeskCard key={d.id} item={d} />
          ))}
        </div>
      )}

      {/* 지도 — 결과 화면의 오피스 지도로(사용자 결정). 탭바 위에 떠 있다(목록이 짧아도 mt-auto로 아래에 붙음) */}
      <div className="pointer-events-none sticky bottom-[64px] z-30 mt-auto h-0">
        <div className="absolute inset-x-0 bottom-5 flex justify-center">
          <button
            type="button"
            onClick={() => router.push('/desk/results?view=office')}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-desk-text-primary px-4.5 py-2.5 text-[14px] font-bold text-desk-on-dark shadow-desk-float"
          >
            <PinIcon className="h-4.5 w-4.5" />
            지도
          </button>
        </div>
      </div>

      {sheet === 'sort' && (
        <SortSheet sort={filters.sort} onSelect={(s) => update({ sort: s })} onClose={() => setSheet('none')} />
      )}
      {sheet === 'filter' && <FilterSheet filters={filters} onChange={update} onClose={() => setSheet('none')} />}
    </div>
  );
}

// ── 페이지 ─────────────────────────────────────────────────────────────
export default function DeskLikePage() {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof LIKE_TABS)[number]>(LIKE_TABS[0]);
  const likes = useLikes();

  return (
    <div className="min-h-screen bg-muted-foreground/10">
      <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col bg-desk-surface">
        <div className="sticky top-0 z-30 bg-desk-surface">
          <AppBar title="좋아요" />
          <Tabs items={LIKE_TABS} value={tab} onChange={setTab} fill />
        </div>

        <main className="flex flex-1 flex-col">
          {tab === '데스크' ? (
            <DeskTab items={likes.desk} />
          ) : likes.office.length === 0 ? (
            <Empty title="좋아요한 오피스가 없어요" body="마음에 드는 오피스의 하트를 눌러 보세요." />
          ) : (
            <div className="flex flex-col divide-y divide-desk-border-default">
              {likes.office.map((o) => (
                <LikedOfficeRow key={o.id} item={o} />
              ))}
            </div>
          )}
        </main>

        <div className="sticky bottom-0 z-30 border-t border-desk-border-default bg-desk-surface">
          <TabBar
            active="like"
            onChange={(k) => {
              const href = TAB_HREF[k];
              if (href && k !== 'like') router.push(href);
            }}
          />
        </div>
      </div>
    </div>
  );
}
