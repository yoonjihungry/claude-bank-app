// 공유데스크 데모: 좋아요(하트)한 데스크·오피스 저장소.
// 홈·결과·오피스 상세·데스크 상세의 하트가 같은 목록을 보고, /desk/like 화면이 그 목록을 그린다.
// 다른 저장소(필터·선택·비교)와 같은 sessionStorage 방식 — 데모용 로컬 저장이라 서버/DB와 무관하다.
// 처음엔 비어 있다(미리 채운 예시 없음).

import { useEffect, useState } from 'react';

export interface LikedDesk {
  id: string;
  office: string;
  desk: string;
  area: string;
  address: string;
  price: string; // 월 이용료(콤마 포함)
  deposit?: string;
  grade?: string; // BASIC | STANDARD | PREMIUM
  top?: boolean;
  instant?: boolean;
}

export interface LikedOffice {
  id: string;
  office: string;
  area?: string;
  address?: string;
  price?: string; // 월 이용료 시작가. 모르면 비워 둔다(목록에서 가격 줄 생략)
}

export interface LikeState {
  desk: LikedDesk[];
  office: LikedOffice[];
}

const KEY = 'desk:likes';
// 같은 화면 안의 다른 하트(예: 데스크 상세 위쪽 하트와 아래 카드)도 바로 맞춰지도록 알리는 이벤트.
const EVENT = 'desk:likes-change';
const EMPTY: LikeState = { desk: [], office: [] };

// 카드가 자기 샘플 id(ref)를 주면 그걸 쓰고(내용이 똑같은 샘플 카드가 있어서), 없으면 내용으로 만든다.
export const deskLikeId = (d: { office: string; desk: string; price: string; grade?: string }) =>
  `${d.office}|${d.desk}|${d.price}|${d.grade ?? ''}`;
export const officeLikeId = (office: string) => office;

/** 화면 카드 값으로 좋아요 항목을 만든다. ref = 카드의 샘플 id(화면 접두어 포함). */
export const toLikedDesk = (d: Omit<LikedDesk, 'id'>, ref?: string): LikedDesk => ({ ...d, id: ref ?? deskLikeId(d) });
export const toLikedOffice = (o: Omit<LikedOffice, 'id'>): LikedOffice => ({ ...o, id: officeLikeId(o.office) });

export function loadLikes(): LikeState {
  if (typeof window === 'undefined') return EMPTY;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<LikeState>;
    return { desk: parsed.desk ?? [], office: parsed.office ?? [] };
  } catch {
    return EMPTY;
  }
}

function saveLikes(state: LikeState): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // 저장 실패는 데모에서 무시
  }
  window.dispatchEvent(new Event(EVENT));
}

/** 켜면 맨 앞에 넣고(최근 것이 위), 이미 있으면 뺀다. */
export function toggleDeskLike(item: LikedDesk): void {
  const s = loadLikes();
  const has = s.desk.some((d) => d.id === item.id);
  saveLikes({ ...s, desk: has ? s.desk.filter((d) => d.id !== item.id) : [item, ...s.desk] });
}

export function toggleOfficeLike(item: LikedOffice): void {
  const s = loadLikes();
  const has = s.office.some((o) => o.id === item.id);
  saveLikes({ ...s, office: has ? s.office.filter((o) => o.id !== item.id) : [item, ...s.office] });
}

/** 좋아요 목록 — 마운트 후 저장소를 읽고, 다른 하트가 바꾸면 따라 갱신한다(하이드레이션 안전). */
export function useLikes(): LikeState {
  const [state, setState] = useState<LikeState>(EMPTY);
  useEffect(() => {
    const sync = () => setState(loadLikes());
    sync();
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return state;
}

/** 데스크 하트 한 개의 상태와 토글. */
export function useDeskLike(item: LikedDesk): [boolean, () => void] {
  const likes = useLikes();
  return [likes.desk.some((d) => d.id === item.id), () => toggleDeskLike(item)];
}

/** 오피스 하트 한 개의 상태와 토글. */
export function useOfficeLike(item: LikedOffice): [boolean, () => void] {
  const likes = useLikes();
  return [likes.office.some((o) => o.id === item.id), () => toggleOfficeLike(item)];
}
