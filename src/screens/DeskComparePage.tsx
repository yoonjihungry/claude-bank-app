'use client';

// 공유데스크 데모 '비교하기' 화면 (/desk/compare)
// 시안 3장 기준: ① 데스크/오피스 탭 + 가로형 카드 목록(하트·⊕) ② 하단 '데스크 비교하기 n/3' 시트
// (빈칸 3개 → 담으면 썸네일·이름·가격·x, 초기화/비교하기) ③ 비교표(열 = 담은 항목, 가로 스크롤,
// 짝수 열 회색 배경, 지역·데스크 등급·사장님 신뢰 등급·비용·이용 시작일).
// 담은 목록은 deskCompareStore(sessionStorage)에 둔다 — 홈 카드 ⊕로 담은 데스크도 여기서 이어 받는다.
// 후보 목록 = 다른 화면에서 담아 온 항목 + 화면 안 더미(서버 없음).
// 가로 스크롤 영역(시트 칸·비교표)은 PC 마우스로 끌어서 넘길 수 있다.
// 색은 전부 --desk-* 토큰만 사용.

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { saveSelection } from './deskSelectionStore';
import {
  ArrowLeft,
  ChevronRight,
  CompareSheet,
  GradeBadge,
  HeartIcon,
  ImgPlaceholder,
  PlusCircle,
  RemoveDot,
  TrustBadge,
  Won,
  useDragScroll,
} from './deskCompareSheet';
import { COMPARE_MAX, loadCompare, saveCompare, type CompareItem, type CompareState, type CompareTab } from './deskCompareStore';

const MAX = COMPARE_MAX;
type Tab = CompareTab;

// 비교 후보 더미 — 시안 톤(허브스페이스 잠실점·성수·올림픽로 269). 사진은 회색 placeholder.
const DESKS: CompareItem[] = [
  { id: 'd1', office: '허브스페이스 잠실점', desk: '쉐어룸 데스크 5', area: '성수', address: '서울 송파구 올림픽로 269', region: '강남/역삼/삼성', grade: 'BASIC', trust: 'TOP 사장님', price: '265,000', deposit: '100,000', start: '즉시 입주 가능' },
  { id: 'd2', office: '허브스페이스 잠실점', desk: '쉐어룸 데스크 6', area: '성수', address: '서울 송파구 올림픽로 269', region: '강남/역삼/삼성', grade: 'STANDARD', trust: '운영', price: '265,000', deposit: '100,000', start: '2026.08.03(월)' },
  { id: 'd3', office: '허브스페이스 잠실점', desk: '스탠다드 데스크 1', area: '성수', address: '서울 송파구 올림픽로 269', region: '강남/역삼/삼성', grade: 'STANDARD', trust: '검증', price: '280,000', deposit: '100,000', start: '즉시 입주 가능' },
  { id: 'd4', office: '허브스페이스 잠실점', desk: '데스크 4', area: '성수', address: '서울 송파구 올림픽로 269', region: '강남/역삼/삼성', grade: 'BASIC', trust: 'TOP 사장님', price: '262,000', deposit: '130,000', start: '2026.08.10(월)' },
  { id: 'd5', office: '허브스페이스 잠실점', desk: '데스크 8', area: '성수', address: '서울 송파구 올림픽로 269', region: '강남/역삼/삼성', grade: 'PREMIUM', trust: '검증', price: '331,000', deposit: '130,000', start: '즉시 입주 가능' },
];

const OFFICES: CompareItem[] = [
  { id: 'o1', office: '허브스페이스 잠실점', area: '성수', address: '서울 송파구 올림픽로 269', region: '송파/잠실', trust: 'TOP 사장님', price: '300,000', deposit: '100,000', start: '즉시 입주 가능' },
  { id: 'o2', office: '허브스페이스 강남점', area: '강남', address: '서울 강남구 테헤란로 152', region: '강남/역삼/삼성', trust: '검증', price: '300,000', deposit: '100,000', start: '2026.08.03(월)' },
  { id: 'o3', office: '오피스버드 역삼점', area: '역삼', address: '서울 강남구 논현로 508', region: '강남/역삼/삼성', trust: '운영', price: '300,000', deposit: '100,000', start: '즉시 입주 가능' },
  { id: 'o4', office: '패스트파이브 서초점', area: '서초', address: '서울 서초구 서초대로 398', region: '서초/교대', trust: '검증', price: '300,000', deposit: '100,000', start: '2026.08.10(월)' },
];

