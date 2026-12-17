'use client';

// 공유데스크 데모: 목록 위에 뜨는 바텀시트들 — 결과 화면(/desk/results)과 좋아요 화면(/desk/like)이 같이 쓴다.
// 껍데기(BottomSheet) + 정렬 시트 + 필터 시트. 값은 부르는 화면이 갖고, 시트는 바꾼 값을 onChange로 돌려준다.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BottomCTA } from '@/components/desk/Button';
import { CheckIcon } from '@/components/desk/icons';
import { CLEARED_FILTERS, type DeskSearchFilters } from './deskSearchStore';
import { AMENITIES, GRADES, Pill, PriceRange, SORTS, SectionHead, TrustRow, toggleIn } from './deskFilterControls';

// ── 바텀시트 껍데기 ────────────────────────────────────────────────────
// 스크림(잉크 50%) + 하단 패널(드래그 핸들). 폰 프레임 폭에 맞춘다.
// 열릴 때 아래에서 위로 슬라이드, 닫힐 때 아래로 슬라이드(스크림은 페이드).
// 닫기는 애니메이션을 마친 뒤 실제 언마운트(onClose)하도록 children에 close를 넘긴다.
const SHEET_MS = 260;
export function BottomSheet({ onClose, children }: { onClose: () => void; children: (close: () => void) => ReactNode }) {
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

// ── 정렬 시트 ──────────────────────────────────────────────────────────
// 현재 정렬값은 굵은 오렌지 + 체크. 고르면 즉시 반영·닫힘.
export function SortSheet({ sort, onSelect, onClose }: { sort: string; onSelect: (s: string) => void; onClose: () => void }) {
  return (
    <BottomSheet onClose={onClose}>
      {(close) => (
        <div className="pb-[max(env(safe-area-inset-bottom),20px)]">
          {SORTS.map((s) => {
            const selected = sort === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => {
                  onSelect(s);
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
  );
}

// ── 필터 시트 ──────────────────────────────────────────────────────────
// 지역 없이 등급·신뢰·가격·편의시설·정렬. 하단 초기화/검색 고정. 바꾸면 onChange로 바로 반영한다.
export function FilterSheet({
  filters,
  onChange,
  onClose,
}: {
  filters: DeskSearchFilters;
  onChange: (patch: Partial<DeskSearchFilters>) => void;
  onClose: () => void;
}) {
  const update = onChange;
  return (
    <BottomSheet onClose={onClose}>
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
                    onClick={() => update({ amenities: filters.amenities.length === AMENITIES.length ? [] : [...AMENITIES] })}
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
          <BottomCTA
            secondary="초기화"
            onSecondary={() => update(CLEARED_FILTERS)}
            primary="검색"
            onPrimary={close}
            homeIndicator={false}
            className="shrink-0 border-t border-desk-border-strong/70"
          />
        </div>
      )}
    </BottomSheet>
  );
}
