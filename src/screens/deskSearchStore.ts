// 공유데스크 데모 '데스크 찾기' 필터 상태 저장소 (/desk/search ↔ /desk/region 공유)
//
// 찾기 화면과 지역 선택 화면은 각각 독립 라우트라, 지역을 고르러 갔다 오면 컴포넌트가
// 언마운트→리마운트된다. 그 왕복에서 필터 선택이 날아가지 않도록 sessionStorage에 담아
// 두 화면이 같은 상태를 이어 본다. (데모용 로컬 저장 — 서버/DB와 무관하다.)

export interface DeskSearchFilters {
  region: string; // '' = 미선택(플레이스홀더 표시)
  keyword: string; // 검색어 화면에서 고른 단어 — 결과 화면 검색칸에 보여 주기만 한다(목록은 거르지 않음)
  grades: string[]; // 다중 선택: 'BASIC' | 'STANDARD' | 'PREMIUM'
  trust: string; // 단일 선택: '전체' | '운영 이상' | '검증 이상' | '최고 등급'
  priceMin: number;
  priceMax: number;
  amenities: string[]; // 다중 선택
  sort: string; // 단일 선택
  instantOnly: boolean;
}

export const PRICE_MAX = 500000;

// 첫 진입 기본값 — 첨부 시안(STANDARD·최고 등급·즉시입주 on) 재현. 단 가격은 미지정으로
// 시작해(최소 0·최대 상한) 두 금액 모두 회색으로 뜨고, 손잡이를 움직여야 검정으로 바뀐다.
export const DEFAULT_FILTERS: DeskSearchFilters = {
  region: '',
  keyword: '',
  grades: ['STANDARD'],
  trust: '최고 등급',
  priceMin: 0,
  priceMax: PRICE_MAX,
  amenities: [],
  sort: '최신순',
  instantOnly: true,
};

// '초기화' 버튼이 되돌리는 빈 상태.
export const CLEARED_FILTERS: DeskSearchFilters = {
  region: '',
  keyword: '',
  grades: [],
  trust: '전체',
  priceMin: 0,
  priceMax: PRICE_MAX,
  amenities: [],
  sort: '최신순',
  instantOnly: false,
};

const KEY = 'desk:search-filters';

export function loadFilters(): DeskSearchFilters {
  if (typeof window === 'undefined') return DEFAULT_FILTERS;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return DEFAULT_FILTERS;
    // 저장본에 없는 필드는 기본값으로 메운다(구 저장본 호환).
    return { ...DEFAULT_FILTERS, ...(JSON.parse(raw) as Partial<DeskSearchFilters>) };
  } catch {
    return DEFAULT_FILTERS;
  }
}

export function saveFilters(filters: DeskSearchFilters): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(filters));
  } catch {
    // 저장 실패는 데모에서 무시(용량 초과 등)
  }
}

// ── 최근 검색어 (/desk/keyword) ─────────────────────────────────────────
// 시안의 3개로 시작하고, 검색할 때마다 맨 앞에 쌓는다(같은 단어는 앞으로 올림, 최대 10개).
// 다른 desk 저장소처럼 sessionStorage라 탭을 닫으면 처음 상태로 돌아간다.

export const DEFAULT_RECENT_SEARCHES = ['강남역', '성수 코워킹', '판교'];
const RECENT_KEY = 'desk:recent-searches';
const RECENT_MAX = 10;

export function loadRecentSearches(): string[] {
  if (typeof window === 'undefined') return DEFAULT_RECENT_SEARCHES;
  try {
    const raw = sessionStorage.getItem(RECENT_KEY);
    return raw ? (JSON.parse(raw) as string[]) : DEFAULT_RECENT_SEARCHES;
  } catch {
    return DEFAULT_RECENT_SEARCHES;
  }
}

export function saveRecentSearches(list: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    // 저장 실패는 데모에서 무시
  }
}

/** 단어를 맨 앞에 넣은 새 목록(중복 제거·최대 개수 유지) */
export function pushRecentSearch(list: string[], word: string): string[] {
  return [word, ...list.filter((w) => w !== word)].slice(0, RECENT_MAX);
}