// ── 목록 카드 ──────────────────────────────────────────────────────────
function ListCard({ item, picked, onToggle }: { item: CompareItem; picked: boolean; onToggle: () => void }) {
  const [liked, setLiked] = useState(false);
  return (
    <article className="flex gap-4">
      <ImgPlaceholder className="h-[160px] w-[120px] shrink-0 rounded-xl" />
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex items-center gap-1.5">
          {item.trust === 'TOP 사장님' && <TrustBadge trust={item.trust} />}
          {item.grade && <GradeBadge grade={item.grade} />}
        </div>
        <p className="mt-1 text-[14px] font-bold leading-snug text-desk-text-primary">
          {item.office}
          {item.desk && (
            <>
              <br />
              {item.desk}
            </>
          )}
        </p>
        <p className="truncate text-[12px] text-desk-text-placeholder">
          {item.area} · {item.address}
        </p>
        <Won price={item.price} big />
        <div className="mt-1 flex items-center gap-1.5">
          <button
            type="button"
            aria-label={liked ? '좋아요 취소' : '좋아요'}
            aria-pressed={liked}
            onClick={() => setLiked((v) => !v)}
            className={liked ? 'text-desk-brand' : 'text-desk-text-caption'}
          >
            <HeartIcon filled={liked} className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label={picked ? '비교에서 빼기' : '비교에 담기'}
            aria-pressed={picked}
            onClick={onToggle}
            className={picked ? 'text-desk-brand' : 'text-desk-text-caption'}
          >
            <PlusCircle filled={picked} className="h-5 w-5" />
          </button>
        </div>
      </div>
    </article>
  );
}

