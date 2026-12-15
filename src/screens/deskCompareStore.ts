// 공유데스크 데모: 비교하기에 담은 항목 저장소.
// 홈 카드의 ⊕로 담은 데스크를 /desk/compare 화면이 이어 받아야 해서, 화면 상태가 아니라
// sessionStorage에 둔다(필터·선택 저장소와 같은 방식 — 데모용 로컬 저장이라 서버/DB와 무관).

export type Trust = 'TOP 사장님' | '검증' | '운영';
export type CompareTab = 'desk' | 'office';

export interface CompareItem {
  id: string;
  office: string;
  desk?: string; // 데스크 항목만
  area: string;
  address: string;
  region: string; // 비교표 '지역'
  grade?: string; // BASIC | STANDARD | PREMIUM (데스크만)
  trust: Trust;
  price: string; // 월 이용료(콤마 포함)
  deposit?: string; // 보증금(콤마 포함). 모르는 항목은 비교표에서 생략
  start: string; // 이용 시작일 문구
}

export type CompareState = Record<CompareTab, CompareItem[]>;

export const COMPARE_MAX = 3;
const KEY = 'desk:compare';
const EMPTY: CompareState = { desk: [], office: [] };

export function loadCompare(): CompareState {
  if (typeof window === 'undefined') return EMPTY;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<CompareState>;
    return { desk: parsed.desk ?? [], office: parsed.office ?? [] };
  } catch {
    return EMPTY;
  }
}

export function saveCompare(state: CompareState): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // 저장 실패는 데모에서 무시
  }
}
