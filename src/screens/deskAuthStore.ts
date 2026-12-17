// 공유데스크 데모: 가짜 로그인 상태 저장소.
// 서버 인증 없이 데모 계정 하나만 통과시킨다(가계부의 Auth.js 로그인과 무관).
// '자동 로그인'을 켜면 localStorage(브라우저를 닫아도 유지), 끄면 sessionStorage(탭을 닫으면 풀림)에 둔다.

export const DEMO_ACCOUNT = { email: 'you@example.com', password: '12345678' } as const;

const KEY = 'desk:auth';

export function isDeskLoggedIn(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(KEY) === '1' || sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** 데모 계정과 맞으면 로그인 상태를 저장하고 true. 틀리면 아무것도 저장하지 않고 false */
export function deskLogin(email: string, password: string, remember: boolean): boolean {
  if (email.trim() !== DEMO_ACCOUNT.email || password !== DEMO_ACCOUNT.password) return false;
  try {
    (remember ? localStorage : sessionStorage).setItem(KEY, '1');
  } catch {
    // 저장이 막힌 환경이면 이번 화면 이동까지만 유효하다
  }
  return true;
}

export function deskLogout() {
  try {
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
  } catch {
    // 무시
  }
}