// ── 비교표 ─────────────────────────────────────────────────────────────
function CompareTable({ items, onRemove }: { items: CompareItem[]; onRemove: (id: string) => void }) {
  const router = useRouter();
  const tableDrag = useDragScroll<HTMLDivElement>();
  const isDesk = items.some((i) => i.desk);

  const rows: { label: string; render: (item: CompareItem) => React.ReactNode }[] = [
    { label: '지역', render: (i) => <p className="text-[14px] text-desk-text-secondary">{i.region}</p> },
    ...(isDesk
      ? [{ label: '데스크 등급', render: (i: CompareItem) => (i.grade ? <GradeBadge grade={i.grade} /> : null) }]
      : []),
    { label: '사장님 신뢰 등급', render: (i) => <TrustBadge trust={i.trust} /> },
    {
      label: '비용',
      render: (i) => (
        <div>
          <Won price={i.price} big />
          {i.deposit && <p className="mt-0.5 text-[12px] text-desk-text-placeholder">보증금 {i.deposit}원</p>}
        </div>
      ),
    },
    { label: '이용 시작일', render: (i) => <p className="text-[14px] text-desk-text-secondary">{i.start}</p> },
  ];

  const apply = (i: CompareItem) => {
    saveSelection({
      kind: i.desk ? 'desk' : 'office',
      office: i.office,
      desk: i.desk,
      area: i.area,
      address: i.address,
      price: i.price,
      deposit: i.deposit,
      grade: i.grade,
    });
    router.push(i.desk ? '/desk/apply' : '/desk/office');
  };

  return (
    <div
      {...tableDrag}
      className="flex cursor-grab overflow-x-auto select-none [scrollbar-width:none] active:cursor-grabbing"
    >
      {items.map((item, col) => (
        <div
          key={item.id}
          className={`flex w-[160px] shrink-0 flex-col ${col % 2 === 1 ? 'bg-desk-bg-subtle' : ''}`}
        >
          <div className="flex flex-col px-4 pb-5 pt-4">
            <div className="relative">
              <ImgPlaceholder className="aspect-square w-full rounded-xl" />
              <button
                type="button"
                aria-label={`${item.desk ?? item.office} 빼기`}
                onClick={() => onRemove(item.id)}
                className="absolute -right-2 -top-2 text-desk-text-placeholder"
              >
                <RemoveDot className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-[14px] font-bold leading-snug text-desk-text-primary">
              {item.office}
              {item.desk && (
                <>
                  <br />
                  {item.desk}
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => apply(item)}
              className="mt-3 inline-flex h-8 w-fit items-center gap-2 rounded-full border border-desk-brand px-4 text-[13px] font-semibold text-desk-brand"
            >
              신청하기
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {rows.map((r) => (
            <div key={r.label} className="flex min-h-[86px] flex-col gap-2.5 border-t border-desk-border-default px-4 py-5">
              <p className="text-[13px] font-bold text-desk-text-primary">{r.label}</p>
              <div>{r.render(item)}</div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ── 페이지 ─────────────────────────────────────────────────────────────
export default function DeskComparePage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('desk');
  const [view, setView] = useState<'pick' | 'table'>('pick');
  const [sheetOpen, setSheetOpen] = useState(true);
  // 탭마다 따로 담는다(데스크와 오피스를 한 표에 섞지 않음). 저장소에서 이어 받고, 바뀌면 다시 저장한다.
  const [store, setStore] = useState<CompareState>({ desk: [], office: [] });
  // 다른 화면(홈 등)에서 담아 와 더미에 없는 항목 — 빼더라도 이 화면에선 후보로 남겨 다시 담을 수 있게.
  const [extras, setExtras] = useState<CompareState>({ desk: [], office: [] });
  // 홈 시트의 '비교하기'로 오면(?view=table) 고르는 화면을 건너뛰고 비교표부터 보여 준다.
  const [fromHome, setFromHome] = useState(false);
  useEffect(() => {
    const saved = loadCompare();
    setStore(saved);
    if (new URLSearchParams(window.location.search).get('view') === 'table' && saved.desk.length > 0) {
      setView('table');
      setFromHome(true);
    }
    setExtras({
      desk: saved.desk.filter((i) => !DESKS.some((d) => d.id === i.id)),
      office: saved.office.filter((i) => !OFFICES.some((o) => o.id === i.id)),
    });
  }, []);

  const list = [...extras[tab], ...(tab === 'desk' ? DESKS : OFFICES)];
  const label = tab === 'desk' ? '데스크' : '오피스';
  const picked = store[tab];
  const ids = picked.map((i) => i.id);

  const setPicked = (next: CompareItem[]) => {
    const nextStore = { ...store, [tab]: next };
    setStore(nextStore);
    saveCompare(nextStore);
  };
  const toggle = (item: CompareItem) => {
    if (ids.includes(item.id)) setPicked(picked.filter((i) => i.id !== item.id));
    else if (picked.length < MAX) setPicked([...picked, item]);
    setSheetOpen(true);
  };
  const remove = (id: string) => {
    const next = picked.filter((i) => i.id !== id);
    setPicked(next);
    if (view === 'table' && next.length === 0) {
      setView('pick');
      setFromHome(false);
    }
  };

  const back = () => {
    if (view === 'table' && !fromHome) setView('pick');
    else router.back();
  };

  return (
    <div className="min-h-screen bg-muted-foreground/10">
      <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col bg-desk-surface">
        <header className="sticky top-0 z-30 bg-desk-surface">
          <div className="relative flex h-14 items-center justify-center px-3">
            <button type="button" aria-label="뒤로" onClick={back} className="absolute left-4 p-1 text-desk-text-primary">
              <ArrowLeft className="h-6 w-6" />
            </button>
            <h1 className="text-[16px] font-bold text-desk-text-primary">비교하기</h1>
          </div>
          {view === 'pick' && (
            <div role="tablist" className="flex border-b border-desk-border-default">
              {(['desk', 'office'] as Tab[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={`-mb-px h-12 flex-1 border-b-2 text-[16px] ${
                    tab === t ? 'border-desk-text-primary font-bold text-desk-text-primary' : 'border-transparent text-desk-text-placeholder'
                  }`}
                >
                  {t === 'desk' ? '데스크' : '오피스'}
                </button>
              ))}
            </div>
          )}
        </header>

        {view === 'pick' ? (
          <>
            <div className="flex flex-col gap-6 px-5 pb-[120px] pt-6">
              {list.map((item) => (
                <ListCard key={item.id} item={item} picked={ids.includes(item.id)} onToggle={() => toggle(item)} />
              ))}
            </div>
            <CompareSheet
              label={label}
              picked={picked}
              open={sheetOpen}
              onToggleOpen={() => setSheetOpen((v) => !v)}
              onRemove={remove}
              onReset={() => setPicked([])}
              onCompare={() => {
                setView('table');
                window.scrollTo(0, 0);
              }}
            />
          </>
        ) : (
          <CompareTable items={picked} onRemove={remove} />
        )}
      </div>
    </div>
  );
}
