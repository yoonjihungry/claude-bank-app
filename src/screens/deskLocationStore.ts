// 공유데스크 데모: 오피스 지도의 '위치 정보 이용 안내' 동의 여부.
// 시트는 처음 한 번만 띄우므로 동의했는지를 sessionStorage에 담아 둔다.
// (deskSearchStore·deskSelectionStore와 같은 방식 — 데모용 로컬 저장이라 서버/DB와 무관하다.)

const KEY = 'desk:locationConsent';

export function loadLocationConsent(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function saveLocationConsent(agreed: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (agreed) sessionStorage.setItem(KEY, '1');
    else sessionStorage.removeItem(KEY);
  } catch {
    // 저장 실패는 데모에서 무시
  }
}
