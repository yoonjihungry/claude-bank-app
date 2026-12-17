'use client';

// 공유데스크 데모 '검색어' 화면 (/desk/keyword) — 홈 상단 검색창을 누르면 열린다.
// 시안: 뒤로 + 검색 입력칸 / 최근 검색어(전체 삭제·X) / 많이 찾는 지역 칩 / 지금 인기 있는 오피스 1~4.
//
// - 최근 검색어·지역 칩·엔터 → 그 단어를 결과 화면 검색칸에 담아 /desk/results로 간다.
//   결과 더미가 전부 성수라 단어로 목록을 거르지는 않는다(deskSearchStore의 keyword 참고).
// - 인기 오피스 → 오피스 상세(/desk/office). 주소는 다른 화면 더미에 있는 값을 쓴다.

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Chip } from '@/components/desk/Chip';
import { ArrowLeftIcon, CloseIcon } from '@/components/desk/icons';
import {
  DEFAULT_RECENT_SEARCHES,
  loadFilters,
  loadRecentSearches,
  pushRecentSearch,
  saveFilters,
  saveRecentSearches,
} from './deskSearchStore';
import { saveSelection } from './deskSelectionStore';

const POPULAR_REGIONS = ['강남', '판교', '여의도', '성수', '홍대', '종로'];

const POPULAR_OFFICES = [
  { office: '위코워킹 강남점', area: '강남', address: '서울 강남구 테헤란로 152' },
  { office: '패스트파이브 서초점', area: '서초', address: '서울 서초구 서초대로 398' },
  { office: '오피스버드 역삼점', area: '역삼', address: '서울 강남구 논현로 508' },
  { office: '허브스페이스 잠실점', area: '성수', address: '서울 송파구 올림픽로 269' },
];

function SectionTitle({ children, right }: { children: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-5">
      <h2 className="text-[16px] font-bold text-desk-text-primary">{children}</h2>
      {right}
    </div>
  );
}

export default function DeskKeywordPage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>(DEFAULT_RECENT_SEARCHES);

  // 마운트 후 저장본을 읽는다(하이드레이션 안전).
  useEffect(() => setRecent(loadRecentSearches()), []);

  const updateRecent = (next: string[]) => {
    setRecent(next);
    saveRecentSearches(next);
  };

  const search = (raw: string) => {
    const word = raw.trim();
    if (!word) return;
    updateRecent(pushRecentSearch(recent, word));
    saveFilters({ ...loadFilters(), keyword: word });
    router.push('/desk/results');
  };

  return (
    <div className="min-h-screen bg-muted-foreground/10">
      <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col bg-desk-surface">
        {/* 헤더 — 뒤로 + 검색 입력칸 */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 bg-desk-surface px-5">
          <button
            type="button"
            aria-label="뒤로"
            onClick={() => router.back()}
            className="flex size-6 items-center justify-center text-desk-text-primary"
          >
            <ArrowLeftIcon className="size-6" />
          </button>
          <form
            className="flex-1"
            onSubmit={(e) => {
              e.preventDefault();
              search(query);
            }}
          >
            <input
              type="search"
              autoFocus
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="지역이나 오피스 이름을 검색해 보세요"
              aria-label="검색어"
              className="h-11 w-full rounded-full bg-desk-bg-subtle px-5 text-[14px] text-desk-text-primary outline-none placeholder:text-desk-text-placeholder [&::-webkit-search-cancel-button]:hidden"
            />
          </form>
        </header>

        <main className="flex flex-col gap-10 pb-10 pt-6">
          {/* 최근 검색어 — 다 지우면 섹션을 숨긴다(빈 상태 문구는 시안에 없음) */}
          {recent.length > 0 && (
            <section className="flex flex-col gap-1">
              <SectionTitle
                right={
                  <button
                    type="button"
                    onClick={() => updateRecent([])}
                    className="text-[12px] text-desk-text-tertiary"
                  >
                    전체 삭제
                  </button>
                }
              >
                최근 검색어
              </SectionTitle>
              <ul>
                {recent.map((w) => (
                  <li key={w} className="flex h-11 items-center justify-between px-5">
                    <button
                      type="button"
                      onClick={() => search(w)}
                      className="flex-1 truncate text-left text-[14px] text-desk-text-primary"
                    >
                      {w}
                    </button>
                    <button
                      type="button"
                      aria-label={`${w} 삭제`}
                      onClick={() => updateRecent(recent.filter((x) => x !== w))}
                      className="text-desk-text-primary"
                    >
                      <CloseIcon className="size-6" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 많이 찾는 지역 */}
          <section className="flex flex-col gap-4">
            <SectionTitle>많이 찾는 지역</SectionTitle>
            <div className="flex flex-wrap gap-2 px-5">
              {POPULAR_REGIONS.map((r) => (
                <Chip key={r} onClick={() => search(r)}>
                  {r}
                </Chip>
              ))}
            </div>
          </section>

          {/* 지금 인기 있는 오피스 */}
          <section className="flex flex-col gap-2">
            <SectionTitle>지금 인기 있는 오피스</SectionTitle>
            <ol>
              {POPULAR_OFFICES.map((o, i) => (
                <li key={o.office}>
                  <button
                    type="button"
                    onClick={() => {
                      saveSelection({ kind: 'office', office: o.office, area: o.area, address: o.address });
                      router.push('/desk/office');
                    }}
                    className="flex h-10 w-full items-center gap-3 px-5 text-left"
                  >
                    <span className="w-3 text-[14px] font-bold text-desk-brand">{i + 1}</span>
                    <span className="text-[14px] text-desk-text-primary">{o.office}</span>
                  </button>
                </li>
              ))}
            </ol>
          </section>
        </main>
      </div>
    </div>
  );
}
