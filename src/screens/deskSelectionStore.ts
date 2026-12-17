// 공유데스크 데모: 목록에서 클릭한 오피스/데스크 선택을 상세·신청서 화면으로 넘기는 저장소.
// 화면들이 각각 독립 라우트라, 상세로 넘어가면 컴포넌트가 언마운트→리마운트된다.
// 그때 '무엇을 클릭했는지'가 날아가지 않도록 sessionStorage에 담아 이어 본다.
// (필터 저장소 deskSearchStore와 같은 방식 — 데모용 로컬 저장이라 서버/DB와 무관하다.)

export interface DeskSelection {
  kind: 'office' | 'desk';
  office: string; // 오피스명
  desk?: string; // 데스크명(데스크 선택일 때)
  area?: string;
  address?: string;
  price?: string; // 월 이용료(콤마 포함)
  deposit?: string; // 보증금(콤마 포함)
  grade?: string; // BASIC | STANDARD | PREMIUM
  top?: boolean; // TOP 사장님 — 좋아요 목록 배지용
  instant?: boolean; // 즉시 입주
  likeId?: string; // 이 데스크의 좋아요 id — 상세 위쪽 하트가 눌렀던 카드와 같이 켜지도록
}

// 저장본이 없을 때(상세 URL로 바로 진입 등) 쓰는 기본값 — 시안 톤의 샘플.
export const DEFAULT_SELECTION: DeskSelection = {
  kind: 'desk',
  office: '허브스페이스 잠실점',
  desk: '쉐어룸 데스크 5',
  area: '성수',
  address: '서울 송파구 올림픽로 269',
  price: '150,000',
  deposit: '60,000',
  grade: 'BASIC',
};

const KEY = 'desk:selection';

export function loadSelection(): DeskSelection {
  if (typeof window === 'undefined') return DEFAULT_SELECTION;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return DEFAULT_SELECTION;
    // 저장본에 없는 필드는 기본값으로 메운다.
    return { ...DEFAULT_SELECTION, ...(JSON.parse(raw) as Partial<DeskSelection>) };
  } catch {
    return DEFAULT_SELECTION;
  }
}

export function saveSelection(sel: DeskSelection): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(sel));
  } catch {
    // 저장 실패는 데모에서 무시(용량 초과 등)
  }
}

// 콤마 문자열 금액 → 숫자, 숫자 → 콤마 문자열. 결제 금액(월 이용료+보증금) 계산용.
export const wonToNumber = (s?: string) => Number((s ?? '0').replace(/,/g, '')) || 0;
export const numberToWon = (n: number) => n.toLocaleString('ko-KR');
